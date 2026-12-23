"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingCart } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/features/cart/hooks/cart-provider";
import type { CartListing } from "@/features/cart/types/cart";

interface AddToCartButtonProps {
  listing: CartListing;
}

export function AddToCartButton({ listing }: AddToCartButtonProps) {
  const { addItem, isReady, items } = useCart();
  const [feedback, setFeedback] = useState("");
  const unavailable = listing.availableQuantity < 1;
  const isInCart = items.some((item) => item.listingId === listing.listingId);

  function handleAdd() {
    const added = addItem(listing);
    setFeedback(
      added
        ? `${listing.title} added to your cart.`
        : "The maximum available quantity is already in your cart.",
    );
  }

  return (
    <div className="mt-6">
      {isInCart ? (
        <Link
          href="/cart"
          className={`${buttonVariants()} w-fit rounded-button`}
        >
          <ShoppingCart aria-hidden="true" className="size-4" />
          Go to cart
        </Link>
      ) : (
        <Button
          fullWidth
          onClick={handleAdd}
          disabled={!isReady || unavailable}
          aria-label={`Add ${listing.title} to cart`}
          className="w-fit"
        >
          <ShoppingCart aria-hidden="true" className="size-4" />
          {unavailable ? "Out of stock" : "Add to cart"}
        </Button>
      )}
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-muted">
        {feedback}
      </p>
    </div>
  );
}
