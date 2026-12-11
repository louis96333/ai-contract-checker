import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// AES-256-GCM：同時提供加密與完整性驗證（密文被竄改時解密會失敗）
const ALGO = "aes-256-gcm";

export type EncryptedSecret = { ciphertext: string; iv: string; tag: string };

function getKey() {
  const raw = process.env.API_KEY_ENCRYPTION_SECRET;
  if (!raw) throw new Error("缺少環境變數 API_KEY_ENCRYPTION_SECRET");
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) throw new Error("API_KEY_ENCRYPTION_SECRET 必須是 32 bytes 的 base64 字串");
  return key;
}

export function encryptSecret(plain: string): EncryptedSecret {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGO, getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return {
    ciphertext: ciphertext.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
  };
}

export function decryptSecret(secret: EncryptedSecret): string {
  const decipher = createDecipheriv(ALGO, getKey(), Buffer.from(secret.iv, "base64"));
  decipher.setAuthTag(Buffer.from(secret.tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(secret.ciphertext, "base64")), decipher.final()]).toString("utf8");
}
