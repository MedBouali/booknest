export const LISTING_SORT_OPTIONS = [
  "newest",
  "price-asc",
  "price-desc",
  "title-asc",
] as const;

export type ListingSortOption = (typeof LISTING_SORT_OPTIONS)[number];

export const DEFAULT_LISTING_SORT: ListingSortOption = "newest";

export const LISTING_SORT_LABELS: Record<ListingSortOption, string> = {
  newest: "Newest",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  "title-asc": "Title: A to Z",
};
