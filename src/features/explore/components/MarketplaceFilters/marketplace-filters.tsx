import { SlidersHorizontal, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BOOK_CONDITIONS } from "../../types/explore-filters";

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

        <div className="space-y-2">
          <label htmlFor="condition" className="text-sm font-medium">
            Book condition
          </label>

          <Select name="condition" defaultValue={condition}>
            <SelectTrigger id="condition" aria-label="Book condition">
              <SelectValue placeholder="Any condition" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Any condition</SelectItem>
              {BOOK_CONDITIONS.map((item) => (
                <SelectItem key={item} value={item}>
                  {item.replace("-", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Price range</p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="minPrice"
                className="mb-1 block text-xs text-muted"
              >
                Minimum
              </label>
              <Input
                id="minPrice"
                type="number"
                name="minPrice"
                min="0"
                step="0.01"
                placeholder="0"
                defaultValue={minPrice}
              />
            </div>

            <div>
              <label
                htmlFor="maxPrice"
                className="mb-1 block text-xs text-muted"
              >
                Maximum
              </label>
              <Input
                id="maxPrice"
                type="number"
                name="maxPrice"
                min="0"
                step="0.01"
                placeholder="100"
                defaultValue={maxPrice}
              />
            </div>
          </div>
        </div>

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
