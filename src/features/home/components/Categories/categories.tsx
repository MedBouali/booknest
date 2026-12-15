import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { bookCategories } from "@/lib/constants/book-categories";

export function Categories() {
  return (
    <section
      aria-labelledby="categories-heading"
      className="bg-background py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2
              id="categories-heading"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Explore by category
            </h2>

            <p className="mt-2 text-sm text-muted sm:text-base">
              A little something for every kind of reader.
            </p>
          </div>

          <Link
            href="/categories"
            className="hidden items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark sm:inline-flex"
          >
            All categories
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
          {bookCategories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className={`group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:min-h-44 sm:p-6 ${category.color}`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`flex size-10 items-center justify-center rounded-xl bg-white/60 ${category.iconColor}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>

                  <ArrowUpRight
                    className={`size-5 opacity-50 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100 ${category.iconColor}`}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h3 className="text-base font-bold text-foreground sm:text-lg">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-xs text-foreground/65 sm:text-sm">
                    {category.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        <Link
          href="/categories"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary sm:hidden"
        >
          Explore all categories
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
