import { Card } from "@/components/ui/card";
import { ExplorePagination } from "@/features/explore/components/ExplorePagination";
import { ExploreResults } from "@/features/explore/components/ExploreResults";
import { ExploreTabs } from "@/features/explore/components/ExploreTabs";
import { MarketplaceListings } from "@/features/explore/components/MarketplaceListings";
import { MarketplaceSort } from "@/features/explore/components/MarketplaceSort";
import { EXPLORE_PAGE_SIZE } from "@/features/explore/constants";
import type { ListingSortOption } from "@/features/explore/types/explore-sorting";
import type { FeaturedGoogleBook } from "@/lib/api/google-books";
import type { Listing } from "@/types/listing";

interface ExplorePageResultsViewProps {
  searchQuery: string;
  activeTab: "listings" | "discover" | "all";
  sort: ListingSortOption;
  queryParams: {
    condition: string;
    minPrice?: string;
    maxPrice?: string;
  };
  safePage: number;
  totalItems: number;
  books: FeaturedGoogleBook[];
  listings: Listing[];
  error: boolean;
  listingsError: boolean;
}

export function ExplorePageResultsView({
  searchQuery,
  activeTab,
  sort,
  queryParams,
  safePage,
  totalItems,
  books,
  listings,
  error,
  listingsError,
}: ExplorePageResultsViewProps) {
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
          <p
            role="alert"
            className="rounded-xl bg-white p-6 text-sm text-danger"
          >
            Unable to load marketplace listings. Please try again later.
          </p>
        ) : (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-md font-semibold text-foreground">
                Marketplace listings
              </h2>

              <MarketplaceSort value={sort} queryParams={queryParams} />
            </div>

            <MarketplaceListings listings={listings} />
          </div>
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
              pageSize={EXPLORE_PAGE_SIZE}
              query={searchQuery}
            />
          )}
        </>
      )}
    </Card>
  );
}

export function ExplorePageResultsFallback() {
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
