import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SearchBar } from "@/components/layout/SearchBar";

const featuredBooks = [
  {
    title: "Discover",
    subtitle: "Your next adventure",
    color: "bg-[#315B72]",
    rotate: "-rotate-6",
  },
  {
    title: "Explore",
    subtitle: "New perspectives",
    color: "bg-[#A8C5A0]",
    rotate: "rotate-3",
  },
  {
    title: "Imagine",
    subtitle: "Endless stories",
    color: "bg-[#E8B76F]",
    rotate: "-rotate-2",
  },
  {
    title: "Read",
    subtitle: "Something wonderful",
    color: "bg-[#83BDB2]",
    rotate: "rotate-6",
  },
];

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
            {["Fiction", "Self-help", "Fantasy", "Business"].map((category) => (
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

        <div
          aria-label="A collection of colorful book-inspired illustrations"
          role="img"
          className="relative mx-auto flex h-64 max-w-7xl items-end justify-center gap-2 overflow-hidden sm:h-80 sm:gap-5 lg:h-96"
        >
          {featuredBooks.map((book, index) => (
            <div
              key={book.title}
              className={`relative flex h-[75%] w-1/4 max-w-62 shrink-0 flex-col justify-between overflow-hidden rounded-t-lg p-3 shadow-xl transition-transform duration-500 hover:-translate-y-3 sm:p-5 ${book.color} ${book.rotate}`}
              style={{
                height: `${68 + (index % 2) * 12}%`,
              }}
            >
              <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/75 sm:text-xs">
                BookNest collection
              </span>

              <div>
                <span className="block font-serif text-xl font-bold text-white sm:text-3xl lg:text-4xl">
                  {book.title}
                </span>
                <span className="mt-2 block text-[10px] text-white/80 sm:text-sm">
                  {book.subtitle}
                </span>
              </div>

              <div className="h-1 w-8 rounded-full bg-white/60" />
            </div>
          ))}
        </div>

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
