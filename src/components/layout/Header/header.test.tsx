import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Header } from "./header";

describe("Header", () => {
  it("renders the BookNest logo", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: "BookNest home" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("renders the main navigation", () => {
    render(<Header />);

    expect(
      screen.getAllByRole("link", { name: "Explore" }).length,
    ).toBeGreaterThan(0);

    expect(
      screen.getAllByRole("link", { name: "Categories" }).length,
    ).toBeGreaterThan(0);

    expect(
      screen.getAllByRole("link", { name: "Sell a book" }).length,
    ).toBeGreaterThan(0);
  });

  it("renders the search bar", () => {
    render(<Header />);

    expect(
      screen.getByRole("searchbox", { name: "Search books" }),
    ).toBeInTheDocument();
  });

  it("renders the wishlist link", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: "Wishlist" })).toHaveAttribute(
      "href",
      "/wishlist",
    );
  });

  it("renders the shopping cart link", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: "Shopping cart" })).toHaveAttribute(
      "href",
      "/cart",
    );
  });

  it("renders the sign-in link", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("renders desktop navigation", () => {
    render(<Header />);

    expect(
      screen.getByRole("navigation", { name: "Main navigation" }),
    ).toBeInTheDocument();
  });
});
