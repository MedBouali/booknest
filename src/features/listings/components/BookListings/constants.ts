import type { ListingCondition } from "@/types/listing";

export const conditionLabels: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like New",
  good: "Good",
  acceptable: "Acceptable",
};

export const sortOptions = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Lowest price", value: "price-asc" },
  { label: "Highest price", value: "price-desc" },
] as const;

export type SortOption = (typeof sortOptions)[number]["value"];
