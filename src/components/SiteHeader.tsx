import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/Logo";
import { getCurrentUser } from "@/lib/dal";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-8">
        <Logo />
        <Suspense fallback={<div className="ml-auto h-9 w-48" />}>
          <UserNav />
        </Suspense>
      </div>
    </header>
  );
}

// 讀 cookie 屬於 runtime 資料，放在 Suspense 裡，不擋住頁面其他部分
async function UserNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <nav className="hidden items-center gap-1 text-sm md:flex">
          <Link href="/#features" className="btn-ghost px-3 py-1.5">
            功能
          </Link>
          <Link href="/#how" className="btn-ghost px-3 py-1.5">
            使用方式
          </Link>
          <Link href="/#faq" className="btn-ghost px-3 py-1.5">
            常見問題
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/login" className="btn-ghost px-4 py-2">
            登入
          </Link>
          <Link href="/signup" className="btn-primary px-4 py-2">
            免費註冊
          </Link>
        </div>
      </>
    );
  }

  const initial = (user.name || user.email).trim().charAt(0).toUpperCase();

  return (
    <>
      <nav className="flex items-center gap-1 text-sm">
        <Link href="/upload" className="btn-ghost px-3 py-1.5">
          上傳審查
        </Link>
        <Link href="/history" className="btn-ghost px-3 py-1.5">
          審查紀錄
        </Link>
        <Link href="/settings" className="btn-ghost px-3 py-1.5">
          設定
        </Link>
      </nav>
      <div className="ml-auto flex items-center gap-3">
        <div className="hidden items-center gap-2.5 sm:flex" title={user.email}>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brass-soft font-serif text-sm font-semibold text-brass">
            {initial}
          </span>
          <span className="max-w-40 truncate text-sm text-ink-soft">{user.name || user.email}</span>
        </div>
        <form action={logout}>
          <button className="btn-secondary px-4 py-1.5">登出</button>
        </form>
      </div>
    </>
  );
}
