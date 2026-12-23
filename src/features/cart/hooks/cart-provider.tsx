"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  CART_STORAGE_KEY,
  addCartItem,
  clearCart,
  readCart,
  removeCartItem,
  updateCartItemQuantity,
  writeCart,
} from "@/features/cart/services/cart-service";
import type { CartItem, CartListing } from "@/features/cart/types/cart";

interface CartSnapshot {
  items: CartItem[];
  isReady: boolean;
}

interface CartContextValue {
  items: CartItem[];
  isReady: boolean;
  addItem: (listing: CartListing) => boolean;
  updateQuantity: (listingId: string, quantity: number) => void;
  removeItem: (listingId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const serverSnapshot: CartSnapshot = { items: [], isReady: false };
let cartSnapshot = serverSnapshot;
let serializedSnapshot: string | null | undefined;
const listeners = new Set<() => void>();

function getSnapshot(): CartSnapshot {
  if (typeof window === "undefined") {
    return serverSnapshot;
  }

  const serializedCart = window.localStorage.getItem(CART_STORAGE_KEY);

  if (serializedCart !== serializedSnapshot) {
    const items = readCart();
    serializedSnapshot = serializedCart;
    cartSnapshot = { items, isReady: true };
  }

  return cartSnapshot;
}

function notifyStorageChange(event: StorageEvent) {
  if (
    event.storageArea === window.localStorage &&
    (event.key === CART_STORAGE_KEY || event.key === null)
  ) {
    serializedSnapshot = undefined;
    getSnapshot();
    listeners.forEach((listener) => listener());
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", notifyStorageChange);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", notifyStorageChange);
  };
}

function saveItems(items: CartItem[]) {
  writeCart(items);
  serializedSnapshot = JSON.stringify(items);
  cartSnapshot = { items, isReady: true };
  listeners.forEach((listener) => listener());
}

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => serverSnapshot,
  );

  const addItem = useCallback((listing: CartListing) => {
    const result = addCartItem(getSnapshot().items, listing);
    saveItems(result.items);
    return result.added;
  }, []);

  const updateQuantity = useCallback((listingId: string, quantity: number) => {
    const nextItems = updateCartItemQuantity(
      getSnapshot().items,
      listingId,
      quantity,
    );
    saveItems(nextItems);
  }, []);

  const removeItem = useCallback((listingId: string) => {
    const nextItems = removeCartItem(getSnapshot().items, listingId);
    saveItems(nextItems);
  }, []);

  const clear = useCallback(() => {
    const nextItems = clearCart();
    saveItems(nextItems);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items: snapshot.items,
        isReady: snapshot.isReady,
        addItem,
        updateQuantity,
        removeItem,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }

  return context;
}
