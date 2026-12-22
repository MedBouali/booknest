"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";

import { BookCard } from "@/features/books/components/BookCard";
import type { FeaturedGoogleBook } from "@/lib/api/google-books";

import { PopularBooksCarouselHeader } from "./components/popular-books-carousel-header";
import { PopularBooksEmptyState } from "./components/popular-books-empty-state";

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
      <PopularBooksCarouselHeader
        hasBooks={books.length > 0}
        onScroll={scrollSlider}
      />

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
        <PopularBooksEmptyState />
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
