import Link from "next/link";
import { Logo } from "@/components/Logo";
import { BRAND } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper-deep/60">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-7 text-ink-soft">
            在簽名之前，先讀懂每一個條款。{BRAND.name}以 AI 協助個人與中小企業，快速辨識合約中的風險。
          </p>
        </div>
        <FooterCol
          title="產品"
          links={[
            ["/upload", "上傳審查"],
            ["/history", "審查紀錄"],
            ["/#features", "功能介紹"],
          ]}
        />
        <FooterCol
          title="帳號"
          links={[
            ["/signup", "註冊"],
            ["/login", "登入"],
            ["/#faq", "常見問題"],
          ]}
        />
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            {BRAND.name} {BRAND.latin} · {BRAND.tagline}
          </p>
          <p>AI 審查結果僅供參考，不構成法律意見；重要合約請諮詢專業律師。</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h3 className="text-xs font-medium tracking-[0.18em] text-muted uppercase">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="text-ink-soft transition hover:text-ink">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
