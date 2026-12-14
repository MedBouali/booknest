import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  defaultValue?: string;
}

export function SearchBar({
  placeholder = "Search books, authors, ISBN...",
  className,
  defaultValue = "",
}: SearchBarProps) {
  return (
    <form
      action="/explore"
      method="get"
      role="search"
      className={cn(
        "flex w-full items-center gap-2 rounded-input",
        "border border-border bg-surface p-1.5",
        "transition-colors focus-within:border-primary focus-within:border-primary/30 focus-within:ring-2 focus-within:ring-primary/30 focus-within:ring-offset-2",
        className,
      )}
    >
      <Search className="ml-3 size-5 shrink-0 text-muted" aria-hidden="true" />

      <Input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label="Search books"
        className="h-10 min-w-0 flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
      />

      <Button type="submit" size="sm" className="shrink-0 px-5 mr-0.5">
        Search
      </Button>
    </form>
  );
}
