import { CONTENT_TYPES } from "@/lib/review";
import type { ContractKind } from "@/lib/review-types";
import { getSessionUserId } from "@/lib/dal";
import { getReviewFile } from "@/lib/reviews-repo";

/**
 * 原始合約檔：GET /api/reviews/:id/file
 * 確認是擁有者後，由伺服器向 Blob 取檔再回傳，前端永遠拿不到 Blob 的真實網址。
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/reviews/[id]/file">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ error: "請先登入" }, { status: 401 });

  const { id } = await ctx.params;
  const doc = await getReviewFile(userId, id);
  if (!doc) return Response.json({ error: "找不到檔案" }, { status: 404 });

  const upstream = await fetch(doc.blobUrl, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) {
    return Response.json({ error: "檔案讀取失敗" }, { status: 502 });
  }

  const kind = doc.fileType as ContractKind;
  // PDF / TXT 在瀏覽器直接開啟，Word 則下載
  const disposition = kind === "docx" ? "attachment" : "inline";
  return new Response(upstream.body, {
    headers: {
      "Content-Type": CONTENT_TYPES[kind] ?? "application/octet-stream",
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
