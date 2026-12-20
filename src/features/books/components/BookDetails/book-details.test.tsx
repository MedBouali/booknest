import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import type { GoogleBookDetails } from "@/lib/api/google-books";
import { BookDetails } from "./book-details";

const mockBook: GoogleBookDetails = {
  id: "book-123",
  title: "The Great Gatsby",
  authors: ["F. Scott Fitzgerald"],
  thumbnail: "https://example.com/gatsby.jpg",
  description: "<p>A story of ambition and reinvention.</p>",
  publishedDate: "1925",
  publisher: "Charles Scribner's Sons",
  pageCount: 180,
  categories: ["Fiction", "Classics"],
  language: "en",
  previewLink: "https://books.example.com/preview",
  averageRating: 4.5,
  ratingsCount: 1200,
  industryIdentifiers: [
    { type: "ISBN_10", identifier: "0743273567" },
    { type: "ISBN_13", identifier: "9780743273565" },
  ],
};

describe("BookDetails", () => {
  it("renders the book title, authors, and cover", () => {
    render(<BookDetails book={mockBook} />);

    expect(
      screen.getByRole("heading", { name: "The Great Gatsby", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("F. Scott Fitzgerald")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Cover of The Great Gatsby" }),
    ).toHaveAttribute("src", expect.stringContaining("gatsby.jpg"));
  });

  it("renders the rating, description, preview link, and book metadata", () => {
    render(<BookDetails book={mockBook} />);

    expect(screen.getByText("4.5")).toBeInTheDocument();
    expect(screen.getByText("(1200 ratings)")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "About this book" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("A story of ambition and reinvention."),
    ).toBeInTheDocument();

    const previewLink = screen.getByRole("link", { name: "Preview book" });
    expect(previewLink).toHaveAttribute(
      "href",
      "https://books.example.com/preview",
    );
    expect(previewLink).toHaveAttribute("target", "_blank");
    expect(previewLink).toHaveAttribute("rel", "noopener noreferrer");

    expect(screen.getByText("Charles Scribner's Sons")).toBeInTheDocument();
    expect(
      screen.getByText("0743273567, 9780743273565"),
    ).toBeInTheDocument();
  });

  it("shows a cover fallback and omits optional sections when unavailable", () => {
    const book: GoogleBookDetails = {
      id: "book-456",
      title: "Untitled Collection",
      authors: ["A. Writer", "B. Writer"],
    };

    render(<BookDetails book={book} />);

    expect(screen.getByText("Cover unavailable")).toBeInTheDocument();
    expect(screen.getByText("A. Writer, B. Writer")).toBeInTheDocument();
    expect(screen.queryByText("About this book")).not.toBeInTheDocument();
    expect(screen.queryByText("Preview book")).not.toBeInTheDocument();
    expect(screen.queryByText("4.5")).not.toBeInTheDocument();
    expect(screen.queryByText("Book information")).not.toBeInTheDocument();
  });

  it("renders a rating without a rating count when only the average is available", () => {
    render(
      <BookDetails book={{ ...mockBook, ratingsCount: undefined }} />,
    );

    expect(screen.getByText("4.5")).toBeInTheDocument();
    expect(screen.queryByText(/ratings/)).not.toBeInTheDocument();
  });
});