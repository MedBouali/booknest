import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import HomePage from "./page";

vi.mock("@/features/home/components/Hero", () => ({
  Hero: () => <section>Hero section</section>,
}));

vi.mock("@/features/home/components/FeaturedBooks", () => ({
  FeaturedBooks: () => <section>Featured books section</section>,
}));

vi.mock("@/features/home/components/Categories", () => ({
  Categories: () => <section>Categories section</section>,
}));

vi.mock("@/features/home/components/PopularBooks", () => ({
  PopularBooks: () => <section>Popular books section</section>,
}));

vi.mock("@/features/home/components/RecentListings", () => ({
  RecentListings: () => <section>Recent listings section</section>,
}));

vi.mock("@/features/home/components/SellerPromotion", () => ({
  SellerPromotion: () => <section>Seller promotion section</section>,
}));

describe("HomePage", () => {
  it("renders all homepage sections", () => {
    render(<HomePage />);

    expect(screen.getByText("Hero section")).toBeInTheDocument();
    expect(screen.getByText("Featured books section")).toBeInTheDocument();
    expect(screen.getByText("Categories section")).toBeInTheDocument();
    expect(screen.getByText("Popular books section")).toBeInTheDocument();
    expect(screen.getByText("Recent listings section")).toBeInTheDocument();
    expect(screen.getByText("Seller promotion section")).toBeInTheDocument();
  });

  it("renders sections in the correct order", () => {
    const { container } = render(<HomePage />);

    const sections = Array.from(container.querySelectorAll("section")).map(
      (section) => section.textContent,
    );

    expect(sections).toEqual([
      "Hero section",
      "Featured books section",
      "Categories section",
      "Popular books section",
      "Recent listings section",
      "Seller promotion section",
    ]);
  });
});
