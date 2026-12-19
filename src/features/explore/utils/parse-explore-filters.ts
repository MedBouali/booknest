import {
  BOOK_CONDITIONS,
  DEFAULT_EXPLORE_FILTERS,
  type ExploreFilters,
} from "../types/explore-filters";

interface FilterSearchParams {
  category?: string;
  condition?: string;
  minPrice?: string;
  maxPrice?: string;
  availableOnly?: string;
}

function parsePrice(value?: string): number | undefined {
  if (!value) return undefined;

  const price = Number(value);

  if (!Number.isFinite(price) || price < 0) {
    return undefined;
  }

  return price;
}

export function parseExploreFilters(
  params: FilterSearchParams,
): ExploreFilters {
  const condition = BOOK_CONDITIONS.find((item) => item === params.condition);

  const minPrice = parsePrice(params.minPrice);
  const maxPrice = parsePrice(params.maxPrice);

  return {
    category: params.category?.trim() ?? "",
    condition: condition ?? "",
    minPrice,
    maxPrice:
      minPrice !== undefined && maxPrice !== undefined && maxPrice < minPrice
        ? undefined
        : maxPrice,
    availableOnly: params.availableOnly !== "false",
  };
}

export { DEFAULT_EXPLORE_FILTERS };
