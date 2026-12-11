import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";

export const metadata: Metadata = { title: "註冊" };

export default function SignupPage() {
  return (
    <AuthShell eyebrow="Get started" title="建立你的帳號" subtitle="免費註冊。登入後貼上你的 OpenAI API Key，就能開始審查。">
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
