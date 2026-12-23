"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { useCart } from "@/features/cart/hooks/cart-provider";

export function CartHeaderLink() {
  const { items, isReady } = useCart();
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <Link
      href="/cart"
      aria-label={
        itemCount === 1
          ? "Shopping cart, 1 item"
          : itemCount > 1
            ? `Shopping cart, ${itemCount} items`
            : "Shopping cart"
      }
      className="relative flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-background hover:text-primary"
    >
      <ShoppingCart className="size-5" aria-hidden="true" />
      {isReady && itemCount > 0 && (
        <span
          role="status"
          className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold leading-5 text-white"
        >
          {itemCount}
        </span>
      )}
    </Link>
  );
}
