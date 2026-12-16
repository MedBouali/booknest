"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, TrendingUp } from "lucide-react";

import { BookCard } from "@/features/books/components/BookCard";
import type { FeaturedGoogleBook } from "@/lib/api/google-books";

interface PopularBooksCarouselProps {
  books: FeaturedGoogleBook[];
}

export function PopularBooksCarousel({ books }: PopularBooksCarouselProps) {
  const sliderRef = useRef<HTMLDivElement>(null);

  function scrollSlider(direction: -1 | 1) {
    const slider = sliderRef.current;

    if (slider) {
      slider.scrollBy({
        left: direction * slider.clientWidth,
        behavior: "smooth",
      });
    }
  }

  return (
    <>
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2
            id="popular-books-heading"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Popular books
          </h2>

          <p className="mt-2 text-sm text-muted sm:text-base">
            Bestselling reads readers are loving right now.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {books.length > 0 && (
            <>
              <button
                type="button"
                aria-label="Previous popular books"
                onClick={() => scrollSlider(-1)}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Next popular books"
                onClick={() => scrollSlider(1)}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </>
          )}

          <Link
            href="/explore?sort=popular"
            className="hidden items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-dark sm:inline-flex"
          >
            Explore all
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {books.length > 0 ? (
        <div
          ref={sliderRef}
          aria-label="Popular books"
          aria-roledescription="carousel"
          role="region"
          tabIndex={0}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:gap-6"
        >
          {books.map((book, index) => (
            <div
              key={book.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${book.title}, ${index + 1} of ${books.length}`}
              className="w-[calc(50%_-_0.5rem)] shrink-0 snap-start sm:w-[calc(33.333%_-_1rem)] lg:w-[calc(25%_-_1.125rem)] xl:w-[calc(20%_-_1.2rem)]"
            >
              <BookCard book={book} />
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-background px-6 py-12 text-center">
          <TrendingUp className="mx-auto size-8 text-muted" />

          <h3 className="mt-4 font-semibold text-foreground">
            The bestseller shelf is taking a breather
          </h3>

          <p className="mt-2 text-sm text-muted">
            Popular books aren&apos;t available right now. Try exploring our
            full collection.
          </p>

          <Link
            href="/explore?sort=popular"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            Explore popular books
            <ArrowRight className="size-4" />
          </Link>
        </div>
      )}

      {books.length > 0 && (
        <Link
          href="/explore?sort=popular"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary sm:hidden"
        >
          Explore all popular books
          <ArrowRight className="size-4" />
        </Link>
      )}
    </>
  );
}
