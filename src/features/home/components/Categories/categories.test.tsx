import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Categories } from "./categories";

describe("Categories", () => {
  it("renders the section heading", () => {
    render(<Categories />);

    expect(
      screen.getByRole("heading", { name: "Explore by category" }),
    ).toBeInTheDocument();
  });

  it("renders all eight categories", () => {
    render(<Categories />);

    const categories = [
      "Fiction",
      "Romance",
      "Fantasy",
      "Mystery",
      "Science Fiction",
      "Business",
      "Self-Help",
      "History",
    ];

    categories.forEach((category) => {
      expect(
        screen.getByRole("heading", { name: category }),
      ).toBeInTheDocument();
    });
  });

  it("links each category to its corresponding page", () => {
    render(<Categories />);

    const fictionLink = screen
      .getAllByRole("link")
      .find((link) => link.getAttribute("href") === "/categories/fiction");

    expect(fictionLink).toBeInTheDocument();
    expect(fictionLink).toHaveAttribute("href", "/categories/fiction");

    expect(screen.getByRole("link", { name: /romance/i })).toHaveAttribute(
      "href",
      "/categories/romance",
    );

    expect(
      screen.getByRole("link", { name: /science fiction/i }),
    ).toHaveAttribute("href", "/categories/science-fiction");
  });

  it("renders the all categories links", () => {
    render(<Categories />);

    expect(
      screen.getAllByRole("link", { name: /all categories/i })[0],
    ).toHaveAttribute("href", "/categories");
  });

  it("renders category descriptions", () => {
    render(<Categories />);

    expect(screen.getByText("Stories to get lost in")).toBeInTheDocument();
    expect(screen.getByText("Discover magical worlds")).toBeInTheDocument();
    expect(screen.getByText("Ideas that inspire growth")).toBeInTheDocument();
  });

  it("uses a different background color for each category", () => {
    render(<Categories />);

    const categoryLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href")?.startsWith("/categories/"));
    const backgroundClasses = categoryLinks.map((link) =>
      [...link.classList].find((className) => className.startsWith("bg-[#")),
    );

    expect(new Set(backgroundClasses).size).toBe(categoryLinks.length);
  });
});
