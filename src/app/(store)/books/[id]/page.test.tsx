import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { GoogleBookDetails } from "@/lib/api/google-books";
import type { Listing } from "@/types/listing";
import BookPage, { generateMetadata } from "./page";
import { getGoogleBookById } from "@/lib/api/google-books";
import { getActiveListingsByBookId } from "@/features/listings/services";
import { getPublicSellerProfiles } from "@/features/seller/services";

const { notFoundMock } = vi.hoisted(() => ({
  notFoundMock: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("next/navigation", () => ({
  notFound: notFoundMock,
}));

vi.mock("@/lib/api/google-books", () => ({
  getGoogleBookById: vi.fn(),
}));

vi.mock("@/features/listings/services", () => ({
  getActiveListingsByBookId: vi.fn(),
}));

vi.mock("@/features/seller/services", () => ({
  getPublicSellerProfiles: vi.fn(),
}));

vi.mock("@/features/books/components/BookDetails", () => ({
  BookDetails: ({ book }: { book: GoogleBookDetails }) => (
    <article>Details for {book.title}</article>
  ),
}));

vi.mock("@/features/listings/components/BookListings", () => ({
  BookListings: ({ listings }: { listings: Listing[] }) => (
    <section>
      Available listings
      {listings.length === 0 ? (
        <p>No active listings</p>
      ) : (
        listings.map((listing) => (
          <article key={listing.id}>{listing.title}</article>
        ))
      )}
    </section>
  ),
}));

const mockBook: GoogleBookDetails = {
  id: "book-123",
  title: "The Great Gatsby",
  authors: ["F. Scott Fitzgerald"],
  description: "<p>A story of ambition and reinvention.</p>",
  thumbnail: "https://example.com/gatsby.jpg",
};

const mockListing: Listing = {
  id: "listing-123",
  googleBookId: "book-123",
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

describe("BookPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getActiveListingsByBookId).mockResolvedValue([]);
    vi.mocked(getPublicSellerProfiles).mockResolvedValue({});
  });

  it("renders book details and available listings", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue(mockBook);
    vi.mocked(getActiveListingsByBookId).mockResolvedValue([mockListing]);

    render(await BookPage({ params: Promise.resolve({ id: "book-123" }) }));

    expect(
      screen.getByText("Details for The Great Gatsby"),
    ).toBeInTheDocument();
    expect(screen.getByText("Available listings")).toBeInTheDocument();
    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
  });

  it("calls getActiveListingsByBookId with the correct book ID", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue(mockBook);

    await BookPage({ params: Promise.resolve({ id: "book-123" }) });

    expect(getActiveListingsByBookId).toHaveBeenCalledOnce();
    expect(getActiveListingsByBookId).toHaveBeenCalledWith("book-123");
    expect(getPublicSellerProfiles).toHaveBeenCalledWith([]);
  });

  it("passes seller UIDs to the batched profile loader", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue(mockBook);
    vi.mocked(getActiveListingsByBookId).mockResolvedValue([
      mockListing,
      { ...mockListing, id: "listing-456" },
    ]);

    await BookPage({ params: Promise.resolve({ id: "book-123" }) });

    expect(getPublicSellerProfiles).toHaveBeenCalledWith([
      "seller-123",
      "seller-123",
    ]);
  });

  it("calls notFound for a blank ID", async () => {
    await expect(
      BookPage({ params: Promise.resolve({ id: "   " }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(notFoundMock).toHaveBeenCalledOnce();
    expect(getGoogleBookById).not.toHaveBeenCalled();
  });

  it("calls notFound when the book is missing", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue(null);

    await expect(
      BookPage({ params: Promise.resolve({ id: "missing" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(notFoundMock).toHaveBeenCalledOnce();
    expect(getActiveListingsByBookId).not.toHaveBeenCalled();
  });

  it("renders correctly when the book has no active listings", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue(mockBook);
    vi.mocked(getActiveListingsByBookId).mockResolvedValue([]);

    render(await BookPage({ params: Promise.resolve({ id: "book-123" }) }));

    expect(
      screen.getByText("Details for The Great Gatsby"),
    ).toBeInTheDocument();
    expect(screen.getByText("Available listings")).toBeInTheDocument();
    expect(screen.getByText("No active listings")).toBeInTheDocument();
  });
});

describe("generateMetadata", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates metadata from the book details", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue(mockBook);

    await expect(
      generateMetadata({ params: Promise.resolve({ id: "book-123" }) }),
    ).resolves.toEqual({
      title: "The Great Gatsby",
      description: "A story of ambition and reinvention.",
      openGraph: {
        title: "The Great Gatsby",
        description: "Discover The Great Gatsby on BookNest.",
        images: ["https://example.com/gatsby.jpg"],
      },
    });
  });

  it("returns not-found metadata when the book does not exist", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue(null);

    await expect(
      generateMetadata({ params: Promise.resolve({ id: "missing" }) }),
    ).resolves.toEqual({
      title: "Book Not Found",
    });
  });

  it("returns fallback metadata when fetching fails", async () => {
    vi.mocked(getGoogleBookById).mockRejectedValue(
      new Error("Google Books unavailable"),
    );

    await expect(
      generateMetadata({ params: Promise.resolve({ id: "book-123" }) }),
    ).resolves.toEqual({
      title: "Book Details",
    });
  });

  it("uses the book title as description and omits the thumbnail when absent", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue({
      ...mockBook,
      description: undefined,
      thumbnail: undefined,
    });

    await expect(
      generateMetadata({ params: Promise.resolve({ id: "book-123" }) }),
    ).resolves.toEqual({
      title: "The Great Gatsby",
      description: "Discover The Great Gatsby on BookNest.",
      openGraph: {
        title: "The Great Gatsby",
        description: "Discover The Great Gatsby on BookNest.",
        images: [],
      },
    });
  });
});
