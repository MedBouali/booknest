"use client";

import { useMemo, useState } from "react";

import Link from "next/link";
import { BookOpen, ShoppingBag, UserRound } from "lucide-react";

import type { Listing, ListingCondition } from "@/types/listing";
import type { PublicSellerProfile } from "@/types/seller";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";

interface BookListingsProps {
  listings: Listing[];
  sellerProfiles?: Record<string, PublicSellerProfile | null>;
}

type SortOption = "newest" | "oldest" | "price-asc" | "price-desc";

const conditionLabels: Record<Listing["condition"], string> = {
  new: "New",
  "like-new": "Like New",
  good: "Good",
  acceptable: "Acceptable",
};

const sortOptions: { label: string; value: SortOption }[] = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Lowest price", value: "price-asc" },
  { label: "Highest price", value: "price-desc" },
];

function isListingCondition(value: string): value is ListingCondition {
  return Object.hasOwn(conditionLabels, value);
}

function isSortOption(value: string): value is SortOption {
  return sortOptions.some((option) => option.value === value);
}

export function BookListings({
  listings,
  sellerProfiles = {},
}: BookListingsProps) {
  const [condition, setCondition] = useState<ListingCondition | "all">("all");
  const [sort, setSort] = useState<SortOption>("newest");

  const filteredListings = useMemo(() => {
    const filtered = listings.filter(
      (listing) => condition === "all" || listing.condition === condition,
    );

    return [...filtered].sort((a, b) => {
      if (
        (sort === "price-asc" || sort === "price-desc") &&
        a.currency !== b.currency
      ) {
        return a.currency.localeCompare(b.currency);
      }

      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "oldest":
          return a.createdAt.localeCompare(b.createdAt);
        case "newest":
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [listings, condition, sort]);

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

      {listings.length > 0 && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-end">
          {condition !== "all" && filteredListings.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCondition("all")}
              className="text-primary"
            >
              Clear filters
            </Button>
          )}

          <div className="flex items-center gap-2">
            <div className="flex-1 space-y-1.5">
              <Select
                value={condition}
                onValueChange={(value) => {
                  if (value === "all" || isListingCondition(value)) {
                    setCondition(value);
                  }
                }}
              >
                <SelectTrigger
                  id="listing-condition"
                  aria-label="Condition"
                  className="w-full sm:min-w-44"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All conditions</SelectItem>
                  {Object.entries(conditionLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Select
              value={sort}
              onValueChange={(value) => {
                if (isSortOption(value)) {
                  setSort(value);
                }
              }}
            >
              <SelectTrigger
                id="listing-sort"
                aria-label="Sort by"
                className="w-full sm:min-w-44"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {listings.length === 0 ? (
        <Card className="mt-4 mb-8 border-dashed px-6 text-center">
          <CardHeader className="items-center gap-0">
            <BookOpen aria-hidden="true" className="size-10 text-muted" />

            <CardTitle className="mt-4">No copies available yet</CardTitle>

            <CardDescription className="mt-2">
              Be the first to list this book on BookNest.
            </CardDescription>
          </CardHeader>

          <CardFooter className="justify-center pt-5">
            <Link
              href="/account/listings/new"
              className={cn(buttonVariants(), "rounded-button")}
            >
              List this book
            </Link>
          </CardFooter>
        </Card>
      ) : filteredListings.length === 0 ? (
        <Card className="mt-3 mb-8 border-dashed p-10 text-center">
          <CardHeader className="items-center">
            <CardTitle>No matching offers</CardTitle>
            <CardDescription>
              Try selecting another book condition.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Button
              variant="ghost"
              size="sm"
              className="text-primary"
              onClick={() => setCondition("all")}
            >
              Clear filters
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <div className="mt-3 mb-8 grid gap-4">
          {filteredListings.map((listing) => {
            const profile = Object.hasOwn(sellerProfiles, listing.sellerId)
              ? sellerProfiles[listing.sellerId]
              : null;
            const sellerName =
              profile?.displayName?.trim() || "BookNest seller";

            return (
              <Card
                key={listing.id}
                className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <CardHeader className="min-w-0 flex-1 gap-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{conditionLabels[listing.condition]}</Badge>

                    <span className="text-xs text-muted">
                      {listing.quantity}{" "}
                      {listing.quantity === 1 ? "copy" : "copies"} available
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Avatar aria-hidden="true" className="size-8">
                      {profile?.photoURL && (
                        <AvatarImage src={profile.photoURL} alt="" />
                      )}
                      <AvatarFallback>
                        <UserRound aria-hidden="true" className="size-4" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-foreground">
                      {sellerName}
                    </span>
                  </div>

                  <CardTitle className="mt-3 text-sm font-medium">
                    {listing.title}
                  </CardTitle>

                  <CardDescription className="mt-1 line-clamp-2">
                    {listing.description}
                  </CardDescription>
                </CardHeader>

                <CardFooter className="shrink-0 justify-between gap-5 pt-0 sm:justify-end">
                  <div>
                    <p className="text-xl font-bold text-foreground">
                      {new Intl.NumberFormat(undefined, {
                        style: "currency",
                        currency: listing.currency,
                      }).format(listing.price)}
                    </p>
                    <p className="text-xs text-muted">per copy</p>
                  </div>

                  <Link
                    href={`/listings/${encodeURIComponent(listing.id)}`}
                    className={cn(buttonVariants(), "shrink-0 rounded-button")}
                  >
                    <ShoppingBag aria-hidden="true" className="size-4" />
                    View offer
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
