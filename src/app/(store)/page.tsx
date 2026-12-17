import { Hero } from "@/features/home/components/Hero";
import { FeaturedBooks } from "@/features/home/components/FeaturedBooks";
import { Categories } from "@/features/home/components/Categories";
import { PopularBooks } from "@/features/home/components/PopularBooks";
import { RecentListings } from "@/features/home/components/RecentListings";
import { SellerPromotion } from "@/features/home/components/SellerPromotion";
import type { Listing } from "@/types/listing";

export default function HomePage() {
  const listings: Listing[] = [];

  return (
    <>
      <Hero />
      <FeaturedBooks />
      <Categories />
      <PopularBooks />
      <RecentListings listings={listings} />
      <SellerPromotion />
    </>
  );
}
