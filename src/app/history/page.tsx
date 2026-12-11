import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { RiskBadge, RiskCountPills } from "@/components/RiskBadge";
import { requireUser } from "@/lib/dal";
import { formatDateTime, formatSize } from "@/lib/format";
import { listReviews } from "@/lib/reviews-repo";

export const metadata: Metadata = { title: "審查紀錄" };

export default function HistoryPage({ searchParams }: PageProps<"/history">) {
  return (
    <main className="container-page flex-1 py-16 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="eyebrow">History</span>
          <h1 className="heading-display mt-4 text-4xl">審查紀錄</h1>
        </div>
        <Link href="/upload" className="btn-primary">
          <span aria-hidden className="text-lg leading-none">+</span> 新的審查
        </Link>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <HistoryList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function HistoryList({ searchParams }: { searchParams: PageProps<"/history">["searchParams"] }) {
  const sp = await searchParams;
  const page = Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1;
  await connection();
  const user = await requireUser();
  const { items, total, totalPages } = await listReviews(user.id, page);

  if (total === 0) {
    return (
      <div className="card mt-10 flex flex-col items-center px-8 py-20 text-center">
        <p className="heading-display text-xl">還沒有任何審查紀錄</p>
        <p className="mt-2 text-ink-soft">上傳第一份合約，一分鐘後就能看到結果。</p>
        <Link href="/upload" className="btn-primary mt-8">
          上傳合約
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-3 text-sm text-muted">共 {total} 份合約</p>
      <ul className="card mt-8 divide-y divide-line overflow-hidden">
        {items.map((it) => (
          <li key={it.id}>
            <Link
              href={`/reviews/${it.id}`}
              className="group grid items-center gap-x-6 gap-y-3 px-6 py-5 transition hover:bg-paper/70 sm:grid-cols-[auto_1fr_auto_auto]"
            >
              <span className="hidden h-11 w-11 place-items-center rounded-xl border border-line bg-paper font-mono text-[10px] font-medium text-ink-soft sm:grid">
                {it.fileType.toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate font-serif text-[17px] font-semibold text-ink group-hover:text-forest">
                  {it.fileName}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {formatDateTime(it.createdAt)} · {formatSize(it.fileSize)}
                </p>
              </div>
              <RiskCountPills counts={it.riskCounts} />
              <div className="flex items-center gap-4">
                <RiskBadge level={it.overallRisk} />
                <span aria-hidden className="text-muted transition group-hover:translate-x-0.5 group-hover:text-ink">
                  →
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {totalPages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-2 text-sm">
          <PageLink page={page - 1} disabled={page <= 1}>
            ← 上一頁
          </PageLink>
          <span className="px-4 text-muted tabular-nums">
            {page} / {totalPages}
          </span>
          <PageLink page={page + 1} disabled={page >= totalPages}>
            下一頁 →
          </PageLink>
        </nav>
      )}
    </>
  );
}

function PageLink({ page, disabled, children }: { page: number; disabled: boolean; children: React.ReactNode }) {
  if (disabled) return <span className="btn-secondary pointer-events-none opacity-40">{children}</span>;
  return (
    <Link href={`/history?page=${page}`} className="btn-secondary">
      {children}
    </Link>
  );
}

function ListSkeleton() {
  return (
    <div className="card mt-10 divide-y divide-line">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-6 px-6 py-6">
          <div className="h-11 w-11 animate-pulse rounded-xl bg-paper-deep" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 animate-pulse rounded bg-paper-deep" />
            <div className="h-3 w-1/5 animate-pulse rounded bg-paper-deep" />
          </div>
        </div>
      ))}
    </div>
  );
}
