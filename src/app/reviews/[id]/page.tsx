import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ReviewReport } from "@/components/ReviewReport";
import { requireUser } from "@/lib/dal";
import { getReview } from "@/lib/reviews-repo";

export default function ReviewPage({ params }: PageProps<"/reviews/[id]">) {
  return (
    <main className="container-page flex-1 py-12 lg:py-16">
      <Link href="/history" className="text-sm text-muted transition hover:text-ink">
        ← 審查紀錄
      </Link>
      <div className="mt-8">
        <Suspense fallback={<ReportSkeleton />}>
          <ReviewContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function ReviewContent({ params }: { params: PageProps<"/reviews/[id]">["params"] }) {
  const { id } = await params;
  await connection(); // 每次請求都從資料庫讀取
  const user = await requireUser();
  const review = await getReview(user.id, id);
  if (!review) notFound();
  return <ReviewReport review={review} />;
}

function ReportSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
      <div className="space-y-6">
        <div className="h-3 w-24 animate-pulse rounded bg-paper-deep" />
        <div className="h-10 w-2/3 animate-pulse rounded bg-paper-deep" />
        <div className="card h-48 animate-pulse" />
        <div className="card h-64 animate-pulse" />
      </div>
      <div className="card h-56 animate-pulse" />
    </div>
  );
}
