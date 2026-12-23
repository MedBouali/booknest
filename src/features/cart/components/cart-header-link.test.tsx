import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { AddToCartButton } from "./add-to-cart-button";
import { CartHeaderLink } from "./cart-header-link";
import { CartPage } from "./cart-page";

import { CartProvider } from "@/features/cart/hooks/cart-provider";
import type { CartListing } from "@/features/cart/types/cart";

const listing: CartListing = {
  listingId: "listing-1",
  title: "The Hobbit",
  cover: null,
  price: 12.5,
  currency: "USD",
  seller: "Alex Morgan",
  availableQuantity: 2,
};

describe("CartHeaderLink", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("tracks added quantities and updates when an item is removed", async () => {
    const user = userEvent.setup();

    render(
      <>
        <CartHeaderLink />
        <AddToCartButton listing={listing} />
        <CartPage />
      </>,
      { wrapper: CartProvider },
    );

    const addButton = await screen.findByRole("button", {
      name: "Add The Hobbit to cart",
    });
    await waitFor(() => expect(addButton).toBeEnabled());
    await user.click(addButton);
    expect(
      await screen.findByRole("link", { name: "Shopping cart, 1 item" }),
    ).toHaveAttribute("href", "/cart");
    expect(screen.getByRole("link", { name: "Go to cart" })).toHaveAttribute(
      "href",
      "/cart",
    );

    await user.click(
      screen.getByRole("button", { name: "Increase quantity of The Hobbit" }),
    );
    expect(
      await screen.findByRole("link", { name: "Shopping cart, 2 items" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Remove The Hobbit from cart" }),
    );
    expect(
      await screen.findByRole("link", { name: "Shopping cart" }),
    ).toBeInTheDocument();
  });
});
