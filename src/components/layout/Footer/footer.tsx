import { cacheLife } from "next/cache";
import Link from "next/link";
import { BookOpen } from "lucide-react";

import { FooterNavigation } from "./footer-navigation";
import { FooterBottom } from "./footer-bottom";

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

        <FooterNavigation />
      </div>

      <FooterBottom currentYear={currentYear} />
    </footer>
  );
}
