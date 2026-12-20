import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import type { GoogleBookDetails } from "@/lib/api/google-books";
import { BookMetadata } from "./book-metadata";

const mockBook: GoogleBookDetails = {
  id: "book-123",
  title: "The Great Gatsby",
  authors: ["F. Scott Fitzgerald"],
  publisher: "Charles Scribner's Sons",
  publishedDate: "1925",
  pageCount: 180,
  language: "en",
  industryIdentifiers: [
    { type: "ISBN_10", identifier: "0743273567" },
    { type: "ISBN_13", identifier: "9780743273565" },
  ],
  categories: ["Fiction", "Classics"],
};

describe("BookMetadata", () => {
  it("renders available book information with formatted values", () => {
    render(<BookMetadata book={mockBook} />);

    expect(
      screen.getByRole("heading", { name: "Book information" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Publisher")).toBeInTheDocument();
    expect(screen.getByText("Charles Scribner's Sons")).toBeInTheDocument();
    expect(screen.getByText("Published")).toBeInTheDocument();
    expect(screen.getByText("1925")).toBeInTheDocument();
    expect(screen.getByText("Pages")).toBeInTheDocument();
    expect(screen.getByText("180")).toBeInTheDocument();
    expect(screen.getByText("Language")).toBeInTheDocument();
    expect(screen.getByText("EN")).toBeInTheDocument();
    expect(screen.getByText("ISBN")).toBeInTheDocument();
    expect(screen.getByText("0743273567, 9780743273565")).toBeInTheDocument();
  });

  it("renders the categories", () => {
    render(<BookMetadata book={mockBook} />);

    expect(
      screen.getByRole("heading", { name: "Categories" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Fiction")).toBeInTheDocument();
    expect(screen.getByText("Classics")).toBeInTheDocument();
  });

  it("omits unavailable fields while preserving categories", () => {
    render(
      <BookMetadata
        book={{
          id: "book-456",
          title: "Untitled Collection",
          authors: [],
          publisher: "",
          pageCount: undefined,
          categories: ["Poetry"],
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Book information" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Poetry")).toBeInTheDocument();
    expect(screen.queryByText("Publisher")).not.toBeInTheDocument();
    expect(screen.queryByText("Pages")).not.toBeInTheDocument();
    expect(screen.queryByText("ISBN")).not.toBeInTheDocument();
  });

  it("renders nothing when no metadata or categories are available", () => {
    const { container } = render(
      <BookMetadata
        book={{
          id: "book-789",
          title: "Minimal Book",
          authors: [],
        }}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});