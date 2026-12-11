import { RiskBadge } from "@/components/RiskBadge";
import { RiskList } from "@/components/RiskList";
import { formatDateTime, formatSize } from "@/lib/format";
import type { ReviewDetail } from "@/lib/review-types";

export function ReviewReport({ review }: { review: ReviewDetail }) {
  const r = review.result;
  const c = review.riskCounts;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
      {/* 主欄 */}
      <div className="min-w-0 space-y-8">
        <header>
          <span className="eyebrow">Review Report</span>
          <h1 className="heading-display mt-4 text-3xl leading-tight break-words sm:text-[2.5rem]">{review.fileName}</h1>
          <p className="mt-3 text-sm text-muted">
            {formatDateTime(review.createdAt)} · {review.fileType.toUpperCase()} · {formatSize(review.fileSize)}
          </p>
        </header>

        <section className="card p-7 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="heading-display text-lg">摘要</h2>
            <RiskBadge level={review.overallRisk} suffix="風險" />
          </div>
          <p className="mt-4 text-[16px] leading-8 text-ink-soft">{r.summary}</p>
          {r.parties.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
              {r.parties.map((p, i) => (
                <span key={i} className="rounded-full bg-paper-deep px-3 py-1 text-sm text-ink-soft">
                  {p}
                </span>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="heading-display mb-5 text-2xl">風險清單</h2>
          <RiskList risks={r.risks} />
        </section>

        {r.missingClauses.length > 0 && (
          <section className="card p-7 sm:p-8">
            <h2 className="heading-display text-lg">建議補充的條款</h2>
            <ul className="mt-4 space-y-3">
              {r.missingClauses.map((m, i) => (
                <li key={i} className="flex gap-3 text-[15px] leading-7 text-ink-soft">
                  <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-brass" />
                  {m}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* 側欄 */}
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <div className="card p-6">
          <p className="text-xs tracking-[0.16em] text-muted uppercase">風險統計</p>
          <div className="mt-4 grid grid-cols-3 divide-x divide-line text-center">
            <Count n={c.high} label="高" tone="text-risk-high" />
            <Count n={c.medium} label="中" tone="text-risk-medium" />
            <Count n={c.low} label="低" tone="text-risk-low" />
          </div>
          <a href={review.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary mt-6 w-full">
            開啟原始檔案
            <span aria-hidden>↗</span>
          </a>
        </div>

        {r.keyTerms.length > 0 && (
          <div className="card p-6">
            <p className="text-xs tracking-[0.16em] text-muted uppercase">重要條件</p>
            <dl className="mt-4 space-y-4">
              {r.keyTerms.map((t, i) => (
                <div key={i}>
                  <dt className="text-xs font-medium text-muted">{t.term}</dt>
                  <dd className="mt-0.5 text-sm leading-6 text-ink">{t.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <p className="px-1 text-xs leading-5 text-muted">
          AI 審查結果僅供參考，不構成法律意見。
        </p>
      </aside>
    </div>
  );
}

function Count({ n, label, tone }: { n: number; label: string; tone: string }) {
  return (
    <div>
      <div className={`font-serif text-3xl font-semibold tabular-nums ${tone}`}>{n}</div>
      <div className="mt-1 text-xs text-muted">{label}風險</div>
    </div>
  );
}
