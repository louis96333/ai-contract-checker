import OpenAI from "openai";
import {
  RISK_CATEGORIES,
  SEVERITIES,
  sortRisks,
  type ContractKind,
  type ReviewResult,
} from "@/lib/review-types";

export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5.5";

export const CONTENT_TYPES: Record<ContractKind, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain; charset=utf-8",
};

// 依副檔名判斷類型（部分瀏覽器/系統上傳 .docx 時 MIME type 會是空的）
export function detectKind(fileName: string): ContractKind | null {
  const ext = fileName.toLowerCase().split(".").pop();
  return ext === "pdf" || ext === "docx" || ext === "txt" ? ext : null;
}

const str = (description: string) => ({ type: "string", description });

// Structured Outputs（strict）用的 JSON Schema：所有欄位都要列在 required、不可有額外欄位
const reviewSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "overallRisk", "parties", "keyTerms", "risks", "missingClauses"],
  properties: {
    summary: str("合約目的與主要內容摘要，3–5 句"),
    overallRisk: { type: "string", enum: SEVERITIES, description: "整體風險等級" },
    parties: { type: "array", items: { type: "string" }, description: "合約當事人及其角色" },
    keyTerms: {
      type: "array",
      description: "重要條件，例如金額、期間、付款、終止、違約金、管轄法院",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["term", "detail"],
        properties: { term: str("條件名稱"), detail: str("條件內容") },
      },
    },
    risks: {
      type: "array",
      description: "風險條款清單，每一項是一個獨立的風險",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["severity", "category", "clauseRef", "excerpt", "issue", "impact", "suggestion"],
        properties: {
          severity: { type: "string", enum: SEVERITIES, description: "嚴重程度" },
          category: { type: "string", enum: RISK_CATEGORIES, description: "風險分類" },
          clauseRef: str("條號或段落位置，例如「第 5 條第 2 項」；無法辨識時填空字串"),
          excerpt: str("相關條款原文節錄，需逐字引用，不超過 150 字"),
          issue: str("問題說明"),
          impact: str("對簽署方可能造成的實際影響"),
          suggestion: str("具體修改建議，盡量提供可直接替換的條文寫法"),
        },
      },
    },
    missingClauses: {
      type: "array",
      items: { type: "string" },
      description: "此類合約通常應有、但本合約缺少的條款",
    },
  },
};

const INSTRUCTIONS = `你是一位資深的合約審查律師，請站在「簽署方」的立場審查使用者提供的合約，並以繁體中文回覆。
審查原則：
- 逐條檢視，找出對簽署方不利、權利義務不對等、用語模糊或可能違反強制規定的條款
- 每個風險獨立列為 risks 中的一項，excerpt 必須逐字引用合約原文
- severity 判斷標準：high＝可能造成重大金錢損失或法律責任；medium＝權益明顯受損但可協商；low＝用語不精確或建議優化
- category 分類：payment 付款與費用、liability 責任與賠償、termination 期間與終止、obligation 履約義務、ip 智慧財產、confidentiality 保密與個資、dispute 爭議解決、other 其他
- 只根據合約內容判斷，不要捏造合約中沒有的資訊
- 若文件看起來不是合約，summary 中說明，risks 回傳空陣列`;

async function toText(kind: "docx" | "txt", buffer: Buffer) {
  if (kind === "txt") return buffer.toString("utf-8");
  const { default: mammoth } = await import("mammoth");
  const { value } = await mammoth.extractRawText({ buffer });
  return value;
}

/** BYOK：每次請求都用該會員自己的 API Key 建立 client */
export async function reviewContract(
  file: { name: string; kind: ContractKind; buffer: Buffer },
  apiKey: string,
): Promise<ReviewResult> {
  let content;
  if (file.kind === "pdf") {
    content = {
      type: "input_file" as const,
      filename: file.name,
      file_data: `data:application/pdf;base64,${file.buffer.toString("base64")}`,
    };
  } else {
    const text = (await toText(file.kind, file.buffer)).trim();
    if (!text) throw new Error("無法從檔案中讀取到文字內容");
    content = { type: "input_text" as const, text: `合約檔名：${file.name}\n\n${text}` };
  }

  const client = new OpenAI({ apiKey, maxRetries: 1 });
  const response = await client.responses.create({
    model: OPENAI_MODEL,
    instructions: INSTRUCTIONS,
    input: [{ role: "user", content: [content] }],
    text: {
      format: { type: "json_schema", name: "contract_review", strict: true, schema: reviewSchema },
    },
  });

  if (!response.output_text) throw new Error("OpenAI 沒有回傳審查結果");
  const result = JSON.parse(response.output_text) as ReviewResult;
  return { ...result, risks: sortRisks(result.risks) };
}
