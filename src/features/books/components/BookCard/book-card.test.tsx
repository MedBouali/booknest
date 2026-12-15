import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { BookCard } from "./book-card";
import type { FeaturedGoogleBook } from "@/lib/api/google-books";

const mockBook: FeaturedGoogleBook = {
  id: "book-123",
  title: "The Great Gatsby",
  authors: ["F. Scott Fitzgerald"],
  thumbnail: "https://example.com/gatsby.jpg",
  publishedDate: "1925",
};

describe("BookCard", () => {
  it("renders the book title", () => {
    render(<BookCard book={mockBook} />);

    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
  });

  it("renders the author", () => {
    render(<BookCard book={mockBook} />);

    expect(screen.getByText("F. Scott Fitzgerald")).toBeInTheDocument();
  });

  it("renders the book cover", () => {
    render(<BookCard book={mockBook} />);

    expect(
      screen.getByRole("img", { name: "Cover of The Great Gatsby" }),
    ).toHaveAttribute("src", expect.stringContaining("gatsby.jpg"));
  });

  it("links to the book details page", () => {
    render(<BookCard book={mockBook} />);

    const cardLink = screen.getByRole("link", {
      name: "View The Great Gatsby",
    });

    expect(cardLink).toHaveAttribute("href", "/books/book-123");
    expect(cardLink).not.toHaveAttribute("target", "_blank");
  });

  it("opens book details in a new tab from the arrow link", () => {
    render(<BookCard book={mockBook} />);

    const arrowLink = screen.getByRole("link", {
      name: "Open The Great Gatsby in a new tab",
    });

    expect(arrowLink).toHaveAttribute("href", "/books/book-123");
    expect(arrowLink).toHaveAttribute("target", "_blank");
    expect(arrowLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("does not navigate when the heart is clicked", async () => {
    const user = userEvent.setup();
    render(<BookCard book={mockBook} />);

    const heartButton = screen.getByRole("button", {
      name: "Add The Great Gatsby to favorites",
    });
    const startingPath = window.location.pathname;

    await user.click(heartButton);

    expect(heartButton.closest("a")).toBeNull();
    expect(window.location.pathname).toBe(startingPath);
  });

  it("renders the publication year", () => {
    render(<BookCard book={mockBook} />);

    expect(screen.getByText("Published")).toBeInTheDocument();
    expect(screen.getByText("1925")).toBeInTheDocument();
  });

  it("renders a fallback when the cover is missing", () => {
    render(<BookCard book={{ ...mockBook, thumbnail: undefined }} />);

    expect(screen.getByText("Cover unavailable")).toBeInTheDocument();
  });
});
