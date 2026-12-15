import Link from "next/link";
import { BookOpen, Heart, ShoppingCart, UserRound } from "lucide-react";

import { SearchBar } from "@/components/layout/SearchBar";

const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Categories", href: "/categories" },
  { label: "Sell a book", href: "/account/listings/new" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-surface shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6">
          <Link
            href="/"
            aria-label="BookNest home"
            className="flex shrink-0 items-center gap-3"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
              <BookOpen className="size-6" aria-hidden="true" />
            </span>

            <span className="text-xl font-bold tracking-tight text-foreground">
              BookNest
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="items-center gap-2 flex">
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-background hover:text-primary"
            >
              <Heart className="size-5" aria-hidden="true" />
            </Link>

            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-background hover:text-primary"
            >
              <ShoppingCart className="size-5" aria-hidden="true" />
            </Link>

            <Link
              href="/login"
              aria-label="Sign in"
              className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-background hover:text-primary"
            >
              <UserRound className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="w-full md:max-w-xl md:self-center lg:max-w-2xl">
          <SearchBar />
        </div>
      </div>
    </header>
  );
}
