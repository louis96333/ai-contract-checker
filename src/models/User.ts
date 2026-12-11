import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const EncryptedKeySchema = new Schema(
  {
    ciphertext: { type: String, required: true },
    iv: { type: String, required: true },
    tag: { type: String, required: true },
    // 只用於畫面顯示（例如 sk-…abcd），不足以還原金鑰
    last4: { type: String, required: true },
    updatedAt: { type: Date, required: true },
  },
  { _id: false },
);

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // 只存 bcrypt 雜湊，永遠不存明碼；預設查詢不帶出
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, trim: true, default: "" },
    // BYOK：使用者自己的 OpenAI API Key（AES-256-GCM 加密），預設查詢不帶出
    openaiKey: { type: EncryptedKeySchema, default: null, select: false },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

export const User: Model<UserDoc> = (models.User as Model<UserDoc>) || model<UserDoc>("User", UserSchema);
