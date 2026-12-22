import Link from "next/link";
import { ShoppingBag, UserRound } from "lucide-react";

import type { Listing } from "@/types/listing";
import type { PublicSellerProfile } from "@/types/seller";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

import { conditionLabels } from "../constants";

interface BookListingOfferProps {
  listing: Listing;
  sellerProfile: PublicSellerProfile | null;
}

export function BookListingOffer({
  listing,
  sellerProfile,
}: BookListingOfferProps) {
  const sellerName = sellerProfile?.displayName?.trim() || "BookNest seller";

  return (
    <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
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
            {sellerProfile?.photoURL && (
              <AvatarImage src={sellerProfile.photoURL} alt="" />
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
}
