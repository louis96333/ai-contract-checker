"use client";

import { useState } from "react";
import { RiskBadge, SEVERITY_TONE } from "@/components/RiskBadge";
import {
  CATEGORY_LABEL,
  SEVERITIES,
  SEVERITY_LABEL,
  type RiskCategory,
  type RiskItem,
  type Severity,
} from "@/lib/review-types";

type Filter<T> = T | "all";

export function RiskList({ risks }: { risks: RiskItem[] }) {
  const [severity, setSeverity] = useState<Filter<Severity>>("all");
  const [category, setCategory] = useState<Filter<RiskCategory>>("all");

  if (risks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line-strong px-6 py-10 text-center text-ink-soft">
        未發現明顯的風險條款。
      </div>
    );
  }

  const categories = [...new Set(risks.map((r) => r.category))];
  const shown = risks.filter(
    (r) => (severity === "all" || r.severity === severity) && (category === "all" || r.category === category),
  );

  const tab = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm transition disabled:opacity-30 ${
      active ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-deep hover:text-ink"
    }`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        <button className={tab(severity === "all")} onClick={() => setSeverity("all")}>
          全部 <span className="tabular-nums opacity-60">{risks.length}</span>
        </button>
        {SEVERITIES.map((s) => {
          const n = risks.filter((r) => r.severity === s).length;
          return (
            <button key={s} className={tab(severity === s)} onClick={() => setSeverity(s)} disabled={n === 0}>
              {SEVERITY_LABEL[s]}風險 <span className="tabular-nums opacity-60">{n}</span>
            </button>
          );
        })}
        {categories.length > 1 && (
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Filter<RiskCategory>)}
            aria-label="依分類篩選"
            className="ml-auto rounded-full border border-line-strong bg-card px-3.5 py-1.5 text-sm text-ink-soft outline-none focus:border-forest"
          >
            <option value="all">所有分類</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        )}
      </div>

      <ol className="mt-6 space-y-4">
        {shown.map((risk) => {
          const no = risks.indexOf(risk) + 1;
          return (
            <li
              key={no}
              className={`overflow-hidden rounded-2xl border border-line border-l-[3px] bg-card ${SEVERITY_TONE[risk.severity].bar}`}
            >
              <div className="flex flex-wrap items-center gap-2.5 px-6 pt-5">
                <span className="font-mono text-xs text-muted">#{String(no).padStart(2, "0")}</span>
                <RiskBadge level={risk.severity} />
                <span className="rounded-full bg-paper-deep px-2.5 py-1 text-xs text-ink-soft">
                  {CATEGORY_LABEL[risk.category]}
                </span>
                {risk.clauseRef && <span className="ml-auto text-xs text-muted">{risk.clauseRef}</span>}
              </div>

              <div className="space-y-4 px-6 pt-4 pb-6">
                {risk.excerpt && (
                  <blockquote className="border-l-2 border-line-strong pl-4 font-serif text-[15px] leading-7 text-ink-soft">
                    「{risk.excerpt}」
                  </blockquote>
                )}
                <dl className="grid gap-3 text-[15px] leading-7 sm:grid-cols-[4.5rem_1fr]">
                  <dt className="text-sm font-medium text-muted sm:pt-0.5">問題</dt>
                  <dd className="text-ink">{risk.issue}</dd>
                  {risk.impact && (
                    <>
                      <dt className="text-sm font-medium text-muted sm:pt-0.5">影響</dt>
                      <dd className="text-ink-soft">{risk.impact}</dd>
                    </>
                  )}
                </dl>
                <div className="rounded-xl bg-forest-soft px-5 py-4">
                  <p className="text-xs font-semibold tracking-[0.14em] text-forest uppercase">修改建議</p>
                  <p className="mt-1.5 text-[15px] leading-7 text-forest-deep">{risk.suggestion}</p>
                </div>
              </div>
            </li>
          );
        })}
        {shown.length === 0 && <p className="py-6 text-center text-sm text-muted">沒有符合篩選條件的風險。</p>}
      </ol>
    </div>
  );
}
