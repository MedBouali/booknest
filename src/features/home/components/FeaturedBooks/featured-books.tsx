import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { BookCard } from "@/features/books/components/BookCard";
import { getFeaturedBooks } from "@/lib/api/google-books";

export async function FeaturedBooks() {
  let books: Awaited<ReturnType<typeof getFeaturedBooks>> = [];

  try {
    books = await getFeaturedBooks();
  } catch (error) {
    console.error("Unable to load featured books:", error);
  }

  return (
    <section
      aria-labelledby="featured-books-heading"
      className="bg-surface py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2
              id="featured-books-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Books worth discovering
            </h2>

            <p className="mt-2 text-sm text-muted sm:text-base">
              A collection of stories and ideas to inspire your next read.
            </p>
          </div>

          <Link
            href="/explore"
            className="hidden shrink-0 items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-dark sm:inline-flex"
          >
            Explore all
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {books.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-4">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background px-6 py-12 text-center">
            <Sparkles className="mx-auto size-8 text-muted" />

            <h3 className="mt-4 font-semibold text-foreground">
              Books are taking a little break
            </h3>

            <p className="mt-2 text-sm text-muted">
              We couldn`t load the featured collection right now. Please try
              exploring our books.
            </p>

            <Link
              href="/explore"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            >
              Explore books
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}

        <Link
          href="/explore"
          className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary sm:hidden"
        >
          Explore all books
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
