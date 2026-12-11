"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatSize } from "@/lib/format";

const ACCEPT = ".pdf,.docx,.txt";
const MAX_SIZE = 4 * 1024 * 1024;

// 審查約需 30–60 秒，依經過時間顯示目前大概的階段
const STAGES = [
  { at: 0, label: "上傳並讀取檔案" },
  { at: 4, label: "AI 逐條閱讀合約" },
  { at: 20, label: "評估風險與嚴重程度" },
  { at: 40, label: "撰寫修改建議" },
];

export function Uploader() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const started = Date.now();
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 500);
    return () => clearInterval(t);
  }, [loading]);

  function pick(f: File | undefined | null) {
    setError(null);
    if (!f) return;
    if (!/\.(pdf|docx|txt)$/i.test(f.name)) return setError("只支援 PDF、Word（.docx）或純文字（.txt）檔案");
    if (f.size > MAX_SIZE) return setError("檔案不可超過 4MB");
    setFile(f);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setElapsed(0);
    setLoading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/reviews", { method: "POST", body });
      if (res.status === 401) return router.push("/login?next=/upload");
      const json = await res.json();
      // Key 在別處被移除：重新整理讓頁面顯示設定提示
      if (json.code === "NO_API_KEY") return router.refresh();
      if (!res.ok) throw new Error(json.error ?? "審查失敗");
      router.push(`/reviews/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "審查失敗");
      setLoading(false);
    }
  }

  const stage = STAGES.findLastIndex((s) => elapsed >= s.at);

  return (
    <>
        <form onSubmit={handleSubmit} className="card mt-10 p-3">
          {loading ? (
            <div className="rounded-xl bg-paper/60 px-8 py-12">
              <div className="flex items-center gap-3">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-forest/50" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-forest" />
                </span>
                <p className="font-serif text-lg font-semibold">正在審查 {file?.name}</p>
                <span className="ml-auto font-mono text-sm text-muted tabular-nums">{elapsed}s</span>
              </div>
              <ol className="mt-8 space-y-4">
                {STAGES.map((s, i) => (
                  <li key={s.label} className="flex items-center gap-3 text-sm">
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-full border text-[10px] transition ${
                        i < stage
                          ? "border-forest bg-forest text-paper"
                          : i === stage
                            ? "border-forest text-forest"
                            : "border-line-strong text-transparent"
                      }`}
                    >
                      {i < stage ? "✓" : "•"}
                    </span>
                    <span className={i <= stage ? "text-ink" : "text-muted"}>{s.label}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-8 text-xs text-muted">通常需要 30–60 秒，請不要關閉這個頁面。</p>
            </div>
          ) : (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pick(e.dataTransfer.files[0]);
              }}
              className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed px-8 py-16 text-center transition ${
                dragging ? "border-forest bg-forest-soft/60" : "border-line-strong bg-paper/50 hover:border-ink/30 hover:bg-paper"
              }`}
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-card shadow-card transition group-hover:-translate-y-0.5">
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-forest" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" strokeLinejoin="round" />
                  <path d="M14 3v5h5M9 13h6M9 17h4" strokeLinecap="round" />
                </svg>
              </span>
              {file ? (
                <>
                  <span className="mt-5 font-serif text-lg font-semibold break-all text-ink">{file.name}</span>
                  <span className="mt-1 text-sm text-muted">{formatSize(file.size)} · 點擊更換檔案</span>
                </>
              ) : (
                <>
                  <span className="mt-5 font-serif text-lg font-semibold text-ink">拖曳檔案到這裡，或點擊選擇</span>
                  <span className="mt-1 text-sm text-muted">PDF · Word (.docx) · TXT，4MB 以內</span>
                </>
              )}
              <input type="file" accept={ACCEPT} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
          )}

          {!loading && (
            <div className="flex items-center justify-between gap-4 px-3 pt-4 pb-2">
              <p className="text-xs text-muted">檔案只綁定你的帳號，其他人無法存取。</p>
              <button type="submit" disabled={!file} className="btn-primary px-6">
                開始審查
              </button>
            </div>
          )}
        </form>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-risk-high/20 bg-risk-high-soft px-4 py-3 text-sm text-risk-high">
            {error}
          </p>
        )}
    </>
  );
}
