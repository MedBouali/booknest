import { beforeEach, describe, expect, it } from "vitest";

import {
  CART_STORAGE_KEY,
  addCartItem,
  clearCart,
  readCart,
  removeCartItem,
  updateCartItemQuantity,
  writeCart,
} from "./cart-service";
import type { CartItem, CartListing } from "@/features/cart/types/cart";

const listing: CartListing = {
  listingId: "listing-1",
  title: "The Hobbit",
  cover: "https://example.com/hobbit.jpg",
  price: 12.5,
  currency: "USD",
  seller: "Alex Morgan",
  availableQuantity: 2,
};

const item: CartItem = { ...listing, quantity: 1 };

describe("cart service", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("adds listings and does not exceed their available stock", () => {
    const firstAdd = addCartItem([], listing);
    const secondAdd = addCartItem(firstAdd.items, listing);
    const cappedAdd = addCartItem(secondAdd.items, listing);

    expect(firstAdd.added).toBe(true);
    expect(secondAdd.items[0].quantity).toBe(2);
    expect(cappedAdd.added).toBe(false);
    expect(cappedAdd.items[0].quantity).toBe(2);
  });

  it("clamps quantity changes to the valid stock range", () => {
    const atMaximum = updateCartItemQuantity([item], item.listingId, 10);
    const atMinimum = updateCartItemQuantity(atMaximum, item.listingId, 0);

    expect(atMaximum[0].quantity).toBe(2);
    expect(atMinimum[0].quantity).toBe(1);
  });

  it("removes individual items and clears all items", () => {
    const otherItem = { ...item, listingId: "listing-2" };

    expect(removeCartItem([item, otherItem], item.listingId)).toEqual([
      otherItem,
    ]);
    expect(clearCart()).toEqual([]);
  });

  it("persists and restores cart items from localStorage", () => {
    writeCart([item]);

    expect(localStorage.getItem(CART_STORAGE_KEY)).toContain("The Hobbit");
    expect(readCart()).toEqual([item]);
  });

  it("rejects malformed persisted cart data", () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([{ ...item, quantity: 3 }]),
    );

    expect(() => readCart()).toThrow(
      "The saved shopping cart contains invalid data.",
    );
  });
});
