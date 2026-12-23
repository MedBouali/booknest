import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { CartPage } from "./cart-page";

import { CartProvider } from "@/features/cart/hooks/cart-provider";
import { writeCart } from "@/features/cart/services/cart-service";
import type { CartItem } from "@/features/cart/types/cart";

const firstItem: CartItem = {
  listingId: "listing-1",
  title: "The Hobbit",
  cover: null,
  price: 12.5,
  currency: "USD",
  seller: "Alex Morgan",
  quantity: 1,
  availableQuantity: 2,
};

const secondItem: CartItem = {
  ...firstItem,
  listingId: "listing-2",
  title: "The Great Gatsby",
};

describe("CartPage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows an empty-cart message and a browsing link", async () => {
    render(<CartPage />, { wrapper: CartProvider });

    expect(
      await screen.findByRole("heading", { name: "Your cart is empty" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse books" })).toHaveAttribute(
      "href",
      "/explore",
    );
  });

  it("updates quantities, shows subtotals, removes items, and clears the cart", async () => {
    const user = userEvent.setup();
    writeCart([firstItem, secondItem]);

    render(<CartPage />, { wrapper: CartProvider });

    expect(await screen.findByText("The Hobbit")).toBeInTheDocument();
    expect(screen.getAllByText("$12.50")).toHaveLength(2);

    await user.click(
      screen.getByRole("button", { name: "Increase quantity of The Hobbit" }),
    );

    expect(screen.getByText("$25.00")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Increase quantity of The Hobbit" }),
    ).toBeDisabled();

    await user.click(
      screen.getByRole("button", { name: "Decrease quantity of The Hobbit" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Remove The Hobbit from cart" }),
    );

    expect(screen.queryByText("The Hobbit")).not.toBeInTheDocument();
    expect(screen.getByText("The Great Gatsby")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear cart" }));

    expect(
      await screen.findByRole("heading", { name: "Your cart is empty" }),
    ).toBeInTheDocument();
  });
});
