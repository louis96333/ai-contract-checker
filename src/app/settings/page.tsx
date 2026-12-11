import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { deleteApiKeyAction } from "@/app/actions/settings";
import { ApiKeyForm } from "@/components/ApiKeyForm";
import { getApiKeyStatus } from "@/lib/api-keys";
import { requireUser } from "@/lib/dal";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "設定" };

export default function SettingsPage() {
  return (
    <main className="container-page flex-1 py-16 lg:py-20">
      <div className="mx-auto max-w-2xl">
        <span className="eyebrow">Settings</span>
        <h1 className="heading-display mt-4 text-4xl">設定</h1>
        <p className="mt-3 leading-7 text-ink-soft">管理你的帳號與 AI 服務金鑰。</p>
        <Suspense fallback={<div className="card mt-10 h-72 animate-pulse" />}>
          <SettingsContent />
        </Suspense>
      </div>
    </main>
  );
}

async function SettingsContent() {
  await connection();
  const user = await requireUser();
  const status = await getApiKeyStatus(user.id);

  return (
    <div className="mt-10 space-y-6">
      <section className="card p-7 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="heading-display text-xl">OpenAI API Key</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-ink-soft">
              審查使用你自己的 OpenAI 帳戶，費用直接由 OpenAI 向你收取。
            </p>
          </div>
          {status.hasKey ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-soft px-3 py-1 text-xs font-medium text-forest">
              <span className="h-1.5 w-1.5 rounded-full bg-forest" />
              已設定
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-risk-medium-soft px-3 py-1 text-xs font-medium text-risk-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-risk-medium" />
              尚未設定
            </span>
          )}
        </div>

        {status.hasKey && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-paper/60 px-5 py-4">
            <div>
              <p className="font-mono text-sm text-ink">sk-••••••••••••{status.last4}</p>
              <p className="mt-1 text-xs text-muted">更新於 {formatDateTime(status.updatedAt)}</p>
            </div>
            <form action={deleteApiKeyAction}>
              <button className="btn border border-risk-high/25 px-4 py-1.5 text-risk-high hover:bg-risk-high-soft">
                移除 Key
              </button>
            </form>
          </div>
        )}

        <div className="mt-6 border-t border-line pt-6">
          <ApiKeyForm hasKey={status.hasKey} />
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-paper-deep/50 p-7 text-sm leading-7 text-ink-soft sm:p-8">
        <h3 className="font-serif text-base font-semibold text-ink">如何取得 API Key？</h3>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          <li>
            登入{" "}
            <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="link text-ink">
              OpenAI Platform → API keys
            </a>
          </li>
          <li>點選「Create new secret key」，複製以 sk- 開頭的金鑰</li>
          <li>確認帳戶已設定付款方式或有可用額度，再貼到上方儲存</li>
        </ol>
        <h3 className="mt-6 font-serif text-base font-semibold text-ink">我們如何保護你的 Key</h3>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>以 AES-256-GCM 加密後儲存，資料庫中沒有明碼</li>
          <li>只在伺服器呼叫 OpenAI 時解密使用，永遠不會傳回瀏覽器</li>
          <li>隨時可以移除；建議在 OpenAI 後台為這把 Key 設定用量上限</li>
        </ul>
      </section>

      <section className="card p-7 sm:p-8">
        <h2 className="heading-display text-xl">帳號</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-[6rem_1fr]">
          <dt className="text-muted">Email</dt>
          <dd className="text-ink">{user.email}</dd>
          <dt className="text-muted">名稱</dt>
          <dd className="text-ink">{user.name || "—"}</dd>
        </dl>
      </section>
    </div>
  );
}
