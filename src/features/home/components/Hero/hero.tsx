import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SearchBar } from "@/components/layout/SearchBar";
import { POPULAR_SEARCH_CATEGORIES } from "./constants";
import { HeroIllustration } from "./hero-illustration";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-background">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl lg:leading-[1.1]">
            Discover a story that{" "}
            <span className="block text-primary">might change your day.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-muted sm:text-md">
            Explore thousands of books, find hidden gems, and give pre-loved
            stories a new home. Your next favorite read is waiting for you.
          </p>

          <div className="mx-auto mt-9 max-w-3xl">
            <SearchBar />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-muted">
            <span>Popular searches:</span>
            {POPULAR_SEARCH_CATEGORIES.map((category) => (
              <Link
                key={category}
                href={`/explore?category=${encodeURIComponent(category)}`}
                className="rounded-full bg-surface px-3 py-1.5 transition-colors hover:bg-primary/10 hover:text-primary"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>

        <HeroIllustration />

        <div className="mt-8 flex justify-center">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-dark"
          >
            Explore all books
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-20 -z-10 size-72 rounded-full bg-primary/5 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 -z-10 size-96 rounded-full bg-secondary/20 blur-3xl"
      />
    </section>
  );
}
