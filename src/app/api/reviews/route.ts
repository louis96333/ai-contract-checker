import { del, put } from "@vercel/blob";
import { describeOpenAIError, getDecryptedApiKey } from "@/lib/api-keys";
import { getSessionUserId } from "@/lib/dal";
import { connectDB } from "@/lib/mongodb";
import { CONTENT_TYPES, OPENAI_MODEL, detectKind, reviewContract } from "@/lib/review";
import { countRisks } from "@/lib/review-types";
import { listReviews } from "@/lib/reviews-repo";
import { ContractReview } from "@/models/ContractReview";

// AI 審查可能需要數十秒
export const maxDuration = 120;

// Vercel Function 的 request body 上限約 4.5MB
const MAX_SIZE = 4 * 1024 * 1024;

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "未知錯誤");
const unauthorized = () => Response.json({ error: "請先登入" }, { status: 401 });

/** 歷史列表：GET /api/reviews?page=1 */
export async function GET(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();
  const page = Number(new URL(request.url).searchParams.get("page")) || 1;
  try {
    return Response.json(await listReviews(userId, page));
  } catch (err) {
    console.error("[GET /api/reviews]", err);
    return Response.json({ error: `讀取歷史紀錄失敗：${errorMessage(err)}` }, { status: 500 });
  }
}

/** 上傳並審查合約：POST /api/reviews（multipart/form-data，欄位 file） */
export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) return unauthorized();

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "請以 multipart/form-data 上傳檔案" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "請選擇要上傳的合約檔案" }, { status: 400 });
  }
  const kind = detectKind(file.name);
  if (!kind) {
    return Response.json(
      { error: "只支援 PDF、Word（.docx）或純文字（.txt）檔案" },
      { status: 400 },
    );
  }
  if (file.size > MAX_SIZE) {
    return Response.json({ error: "檔案不可超過 4MB" }, { status: 400 });
  }

  const apiKey = await getDecryptedApiKey(userId);
  if (!apiKey) {
    return Response.json(
      { error: "尚未設定 OpenAI API Key，請先到設定頁輸入你的 Key", code: "NO_API_KEY" },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // 上傳 Blob 與 AI 審查互不相依，平行執行
  const [blobRes, reviewRes] = await Promise.allSettled([
    put(`contracts/${userId}/${file.name}`, buffer, {
      access: "public",
      addRandomSuffix: true,
      contentType: CONTENT_TYPES[kind],
    }),
    reviewContract({ name: file.name, kind, buffer }, apiKey),
  ]);

  const blob = blobRes.status === "fulfilled" ? blobRes.value : null;
  const cleanupBlob = async () => {
    if (blob) await del(blob.url).catch((e) => console.error("[POST /api/reviews] 刪除 Blob 失敗", e));
  };

  if (blobRes.status === "rejected" || reviewRes.status === "rejected") {
    await cleanupBlob();
    const reason = blobRes.status === "rejected" ? blobRes.reason : (reviewRes as PromiseRejectedResult).reason;
    const stage = blobRes.status === "rejected" ? "檔案上傳" : "AI 審查";
    console.error(`[POST /api/reviews] ${stage}失敗`, reason);
    const message = stage === "AI 審查" ? describeOpenAIError(reason) : errorMessage(reason);
    return Response.json({ error: `${stage}失敗：${message}` }, { status: 502 });
  }

  const result = reviewRes.value;
  try {
    await connectDB();
    const doc = await ContractReview.create({
      userId,
      fileName: file.name,
      fileType: kind,
      fileSize: file.size,
      blobUrl: blobRes.value.url,
      blobPathname: blobRes.value.pathname,
      model: OPENAI_MODEL,
      overallRisk: result.overallRisk,
      riskCounts: countRisks(result.risks),
      result,
    });
    return Response.json({ id: doc._id.toString() }, { status: 201 });
  } catch (err) {
    await cleanupBlob();
    console.error("[POST /api/reviews] 寫入資料庫失敗", err);
    return Response.json({ error: `儲存紀錄失敗：${errorMessage(err)}` }, { status: 500 });
  }
}
