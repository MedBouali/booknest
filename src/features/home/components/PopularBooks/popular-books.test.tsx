import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { getPopularBooks } from "@/lib/api/google-books";
import { PopularBooksCarousel } from "./popular-books-carousel";
import { PopularBooks } from "./popular-books";

vi.mock("@/lib/api/google-books", () => ({
  getPopularBooks: vi.fn(),
}));

const mockGetPopularBooks = vi.mocked(getPopularBooks);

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

describe("PopularBooksCarousel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the section heading and description", async () => {
    mockGetPopularBooks.mockResolvedValue(mockBooks);

    render(await PopularBooks());

    expect(
      screen.getByRole("heading", { name: "Popular books" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Bestselling reads readers are loving right now."),
    ).toBeInTheDocument();
  });

  it("renders popular books returned by the API", async () => {
    mockGetPopularBooks.mockResolvedValue(mockBooks);

    render(await PopularBooks());

    expect(screen.getByText("Atomic Habits")).toBeInTheDocument();
    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();
  });

  it("limits the carousel to the first eight books", async () => {
    mockGetPopularBooks.mockResolvedValue([
      ...mockBooks,
      ...Array.from({ length: 9 }, (_, index) => ({
        id: `extra-book-${index + 1}`,
        title: `Extra Book ${index + 1}`,
        authors: ["Test Author"],
      })),
    ]);

    render(await PopularBooks());

    expect(screen.getAllByRole("group")).toHaveLength(8);
    expect(screen.getByText("Extra Book 6")).toBeInTheDocument();
    expect(screen.queryByText("Extra Book 7")).not.toBeInTheDocument();
  });

  it("renders the popular-books explore links", async () => {
    mockGetPopularBooks.mockResolvedValue(mockBooks);

    render(await PopularBooks());

    expect(
      screen.getAllByRole("link", { name: /explore all/i })[0],
    ).toHaveAttribute("href", "/explore?sort=popular");
  });

  it("renders an empty state when no popular books are available", async () => {
    mockGetPopularBooks.mockResolvedValue([]);

    render(await PopularBooks());

    expect(
      screen.getByText("The bestseller shelf is taking a breather"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /explore popular books/i }),
    ).toHaveAttribute("href", "/explore?sort=popular");
  });

  it("handles API failures gracefully", async () => {
    mockGetPopularBooks.mockRejectedValue(new Error("API unavailable"));
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(await PopularBooks());

    expect(
      screen.getByText("The bestseller shelf is taking a breather"),
    ).toBeInTheDocument();
    expect(consoleSpy).toHaveBeenCalledWith(
      "Failed to load popular books:",
      expect.any(Error),
    );

    consoleSpy.mockRestore();
  });

  it("scrolls the book row when the navigation controls are activated", () => {
    render(
      <PopularBooksCarousel
        books={[
          { id: "book-1", title: "Book One", authors: ["Author One"] },
          { id: "book-2", title: "Book Two", authors: ["Author Two"] },
        ]}
      />,
    );

    const slider = screen.getByRole("region", { name: "Popular books" });
    const scrollBy = vi.fn();
    Object.defineProperty(slider, "clientWidth", {
      configurable: true,
      value: 600,
    });
    Object.defineProperty(slider, "scrollBy", {
      configurable: true,
      value: scrollBy,
    });

    fireEvent.click(screen.getByRole("button", { name: "Next popular books" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Previous popular books" }),
    );

    expect(scrollBy).toHaveBeenNthCalledWith(1, {
      left: 600,
      behavior: "smooth",
    });
    expect(scrollBy).toHaveBeenNthCalledWith(2, {
      left: -600,
      behavior: "smooth",
    });
  });
});