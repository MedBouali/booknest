import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

import { FeaturedBooks } from "./featured-books";
import { getFeaturedBooks } from "@/lib/api/google-books";

vi.mock("@/lib/api/google-books", () => ({
  getFeaturedBooks: vi.fn(),
}));

const mockGetFeaturedBooks = vi.mocked(getFeaturedBooks);

const mockBooks = [
  {
    id: "book-1",
    title: "Atomic Habits",
    authors: ["James Clear"],
    thumbnail: "https://example.com/atomic.jpg",
  },
  {
    id: "book-2",
    title: "The Great Gatsby",
    authors: ["F. Scott Fitzgerald"],
    thumbnail: "https://example.com/gatsby.jpg",
  },
];

describe("FeaturedBooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the section heading", async () => {
    mockGetFeaturedBooks.mockResolvedValue(mockBooks);

    render(await FeaturedBooks());

    expect(
      screen.getByRole("heading", { name: "Books worth discovering" }),
    ).toBeInTheDocument();
  });

  it("renders featured books", async () => {
    mockGetFeaturedBooks.mockResolvedValue(mockBooks);

    render(await FeaturedBooks());

    expect(screen.getByText("Atomic Habits")).toBeInTheDocument();
    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
  });

  it("renders the explore link", async () => {
    mockGetFeaturedBooks.mockResolvedValue(mockBooks);

    render(await FeaturedBooks());

    expect(
      screen.getAllByRole("link", { name: /explore all/i })[0],
    ).toHaveAttribute("href", "/explore");
  });

  it("renders an empty state when no books are available", async () => {
    mockGetFeaturedBooks.mockResolvedValue([]);

    render(await FeaturedBooks());

    expect(
      screen.getByText("Books are taking a little break"),
    ).toBeInTheDocument();
  });

  it("handles API failures gracefully", async () => {
    mockGetFeaturedBooks.mockRejectedValue(new Error("API unavailable"));

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(await FeaturedBooks());

    expect(
      screen.getByText("Books are taking a little break"),
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
