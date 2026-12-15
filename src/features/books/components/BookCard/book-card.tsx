import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Heart } from "lucide-react";

import type { FeaturedGoogleBook } from "@/lib/api/google-books";

interface BookCardProps {
  book: FeaturedGoogleBook;
}

export function BookCard({ book }: BookCardProps) {
  return (
    <article className="group min-w-0">
      <div className="relative transition-transform duration-500 group-hover:-translate-y-1">
        <Link
          href={`/books/${encodeURIComponent(book.id)}`}
          aria-label={`View ${book.title}`}
          className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <div className="relative flex aspect-[4/4] items-center justify-center overflow-hidden rounded-2xl bg-[#f1eee8] p-6 transition-all duration-500">
            {book.thumbnail ? (
              <Image
                src={book.thumbnail}
                alt={`Cover of ${book.title}`}
                width={180}
                height={250}
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 180px"
                className="h-[85%] w-auto max-w-[35%] object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.18)] transition-transform duration-500 group-hover:scale-105"
                unoptimized
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#a49b8d]">
                <BookOpen className="size-14" aria-hidden="true" />
                <span className="text-xs font-medium">Cover unavailable</span>
              </div>
            )}
          </div>
        </Link>

        <Link
          href={`/books/${encodeURIComponent(book.id)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${book.title} in a new tab`}
          className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white text-neutral-900 shadow-sm transition-all duration-300 hover:bg-neutral-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowUpRight className="size-4" />
        </Link>

        <button
          type="button"
          aria-label={`Add ${book.title} to favorites`}
          className="absolute right-14 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white text-neutral-900 shadow-sm transition-all duration-300 hover:bg-red-600 cursor-pointer hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Heart className="size-4" />
        </button>
      </div>

      <div className="px-1 pt-3">
        <Link
          href={`/books/${encodeURIComponent(book.id)}`}
          className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base"
        >
          {book.title}
        </Link>

        <p className="mt-1 truncate text-xs text-muted sm:text-sm">
          {book.authors.join(", ") || "Unknown author"}
        </p>

        {book.publishedDate && (
          <div className="mt-1 text-[11px] font-medium uppercase tracking-widest text-muted">
            <span>Published</span>
            <span className="ml-1">{book.publishedDate.slice(0, 4)}</span>
          </div>
        )}
      </div>
    </article>
  );
}
