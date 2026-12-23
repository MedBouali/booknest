import Image from "next/image";
import { BookOpen } from "lucide-react";

import type { Listing } from "@/types/listing";

interface ListingCoverProps {
  listing: Listing;
}

export function ListingCover({ listing }: ListingCoverProps) {
  return (
    <section
      aria-label="Book information"
      className="flex w-full max-w-[380px] flex-col items-center justify-self-center rounded-card border border-border bg-muted/10 p-6 sm:p-8 lg:justify-self-start"
    >
      <div className="relative aspect-[3/4] w-full max-w-[280px] overflow-hidden">
        {listing.coverImage ? (
          <Image
            src={listing.coverImage}
            alt={`Cover of ${listing.title}`}
            fill
            sizes="(max-width: 768px) 80vw, 280px"
            className="object-contain"
            unoptimized
            priority
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-muted">
            <BookOpen aria-hidden="true" className="size-12" />
            <span className="text-sm">Cover unavailable</span>
          </div>
        )}
      </div>
    </section>
  );
}
