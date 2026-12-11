import { Schema, Types, model, models, type InferSchemaType, type Model } from "mongoose";
import { RISK_CATEGORIES, SEVERITIES } from "@/lib/review-types";

const RiskSchema = new Schema(
  {
    severity: { type: String, enum: SEVERITIES, required: true },
    category: { type: String, enum: RISK_CATEGORIES, required: true },
    clauseRef: { type: String, default: "" },
    excerpt: { type: String, default: "" },
    issue: { type: String, required: true },
    impact: { type: String, default: "" },
    suggestion: { type: String, required: true },
  },
  { _id: false },
);

const ContractReviewSchema = new Schema(
  {
    // 擁有者：所有查詢都必須帶 userId 條件
    userId: { type: Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true },
    fileType: { type: String, enum: ["pdf", "docx", "txt"], required: true },
    fileSize: { type: Number, required: true },
    blobUrl: { type: String, required: true },
    blobPathname: { type: String, required: true },
    model: { type: String, required: true },
    // 冗餘存一份，讓歷史列表不必載入完整結果
    overallRisk: { type: String, enum: SEVERITIES, required: true },
    riskCounts: {
      high: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      low: { type: Number, default: 0 },
    },
    result: {
      summary: { type: String, required: true },
      overallRisk: { type: String, enum: SEVERITIES, required: true },
      parties: { type: [String], default: [] },
      keyTerms: {
        type: [new Schema({ term: String, detail: String }, { _id: false })],
        default: [],
      },
      risks: { type: [RiskSchema], default: [] },
      missingClauses: { type: [String], default: [] },
    },
  },
  { timestamps: true },
);

ContractReviewSchema.index({ userId: 1, createdAt: -1 });

export type ContractReviewDoc = InferSchemaType<typeof ContractReviewSchema>;

export const ContractReview: Model<ContractReviewDoc> =
  (models.ContractReview as Model<ContractReviewDoc>) ||
  model<ContractReviewDoc>("ContractReview", ContractReviewSchema);
