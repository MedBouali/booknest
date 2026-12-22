"use client";

import { useMemo, useState } from "react";

import type { Listing, ListingCondition } from "@/types/listing";
import type { PublicSellerProfile } from "@/types/seller";

import { BookListingOffer } from "./components/book-listing-offer";
import { BookListingsControls } from "./components/book-listings-controls";
import {
  BookListingsEmptyState,
  BookListingsNoMatches,
} from "./components/book-listings-empty-state";
import type { SortOption } from "./constants";
import { getFilteredListings } from "./utils";

interface BookListingsProps {
  listings: Listing[];
  sellerProfiles?: Record<string, PublicSellerProfile | null>;
}

export function BookListings({
  listings,
  sellerProfiles = {},
}: BookListingsProps) {
  const [condition, setCondition] = useState<ListingCondition | "all">("all");
  const [sort, setSort] = useState<SortOption>("newest");

  const filteredListings = useMemo(
    () => getFilteredListings(listings, condition, sort),
    [listings, condition, sort],
  );

  return (
    <section
      aria-labelledby="available-listings-heading"
      className="mt-16 border-t border-border pt-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-primary">
            Marketplace
          </p>
          <h2
            id="available-listings-heading"
            className="mt-2 text-2xl font-bold text-foreground"
          >
            Available copies
          </h2>
          <p className="mt-2 text-sm text-muted">
            Compare offers from our community of book lovers.
          </p>
        </div>

        <span className="text-sm text-muted" aria-live="polite">
          {filteredListings.length}{" "}
          {filteredListings.length === 1 ? "offer" : "offers"}
        </span>
      </div>

      <BookListingsControls
        hasListings={listings.length > 0}
        hasFilteredListings={filteredListings.length > 0}
        condition={condition}
        sort={sort}
        onConditionChange={setCondition}
        onSortChange={setSort}
      />

      {listings.length === 0 ? (
        <BookListingsEmptyState />
      ) : filteredListings.length === 0 ? (
        <BookListingsNoMatches onClear={() => setCondition("all")} />
      ) : (
        <div className="mt-3 mb-8 grid gap-4">
          {filteredListings.map((listing) => {
            const profile = Object.hasOwn(sellerProfiles, listing.sellerId)
              ? sellerProfiles[listing.sellerId]
              : null;

            return (
              <BookListingOffer
                key={listing.id}
                listing={listing}
                sellerProfile={profile ?? null}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
