import { SEVERITY_LABEL, type Severity } from "@/lib/review-types";

export const SEVERITY_TONE: Record<Severity, { text: string; soft: string; dot: string; bar: string }> = {
  high: { text: "text-risk-high", soft: "bg-risk-high-soft", dot: "bg-risk-high", bar: "border-l-risk-high" },
  medium: { text: "text-risk-medium", soft: "bg-risk-medium-soft", dot: "bg-risk-medium", bar: "border-l-risk-medium" },
  low: { text: "text-risk-low", soft: "bg-risk-low-soft", dot: "bg-risk-low", bar: "border-l-risk-low" },
};

export function RiskBadge({ level, suffix = "風險" }: { level: Severity; suffix?: string }) {
  const t = SEVERITY_TONE[level];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${t.soft} ${t.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />
      {SEVERITY_LABEL[level]}
      {suffix}
    </span>
  );
}

export function RiskCountPills({ counts }: { counts: Record<Severity, number> }) {
  return (
    <div className="flex items-center gap-3 text-xs text-muted tabular-nums">
      {(["high", "medium", "low"] as const).map((s) => (
        <span key={s} className="inline-flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${SEVERITY_TONE[s].dot}`} />
          {SEVERITY_LABEL[s]} {counts[s]}
        </span>
      ))}
    </div>
  );
}
