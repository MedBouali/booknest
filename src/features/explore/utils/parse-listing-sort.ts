import {
  DEFAULT_LISTING_SORT,
  LISTING_SORT_OPTIONS,
  type ListingSortOption,
} from "../types/explore-sorting";

export function parseListingSort(value?: string): ListingSortOption {
  if (LISTING_SORT_OPTIONS.includes(value as ListingSortOption)) {
    return value as ListingSortOption;
  }

  return DEFAULT_LISTING_SORT;
}
