import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookDetails } from "@/features/books/components/BookDetails";
import { getGoogleBookById } from "@/lib/api/google-books";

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

  return <BookDetails book={book} />;
}
