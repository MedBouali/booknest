import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Listing } from "@/types/listing";
import { BookListings } from "./book-listings";

const mockListing: Listing = {
  id: "listing-123",
  googleBookId: "google-book-123",
  sellerId: "seller-123",
  title: "The Great Gatsby",
  authors: ["F. Scott Fitzgerald"],
  coverImage: null,
  price: 24.99,
  currency: "USD",
  condition: "like-new",
  quantity: 1,
  description: "A well-preserved copy.",
  status: "active",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("BookListings", () => {
  it("displays the empty state when there are no listings", () => {
    render(<BookListings listings={[]} />);

    expect(
      screen.getByRole("heading", { name: "No copies available yet" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Be the first to list this book on BookNest."),
    ).toBeInTheDocument();
  });

  it("displays the details for one listing", () => {
    render(<BookListings listings={[mockListing]} />);

    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
    expect(screen.getByText("A well-preserved copy.")).toBeInTheDocument();
    expect(screen.getByText("1 offer")).toBeInTheDocument();
  });

  it("displays every offer when there are multiple listings", () => {
    const secondListing = {
      ...mockListing,
      id: "listing-456",
      title: "Pride and Prejudice",
      description: "A gently used copy.",
    };

    render(<BookListings listings={[mockListing, secondListing]} />);

    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
    expect(screen.getByText("Pride and Prejudice")).toBeInTheDocument();
    expect(screen.getByText("2 offers")).toBeInTheDocument();
  });

  it.each([
    ["new", "New"],
    ["like-new", "Like New"],
    ["good", "Good"],
    ["acceptable", "Acceptable"],
  ] as const)("displays the %s condition as %s", (condition, label) => {
    render(
      <BookListings
        listings={[{ ...mockListing, condition }]}
      />,
    );

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("displays singular copy count", () => {
    render(
      <BookListings
        listings={[{ ...mockListing, quantity: 1 }]}
      />,
    );

    expect(screen.getByText("1 copy available")).toBeInTheDocument();
  });

  it("displays plural copy count", () => {
    render(
      <BookListings
        listings={[{ ...mockListing, quantity: 3 }]}
      />,
    );

    expect(screen.getByText("3 copies available")).toBeInTheDocument();
  });

  it("displays the formatted currency price", () => {
    render(<BookListings listings={[mockListing]} />);

    expect(
      screen.getByText(
        new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: "USD",
        }).format(24.99),
      ),
    ).toBeInTheDocument();
  });

  it("links to the correct listing", () => {
    render(<BookListings listings={[mockListing]} />);

    expect(
      screen.getByRole("link", { name: "View offer" }),
    ).toHaveAttribute("href", "/listings/listing-123");
  });

  it("links the empty state CTA to create a listing", () => {
    render(<BookListings listings={[]} />);

    expect(
      screen.getByRole("link", { name: "List this book" }),
    ).toHaveAttribute("href", "/account/listings/new");
  });
});