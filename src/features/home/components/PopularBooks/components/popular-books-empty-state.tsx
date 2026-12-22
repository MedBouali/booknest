import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";

export function PopularBooksEmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-background px-6 py-12 text-center">
      <TrendingUp className="mx-auto size-8 text-muted" />

      <h3 className="mt-4 font-semibold text-foreground">
        The bestseller shelf is taking a breather
      </h3>

      <p className="mt-2 text-sm text-muted">
        Popular books aren&apos;t available right now. Try exploring our full
        collection.
      </p>

      <Link
        href="/explore?sort=popular"
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
      >
        Explore popular books
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
