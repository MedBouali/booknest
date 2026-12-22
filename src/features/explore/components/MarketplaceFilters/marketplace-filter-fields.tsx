import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BOOK_CONDITIONS } from "@/features/explore/types/explore-filters";

interface MarketplaceFilterFieldsProps {
  condition: string;
  minPrice: string;
  maxPrice: string;
}

export function MarketplaceFilterFields({
  condition,
  minPrice,
  maxPrice,
}: MarketplaceFilterFieldsProps) {
  return (
    <>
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
            <label htmlFor="minPrice" className="mb-1 block text-xs text-muted">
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
            <label htmlFor="maxPrice" className="mb-1 block text-xs text-muted">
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
    </>
  );
}
