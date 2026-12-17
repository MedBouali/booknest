import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

export function SellerPromotion() {
  return (
    <section
      aria-labelledby="seller-promotion-title"
      className="py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-card bg-primary px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
          <div className="relative z-10 max-w-xl">
            <h2
              id="seller-promotion-title"
              className="text-2xl font-bold tracking-tight sm:text-4xl"
            >
              Have books to sell?
              <span className="mt-1 block text-white">
                Give them a new story.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-base leading-7 text-white/80">
              Turn the books you no longer need into someone else&apos;s next
              favorite read. List your books and connect with readers.
            </p>

            <Link
              href="/account/listings/new"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-button bg-white px-6 text-sm font-semibold text-primary transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              Start selling
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 hidden size-96 items-center justify-center rounded-full border border-white/10 sm:flex"
          >
            <div className="flex size-72 items-center justify-center rounded-full border border-white/10">
              <div className="-rotate-12 flex size-44 items-center justify-center rounded-3xl bg-white text-primary shadow-2xl">
                <BookOpen size={76} strokeWidth={1.3} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
