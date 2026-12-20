export const BOOK_CONDITIONS = [
  "new",
  "like-new",
  "good",
  "acceptable",
] as const;

export type BookCondition = (typeof BOOK_CONDITIONS)[number];

export interface ExploreFilters {
  condition: BookCondition | "";
  minPrice: number | undefined;
  maxPrice: number | undefined;
}

export const DEFAULT_EXPLORE_FILTERS: ExploreFilters = {
  condition: "",
  minPrice: undefined,
  maxPrice: undefined,
};
