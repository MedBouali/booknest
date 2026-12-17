import Image from "next/image";
import Link from "next/link";
import { Heart, UserRound } from "lucide-react";

import type { Listing } from "@/types/listing";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface ListingCardProps {
  listing: Listing;
}

const conditionLabels = {
  new: "New",
  "like-new": "Like New",
  good: "Good",
  acceptable: "Acceptable",
};

export function ListingCard({ listing }: ListingCardProps) {
  return (
    <Card className="group overflow-hidden">
      <Link href={`/listings/${listing.id}`}>
        <div className="relative flex aspect-[4/4] rounded-2xl items-center justify-center overflow-hidden bg-muted/10 p-6">
          {listing.coverImage ? (
            <Image
              src={listing.coverImage}
              alt={listing.title}
              width={180}
              height={250}
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 180px"
              className="h-[85%] w-auto max-w-[35%] object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.18)] transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="text-sm text-muted">No cover available</span>
            </div>
          )}
        </div>

        <div className="space-y-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <Badge>{conditionLabels[listing.condition]}</Badge>
            <Heart size={17} className="text-muted" />
          </div>

          <h3 className="line-clamp-1 font-semibold text-foreground">
            {listing.title}
          </h3>

          <p className="line-clamp-1 text-sm text-muted">
            {listing.authors.join(", ")}
          </p>

          <p className="text-lg font-bold text-primary">
            {new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: listing.currency,
            }).format(listing.price)}
          </p>

          <div className="flex items-center gap-1 text-xs text-muted">
            <UserRound size={14} />
            Seller
          </div>
        </div>
      </Link>
    </Card>
  );
}
