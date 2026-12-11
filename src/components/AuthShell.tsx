import { Seal } from "@/components/Logo";

/** 登入 / 註冊頁的雙欄版型 */
export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="container-page grid flex-1 items-center gap-16 py-16 lg:grid-cols-2 lg:py-24">
      <section className="hidden lg:block">
        <div className="relative max-w-md">
          <Seal className="h-14 w-14 text-2xl" />
          <p className="heading-display mt-10 text-4xl leading-[1.35]">
            「合約裡最昂貴的，
            <br />
            往往是你沒讀懂的那一句。」
          </p>
          <ul className="mt-10 space-y-4 border-t border-line pt-8 text-ink-soft">
            {["逐條找出風險，依嚴重程度排序", "附原文引用與可直接替換的條文", "合約與報告只有你看得到"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-forest-soft text-[11px] text-forest">✓</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-md">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="heading-display mt-4 text-4xl">{title}</h1>
        <p className="mt-3 text-ink-soft">{subtitle}</p>
        <div className="card mt-10 p-7 sm:p-8">{children}</div>
      </section>
    </main>
  );
}
