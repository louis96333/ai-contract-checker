"use client";

import { useActionState, useState } from "react";
import { saveApiKeyAction, type ApiKeyFormState } from "@/app/actions/settings";

export function ApiKeyForm({ hasKey }: { hasKey: boolean }) {
  const [state, action, pending] = useActionState<ApiKeyFormState, FormData>(saveApiKeyAction, undefined);
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium text-ink">{hasKey ? "更換 API Key" : "OpenAI API Key"}</span>
        <div className="relative mt-2">
          <input
            name="apiKey"
            type={show ? "text" : "password"}
            autoComplete="off"
            spellCheck={false}
            placeholder="sk-proj-…"
            required
            className={`input pr-20 font-mono text-sm ${state?.error ? "border-risk-high/60" : ""}`}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute inset-y-0 right-2 my-auto h-8 rounded-lg px-3 text-xs text-ink-soft hover:bg-paper-deep"
          >
            {show ? "隱藏" : "顯示"}
          </button>
        </div>
      </label>

      {state?.error && (
        <p role="alert" className="rounded-xl border border-risk-high/20 bg-risk-high-soft px-4 py-3 text-sm text-risk-high">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p role="status" className="rounded-xl border border-forest/15 bg-forest-soft px-4 py-3 text-sm text-forest">
          {state.success}
        </p>
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-muted">儲存前會先向 OpenAI 驗證這把 Key 是否可用（不會產生費用）。</p>
        <button type="submit" disabled={pending} className="btn-primary shrink-0 px-6">
          {pending ? "驗證中…" : hasKey ? "驗證並更換" : "驗證並儲存"}
        </button>
      </div>
    </form>
  );
}
