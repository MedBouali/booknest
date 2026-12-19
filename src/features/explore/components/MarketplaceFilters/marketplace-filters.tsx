import { SlidersHorizontal, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bookCategories } from "@/lib/constants/book-categories";
import { BOOK_CONDITIONS } from "../../types/explore-filters";

interface MarketplaceFiltersProps {
  category?: string;
  condition?: string;
  minPrice?: string;
  maxPrice?: string;
  availableOnly?: boolean;
}

export function MarketplaceFilters({
  category = "",
  condition = "",
  minPrice = "",
  maxPrice = "",
  availableOnly = true,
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
          <label htmlFor="category" className="text-sm font-medium">
            Category
          </label>

          <Select name="category" defaultValue={category}>
            <SelectTrigger id="category" aria-label="Category">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All categories</SelectItem>
              {bookCategories.map((item) => (
                <SelectItem key={item.slug} value={item.slug}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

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

        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            id="availableOnly"
            name="availableOnly"
            value="true"
            defaultChecked={availableOnly}
          />
          Available books only
        </label>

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
