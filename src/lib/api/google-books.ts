export interface FeaturedGoogleBook {
  id: string;
  title: string;
  authors: string[];
  thumbnail?: string;
  description?: string;
  publishedDate?: string;
}

export interface GoogleBookDetails extends FeaturedGoogleBook {
  publisher?: string;
  pageCount?: number;
  categories?: string[];
  language?: string;
  previewLink?: string;
  infoLink?: string;
  averageRating?: number;
  ratingsCount?: number;
  industryIdentifiers?: Array<{
    type: string;
    identifier: string;
  }>;
}

interface GoogleBookDetailsResponse {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    description?: string;
    publishedDate?: string;
    publisher?: string;
    pageCount?: number;
    categories?: string[];
    language?: string;
    previewLink?: string;
    infoLink?: string;
    averageRating?: number;
    ratingsCount?: number;
    industryIdentifiers?: Array<{
      type: string;
      identifier: string;
    }>;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
}

interface GoogleBooksResponse {
  totalItems?: number;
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
  category: "featured" | "popular" | "search",
): Promise<GoogleBooksResponse> {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;

  if (!apiKey) {
    throw new Error("GOOGLE_BOOKS_API_KEY is not configured.");
  }

  params.set("key", apiKey);

  const requestOptions: RequestInit & { next: { revalidate: number } } = {
    next: { revalidate: 3600 },
  };

  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes?${params}`,
    requestOptions,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch ${category} books from Google Books.`);
  }

  const data: GoogleBooksResponse = await response.json();

  return data;
}

export async function getFeaturedBooks(): Promise<FeaturedGoogleBook[]> {
  const params = new URLSearchParams({
    q: "subject:fiction",
    orderBy: "relevance",
    maxResults: "8",
    printType: "books",
  });

  return normalizeBooks(await fetchBooks(params, "featured"));
}

export async function getPopularBooks(): Promise<FeaturedGoogleBook[]> {
  const params = new URLSearchParams({
    q: "bestseller",
    maxResults: "8",
    orderBy: "relevance",
    printType: "books",
  });

  return normalizeBooks(await fetchBooks(params, "popular"));
}

export async function getGoogleBookById(
  id: string,
): Promise<GoogleBookDetails | null> {
  if (!id.trim()) {
    return null;
  }

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;

  if (!apiKey) {
    throw new Error("GOOGLE_BOOKS_API_KEY is not configured.");
  }

  const params = new URLSearchParams({ key: apiKey });

  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(id)}?${params}`,
    {
      next: { revalidate: 3600 },
    },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to fetch book details from Google Books.");
  }

  const data: GoogleBookDetailsResponse = await response.json();
  const volume = data.volumeInfo;

  if (!volume?.title) {
    return null;
  }

  return {
    id: data.id,
    title: volume.title,
    authors: volume.authors ?? ["Unknown author"],
    description: volume.description,
    publishedDate: volume.publishedDate,
    thumbnail: (
      volume.imageLinks?.thumbnail ??
      volume.imageLinks?.smallThumbnail
    )?.replace("http://", "https://"),
    publisher: volume.publisher,
    pageCount: volume.pageCount,
    categories: volume.categories,
    language: volume.language,
    previewLink: volume.previewLink,
    infoLink: volume.infoLink,
    averageRating: volume.averageRating,
    ratingsCount: volume.ratingsCount,
    industryIdentifiers: volume.industryIdentifiers,
  };
}

export interface GoogleBooksSearchResult {
  books: FeaturedGoogleBook[];
  totalItems: number;
}

export interface GoogleBooksPageResult extends GoogleBooksSearchResult {
  currentPage: number;
}

export async function searchGoogleBooks(
  query: string,
  startIndex = 0,
  maxResults = 20,
): Promise<GoogleBooksSearchResult> {
  if (!query.trim()) {
    return { books: [], totalItems: 0 };
  }

  const resultLimit = Math.min(maxResults, 20);
  const params = new URLSearchParams({
    q: query,
    startIndex: String(startIndex),
    maxResults: String(resultLimit),
    printType: "books",
  });

  const data = await fetchBooks(params, "search");

  return {
    books: normalizeBooks(data).slice(0, resultLimit),
    totalItems: data.totalItems ?? 0,
  };
}

export async function searchGoogleBooksPage(
  query: string,
  requestedPage: number,
  pageSize: number,
): Promise<GoogleBooksPageResult> {
  const firstPage = await searchGoogleBooks(query, 0, pageSize);
  const reportedPageCount = Math.max(
    1,
    Math.ceil(firstPage.totalItems / pageSize),
  );

  if (!firstPage.books.length) {
    return { ...firstPage, totalItems: 0, currentPage: 1 };
  }

  let lastAvailablePage = reportedPageCount;
  let lastAvailableResult = firstPage;

  if (reportedPageCount > 1) {
    const reportedLastPage = await searchGoogleBooks(
      query,
      (reportedPageCount - 1) * pageSize,
      pageSize,
    );

    if (reportedLastPage.books.length) {
      lastAvailableResult = reportedLastPage;
    } else {
      let firstAvailablePage = 1;
      let firstUnavailablePage = reportedPageCount;

      while (firstUnavailablePage - firstAvailablePage > 1) {
        const page = Math.floor(
          (firstAvailablePage + firstUnavailablePage) / 2,
        );
        const result = await searchGoogleBooks(
          query,
          (page - 1) * pageSize,
          pageSize,
        );

        if (result.books.length) {
          firstAvailablePage = page;
          lastAvailableResult = result;
        } else {
          firstUnavailablePage = page;
        }
      }

      lastAvailablePage = firstAvailablePage;
    }
  }

  const currentPage = Math.min(
    Math.max(requestedPage, 1),
    lastAvailablePage,
  );
  const result =
    currentPage === 1
      ? firstPage
      : currentPage === lastAvailablePage
        ? lastAvailableResult
        : await searchGoogleBooks(query, (currentPage - 1) * pageSize, pageSize);
  const totalItems =
    lastAvailablePage === reportedPageCount
      ? firstPage.totalItems
      : Math.min(
          firstPage.totalItems,
          (lastAvailablePage - 1) * pageSize + lastAvailableResult.books.length,
        );

  return {
    ...result,
    totalItems,
    currentPage,
  };
}
