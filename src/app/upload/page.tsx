import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Uploader } from "@/components/Uploader";
import { getApiKeyStatus } from "@/lib/api-keys";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "上傳審查" };

export default function UploadPage() {
  return (
    <main className="container-page flex-1 py-16 lg:py-20">
      <div className="mx-auto max-w-2xl">
        <span className="eyebrow">New Review</span>
        <h1 className="heading-display mt-4 text-4xl">上傳一份合約</h1>
        <p className="mt-3 leading-7 text-ink-soft">AI 會站在簽署方的立場逐條審查，找出風險條款並提供修改建議。</p>
        <Suspense fallback={<div className="card mt-10 h-80 animate-pulse" />}>
          <UploadGate />
        </Suspense>
      </div>
    </main>
  );
}

// BYOK：還沒設定 API Key 時，引導使用者先去設定
async function UploadGate() {
  await connection();
  const user = await requireUser();
  const status = await getApiKeyStatus(user.id);

  if (status.hasKey) return <Uploader />;

  return (
    <div className="card mt-10 overflow-hidden">
      <div className="border-b border-line bg-brass-soft/60 px-7 py-4 text-sm text-ink-soft">
        <span className="font-medium text-brass">最後一步</span>　開始審查前，需要先設定你的 OpenAI API Key
      </div>
      <div className="flex flex-col items-start gap-6 p-7 sm:flex-row sm:items-center sm:p-8">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line bg-paper font-mono text-lg text-brass">
          sk-
        </span>
        <div className="flex-1">
          <h2 className="heading-display text-xl">使用你自己的 API Key</h2>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            審查費用直接由你的 OpenAI 帳戶支付，金鑰會加密儲存，只在伺服器端使用。
          </p>
        </div>
        <Link href="/settings" className="btn-primary shrink-0">
          前往設定
        </Link>
      </div>
    </div>
  );
}
