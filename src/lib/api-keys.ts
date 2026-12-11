import "server-only";
import OpenAI from "openai";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

export type ApiKeyStatus = { hasKey: false } | { hasKey: true; last4: string; updatedAt: string };

export async function getApiKeyStatus(userId: string): Promise<ApiKeyStatus> {
  await connectDB();
  const user = await User.findById(userId).select("+openaiKey").lean();
  const k = user?.openaiKey;
  if (!k) return { hasKey: false };
  return { hasKey: true, last4: k.last4, updatedAt: new Date(k.updatedAt).toISOString() };
}

/** 取出解密後的 API Key，只在伺服器端呼叫 OpenAI 時使用，絕不回傳給前端 */
export async function getDecryptedApiKey(userId: string): Promise<string | null> {
  await connectDB();
  const user = await User.findById(userId).select("+openaiKey").lean();
  const k = user?.openaiKey;
  if (!k) return null;
  try {
    return decryptSecret(k);
  } catch {
    // 主金鑰被更換或資料損毀：視同未設定，請使用者重新輸入
    return null;
  }
}

export async function saveApiKey(userId: string, apiKey: string) {
  await connectDB();
  await User.updateOne(
    { _id: userId },
    { $set: { openaiKey: { ...encryptSecret(apiKey), last4: apiKey.slice(-4), updatedAt: new Date() } } },
  );
}

export async function deleteApiKey(userId: string) {
  await connectDB();
  await User.updateOne({ _id: userId }, { $set: { openaiKey: null } });
}

/** 向 OpenAI 驗證金鑰是否可用（列出模型不消耗 token） */
export async function verifyOpenAIKey(apiKey: string): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    await new OpenAI({ apiKey, maxRetries: 0, timeout: 15_000 }).models.list();
    return { ok: true };
  } catch (err) {
    return { ok: false, message: describeOpenAIError(err) };
  }
}

/** 把 OpenAI 的錯誤轉成給使用者看的訊息 */
export function describeOpenAIError(err: unknown): string {
  if (err instanceof OpenAI.AuthenticationError) return "API Key 無效或已被撤銷，請到設定頁更新";
  if (err instanceof OpenAI.PermissionDeniedError) return "這把 API Key 沒有足夠的權限，請確認 Key 的權限設定";
  if (err instanceof OpenAI.RateLimitError) {
    const code = (err.error as { code?: string } | undefined)?.code;
    return code === "insufficient_quota"
      ? "OpenAI 帳戶額度不足，請到 OpenAI 後台儲值或確認付款方式"
      : "請求太頻繁，請稍後再試";
  }
  if (err instanceof OpenAI.NotFoundError) return "你的 OpenAI 帳戶目前無法使用審查服務，請確認帳戶狀態";
  if (err instanceof OpenAI.APIConnectionError) return "無法連線到 OpenAI，請稍後再試";
  // 不轉述 OpenAI 原始訊息（可能包含模型名稱等內部資訊），完整錯誤只記在伺服器 log
  if (err instanceof OpenAI.APIError) return `OpenAI 服務暫時發生錯誤（${err.status ?? "未知"}），請稍後再試`;
  return err instanceof Error ? err.message : "未知錯誤";
}
