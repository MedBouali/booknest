export const BOOK_CONDITIONS = [
  "new",
  "like-new",
  "good",
  "acceptable",
] as const;

export type BookCondition = (typeof BOOK_CONDITIONS)[number];

export interface ExploreFilters {
  category: string;
  condition: BookCondition | "";
  minPrice: number | undefined;
  maxPrice: number | undefined;
  availableOnly: boolean;
}

export const DEFAULT_EXPLORE_FILTERS: ExploreFilters = {
  category: "",
  condition: "",
  minPrice: undefined,
  maxPrice: undefined,
  availableOnly: true,
};
