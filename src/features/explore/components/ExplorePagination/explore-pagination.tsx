import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface ExplorePaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  query: string;
}

type PaginationItem = number | "ellipsis";

function getPaginationItems(
  totalPages: number,
  currentPage: number,
  siblingCount: number,
): PaginationItem[] {
  if (totalPages <= siblingCount * 2 + 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const firstSibling = Math.max(currentPage - siblingCount, 1);
  const lastSibling = Math.min(currentPage + siblingCount, totalPages);
  const showLeftEllipsis = firstSibling > 2;
  const showRightEllipsis = lastSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const lastVisiblePage = Math.min(totalPages, siblingCount * 2 + 3);
    return [
      ...Array.from({ length: lastVisiblePage }, (_, index) => index + 1),
      "ellipsis",
      totalPages,
    ];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const firstVisiblePage = Math.max(1, totalPages - (siblingCount * 2 + 2));
    return [
      1,
      "ellipsis",
      ...Array.from(
        { length: totalPages - firstVisiblePage + 1 },
        (_, index) => firstVisiblePage + index,
      ),
    ];
  }

  return [
    1,
    "ellipsis",
    ...Array.from(
      { length: lastSibling - firstSibling + 1 },
      (_, index) => firstSibling + index,
    ),
    "ellipsis",
    totalPages,
  ];
}

export function ExplorePagination({
  currentPage,
  totalItems,
  pageSize,
  query,
}: ExplorePaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);

  if (totalPages <= 1) return null;

  const previousPage = currentPage - 1;
  const nextPage = currentPage + 1;
  const responsiveRanges = [
    { siblingCount: 0, className: "flex sm:hidden" },
    { siblingCount: 1, className: "hidden sm:flex lg:hidden" },
    { siblingCount: 2, className: "hidden lg:flex" },
  ];

  function getPageUrl(page: number) {
    const params = new URLSearchParams({ q: query });

    if (page > 1) {
      params.set("page", String(page));
    }

    return `/explore?${params.toString()}`;
  }

  return (
    <nav
      aria-label="Search results pagination"
      className="mt-10 flex min-w-0 items-center justify-between gap-1 sm:gap-4"
    >
      {currentPage > 1 ? (
        <Link
          href={getPageUrl(previousPage)}
          aria-label="Previous page"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-9 shrink-0 rounded-xl px-0 sm:w-auto sm:px-3",
          )}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </Link>
      ) : (
        <Button
          variant="outline"
          size="sm"
          disabled
          aria-label="Previous page"
          className="w-9 shrink-0 rounded-xl px-0 sm:w-auto sm:px-3"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </Button>
      )}

      <span className="sr-only" aria-live="polite">
        Page {currentPage} of {totalPages}
      </span>

      <div className="flex items-center gap-1">
        {responsiveRanges.map(({ siblingCount, className }) => (
          <div
            key={siblingCount}
            role="group"
            aria-label="Pagination pages"
            className={cn("items-center gap-0.5 sm:gap-1", className)}
          >
            {getPaginationItems(totalPages, currentPage, siblingCount).map(
              (item, index) =>
                item === "ellipsis" ? (
                  <span
                    key={`ellipsis-${index}`}
                    aria-hidden="true"
                    className="inline-flex size-9 items-center justify-center text-muted"
                  >
                    ...
                  </span>
                ) : (
                  <Link
                    key={item}
                    href={getPageUrl(item)}
                    aria-current={item === currentPage ? "page" : undefined}
                    className={cn(
                      buttonVariants({
                        variant: item === currentPage ? "primary" : "outline",
                        size: "icon",
                      }),
                      "size-9 shrink-0 rounded-xl p-0 text-sm",
                    )}
                  >
                    {item}
                  </Link>
                ),
            )}
          </div>
        ))}
      </div>

      {currentPage < totalPages ? (
        <Link
          href={getPageUrl(nextPage)}
          aria-label="Next page"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-9 shrink-0 rounded-xl px-0 sm:w-auto sm:px-3",
          )}
        >
          <span className="hidden sm:inline">Next</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      ) : (
        <Button
          variant="outline"
          size="sm"
          disabled
          aria-label="Next page"
          className="w-9 shrink-0 rounded-xl px-0 sm:w-auto sm:px-3"
        >
          <span className="hidden sm:inline">Next</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      )}
    </nav>
  );
}
