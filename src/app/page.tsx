import Link from "next/link";
import { ReportPreview } from "@/components/landing/ReportPreview";
import { BRAND } from "@/lib/brand";
import { CATEGORY_LABEL, RISK_CATEGORIES } from "@/lib/review-types";

const CONTRACT_TYPES = ["租賃契約", "勞動契約", "委託開發", "保密協議 NDA", "買賣契約", "授權合約", "服務合約", "合作備忘錄"];

const STEPS = [
  { title: "設定金鑰、上傳合約", body: "貼上你自己的 OpenAI API Key（加密儲存），再拖曳 PDF、Word 或純文字檔，單檔 4MB 以內。" },
  { title: "AI 逐條審查", body: "站在簽署方的立場逐條閱讀，判斷不利、不對等或模糊的約定，約 30–60 秒完成。" },
  { title: "取得修改建議", body: "依嚴重程度排序的風險清單，附原文引用與可直接替換的條文，帶著去談判。" },
];

const FAQ = [
  {
    q: "支援哪些檔案格式？",
    a: "支援 PDF、Word（.docx）與純文字（.txt），單檔 4MB 以內。舊版 .doc 請先在 Word 另存為 .docx。PDF 會連同版面一起分析，掃描檔也能讀取。",
  },
  {
    q: "我上傳的合約誰看得到？",
    a: "只有你自己。每一份合約與審查結果都綁定在你的帳號，其他會員無法查詢或下載；原始檔透過權限驗證後才會提供，不會公開檔案網址。",
  },
  {
    q: "為什麼需要自己的 OpenAI API Key？要付費嗎？",
    a: `${BRAND.name}採用 BYOK（Bring Your Own Key）模式：服務本身免費，AI 審查直接使用你自己的 OpenAI 帳戶，費用由 OpenAI 依實際用量向你收取，沒有任何加價。你也能在 OpenAI 後台完整掌握用量並設定上限。`,
  },
  {
    q: "我的 API Key 安全嗎？",
    a: "金鑰以 AES-256-GCM 加密後儲存，只在伺服器呼叫 OpenAI 時解密使用，永遠不會傳回瀏覽器；畫面上只會顯示最後四碼。你可以隨時在設定頁更換或移除。",
  },
  {
    q: "審查結果可以取代律師嗎？",
    a: `不行。${BRAND.name}的定位是幫你在第一時間找出值得注意的條款、整理談判重點。涉及重大金額或權利義務的合約，仍建議交由專業律師確認。`,
  },
  {
    q: "審查是站在哪一方的立場？",
    a: "預設站在「簽署方」的立場，找出對你不利或權利義務不對等的條款。",
  },
];

