import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AddToCartButton } from "@/features/cart/components";
import type { Listing, ListingCondition } from "@/types/listing";

interface ListingInformationProps {
  listing: Listing;
  sellerName: string;
}

const conditionLabels: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like New",
  good: "Good",
  acceptable: "Acceptable",
};

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(price);
}

export function ListingInformation({
  listing,
  sellerName,
}: ListingInformationProps) {
  return (
    <section className="min-w-0">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge>{conditionLabels[listing.condition]}</Badge>
        <Badge variant="secondary">
          {listing.quantity}{" "}
          {listing.quantity === 1 ? "copy available" : "copies available"}
        </Badge>
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {listing.title}
      </h1>

      {listing.authors.length > 0 && (
        <p className="mt-3 text-base text-muted">
          By {listing.authors.join(", ")}
        </p>
      )}

      <p className="mt-7 text-3xl font-bold text-foreground">
        {formatPrice(listing.price, listing.currency)}
      </p>

      <p className="mt-1 text-sm text-muted">Price per copy</p>

      <AddToCartButton
        listing={{
          listingId: listing.id,
          title: listing.title,
          cover: listing.coverImage,
          price: listing.price,
          currency: listing.currency,
          seller: sellerName,
          availableQuantity: listing.quantity,
        }}
      />

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-lg">About this listing</CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <div>
            <h2 className="mb-2 text-sm font-semibold text-foreground">
              Seller&apos;s description
            </h2>

            <p className="whitespace-pre-wrap text-sm leading-7 text-muted">
              {listing.description.trim() ||
                "The seller has not provided a description."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-border pt-5">
            <div>
              <p className="text-xs text-muted">Condition</p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {conditionLabels[listing.condition]}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted">Availability</p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {listing.quantity} {listing.quantity === 1 ? "copy" : "copies"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
