"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type AuthFormState } from "@/app/actions/auth";

type Mode = "login" | "signup";

export function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    mode === "login" ? login : signup,
    undefined,
  );
  const e = state?.errors;
  const isSignup = mode === "signup";

  return (
    <form action={action} className="space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}

      {isSignup && (
        <Field label="名稱（選填）" name="name" autoComplete="name" defaultValue={state?.values?.name} />
      )}
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state?.values?.email}
        error={e?.email}
      />
      <Field
        label="密碼"
        name="password"
        type="password"
        autoComplete={isSignup ? "new-password" : "current-password"}
        required
        error={e?.password}
        hint={isSignup ? "至少 8 個字元，需包含英文字母與數字" : undefined}
      />
      {isSignup && (
        <Field
          label="確認密碼"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          error={e?.confirm}
        />
      )}

      {e?.form && (
        <p role="alert" className="rounded-xl border border-risk-high/20 bg-risk-high-soft px-4 py-3 text-sm text-risk-high">
          {e.form}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-primary w-full py-3"
      >
        {pending ? "處理中…" : isSignup ? "註冊" : "登入"}
      </button>

      <p className="pt-2 text-center text-sm text-ink-soft">
        {isSignup ? "已經有帳號？" : "還沒有帳號？"}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="link ml-1 font-medium text-ink"
        >
          {isSignup ? "登入" : "註冊新帳號"}
        </Link>
      </p>
    </form>
  );
}

function Field({
  label,
  error,
  hint,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input
        {...props}
        aria-invalid={!!error}
        className={`input mt-2 ${error ? "border-risk-high/60 focus:border-risk-high focus:ring-risk-high/10" : ""}`}
      />
      {error ? (
        <span className="mt-1.5 block text-xs text-risk-high">{error}</span>
      ) : (
        hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>
      )}
    </label>
  );
}