export default function LandingPage() {
  return (
    <main>
      {/* ───── Hero ───── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--color-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-line)_1px,transparent_1px)] [background-size:72px_72px] opacity-40 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-brass/15 blur-3xl"
        />

        <div className="container-page relative grid items-center gap-16 pt-20 pb-28 lg:grid-cols-[1.05fr_1fr] lg:pt-28 lg:pb-36">
          <div className="min-w-0 animate-rise">
            <span className="eyebrow">AI Contract Review</span>
            <h1 className="heading-display mt-6 text-[44px] leading-[1.15] sm:text-6xl sm:leading-[1.12]">
              簽名之前，
              <br />
              先讀懂<span className="relative text-forest sm:whitespace-nowrap">
                每一個條款
                <svg
                  aria-hidden
                  viewBox="0 0 300 12"
                  className="absolute -bottom-2 left-0 h-3 w-full text-brass/70"
                  preserveAspectRatio="none"
                >
                  <path d="M2 9 C 80 2, 200 2, 298 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
              。
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-8 text-ink-soft">
              上傳合約，AI 在一分鐘內逐條找出風險條款、標示嚴重程度，並寫好可以直接替換的修改條文。讓你在談判桌上，知道該爭取什麼。
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="btn-primary px-7 py-3 text-[15px]">
                免費註冊並開始
                <Arrow />
              </Link>
              <Link href="/login" className="btn-secondary px-7 py-3 text-[15px]">
                已有帳號，登入
              </Link>
            </div>
            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-8">
              <Fact k="約 1 分鐘" v="完成一份審查" />
              <Fact k="8 大類" v="風險分類" />
              <Fact k="3 種" v="PDF · Word · TXT" />
            </dl>
          </div>

          <div className="min-w-0 animate-rise [animation-delay:150ms] lg:pl-6">
            <ReportPreview />
          </div>
        </div>
      </section>

      {/* ───── Contract types strip ───── */}
      <section className="border-y border-line bg-card/60">
        <div className="container-page flex flex-wrap items-center gap-x-8 gap-y-3 py-6">
          <span className="text-xs tracking-[0.18em] text-muted uppercase">適用合約</span>
          {CONTRACT_TYPES.map((t) => (
            <span key={t} className="font-serif text-[15px] text-ink-soft">
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* ───── Statement ───── */}
      <section className="container-page py-28 text-center">
        <p className="heading-display mx-auto max-w-3xl text-3xl leading-[1.5] sm:text-4xl sm:leading-[1.5]">
          合約裡最昂貴的，
          <br className="sm:hidden" />
          往往是<span className="text-brass">你沒讀懂的那一句</span>。
        </p>
        <p className="mx-auto mt-6 max-w-xl leading-8 text-ink-soft">
          違約金沒有上限、對方可以隨時終止、成果權利全數讓與——這些條款常藏在密密麻麻的文字裡。{BRAND.name}
          把它們一一找出來，並告訴你該怎麼改。
        </p>
      </section>

      {/* ───── Features (bento) ───── */}
      <section id="features" className="scroll-mt-20 bg-paper-deep/50 py-28">
        <div className="container-page">
          <SectionHead eyebrow="Features" title="不只是找問題，而是給你答案" />

          <div className="mt-16 grid gap-5 md:grid-cols-6">
            <Bento className="md:col-span-4" title="結構化風險清單" body="每一項風險都標示嚴重程度、分類與條號，依高到低排序，可依等級與類別篩選。">
              <div className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-paper/60">
                {[
                  ["高", "high", "履約義務", "第 1 條", "功能範圍可由甲方隨時調整，乙方不得拒絕"],
                  ["高", "high", "智慧財產", "第 4 條", "與本案無關之創作，著作權亦歸甲方所有"],
                  ["中", "medium", "付款與費用", "第 2 條", "驗收「滿意」後 90 日內付款，條件不明確"],
                ].map(([lv, tone, cat, ref, text]) => (
                  <div key={ref} className="flex items-center gap-3 px-4 py-3 text-sm">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        tone === "high" ? "bg-risk-high-soft text-risk-high" : "bg-risk-medium-soft text-risk-medium"
                      }`}
                    >
                      {lv}
                    </span>
                    <span className="hidden w-20 shrink-0 text-xs text-muted sm:block">{cat}</span>
                    <span className="truncate text-ink-soft">{text}</span>
                    <span className="ml-auto shrink-0 text-xs text-muted">{ref}</span>
                  </div>
                ))}
              </div>
            </Bento>

            <Bento className="md:col-span-2" title="逐字引用原文" body="每個風險都附上合約原文，一眼對照，不必在文件裡來回翻找。">
              <blockquote className="mt-6 border-l-2 border-brass pl-4 font-serif text-[15px] leading-7 text-ink-soft">
                「驗收標準由甲方自行決定，甲方得無限次要求修改。」
              </blockquote>
            </Bento>

            <Bento className="md:col-span-3" title="可直接替換的修改條文" body="不只說哪裡有問題，而是寫好建議條文，帶著它就能回去談。">
              <div className="mt-6 space-y-2 font-serif text-[13px] leading-6">
                <p className="rounded-lg bg-risk-high-soft/70 px-3 py-2 text-risk-high line-through decoration-risk-high/40">
                  甲方得隨時以口頭通知終止本合約，已完成部分無須付款。
                </p>
                <p className="rounded-lg bg-forest-soft px-3 py-2 text-forest">
                  甲方如欲提前終止，應於 15 日前以書面通知，並依已完成比例給付報酬。
                </p>
              </div>
            </Bento>

            <Bento className="md:col-span-3" title="八大風險分類" body="從付款到爭議解決，涵蓋合約最常出問題的面向。">
              <div className="mt-6 flex flex-wrap gap-2">
                {RISK_CATEGORIES.map((c) => (
                  <span key={c} className="rounded-full border border-line bg-paper/70 px-3 py-1 text-sm text-ink-soft">
                    {CATEGORY_LABEL[c]}
                  </span>
                ))}
              </div>
            </Bento>

            <Bento className="md:col-span-2" title="缺漏條款提醒" body="比對同類合約常見約定，指出這份合約少了什麼。">
              <ul className="mt-6 space-y-2 text-sm text-ink-soft">
                {["驗收期限與視為驗收機制", "需求變更與追加費用", "責任上限"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                    {t}
                  </li>
                ))}
              </ul>
            </Bento>

            <Bento className="md:col-span-4" title="每一份審查都保存下來" body="所有報告保存在你的審查紀錄，隨時回顧、比較不同版本的合約。">
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {[
                  ["房屋租賃契約.docx", "中"],
                  ["保密協議_v2.pdf", "低"],
                ].map(([f, lv]) => (
                  <div key={f} className="flex items-center justify-between rounded-xl border border-line bg-paper/60 px-4 py-3 text-sm">
                    <span className="truncate text-ink-soft">{f}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        lv === "中" ? "bg-risk-medium-soft text-risk-medium" : "bg-risk-low-soft text-risk-low"
                      }`}
                    >
                      {lv}風險
                    </span>
                  </div>
                ))}
              </div>
            </Bento>
          </div>
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section id="how" className="container-page scroll-mt-20 py-28">
        <SectionHead eyebrow="How it works" title="三個步驟，一分鐘看懂一份合約" />
        <ol className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="bg-card p-8 lg:p-10">
              <span className="font-serif text-5xl font-semibold text-brass/80">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="heading-display mt-8 text-xl">{s.title}</h3>
              <p className="mt-3 leading-7 text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ───── Privacy ───── */}
      <section className="container-page pb-28">
        <div className="relative overflow-hidden rounded-3xl bg-forest px-8 py-16 text-paper sm:px-14 lg:py-20">
          <div aria-hidden className="pointer-events-none absolute -right-20 -bottom-24 h-80 w-80 rounded-full border border-paper/10" />
          <div aria-hidden className="pointer-events-none absolute -right-4 -bottom-8 h-48 w-48 rounded-full border border-paper/10" />
          <div className="relative grid gap-12 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <span className="eyebrow text-brass-soft before:bg-brass-soft/60">Privacy</span>
              <h2 className="mt-5 font-serif text-3xl leading-snug font-semibold sm:text-4xl">
                你的合約，
                <br />
                只屬於你。
              </h2>
            </div>
            <dl className="grid gap-8 sm:grid-cols-3">
              {[
                ["帳號隔離", "每份合約與報告都綁定你的帳號，其他人無法查詢。"],
                ["不公開網址", "原始檔經權限驗證後才提供，不外露儲存位置。"],
                ["金鑰與密碼加密", "API Key 以 AES-256-GCM 加密、密碼以 bcrypt 雜湊，資料庫中沒有明碼。"],
              ].map(([k, v]) => (
                <div key={k} className="border-t border-paper/20 pt-5">
                  <dt className="font-serif text-lg font-semibold">{k}</dt>
                  <dd className="mt-2 text-sm leading-6 text-paper/70">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ───── FAQ ───── */}
      <section id="faq" className="scroll-mt-20 border-t border-line py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <SectionHead eyebrow="FAQ" title="常見問題" align="left" />
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line-strong text-ink-soft transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl leading-8 text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Final CTA ───── */}
      <section className="container-page pb-28">
        <div className="card relative overflow-hidden px-8 py-16 text-center sm:py-20">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-2/3 rounded-full bg-brass/15 blur-3xl" />
          <h2 className="heading-display relative text-3xl sm:text-4xl">下一份合約，先讓 AI 讀一遍。</h2>
          <p className="relative mx-auto mt-4 max-w-md leading-7 text-ink-soft">免費註冊，貼上你的 OpenAI API Key，就能上傳第一份合約。</p>
          <Link href="/signup" className="btn-primary relative mt-10 px-8 py-3 text-[15px]">
            免費註冊並開始
            <Arrow />
          </Link>
        </div>
      </section>
    </main>
  );
}

function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="font-serif text-2xl font-semibold text-ink">{k}</dt>
      <dd className="mt-1 text-sm text-muted">{v}</dd>
    </div>
  );
}

function SectionHead({ eyebrow, title, align = "center" }: { eyebrow: string; title: string; align?: "center" | "left" }) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="heading-display mt-5 text-3xl leading-snug sm:text-4xl">{title}</h2>
    </div>
  );
}

function Bento({
  title,
  body,
  className = "",
  children,
}: {
  title: string;
  body: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`card min-w-0 p-7 lg:p-8 ${className}`}>
      <h3 className="heading-display text-xl">{title}</h3>
      <p className="mt-2 text-[15px] leading-7 text-ink-soft">{body}</p>
      {children}
    </div>
  );
}
