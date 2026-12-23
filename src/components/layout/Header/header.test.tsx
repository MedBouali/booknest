import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Header } from "./header";

import { CartProvider } from "@/features/cart/hooks/cart-provider";

function renderHeader() {
  return render(<Header />, { wrapper: CartProvider });
}

describe("Header", () => {
  it("renders the BookNest logo", () => {
    renderHeader();

    expect(screen.getByRole("link", { name: "BookNest home" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("renders the main navigation", () => {
    renderHeader();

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
    renderHeader();

    expect(
      screen.getByRole("searchbox", { name: "Search books" }),
    ).toBeInTheDocument();
  });

  it("renders the wishlist link", () => {
    renderHeader();

    expect(screen.getByRole("link", { name: "Wishlist" })).toHaveAttribute(
      "href",
      "/wishlist",
    );
  });

  it("renders the shopping cart link", () => {
    renderHeader();

    expect(
      screen.getByRole("link", { name: "Shopping cart" }),
    ).toHaveAttribute("href", "/cart");
  });

  it("renders the sign-in link", () => {
    renderHeader();

    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("renders desktop navigation", () => {
    renderHeader();

    expect(
      screen.getByRole("navigation", { name: "Main navigation" }),
    ).toBeInTheDocument();
  });
});
