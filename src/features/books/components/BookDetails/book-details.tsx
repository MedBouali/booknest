import type { GoogleBookDetails } from "@/lib/api/google-books";

import { BookCover } from "./book-cover";
import { BookInformation } from "./book-information";

interface BookDetailsProps {
  book: GoogleBookDetails;
}

export function BookDetails({ book }: BookDetailsProps) {
  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-[280px_1fr] lg:gap-16">
        <BookCover book={book} />
        <BookInformation book={book} />
      </div>
    </article>
  );
}
