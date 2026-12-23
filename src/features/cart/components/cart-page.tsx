"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, Minus, Plus, Trash2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/features/cart/hooks/cart-provider";
import type { CartItem } from "@/features/cart/types/cart";

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(price);
}

function CartItemRow({ item }: { item: CartItem }) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <li className="flex gap-4 border-b border-border py-6 last:border-b-0">
      <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-card bg-muted/10 sm:size-28">
        {item.cover ? (
          <Image
            src={item.cover}
            alt={`Cover of ${item.title}`}
            fill
            sizes="112px"
            className="object-contain p-2"
            unoptimized
          />
        ) : (
          <BookOpen aria-hidden="true" className="size-8 text-muted" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h2 className="font-semibold text-foreground">{item.title}</h2>
          <p className="mt-1 text-sm text-muted">Sold by {item.seller}</p>
          <p className="mt-1 text-sm text-muted">
            {formatPrice(item.price, item.currency)} each
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 sm:mt-0 sm:flex-col sm:items-end sm:justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label={`Decrease quantity of ${item.title}`}
              disabled={item.quantity <= 1}
              onClick={() => updateQuantity(item.listingId, item.quantity - 1)}
            >
              <Minus aria-hidden="true" className="size-4" />
            </Button>
            <span
              aria-label={`Quantity: ${item.quantity}`}
              className="min-w-8 text-center text-sm font-medium"
            >
              {item.quantity}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label={`Increase quantity of ${item.title}`}
              disabled={item.quantity >= item.availableQuantity}
              onClick={() => updateQuantity(item.listingId, item.quantity + 1)}
            >
              <Plus aria-hidden="true" className="size-4" />
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <p className="font-semibold text-foreground">
              {formatPrice(item.price * item.quantity, item.currency)}
            </p>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${item.title} from cart`}
              onClick={() => removeItem(item.listingId)}
            >
              <Trash2 aria-hidden="true" className="size-4 text-danger" />
            </Button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function CartPage() {
  const { items, isReady, clear } = useCart();

  if (!isReady) {
    return (
      <main
        aria-busy="true"
        className="container mx-auto px-4 py-10 sm:px-6 lg:py-16"
      >
        <p className="text-muted">Loading your cart...</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="container mx-auto px-4 py-10 sm:px-6 lg:py-16">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Your cart
        </h1>
        <div className="mt-8 rounded-card border border-border bg-surface px-6 py-12 text-center">
          <BookOpen aria-hidden="true" className="mx-auto size-12 text-muted" />
          <h2 className="mt-4 text-xl font-semibold text-foreground">
            Your cart is empty
          </h2>
          <p className="mt-2 text-sm text-muted">
            Explore the marketplace to find your next book.
          </p>
          <Link
            href="/explore"
            className={`${buttonVariants({ size: "md" })} mt-6 rounded-button`}
          >
            Browse books
          </Link>
        </div>
      </main>
    );
  }

  const totals = new Map<string, number>();
  items.forEach((item) => {
    totals.set(
      item.currency,
      (totals.get(item.currency) ?? 0) + item.price * item.quantity,
    );
  });
  const currencies = [...totals.keys()];
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <main className="container mx-auto px-4 py-10 sm:px-6 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Your cart
          </h1>
          <p className="mt-2 text-sm text-muted">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        </div>
        <Button variant="ghost" onClick={clear}>
          Clear cart
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <ul className="rounded-card border border-border bg-surface px-5">
          {items.map((item) => (
            <CartItemRow key={item.listingId} item={item} />
          ))}
        </ul>

        <section
          aria-label="Order summary"
          className="rounded-card border border-border bg-surface p-5"
        >
          <h2 className="text-lg font-semibold text-foreground">
            Order summary
          </h2>
          <div className="mt-5 space-y-3 border-t border-border pt-4">
            {currencies.map((currency) => (
              <div
                key={currency}
                className="flex justify-between gap-4 font-semibold text-foreground"
              >
                <span>
                  {currencies.length === 1 ? "Total" : `Total (${currency})`}
                </span>
                <span>{formatPrice(totals.get(currency) ?? 0, currency)}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-muted">
            Availability and stock will be confirmed before an order is placed.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
          >
            Continue browsing
          </Link>
        </section>
      </div>
    </main>
  );
}
