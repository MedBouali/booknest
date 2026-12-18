import { Suspense } from "react";
import { ExploreHeader } from "@/features/explore/components/ExploreHeader";
import { ExploreTabs } from "@/features/explore/components/ExploreTabs";
import { ExploreFilters } from "@/features/explore/components/ExploreFilters";
import { ExploreResults } from "@/features/explore/components/ExploreResults";
import { ExplorePagination } from "@/features/explore/components/ExplorePagination";
import { Card } from "@/components/ui/card";
import { redirect } from "next/navigation";
import type { FeaturedGoogleBook } from "@/lib/api/google-books";
import { searchGoogleBooksPage } from "@/lib/api/google-books";

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
}

interface ExploreContentProps {
  query: Promise<string>;
}

interface ExploreSearchResultsProps extends ExploreContentProps {
  page: Promise<number>;
}

const PAGE_SIZE = 20;

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  const query = searchParams.then((params) => params.q?.trim() ?? "");
  const page = searchParams.then((params) => {
    const requestedPage = Number(params.page);
    const startIndex = (requestedPage - 1) * PAGE_SIZE;
    return Number.isSafeInteger(requestedPage) &&
      requestedPage > 0 &&
      Number.isSafeInteger(startIndex)
      ? requestedPage
      : 1;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <Suspense fallback={<ExploreHeader />}>
          <ExploreSearchHeader query={query} />
        </Suspense>

        <div className="grid items-start gap-8 lg:grid-cols-[240px_1fr]">
          <ExploreFilters />

          <Suspense fallback={<ExploreResultsFallback />}>
            <ExploreSearchResults query={query} page={page} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function ExploreSearchHeader({ query }: ExploreContentProps) {
  return <ExploreHeader initialQuery={await query} />;
}

async function ExploreSearchResults({
  query,
  page,
}: ExploreSearchResultsProps) {
  const [searchQuery, requestedPage] = await Promise.all([query, page]);
  let currentPage = requestedPage;
  let books: FeaturedGoogleBook[] = [];
  let totalItems = 0;
  let error = false;

  if (searchQuery) {
    try {
      const result = await searchGoogleBooksPage(
        searchQuery,
        requestedPage,
        PAGE_SIZE,
      );
      books = result.books;
      totalItems = result.totalItems;
      currentPage = result.currentPage;
    } catch {
      error = true;
    }
  }

  if (searchQuery && currentPage !== requestedPage) {
    const params = new URLSearchParams({ q: searchQuery });

    if (currentPage > 1) {
      params.set("page", String(currentPage));
    }

    redirect(`/explore?${params.toString()}`);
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
        <>
          <ExploreResults
            books={books}
            query={searchQuery}
            totalItems={totalItems}
          />
          <ExplorePagination
            currentPage={currentPage}
            totalItems={totalItems}
            pageSize={PAGE_SIZE}
            query={searchQuery}
          />
        </>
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
