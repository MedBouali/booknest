import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { GoogleBookDetails } from "@/lib/api/google-books";
import BookPage, { generateMetadata } from "./page";
import { getGoogleBookById } from "@/lib/api/google-books";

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

vi.mock("@/features/books/components/BookDetails", () => ({
  BookDetails: ({ book }: { book: GoogleBookDetails }) => (
    <article>Details for {book.title}</article>
  ),
}));

const mockBook: GoogleBookDetails = {
  id: "book-123",
  title: "The Great Gatsby",
  authors: ["F. Scott Fitzgerald"],
  description: "<p>A story of ambition and reinvention.</p>",
  thumbnail: "https://example.com/gatsby.jpg",
};

describe("BookPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders book details when the book exists", async () => {
    vi.mocked(getGoogleBookById).mockResolvedValue(mockBook);

    render(await BookPage({ params: Promise.resolve({ id: "book-123" }) }));

    expect(
      screen.getByText("Details for The Great Gatsby"),
    ).toBeInTheDocument();
    expect(getGoogleBookById).toHaveBeenCalledWith("book-123");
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
