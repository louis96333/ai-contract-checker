/** Landing hero 用的「審查報告」示意圖（純裝飾，使用範例資料） */
export function ReportPreview() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[520px] select-none">
      {/* 背後的合約紙張 */}
      <div className="absolute -top-6 -left-6 h-full w-full rotate-[-4deg] rounded-2xl border border-line bg-card/70 p-8 shadow-card">
        <div className="space-y-3 opacity-60">
          <div className="h-2.5 w-2/5 rounded-full bg-line-strong" />
          {[92, 84, 96, 70, 88, 60, 90, 78].map((w, i) => (
            <div key={i} className="h-1.5 rounded-full bg-line" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>

      {/* 主報告卡 */}
      <div className="relative rounded-2xl border border-line bg-card shadow-float">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Review Report</p>
            <p className="mt-0.5 font-serif text-[15px] font-semibold">軟體開發委託契約書.pdf</p>
          </div>
          <span className="rounded-full bg-risk-high-soft px-2.5 py-1 text-[11px] font-medium text-risk-high">
            整體高風險
          </span>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div className="rounded-xl border border-line bg-paper/60 p-4">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-mono text-muted">#01</span>
              <span className="rounded-full bg-risk-high-soft px-2 py-0.5 font-medium text-risk-high">高</span>
              <span className="rounded-full bg-paper-deep px-2 py-0.5 text-ink-soft">責任與賠償</span>
              <span className="ml-auto text-muted">第 5 條</span>
            </div>
            <p className="mt-3 border-l-2 border-risk-high/40 pl-3 font-serif text-[13px] leading-6 text-ink-soft">
              逾期交付者，每日按總價
              <mark className="rounded bg-risk-high-soft px-0.5 text-risk-high">10% 計付違約金，且不設上限</mark>。
            </p>
            <div className="mt-3 rounded-lg bg-forest-soft px-3 py-2.5 text-[12px] leading-5 text-forest">
              <span className="font-semibold">建議改為：</span>
              按逾期部分價金每日 0.1% 計付，累計以總價 10% 為上限。
            </div>
          </div>

          {[
            ["高", "期間與終止", "甲方得隨時口頭終止，已完成部分無須付款", "high"],
            ["中", "爭議解決", "管轄法院僅約定於甲方所在地", "medium"],
          ].map(([lv, cat, text, tone]) => (
            <div key={cat} className="flex items-center gap-3 rounded-lg px-1 text-[12px]">
              <span
                className={`rounded-full px-2 py-0.5 font-medium ${
                  tone === "high" ? "bg-risk-high-soft text-risk-high" : "bg-risk-medium-soft text-risk-medium"
                }`}
              >
                {lv}
              </span>
              <span className="w-20 shrink-0 text-muted">{cat}</span>
              <span className="truncate text-ink-soft">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 浮動統計卡 */}
      <div className="absolute -right-4 -bottom-8 hidden rounded-xl border border-line bg-card px-5 py-4 shadow-float sm:block">
        <p className="text-[11px] tracking-[0.16em] text-muted uppercase">Risks found</p>
        <div className="mt-2 flex items-end gap-4">
          <Stat n={6} label="高" tone="text-risk-high" />
          <Stat n={3} label="中" tone="text-risk-medium" />
          <Stat n={0} label="低" tone="text-risk-low" />
        </div>
      </div>
    </div>
  );
}

function Stat({ n, label, tone }: { n: number; label: string; tone: string }) {
  return (
    <div className="text-center">
      <div className={`font-serif text-2xl leading-none font-semibold ${tone}`}>{n}</div>
      <div className="mt-1 text-[11px] text-muted">{label}</div>
    </div>
  );
}
