import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Hero } from "./hero";

describe("Hero", () => {
  it("renders the main headline", () => {
    render(<Hero />);

    expect(
      screen.getByRole("heading", {
        name: /discover a story that might change your day/i,
      }),
    ).toBeInTheDocument();
  });

  it("renders the supporting description", () => {
    render(<Hero />);

    expect(screen.getByText(/explore thousands of books/i)).toBeInTheDocument();
  });

  it("renders the search bar", () => {
    render(<Hero />);

    expect(
      screen.getByRole("searchbox", { name: "Search books" }),
    ).toBeInTheDocument();
  });

  it("renders popular search categories", () => {
    render(<Hero />);

    expect(screen.getByRole("link", { name: "Fiction" })).toHaveAttribute(
      "href",
      "/explore?category=Fiction",
    );

    expect(screen.getByRole("link", { name: "Fantasy" })).toHaveAttribute(
      "href",
      "/explore?category=Fantasy",
    );
  });

  it("renders the explore all books link", () => {
    render(<Hero />);

    expect(
      screen.getByRole("link", { name: /explore all books/i }),
    ).toHaveAttribute("href", "/explore");
  });

  it("renders the decorative book composition", () => {
    render(<Hero />);

    expect(screen.getByText("Discover")).toBeInTheDocument();
    expect(screen.getByText("Explore")).toBeInTheDocument();
    expect(screen.getByText("Imagine")).toBeInTheDocument();
    expect(screen.getByText("Read")).toBeInTheDocument();
  });
});
