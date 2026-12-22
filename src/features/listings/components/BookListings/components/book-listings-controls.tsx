import type { ListingCondition } from "@/types/listing";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { conditionLabels, sortOptions } from "../constants";
import type { SortOption } from "../constants";
import { isListingCondition, isSortOption } from "../utils";

interface BookListingsControlsProps {
  hasListings: boolean;
  hasFilteredListings: boolean;
  condition: ListingCondition | "all";
  sort: SortOption;
  onConditionChange: (condition: ListingCondition | "all") => void;
  onSortChange: (sort: SortOption) => void;
}

export function BookListingsControls({
  hasListings,
  hasFilteredListings,
  condition,
  sort,
  onConditionChange,
  onSortChange,
}: BookListingsControlsProps) {
  if (!hasListings) return null;

  return (
    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-end">
      {condition !== "all" && hasFilteredListings && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onConditionChange("all")}
          className="text-primary"
        >
          Clear filters
        </Button>
      )}

      <div className="flex items-center gap-2">
        <div className="flex-1 space-y-1.5">
          <Select
            value={condition}
            onValueChange={(value) => {
              if (value === "all" || isListingCondition(value)) {
                onConditionChange(value);
              }
            }}
          >
            <SelectTrigger
              id="listing-condition"
              aria-label="Condition"
              className="w-full sm:min-w-44"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All conditions</SelectItem>
              {Object.entries(conditionLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Select
          value={sort}
          onValueChange={(value) => {
            if (isSortOption(value)) {
              onSortChange(value);
            }
          }}
        >
          <SelectTrigger
            id="listing-sort"
            aria-label="Sort by"
            className="w-full sm:min-w-44"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
