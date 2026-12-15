import { cacheLife } from "next/cache";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { SiInstagram, SiFacebook, SiX } from "@icons-pack/react-simple-icons";

const footerGroups = [
  {
    title: "Discover",
    links: [
      { label: "Explore books", href: "/explore" },
      { label: "Categories", href: "/categories" },
      { label: "Wishlist", href: "/wishlist" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "My account", href: "/account" },
      { label: "My orders", href: "/account/orders" },
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/register" },
    ],
  },
  {
    title: "Sell on BookNest",
    links: [
      { label: "Start selling", href: "/account/listings/new" },
      { label: "My listings", href: "/account/listings" },
    ],
  },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function Footer() {
  const currentYear = await getCurrentYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8">
        <div className="max-w-sm">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-xl font-bold text-foreground"
            aria-label="BookNest home"
          >
            <BookOpen className="size-6 text-primary" aria-hidden="true" />
            BookNest
          </Link>

          <p className="text-sm leading-6 text-muted">
            A place for every reader. Discover your next favorite book or give
            your pre-loved books a new home.
          </p>
        </div>

        {footerGroups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              {group.title}
            </h2>

            <ul className="space-y-3">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-muted sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>© {currentYear} BookNest. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span>Made for book lovers</span>
            <div className="flex items-center gap-3">
              <span aria-label="Social media links" className="sr-only">
                Social media
              </span>
              <SiInstagram className="size-4" aria-hidden="true" />
              <SiFacebook className="size-4" aria-hidden="true" />
              <SiX className="size-4" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
