import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Listing } from "@/types/listing";
import { MarketplaceListings } from "./marketplace-listings";

const mockListing: Listing = {
  id: "listing-123",
  googleBookId: "google-book-123",
  sellerId: "user-123",
  title: "Atomic Habits",
  authors: ["James Clear"],
  coverImage: "https://example.com/atomic-habits.jpg",
  price: 15.99,
  currency: "USD",
  condition: "good",
  quantity: 1,
  description: "A great book in good condition.",
  status: "active",
  createdAt: "2026-12-18T10:00:00.000Z",
  updatedAt: "2026-12-18T10:00:00.000Z",
};

describe("MarketplaceListings", () => {
  it("renders marketplace listings", () => {
    render(<MarketplaceListings listings={[mockListing]} />);

    expect(screen.getByText("Atomic Habits")).toBeInTheDocument();
    expect(screen.getByText("James Clear")).toBeInTheDocument();
    expect(screen.getByText("$15.99")).toBeInTheDocument();
  });

  it("links to the listing details page", () => {
    render(<MarketplaceListings listings={[mockListing]} />);

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/listings/listing-123",
    );
  });

  it("renders the empty state", () => {
    render(<MarketplaceListings listings={[]} />);

    expect(screen.getByText("No listings available yet")).toBeInTheDocument();
  });

  it("renders a fallback when there is no cover", () => {
    render(
      <MarketplaceListings listings={[{ ...mockListing, coverImage: null }]} />,
    );

    expect(screen.getByText("No cover available")).toBeInTheDocument();
  });

  it("renders the listing condition", () => {
    render(<MarketplaceListings listings={[mockListing]} />);

    expect(screen.getByText("good")).toBeInTheDocument();
  });
});
