import Image from "next/image";
import Link from "next/link";
import { BookOpen, ExternalLink, Star } from "lucide-react";

import type { GoogleBookDetails } from "@/lib/api/google-books";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { BookMetadata } from "../BookMetadata";

interface BookDetailsProps {
  book: GoogleBookDetails;
}

export function BookDetails({ book }: BookDetailsProps) {
  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-[280px_1fr] lg:gap-16">
        <div className="flex justify-center">
          <div className="relative flex h-[320px] w-full max-w-[280px] items-center justify-center overflow-hidden rounded-2xl bg-[#f1eee8] p-8">
            {book.thumbnail ? (
              <Image
                src={book.thumbnail}
                alt={`Cover of ${book.title}`}
                width={280}
                height={380}
                sizes="(max-width: 768px) 70vw, 280px"
                className="max-h-full w-auto max-w-full object-contain drop-shadow-xl"
                unoptimized
                priority
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-muted">
                <BookOpen className="size-16" aria-hidden="true" />
                <span className="text-sm">Cover unavailable</span>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium uppercase tracking-widest text-primary">
            Book details
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {book.title}
          </h1>

          <p className="mt-3 text-lg text-muted">{book.authors.join(", ")}</p>

          {book.averageRating !== undefined && (
            <div className="mt-4 flex items-center gap-2 text-sm">
              <Star
                className="size-4 fill-secondary text-secondary"
                aria-hidden="true"
              />
              <span className="font-semibold text-foreground">
                {book.averageRating.toFixed(1)}
              </span>
              {book.ratingsCount !== undefined && (
                <span className="text-muted">
                  ({book.ratingsCount} ratings)
                </span>
              )}
            </div>
          )}

          {book.description && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold text-foreground">
                About this book
              </h2>
              <div
                className="prose prose-sm mt-3 max-w-none text-muted"
                dangerouslySetInnerHTML={{ __html: book.description }}
              />
            </section>
          )}

          {book.previewLink && (
            <Link
              href={book.previewLink}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "primary", size: "md" }),
                "mt-8 rounded-button",
              )}
            >
              Preview book
              <ExternalLink className="size-4" aria-hidden="true" />
            </Link>
          )}

          <div className="mt-10 border-t border-border pt-8">
            <BookMetadata book={book} />
          </div>
        </div>
      </div>
    </article>
  );
}
