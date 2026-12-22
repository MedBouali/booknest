import { redirect } from "next/navigation";

import { ExplorePageResultsView } from "@/features/explore/components/ExplorePageResults/explore-page-results-view";
import { EXPLORE_PAGE_SIZE } from "@/features/explore/constants";
import { parseExploreFilters } from "@/features/explore/utils/parse-explore-filters";
import { parseListingSort } from "@/features/explore/utils/parse-listing-sort";
import { getFilteredListings } from "@/features/listings/services/listing-service";
import type { FeaturedGoogleBook } from "@/lib/api/google-books";
import { searchGoogleBooksPage } from "@/lib/api/google-books";
import type { Listing } from "@/types/listing";
import type { ExploreSearchParams } from "@/features/explore/types/explore-search-params";

interface ExplorePageResultsProps {
  query: Promise<string>;
  page: Promise<number>;
  tab: Promise<string | undefined>;
  searchParams: Promise<ExploreSearchParams>;
}

export async function ExplorePageResults({
  query,
  page,
  tab,
  searchParams,
}: ExplorePageResultsProps) {
  const [searchQuery, requestedPage, requestedTab, params] = await Promise.all([
    query,
    page,
    tab,
    searchParams,
  ]);
  const filters = parseExploreFilters(params);
  const sort = parseListingSort(params.sort);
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
      listings = await getFilteredListings(filters, EXPLORE_PAGE_SIZE, sort);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        console.warn("Marketplace request was cancelled.");
      } else {
        console.error("Failed to load marketplace listings:", error);
      }

      listingsError = true;
    }
  } else if (searchQuery) {
    try {
      const result = await searchGoogleBooksPage(
        searchQuery,
        requestedPage,
        EXPLORE_PAGE_SIZE,
      );

      books = result.books;
      totalItems = result.totalItems;
      safePage = result.currentPage;
    } catch (searchError) {
      console.error("Failed to search Google Books:", searchError);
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
    <ExplorePageResultsView
      searchQuery={searchQuery}
      activeTab={activeTab}
      sort={sort}
      queryParams={{
        condition: filters.condition,
        ...(params.minPrice && {
          minPrice: params.minPrice,
        }),
        ...(params.maxPrice && {
          maxPrice: params.maxPrice,
        }),
      }}
      safePage={safePage}
      totalItems={totalItems}
      books={books}
      listings={listings}
      error={error}
      listingsError={listingsError}
    />
  );
}
