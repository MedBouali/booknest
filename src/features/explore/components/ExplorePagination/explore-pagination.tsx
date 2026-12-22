import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { getExplorePageUrl, getPaginationItems } from "./utils";

interface ExplorePaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  query: string;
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

  return (
    <nav
      aria-label="Search results pagination"
      className="mt-10 flex min-w-0 items-center justify-between gap-1 sm:gap-4"
    >
      {currentPage > 1 ? (
        <Link
          href={getExplorePageUrl(query, previousPage)}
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
                    href={getExplorePageUrl(query, item)}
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
          href={getExplorePageUrl(query, nextPage)}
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
