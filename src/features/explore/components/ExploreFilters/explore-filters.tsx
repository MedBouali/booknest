import { SlidersHorizontal } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const categories = [
  "All categories",
  "Fiction",
  "Fantasy",
  "Romance",
  "Mystery",
  "Science",
  "History",
  "Biography",
];

export function ExploreFilters() {
  return (
    <aside className="space-y-5 rounded-2xl border border-border bg-white p-5">
      <div className="flex items-center gap-2">
        <SlidersHorizontal size={18} />
        <h2 className="font-semibold">Filters</h2>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="category"
          className="text-sm font-medium text-foreground"
        >
          Category
        </label>

        <Select name="category" defaultValue="all">
          <SelectTrigger id="category" aria-label="Category">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem
                key={category}
                value={category === "All categories" ? "all" : category}
              >
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Availability</p>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" name="availability" value="for-sale" />
          Available for sale
        </label>
      </div>
    </aside>
  );
}
