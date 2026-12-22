import { Suspense } from "react";
import { ExploreHeader } from "@/features/explore/components/ExploreHeader";
import { ExploreFilters } from "@/features/explore/components/ExploreFilters";
import { MarketplaceFilters } from "@/features/explore/components/MarketplaceFilters";
import {
  ExplorePageResults,
  ExplorePageResultsFallback,
} from "@/features/explore/components/ExplorePageResults";
import { parseExploreFilters } from "@/features/explore/utils/parse-explore-filters";
import { EXPLORE_PAGE_SIZE } from "@/features/explore/constants";
import type { ExploreSearchParams } from "@/features/explore/types/explore-search-params";

interface ExplorePageProps {
  searchParams: Promise<ExploreSearchParams>;
}

interface ExploreContentProps {
  query: Promise<string>;
}

interface ExploreFilterSidebarProps {
  searchParams: ExplorePageProps["searchParams"];
}

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  const query = searchParams.then((params) => params.q?.trim() ?? "");
  const page = searchParams.then((params) => {
    const requestedPage = Number(params.page);
    const startIndex = (requestedPage - 1) * EXPLORE_PAGE_SIZE;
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

          <Suspense fallback={<ExplorePageResultsFallback />}>
            <ExplorePageResults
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
      condition={filters.condition}
      minPrice={params.minPrice}
      maxPrice={params.maxPrice}
    />
  ) : (
    <ExploreFilters />
  );
}

async function ExploreSearchHeader({ query }: ExploreContentProps) {
  return <ExploreHeader initialQuery={await query} />;
}
