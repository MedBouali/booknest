import Link from "next/link";
import { BookOpen, ShoppingBag } from "lucide-react";

import type { Listing } from "@/types/listing";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

interface BookListingsProps {
  listings: Listing[];
}

const conditionLabels: Record<Listing["condition"], string> = {
  new: "New",
  "like-new": "Like New",
  good: "Good",
  acceptable: "Acceptable",
};

export function BookListings({ listings }: BookListingsProps) {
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

        <span className="text-sm text-muted">
          {listings.length} {listings.length === 1 ? "offer" : "offers"}
        </span>
      </div>

      {listings.length === 0 ? (
        <Card className="my-8 border-dashed px-6 py-12 text-center">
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
      ) : (
        <div className="my-8 grid gap-4">
          {listings.map((listing) => (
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
          ))}
        </div>
      )}
    </section>
  );
}
