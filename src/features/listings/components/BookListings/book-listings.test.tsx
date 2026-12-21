import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("displays a seller name and photo on each offer from that seller", () => {
    const secondListing = {
      ...mockListing,
      id: "listing-456",
      title: "Pride and Prejudice",
    };

    render(
      <BookListings
        listings={[mockListing, secondListing]}
        sellerProfiles={{
          "seller-123": {
            displayName: "Taylor Reader",
            photoURL: "https://example.com/taylor.jpg",
            createdAt: "2026-01-01T00:00:00.000Z",
          },
        }}
      />,
    );

    expect(screen.getAllByText("Taylor Reader")).toHaveLength(2);
    expect(
      document.querySelectorAll('img[src="https://example.com/taylor.jpg"]'),
    ).toHaveLength(2);
  });

  it("uses a fallback label and avatar when the public seller profile is missing", () => {
    render(<BookListings listings={[mockListing]} sellerProfiles={{}} />);

    const fallbackLabel = screen.getByText("BookNest seller");
    expect(fallbackLabel).toBeInTheDocument();
    expect(
      fallbackLabel.parentElement?.querySelector("svg"),
    ).toBeInTheDocument();
    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
  });

  it("filters offers by condition and clears the filter", async () => {
    const goodListing: Listing = {
      ...mockListing,
      id: "listing-456",
      title: "Pride and Prejudice",
      condition: "good",
    };
    const user = userEvent.setup();

    render(<BookListings listings={[mockListing, goodListing]} />);

    await user.click(screen.getByRole("combobox", { name: "Condition" }));
    await user.click(screen.getByRole("option", { name: "Good" }));

    expect(screen.getByText("Pride and Prejudice")).toBeInTheDocument();
    expect(screen.queryByText("The Great Gatsby")).not.toBeInTheDocument();
    expect(screen.getByText("1 offer")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
    expect(screen.getByText("2 offers")).toBeInTheDocument();
  });

  it("shows an empty result state when no offers match", async () => {
    const user = userEvent.setup();

    render(<BookListings listings={[mockListing]} />);

    await user.click(screen.getByRole("combobox", { name: "Condition" }));
    await user.click(screen.getByRole("option", { name: "Good" }));

    expect(
      screen.getByRole("heading", { name: "No matching offers" }),
    ).toBeInTheDocument();
    expect(screen.getByText("0 offers")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
  });

  it("sorts offers by price", async () => {
    const lowerPricedListing = {
      ...mockListing,
      id: "listing-456",
      title: "Pride and Prejudice",
      price: 10,
    };
    const user = userEvent.setup();

    render(<BookListings listings={[mockListing, lowerPricedListing]} />);

    await user.click(screen.getByRole("combobox", { name: "Sort by" }));
    await user.click(screen.getByRole("option", { name: "Lowest price" }));

    const offerLinks = screen.getAllByRole("link", { name: "View offer" });
    expect(offerLinks[0]).toHaveAttribute("href", "/listings/listing-456");
    expect(offerLinks[1]).toHaveAttribute("href", "/listings/listing-123");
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