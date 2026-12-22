import type { Listing, ListingCondition } from "@/types/listing";

import { conditionLabels, sortOptions, type SortOption } from "./constants";

export function isListingCondition(value: string): value is ListingCondition {
  return Object.hasOwn(conditionLabels, value);
}

export function isSortOption(value: string): value is SortOption {
  return sortOptions.some((option) => option.value === value);
}

export function getFilteredListings(
  listings: Listing[],
  condition: ListingCondition | "all",
  sort: SortOption,
): Listing[] {
  const filtered = listings.filter(
    (listing) => condition === "all" || listing.condition === condition,
  );

  return [...filtered].sort((a, b) => {
    if (
      (sort === "price-asc" || sort === "price-desc") &&
      a.currency !== b.currency
    ) {
      return a.currency.localeCompare(b.currency);
    }

    switch (sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "oldest":
        return a.createdAt.localeCompare(b.createdAt);
      case "newest":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
}
