import "server-only";
import { isValidObjectId } from "mongoose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { connectDB } from "@/lib/mongodb";
import { decrypt, SESSION_COOKIE } from "@/lib/session";
import { User } from "@/models/User";

export type CurrentUser = { id: string; email: string; name: string };

/** 從 cookie 讀出並驗證 session，回傳 userId；未登入回傳 null */
export const getSessionUserId = cache(async (): Promise<string | null> => {
  const session = await decrypt((await cookies()).get(SESSION_COOKIE)?.value);
  return session && isValidObjectId(session.userId) ? session.userId : null;
});

/** 取得目前登入的會員（會確認帳號仍存在於資料庫） */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const userId = await getSessionUserId();
  if (!userId) return null;
  await connectDB();
  const user = await User.findById(userId, { email: 1, name: 1 }).lean();
  return user ? { id: user._id.toString(), email: user.email, name: user.name ?? "" } : null;
});

/** 頁面用：未登入就導向登入頁 */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
