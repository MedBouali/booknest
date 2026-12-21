import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookDetails } from "@/features/books/components/BookDetails";
import { BookListings } from "@/features/listings/components/BookListings";
import { getGoogleBookById } from "@/lib/api/google-books";
import { getActiveListingsByBookId } from "@/features/listings/services";
import { getPublicSellerProfiles } from "@/features/seller/services";

interface BookPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { id } = await params;

  try {
    const book = await getGoogleBookById(id);

    if (!book) {
      return {
        title: "Book Not Found",
      };
    }

    return {
      title: `${book.title}`,
      description:
        book.description?.replace(/<[^>]*>/g, "").slice(0, 160) ||
        `Discover ${book.title} on BookNest.`,
      openGraph: {
        title: book.title,
        description: `Discover ${book.title} on BookNest.`,
        images: book.thumbnail ? [book.thumbnail] : [],
      },
    };
  } catch {
    return {
      title: "Book Details",
    };
  }
}

export default async function BookPage({ params }: BookPageProps) {
  const { id } = await params;

  if (!id.trim()) {
    notFound();
  }

  const book = await getGoogleBookById(id);

  if (!book) {
    notFound();
  }

  const listings = await getActiveListingsByBookId(book.id);

  const sellerProfiles = await getPublicSellerProfiles(
    listings.map((listing) => listing.sellerId),
  );

  return (
    <>
      <BookDetails book={book} />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BookListings listings={listings} sellerProfiles={sellerProfiles} />
      </div>
    </>
  );
}
