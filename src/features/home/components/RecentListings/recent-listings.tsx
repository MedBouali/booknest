import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Listing } from "@/types/listing";
import { ListingCard } from "@/features/listings/components/ListingCard";

interface RecentListingsProps {
  listings: Listing[];
}

export function RecentListings({ listings }: RecentListingsProps) {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Recently added
            </h2>

            <p className="mt-2 text-sm text-muted sm:text-base">
              Discover books recently listed by our community.
            </p>
          </div>

          <Link
            href="/listings"
            className="hidden items-center gap-2 text-sm font-semibold text-primary sm:inline-flex"
          >
            View all
            <ArrowRight size={16} />
          </Link>
        </div>

        {listings.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {listings.slice(0, 8).map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <h3 className="font-semibold text-foreground">No listings yet</h3>
            <p className="mt-2 text-sm text-muted">
              Be the first to share a book with our community.
            </p>
            <Link
              href="/account/listings/new"
              className="mt-5 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white"
            >
              List your book
            </Link>
          </div>
        )}

        <div className="mt-8 sm:hidden">
          <Link
            href="/listings"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            View all listings
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
