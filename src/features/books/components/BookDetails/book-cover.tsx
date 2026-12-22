import Image from "next/image";
import { BookOpen } from "lucide-react";

import type { GoogleBookDetails } from "@/lib/api/google-books";

interface BookCoverProps {
  book: GoogleBookDetails;
}

export function BookCover({ book }: BookCoverProps) {
  return (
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
  );
}
