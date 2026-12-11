import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-page flex flex-1 flex-col items-center justify-center py-24 text-center">
      <p className="font-serif text-7xl font-semibold text-line-strong">404</p>
      <h1 className="heading-display mt-6 text-2xl">找不到這個頁面或審查紀錄</h1>
      <p className="mt-2 text-ink-soft">它可能已被移除，或不屬於你的帳號。</p>
      <Link href="/history" className="btn-secondary mt-8">
        回到審查紀錄
      </Link>
    </main>
  );
}
