import { getPopularBooks } from "@/lib/api/google-books";
import { PopularBooksCarousel } from "./popular-books-carousel";

export async function PopularBooks() {
  let books: Awaited<ReturnType<typeof getPopularBooks>> = [];

  try {
    books = await getPopularBooks();
  } catch (error) {
    console.error("Failed to load popular books:", error);
  }

  return (
    <section
      aria-labelledby="popular-books-heading"
      className="bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PopularBooksCarousel books={books.slice(0, 8)} />
      </div>
    </section>
  );
}
