export interface FeaturedGoogleBook {
  id: string;
  title: string;
  authors: string[];
  thumbnail?: string;
  description?: string;
  publishedDate?: string;
}

interface GoogleBooksResponse {
  items?: Array<{
    id: string;
    volumeInfo: {
      title?: string;
      authors?: string[];
      description?: string;
      publishedDate?: string;
      imageLinks?: {
        thumbnail?: string;
        smallThumbnail?: string;
      };
    };
  }>;
}

function normalizeBooks(data: GoogleBooksResponse): FeaturedGoogleBook[] {
  return (data.items ?? [])
    .filter((item) => Boolean(item.volumeInfo.title))
    .map((item) => ({
      id: item.id,
      title: item.volumeInfo.title!,
      authors: item.volumeInfo.authors ?? ["Unknown author"],
      description: item.volumeInfo.description,
      publishedDate: item.volumeInfo.publishedDate,
      thumbnail: (
        item.volumeInfo.imageLinks?.thumbnail ??
        item.volumeInfo.imageLinks?.smallThumbnail
      )?.replace("http://", "https://"),
    }));
}

async function fetchBooks(
  params: URLSearchParams,
  category: "featured" | "popular",
): Promise<FeaturedGoogleBook[]> {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;

  if (!apiKey) {
    throw new Error("GOOGLE_BOOKS_API_KEY is not configured.");
  }

  params.set("key", apiKey);

  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes?${params}`,
    {
      next: { revalidate: 3600 },
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch ${category} books from Google Books.`);
  }

  const data: GoogleBooksResponse = await response.json();

  return normalizeBooks(data);
}

export async function getFeaturedBooks(): Promise<FeaturedGoogleBook[]> {
  const params = new URLSearchParams({
    q: "subject:fiction",
    orderBy: "relevance",
    maxResults: "8",
    printType: "books",
  });

  return fetchBooks(params, "featured");
}

export async function getPopularBooks(): Promise<FeaturedGoogleBook[]> {
  const params = new URLSearchParams({
    q: "bestseller",
    maxResults: "8",
    orderBy: "relevance",
    printType: "books",
  });

  return fetchBooks(params, "popular");
}
