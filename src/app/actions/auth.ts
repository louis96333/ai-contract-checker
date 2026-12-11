"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { createSession, deleteSession } from "@/lib/session";
import { User } from "@/models/User";

export type AuthFormState =
  | {
      errors?: { email?: string; password?: string; confirm?: string; form?: string };
      values?: { email?: string; name?: string };
    }
  | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 12;

// 只允許站內相對路徑，避免 open redirect
function safeNext(next: FormDataEntryValue | null) {
  const s = typeof next === "string" ? next : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/upload";
}

export async function signup(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const errors: NonNullable<AuthFormState>["errors"] = {};
  if (!EMAIL_RE.test(email)) errors.email = "請輸入有效的 Email";
  if (password.length < 8) errors.password = "密碼至少 8 個字元";
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = "密碼需同時包含英文字母與數字";
  else if (password.length > 72) errors.password = "密碼不可超過 72 個字元";
  if (confirm !== password) errors.confirm = "兩次輸入的密碼不一致";
  if (Object.keys(errors).length) return { errors, values: { email, name } };

  await connectDB();
  if (await User.exists({ email })) {
    return { errors: { email: "此 Email 已註冊，請直接登入" }, values: { email, name } };
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  let userId: string;
  try {
    const user = await User.create({ email, name, passwordHash });
    userId = user._id.toString();
  } catch (err) {
    // 同時送出兩次時，由 unique index 擋下
    if ((err as { code?: number }).code === 11000) {
      return { errors: { email: "此 Email 已註冊，請直接登入" }, values: { email, name } };
    }
    throw err;
  }

  await createSession(userId);
  // 新會員還沒有 API Key，直接帶到設定頁
  redirect("/settings");
}

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { errors: { form: "請輸入 Email 與密碼" }, values: { email } };

  await connectDB();
  const user = await User.findOne({ email }).select("+passwordHash");
  // 不透露是帳號不存在還是密碼錯誤
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { errors: { form: "Email 或密碼錯誤" }, values: { email } };
  }

  await createSession(user._id.toString());
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
