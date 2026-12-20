"use client";

import { ArrowDownUp } from "lucide-react";
import { useRef } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LISTING_SORT_LABELS,
  LISTING_SORT_OPTIONS,
  type ListingSortOption,
} from "../../types/explore-sorting";

interface MarketplaceSortProps {
  value: ListingSortOption;
  queryParams?: Record<string, string>;
}

export function MarketplaceSort({
  value,
  queryParams = {},
}: MarketplaceSortProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const sortInputRef = useRef<HTMLInputElement>(null);

  return (
    <form
      ref={formRef}
      action="/explore"
      method="GET"
      className="flex items-center gap-2"
    >
      {Object.entries(queryParams).map(([key, paramValue]) => (
        <input key={key} type="hidden" name={key} value={paramValue} />
      ))}

      <input type="hidden" name="tab" value="listings" />
      <input
        ref={sortInputRef}
        type="hidden"
        name="sort"
        defaultValue={value}
      />

      <ArrowDownUp size={17} className="shrink-0 text-muted" />

      <Select
        defaultValue={value}
        onValueChange={(nextValue) => {
          if (sortInputRef.current) {
            sortInputRef.current.value = nextValue;
            formRef.current?.requestSubmit();
          }
        }}
      >
        <SelectTrigger
          id="listing-sort"
          aria-label="Sort listings"
          className="h-auto w-auto max-w-full rounded-full bg-white py-2.5 font-medium"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LISTING_SORT_OPTIONS.map((option) => (
            <SelectItem key={option} value={option}>
              {LISTING_SORT_LABELS[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </form>
  );
}
