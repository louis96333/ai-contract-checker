"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container-page flex flex-1 flex-col items-center justify-center py-24 text-center">
      <span className="eyebrow">Error</span>
      <h1 className="heading-display mt-4 text-2xl">發生了一點問題</h1>
      <p className="mt-2 text-ink-soft">暫時無法載入資料，請稍後再試一次。</p>
      <button onClick={() => retry()} className="btn-primary mt-8">
        重試
      </button>
    </main>
  );
}
