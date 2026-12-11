import { getSessionUserId } from "@/lib/dal";
import { getReview } from "@/lib/reviews-repo";

/** 單筆審查結果：GET /api/reviews/:id */
export async function GET(_request: Request, ctx: RouteContext<"/api/reviews/[id]">) {
  const userId = await getSessionUserId();
  if (!userId) return Response.json({ error: "請先登入" }, { status: 401 });
  const { id } = await ctx.params;
  try {
    // 不是自己的紀錄一律回 404，不透露該筆資料是否存在
    const review = await getReview(userId, id);
    if (!review) return Response.json({ error: "找不到這筆審查紀錄" }, { status: 404 });
    return Response.json(review);
  } catch (err) {
    console.error("[GET /api/reviews/:id]", err);
    const message = err instanceof Error ? err.message : "未知錯誤";
    return Response.json({ error: `讀取失敗：${message}` }, { status: 500 });
  }
}
