import type { CartItem, CartListing } from "@/features/cart/types/cart";

export const CART_STORAGE_KEY = "booknest-cart";

export interface AddCartItemResult {
  items: CartItem[];
  added: boolean;
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    typeof item.listingId === "string" &&
    item.listingId.length > 0 &&
    typeof item.title === "string" &&
    (typeof item.cover === "string" || item.cover === null) &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.currency === "string" &&
    item.currency.length > 0 &&
    typeof item.seller === "string" &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    typeof item.availableQuantity === "number" &&
    Number.isInteger(item.availableQuantity) &&
    item.availableQuantity >= item.quantity
  );
}

export function readCart(storage: Storage = window.localStorage): CartItem[] {
  const storedValue = storage.getItem(CART_STORAGE_KEY);

  if (storedValue === null) {
    return [];
  }

  const parsedValue: unknown = JSON.parse(storedValue);

  if (!Array.isArray(parsedValue) || !parsedValue.every(isCartItem)) {
    throw new Error("The saved shopping cart contains invalid data.");
  }

  return parsedValue;
}

export function writeCart(
  items: CartItem[],
  storage: Storage = window.localStorage,
) {
  storage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function addCartItem(
  items: CartItem[],
  listing: CartListing,
): AddCartItemResult {
  if (listing.availableQuantity < 1) {
    return { items, added: false };
  }

  const existingItem = items.find(
    (item) => item.listingId === listing.listingId,
  );

  if (!existingItem) {
    return {
      items: [...items, { ...listing, quantity: 1 }],
      added: true,
    };
  }

  const quantity = Math.min(
    existingItem.quantity + 1,
    listing.availableQuantity,
  );

  return {
    items: items.map((item) =>
      item.listingId === listing.listingId ? { ...listing, quantity } : item,
    ),
    added: quantity > existingItem.quantity,
  };
}

export function updateCartItemQuantity(
  items: CartItem[],
  listingId: string,
  quantity: number,
): CartItem[] {
  return items.map((item) =>
    item.listingId === listingId
      ? {
          ...item,
          quantity: Math.max(
            1,
            Math.min(Math.floor(quantity), item.availableQuantity),
          ),
        }
      : item,
  );
}

export function removeCartItem(items: CartItem[], listingId: string) {
  return items.filter((item) => item.listingId !== listingId);
}

export function clearCart() {
  return [];
}
