import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import type { ReviewDetail, ReviewListItem, ReviewResult } from "@/lib/review-types";
import { ContractReview } from "@/models/ContractReview";

// 所有函式都必須傳入 userId，只查得到該會員自己的資料

export const PAGE_SIZE = 20;

type LeanDoc = {
  _id: { toString(): string };
  fileName: string;
  fileType: string;
  fileSize: number;
  overallRisk: string;
  riskCounts?: { high?: number; medium?: number; low?: number } | null;
  createdAt: Date;
};

function toListItem(doc: LeanDoc): ReviewListItem {
  return {
    id: doc._id.toString(),
    fileName: doc.fileName,
    fileType: doc.fileType as ReviewListItem["fileType"],
    fileSize: doc.fileSize,
    overallRisk: doc.overallRisk as ReviewListItem["overallRisk"],
    riskCounts: {
      high: doc.riskCounts?.high ?? 0,
      medium: doc.riskCounts?.medium ?? 0,
      low: doc.riskCounts?.low ?? 0,
    },
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export async function listReviews(userId: string, page = 1) {
  await connectDB();
  const current = Math.max(1, Math.floor(page));
  const filter = { userId };
  const [docs, total] = await Promise.all([
    ContractReview.find(filter, { result: 0 })
      .sort({ createdAt: -1 })
      .skip((current - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    ContractReview.countDocuments(filter),
  ]);
  return {
    items: docs.map((d) => toListItem(d as unknown as LeanDoc)),
    total,
    page: current,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getReview(userId: string, id: string): Promise<ReviewDetail | null> {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const doc = await ContractReview.findOne({ _id: id, userId }, { blobUrl: 0, blobPathname: 0, model: 0 }).lean();
  if (!doc) return null;
  const d = doc as unknown as LeanDoc & { result: ReviewResult };
  const item = toListItem(d);
  return {
    ...item,
    fileUrl: `/api/reviews/${item.id}/file`,
    result: JSON.parse(JSON.stringify(d.result)) as ReviewResult,
  };
}

/** 取得檔案在 Blob 的位置（僅限擁有者） */
export async function getReviewFile(userId: string, id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  return ContractReview.findOne({ _id: id, userId }, { blobUrl: 1, fileName: 1, fileType: 1 }).lean();
}
