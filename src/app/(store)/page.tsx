import { Hero } from "@/features/home/components/Hero";
import { FeaturedBooks } from "@/features/home/components/FeaturedBooks";
import { Categories } from "@/features/home/components/Categories";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedBooks />
      <Categories />
    </>
  );
}
