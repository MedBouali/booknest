import { SearchX } from "lucide-react";

interface ExploreResultsProps {
  isLoading?: boolean;
  hasResults?: boolean;
}

export function ExploreResults({
  isLoading = false,
  hasResults = false,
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

  if (!hasResults) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-16 text-center">
        <div className="mb-4 rounded-full bg-secondary/20 p-4">
          <SearchX size={28} className="text-muted" />
        </div>

        <h2 className="font-semibold text-foreground">Ready to discover?</h2>

        <p className="mt-2 max-w-sm text-sm text-muted">
          Search for a title, author or ISBN to find your next favorite book.
        </p>
      </div>
    );
  }

  return null;
}
