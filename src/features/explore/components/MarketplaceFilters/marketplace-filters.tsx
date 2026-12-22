import { SlidersHorizontal, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { MarketplaceFilterFields } from "./marketplace-filter-fields";

interface MarketplaceFiltersProps {
  condition?: string;
  minPrice?: string;
  maxPrice?: string;
}

export function MarketplaceFilters({
  condition = "",
  minPrice = "",
  maxPrice = "",
}: MarketplaceFiltersProps) {
  return (
    <aside className="space-y-5 p-1">
      <div className="mb-5 flex items-center gap-2">
        <SlidersHorizontal size={18} />
        <h2 className="font-semibold">Filters</h2>
      </div>

      <form action="/explore" method="GET" className="space-y-6">
        <input type="hidden" name="tab" value="listings" />
        <MarketplaceFilterFields
          condition={condition}
          minPrice={minPrice}
          maxPrice={maxPrice}
        />

        <div className="flex gap-2">
          <Button type="submit" className="flex-1 rounded-button">
            Apply filters
          </Button>

          <a
            href="/explore?tab=listings"
            aria-label="Reset filters"
            className="inline-flex items-center justify-center rounded-button border border-border px-3 hover:bg-secondary/20"
          >
            <RotateCcw size={16} />
          </a>
        </div>
      </form>
    </aside>
  );
}
