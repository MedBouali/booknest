import { SearchX } from "lucide-react";

import type { FeaturedGoogleBook } from "@/lib/api/google-books";
import { BookCard } from "@/features/books/components/BookCard";

interface ExploreResultsProps {
  books?: FeaturedGoogleBook[];
  isLoading?: boolean;
  hasResults?: boolean;
  query?: string;
  totalItems?: number;
}

export function ExploreResults({
  books = [],
  isLoading = false,
  hasResults = false,
  query = "",
  totalItems = 0,
}: ExploreResultsProps) {
  if (isLoading) {
    return (
      <div
        role="status"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="animate-pulse space-y-3">
            <div className="aspect-[3/4] rounded-xl bg-secondary/30" />
            <div className="h-4 w-3/4 rounded bg-secondary/30" />
            <div className="h-3 w-1/2 rounded bg-secondary/30" />
          </div>
        ))}
        <span className="sr-only">Loading books...</span>
      </div>
    );
  }

  if (hasResults && !books.length) {
    return null;
  }

  if (!books.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-16 text-center">
        <SearchX size={28} className="mb-4 text-muted" />

        <h2 className="font-semibold text-foreground">
          {query ? "No books found" : "Ready to discover?"}
        </h2>

        <p className="mt-2 max-w-sm text-sm text-muted">
          {query
            ? `We couldn't find books matching "${query}". Try another search.`
            : "Search by title, author or ISBN to discover your next favorite book."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted">
        Showing {books.length} of {totalItems} results
      </p>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}
