// 前後端共用的型別與標籤（不可 import 任何 server-only 套件）

export const SEVERITIES = ["high", "medium", "low"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const RISK_CATEGORIES = [
  "payment",
  "liability",
  "termination",
  "obligation",
  "ip",
  "confidentiality",
  "dispute",
  "other",
] as const;
export type RiskCategory = (typeof RISK_CATEGORIES)[number];

export const SEVERITY_LABEL: Record<Severity, string> = { high: "高", medium: "中", low: "低" };

export const CATEGORY_LABEL: Record<RiskCategory, string> = {
  payment: "付款與費用",
  liability: "責任與賠償",
  termination: "期間與終止",
  obligation: "履約義務",
  ip: "智慧財產",
  confidentiality: "保密與個資",
  dispute: "爭議解決",
  other: "其他",
};

export type RiskItem = {
  severity: Severity;
  category: RiskCategory;
  /** 條號或段落位置，例如「第 5 條第 2 項」 */
  clauseRef: string;
  /** 相關條款原文節錄 */
  excerpt: string;
  /** 問題說明 */
  issue: string;
  /** 對簽署方可能造成的影響 */
  impact: string;
  /** 具體修改建議 */
  suggestion: string;
};

export type ReviewResult = {
  summary: string;
  overallRisk: Severity;
  parties: string[];
  keyTerms: { term: string; detail: string }[];
  risks: RiskItem[];
  missingClauses: string[];
};

export type RiskCounts = Record<Severity, number>;

export type ContractKind = "pdf" | "docx" | "txt";

/** 歷史列表的單筆資料 */
export type ReviewListItem = {
  id: string;
  fileName: string;
  fileType: ContractKind;
  fileSize: number;
  overallRisk: Severity;
  riskCounts: RiskCounts;
  createdAt: string;
};

/** 單筆審查完整資料 */
export type ReviewDetail = ReviewListItem & {
  /** 經過權限檢查的檔案下載路徑（不直接暴露 Blob 網址） */
  fileUrl: string;
  result: ReviewResult;
};

export function countRisks(risks: RiskItem[]): RiskCounts {
  const counts: RiskCounts = { high: 0, medium: 0, low: 0 };
  for (const r of risks) counts[r.severity]++;
  return counts;
}

export function sortRisks(risks: RiskItem[]): RiskItem[] {
  return [...risks].sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));
}
