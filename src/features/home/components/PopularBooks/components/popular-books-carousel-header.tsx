import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface PopularBooksCarouselHeaderProps {
  hasBooks: boolean;
  onScroll: (direction: -1 | 1) => void;
}

export function PopularBooksCarouselHeader({
  hasBooks,
  onScroll,
}: PopularBooksCarouselHeaderProps) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h2
          id="popular-books-heading"
          className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          Popular books
        </h2>

        <p className="mt-2 text-sm text-muted sm:text-base">
          Bestselling reads readers are loving right now.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {hasBooks && (
          <>
            <button
              type="button"
              aria-label="Previous popular books"
              onClick={() => onScroll(-1)}
              className="flex size-10 items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Next popular books"
              onClick={() => onScroll(1)}
              className="flex size-10 items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </>
        )}

        <Link
          href="/explore?sort=popular"
          className="hidden items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-dark sm:inline-flex"
        >
          Explore all
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
