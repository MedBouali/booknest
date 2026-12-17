import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import type { Listing } from "@/types/listing";
import { ListingCard } from "./listing-card";

const mockListing: Listing = {
  id: "listing-123",
  googleBookId: "google-book-123",
  sellerId: "seller-123",
  title: "The Great Gatsby",
  authors: ["F. Scott Fitzgerald", "Francis Scott Key Fitzgerald"],
  coverImage: "https://example.com/gatsby.jpg",
  price: 24.99,
  currency: "USD",
  condition: "like-new",
  quantity: 1,
  description: "A well-preserved copy.",
  status: "active",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("ListingCard", () => {
  it("renders the listing details", () => {
    render(<ListingCard listing={mockListing} />);

    expect(
      screen.getByRole("heading", { name: "The Great Gatsby" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("F. Scott Fitzgerald, Francis Scott Key Fitzgerald"),
    ).toBeInTheDocument();
    expect(screen.getByText("Like New")).toBeInTheDocument();
    expect(screen.getByText("$24.99")).toBeInTheDocument();
    expect(screen.getByText("Seller")).toBeInTheDocument();
  });

  it("renders the cover image with the listing title as alt text", () => {
    render(<ListingCard listing={mockListing} />);

    expect(
      screen.getByRole("img", { name: "The Great Gatsby" }),
    ).toHaveAttribute("src", expect.stringContaining("gatsby.jpg"));
  });

  it("renders a fallback when the cover image is missing", () => {
    render(
      <ListingCard
        listing={{ ...mockListing, coverImage: null }}
      />,
    );

    expect(screen.getByText("No cover available")).toBeInTheDocument();
  });

  it("links to the listing details page", () => {
    render(<ListingCard listing={mockListing} />);

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/listings/listing-123",
    );
  });

  it.each([
    ["new", "New"],
    ["like-new", "Like New"],
    ["good", "Good"],
    ["acceptable", "Acceptable"],
  ] as const)("renders the %s condition as %s", (condition, label) => {
    render(
      <ListingCard
        listing={{ ...mockListing, condition }}
      />,
    );

    expect(screen.getByText(label)).toBeInTheDocument();
  });
});