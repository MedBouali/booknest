import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  defaultValue?: string;
}

export function ExploreHeader({
  placeholder = "Search by title, author or ISBN...",
  defaultValue = "",
}: SearchBarProps) {
  return (
    <section className="space-y-6">
      <div>
        <p className="mb-2 text-sm font-semibold text-primary">
          THE BOOKNEST COLLECTION
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Explore books
        </h1>
        <p className="mt-2 text-muted">
          Discover your next favorite book from our community.
        </p>
      </div>

      <form action="/explore" method="GET">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-3 py-2 transition focus-within:ring-2 focus-within:ring-primary/30">
          <Search
            className="ml-3 size-5 shrink-0 text-muted"
            aria-hidden="true"
          />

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
        </div>
      </form>
    </section>
  );
}
