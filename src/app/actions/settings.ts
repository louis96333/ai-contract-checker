"use server";

import { revalidatePath } from "next/cache";
import { deleteApiKey, saveApiKey, verifyOpenAIKey } from "@/lib/api-keys";
import { getSessionUserId } from "@/lib/dal";

// 設定頁與上傳頁都會顯示 Key 狀態，兩者都要更新
function revalidateKeyPages() {
  revalidatePath("/settings");
  revalidatePath("/upload");
}

export type ApiKeyFormState = { error?: string; success?: string } | undefined;

export async function saveApiKeyAction(_prev: ApiKeyFormState, formData: FormData): Promise<ApiKeyFormState> {
  const userId = await getSessionUserId();
  if (!userId) return { error: "請先登入" };

  const apiKey = String(formData.get("apiKey") ?? "").trim();
  if (!apiKey) return { error: "請輸入 API Key" };
  if (!apiKey.startsWith("sk-") || apiKey.length < 20 || /\s/.test(apiKey)) {
    return { error: "格式不正確，OpenAI API Key 應以 sk- 開頭" };
  }

  const check = await verifyOpenAIKey(apiKey);
  if (!check.ok) return { error: `驗證失敗：${check.message}` };

  await saveApiKey(userId, apiKey);
  revalidateKeyPages();
  return { success: "已驗證並加密儲存，現在可以開始審查合約了" };
}

export async function deleteApiKeyAction() {
  const userId = await getSessionUserId();
  if (!userId) return;
  await deleteApiKey(userId);
  revalidateKeyPages();
}
