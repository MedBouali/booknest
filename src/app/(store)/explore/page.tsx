import { Suspense } from "react";
import { ExploreHeader } from "@/features/explore/components/ExploreHeader";
import { ExploreTabs } from "@/features/explore/components/ExploreTabs";
import { ExploreFilters } from "@/features/explore/components/ExploreFilters";
import { ExploreResults } from "@/features/explore/components/ExploreResults";
import { Card } from "@/components/ui/card";
import type { FeaturedGoogleBook } from "@/lib/api/google-books";
import { searchGoogleBooks } from "@/lib/api/google-books";

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
  }>;
}

interface ExploreContentProps {
  query: Promise<string>;
}

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  const query = searchParams.then((params) => params.q?.trim() ?? "");

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <Suspense fallback={<ExploreHeader />}>
          <ExploreSearchHeader query={query} />
        </Suspense>

        <div className="grid items-start gap-8 lg:grid-cols-[240px_1fr]">
          <ExploreFilters />

          <Suspense fallback={<ExploreResultsFallback />}>
            <ExploreSearchResults query={query} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function ExploreSearchHeader({ query }: ExploreContentProps) {
  return <ExploreHeader initialQuery={await query} />;
}

async function ExploreSearchResults({ query }: ExploreContentProps) {
  const searchQuery = await query;
  let books: FeaturedGoogleBook[] = [];
  let totalItems = 0;
  let error = false;

  if (searchQuery) {
    try {
      const result = await searchGoogleBooks(searchQuery);
      books = result.books;
      totalItems = result.totalItems;
    } catch {
      error = true;
    }
  }

  return (
    <Card className="min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-foreground">
          {searchQuery ? `Results for "${searchQuery}"` : "Browse books"}
        </h2>

        <ExploreTabs />
      </div>

      {error ? (
        <p role="alert" className="rounded-xl bg-white p-6 text-sm text-danger">
          Unable to search books right now. Please try again later.
        </p>
      ) : (
        <ExploreResults
          books={books}
          query={searchQuery}
          totalItems={totalItems}
        />
      )}
    </Card>
  );
}

function ExploreResultsFallback() {
  return (
    <Card className="min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-foreground">Browse books</h2>
        <ExploreTabs />
      </div>
      <ExploreResults isLoading />
    </Card>
  );
}
