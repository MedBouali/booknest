import { FEATURED_BOOKS } from "./constants";

export function HeroIllustration() {
  return (
    <div
      aria-label="A collection of colorful book-inspired illustrations"
      role="img"
      className="relative mx-auto flex h-64 max-w-7xl items-end justify-center gap-2 overflow-hidden sm:h-80 sm:gap-5 lg:h-96"
    >
      {FEATURED_BOOKS.map((book, index) => (
        <div
          key={book.title}
          className={`relative flex h-[75%] w-1/4 max-w-62 shrink-0 flex-col justify-between overflow-hidden rounded-t-lg p-3 shadow-xl transition-transform duration-500 hover:-translate-y-3 sm:p-5 ${book.color} ${book.rotate}`}
          style={{
            height: `${68 + (index % 2) * 12}%`,
          }}
        >
          <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/75 sm:text-xs">
            BookNest collection
          </span>

          <div>
            <span className="block font-serif text-xl font-bold text-white sm:text-3xl lg:text-4xl">
              {book.title}
            </span>
            <span className="mt-2 block text-[10px] text-white/80 sm:text-sm">
              {book.subtitle}
            </span>
          </div>

          <div className="h-1 w-8 rounded-full bg-white/60" />
        </div>
      ))}
    </div>
  );
}
