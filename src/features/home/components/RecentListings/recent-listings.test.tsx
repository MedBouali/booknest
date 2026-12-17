import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import type { Listing } from "@/types/listing";
import { RecentListings } from "./recent-listings";

vi.mock("@/features/listings/components/ListingCard", () => ({
  ListingCard: ({ listing }: { listing: Listing }) => (
    <article data-testid={`listing-${listing.id}`}>
      {listing.title}
    </article>
  ),
}));

function createListing(index: number): Listing {
  return {
    id: `listing-${index}`,
    googleBookId: `google-book-${index}`,
    sellerId: "seller-123",
    title: `Listing ${index}`,
    authors: ["Test Author"],
    coverImage: null,
    price: 10 + index,
    currency: "USD",
    condition: "good",
    quantity: 1,
    description: "Test listing",
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("RecentListings", () => {
  it("renders the section heading and description", () => {
    render(<RecentListings listings={[createListing(1)]} />);

    expect(
      screen.getByRole("heading", { name: "Recently added" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Discover books recently listed by our community."),
    ).toBeInTheDocument();
  });

  it("renders listing cards", () => {
    render(
      <RecentListings
        listings={[createListing(1), createListing(2)]}
      />,
    );

    expect(screen.getByText("Listing 1")).toBeInTheDocument();
    expect(screen.getByText("Listing 2")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("limits the section to the first eight listings", () => {
    const listings = Array.from({ length: 10 }, (_, index) =>
      createListing(index + 1),
    );

    render(<RecentListings listings={listings} />);

    expect(screen.getAllByRole("article")).toHaveLength(8);
    expect(screen.getByText("Listing 8")).toBeInTheDocument();
    expect(screen.queryByText("Listing 9")).not.toBeInTheDocument();
  });

  it("renders links to the listings page", () => {
    render(<RecentListings listings={[createListing(1)]} />);

    const listingsLinks = screen.getAllByRole("link", {
      name: /view all/i,
    });

    listingsLinks.forEach((link) => {
      expect(link).toHaveAttribute("href", "/listings");
    });
  });

  it("renders the empty state and create-listing link", () => {
    render(<RecentListings listings={[]} />);

    expect(
      screen.getByRole("heading", { name: "No listings yet" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Be the first to share a book with our community.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "List your book" }),
    ).toHaveAttribute("href", "/account/listings/new");
  });
});