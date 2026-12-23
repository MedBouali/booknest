import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { getListingById } from "@/features/listings/services/listing-service";
import { getPublicSellerProfile } from "@/features/seller/services/seller-profile-service";

import {
  ListingCover,
  ListingInformation,
  SellerCard,
} from "@/features/listings/components/ListingDetails";

interface ListingDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ListingDetailsPage({
  params,
}: ListingDetailsPageProps) {
  const { id } = await params;

  if (!id?.trim()) {
    notFound();
  }

  const listing = await getListingById(id);

  if (!listing) {
    notFound();
  }

  if (listing.status !== "active") {
    notFound();
  }

  const sellerProfile = await getPublicSellerProfile(listing.sellerId);

  return (
    <main className="container mx-auto px-4 py-10 sm:px-6 lg:py-16">
      <Link
        href="/explore"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "mb-8 -ml-3 gap-2 rounded-button",
        )}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to marketplace
      </Link>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(280px,380px)_minmax(0,1fr)] lg:gap-12">
        <ListingCover listing={listing} />

        <section className="min-w-0">
          <ListingInformation
            listing={listing}
            sellerName={sellerProfile?.displayName?.trim() || "BookNest seller"}
          />
          <SellerCard profile={sellerProfile} />
        </section>
      </div>
    </main>
  );
}
