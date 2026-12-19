import Image from "next/image";
import Link from "next/link";
import { BookOpen, ShoppingBag } from "lucide-react";
import type { Listing } from "@/types/listing";
import { Badge } from "@/components/ui/badge";

interface MarketplaceListingsProps {
  listings: Listing[];
}

export function MarketplaceListings({ listings }: MarketplaceListingsProps) {
  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-16 text-center">
        <ShoppingBag size={30} className="mb-4 text-muted" />

        <h2 className="font-semibold text-foreground">
          No listings available yet
        </h2>

        <p className="mt-2 max-w-sm text-sm text-muted">
          Our community hasn`t listed any books yet. Check back soon!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
      {listings.map((listing) => (
        <Link
          key={listing.id}
          href={`/listings/${listing.id}`}
          className="group overflow-hidden rounded-2xl border border-border bg-white transition hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="relative aspect-[3/4] overflow-hidden bg-secondary/20">
            {listing.coverImage ? (
              <Image
                src={listing.coverImage}
                alt={`Cover of ${listing.title}`}
                fill
                sizes="(max-width: 640px) 45vw, (max-width: 1280px) 30vw, 240px"
                className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
                <BookOpen size={36} />
                <span className="text-xs">No cover available</span>
              </div>
            )}
          </div>

          <div className="space-y-2 p-4">
            <h3 className="line-clamp-2 text-sm font-semibold text-foreground">
              {listing.title}
            </h3>

            <p className="line-clamp-1 text-xs text-muted">
              {listing.authors.join(", ") || "Unknown author"}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="secondary">{listing.condition}</Badge>

              <span className="text-sm font-bold text-primary">
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: listing.currency,
                }).format(listing.price)}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
