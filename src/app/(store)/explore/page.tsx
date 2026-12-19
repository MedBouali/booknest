import { Suspense } from "react";
import { ExploreHeader } from "@/features/explore/components/ExploreHeader";
import { ExploreTabs } from "@/features/explore/components/ExploreTabs";
import { ExploreFilters } from "@/features/explore/components/ExploreFilters";
import { MarketplaceFilters } from "@/features/explore/components/MarketplaceFilters";
import { ExploreResults } from "@/features/explore/components/ExploreResults";
import { ExplorePagination } from "@/features/explore/components/ExplorePagination";
import { parseExploreFilters } from "@/features/explore/utils/parse-explore-filters";
import { Card } from "@/components/ui/card";
import { redirect } from "next/navigation";
import type { FeaturedGoogleBook } from "@/lib/api/google-books";
import { searchGoogleBooksPage } from "@/lib/api/google-books";

import { MarketplaceListings } from "@/features/explore/components/MarketplaceListings";
import { getFilteredListings } from "@/features/listings/services/listing-service";
import type { Listing } from "@/types/listing";

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    tab?: string;
    category?: string;
    condition?: string;
    minPrice?: string;
    maxPrice?: string;
    availableOnly?: string;
  }>;
}

type ExploreSearchParams = Awaited<ExplorePageProps["searchParams"]>;

interface ExploreContentProps {
  query: Promise<string>;
}

interface ExploreSearchResultsProps extends ExploreContentProps {
  page: Promise<number>;
  tab: Promise<string | undefined>;
  searchParams: ExplorePageProps["searchParams"];
}

interface ExploreFilterSidebarProps {
  searchParams: ExplorePageProps["searchParams"];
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
  const tab = searchParams.then((params) => params.tab);

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <Suspense fallback={<ExploreHeader />}>
          <ExploreSearchHeader query={query} />
        </Suspense>

        <div className="grid items-start gap-8 lg:grid-cols-[240px_1fr]">
          <Suspense fallback={<ExploreFilters />}>
            <ExploreFilterSidebar searchParams={searchParams} />
          </Suspense>

          <Suspense fallback={<ExploreResultsFallback />}>
            <ExploreSearchResults
              query={query}
              page={page}
              tab={tab}
              searchParams={searchParams}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function ExploreFilterSidebar({
  searchParams,
}: ExploreFilterSidebarProps) {
  const params: ExploreSearchParams = await searchParams;
  const filters = parseExploreFilters(params);

  return params.tab === "listings" ? (
    <MarketplaceFilters
      category={filters.category}
      condition={filters.condition}
      minPrice={params.minPrice}
      maxPrice={params.maxPrice}
      availableOnly={filters.availableOnly}
    />
  ) : (
    <ExploreFilters />
  );
}

async function ExploreSearchHeader({ query }: ExploreContentProps) {
  return <ExploreHeader initialQuery={await query} />;
}

async function ExploreSearchResults({
  query,
  page,
  tab,
  searchParams,
}: ExploreSearchResultsProps) {
  const [searchQuery, requestedPage, requestedTab, params] = await Promise.all([
    query,
    page,
    tab,
    searchParams,
  ]);
  const filters = parseExploreFilters(params);
  const activeTab =
    requestedTab === "listings"
      ? "listings"
      : requestedTab === "discover"
        ? "discover"
        : "all";
  let safePage = requestedPage;
  let books: FeaturedGoogleBook[] = [];
  let totalItems = 0;
  let error = false;
  let listings: Listing[] = [];
  let listingsError = false;

  if (activeTab === "listings") {
    try {
      listings = await getFilteredListings(filters, 20);
    } catch (error) {
      console.error("Failed to load marketplace listings:", error);
      listingsError = true;
    }
  } else if (searchQuery) {
    try {
      const result = await searchGoogleBooksPage(
        searchQuery,
        requestedPage,
        PAGE_SIZE,
      );
      books = result.books;
      totalItems = result.totalItems;
      safePage = result.currentPage;
    } catch {
      error = true;
    }
  }

  if (activeTab !== "listings" && searchQuery && safePage !== requestedPage) {
    const params = new URLSearchParams({ q: searchQuery });

    if (safePage > 1) {
      params.set("page", String(safePage));
    }

    redirect(`/explore?${params.toString()}`);
  }

  return (
    <Card className="min-w-0">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-foreground">
          {searchQuery ? `Results for "${searchQuery}"` : "Browse books"}
        </h2>

        <ExploreTabs activeTab={activeTab} />
      </div>

      {activeTab === "listings" ? (
        listingsError ? (
          <p role="alert" className="rounded-xl bg-white p-6 text-sm text-danger">
            Unable to load marketplace listings. Please try again later.
          </p>
        ) : (
          <MarketplaceListings listings={listings} />
        )
      ) : error ? (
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
          {books.length > 0 && (
            <ExplorePagination
              currentPage={safePage}
              totalItems={totalItems}
              pageSize={PAGE_SIZE}
              query={searchQuery}
            />
          )}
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
