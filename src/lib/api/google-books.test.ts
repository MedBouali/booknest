import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getGoogleBookById,
  getPopularBooks,
  searchGoogleBooks,
  searchGoogleBooksPage,
} from "./google-books";

describe("getGoogleBookById", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("GOOGLE_BOOKS_API_KEY", "test-api-key");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  it("fetches and normalizes book details", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        id: "book/1",
        volumeInfo: {
          title: "Dune",
          authors: ["Frank Herbert"],
          publishedDate: "1965",
          publisher: "Chilton",
          pageCount: 412,
          categories: ["Science Fiction"],
          language: "en",
          previewLink: "https://example.com/preview",
          infoLink: "https://example.com/info",
          averageRating: 4.5,
          ratingsCount: 120,
          industryIdentifiers: [
            { type: "ISBN_13", identifier: "9780441172719" },
          ],
          imageLinks: {
            thumbnail: "http://example.com/dune.jpg",
          },
        },
      }),
    });

    await expect(getGoogleBookById("book/1")).resolves.toEqual({
      id: "book/1",
      title: "Dune",
      authors: ["Frank Herbert"],
      description: undefined,
      publishedDate: "1965",
      thumbnail: "https://example.com/dune.jpg",
      publisher: "Chilton",
      pageCount: 412,
      categories: ["Science Fiction"],
      language: "en",
      previewLink: "https://example.com/preview",
      infoLink: "https://example.com/info",
      averageRating: 4.5,
      ratingsCount: 120,
      industryIdentifiers: [{ type: "ISBN_13", identifier: "9780441172719" }],
    });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe(
      "https://www.googleapis.com/books/v1/volumes/book%2F1?key=test-api-key",
    );
    expect(options).toEqual({ next: { revalidate: 3600 } });
  });

  it("returns null without fetching for a blank ID", async () => {
    await expect(getGoogleBookById("  ")).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns null when the book does not exist", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 404 });

    await expect(getGoogleBookById("missing-book")).resolves.toBeNull();
  });
});

describe("getPopularBooks", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("GOOGLE_BOOKS_API_KEY", "test-api-key");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  it("uses the bestseller search and normalizes returned books", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "book-1",
            volumeInfo: {
              title: "Popular Book",
              imageLinks: { smallThumbnail: "http://example.com/book.jpg" },
            },
          },
          { id: "book-2", volumeInfo: {} },
        ],
      }),
    });

    await expect(getPopularBooks()).resolves.toEqual([
      {
        id: "book-1",
        title: "Popular Book",
        authors: ["Unknown author"],
        description: undefined,
        publishedDate: undefined,
        thumbnail: "https://example.com/book.jpg",
      },
    ]);

    const [url, options] = fetchMock.mock.calls[0];
    const parsedUrl = new URL(url);
    expect(parsedUrl.searchParams.get("q")).toBe("bestseller");
    expect(parsedUrl.searchParams.get("maxResults")).toBe("8");
    expect(parsedUrl.searchParams.get("orderBy")).toBe("relevance");
    expect(parsedUrl.searchParams.get("printType")).toBe("books");
    expect(parsedUrl.searchParams.get("key")).toBe("test-api-key");
    expect(options).toEqual({ next: { revalidate: 3600 } });
  });
});

describe("searchGoogleBooks", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("GOOGLE_BOOKS_API_KEY", "test-api-key");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  it("uses the query and pagination, caps results at 20, and normalizes books", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        totalItems: 42,
        items: [
          {
            id: "book-1",
            volumeInfo: {
              title: "Dune",
              authors: ["Frank Herbert"],
              imageLinks: { thumbnail: "http://example.com/dune.jpg" },
            },
          },
        ],
      }),
    });

    await expect(searchGoogleBooks("intitle:Dune", 20, 50)).resolves.toEqual({
      totalItems: 42,
      books: [
        {
          id: "book-1",
          title: "Dune",
          authors: ["Frank Herbert"],
          description: undefined,
          publishedDate: undefined,
          thumbnail: "https://example.com/dune.jpg",
        },
      ],
    });

    const [url, options] = fetchMock.mock.calls[0];
    const parsedUrl = new URL(url);
    expect(parsedUrl.searchParams.get("q")).toBe("intitle:Dune");
    expect(parsedUrl.searchParams.get("startIndex")).toBe("20");
    expect(parsedUrl.searchParams.get("maxResults")).toBe("20");
    expect(parsedUrl.searchParams.get("printType")).toBe("books");
    expect(parsedUrl.searchParams.get("key")).toBe("test-api-key");
    expect(options).toEqual({ next: { revalidate: 3600 } });
  });

  it.each([
    { type: "title", query: "intitle:Dune", title: "Dune" },
    {
      type: "author",
      query: "inauthor:Frank Herbert",
      title: "Dune",
    },
    {
      type: "ISBN",
      query: "isbn:9780441172719",
      title: "Dune",
    },
  ])("returns matching books for a $type search", async ({ query, title }) => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        totalItems: 1,
        items: [{ id: "book-1", volumeInfo: { title } }],
      }),
    });

    const result = await searchGoogleBooks(query);

    expect(result.totalItems).toBe(1);
    expect(result.books).toHaveLength(1);
    expect(result.books[0].title).toBe(title);
    expect(new URL(fetchMock.mock.calls[0][0]).searchParams.get("q")).toBe(
      query,
    );
  });

  it("returns an empty result without fetching for an empty query", async () => {
    await expect(searchGoogleBooks("  ")).resolves.toEqual({
      books: [],
      totalItems: 0,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns no books when the response has no items", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ totalItems: 7 }),
    });

    await expect(searchGoogleBooks("Dune")).resolves.toEqual({
      books: [],
      totalItems: 7,
    });
  });

  it("sends the requested startIndex", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ totalItems: 0 }),
    });

    await searchGoogleBooks("Dune", 15);

    expect(
      new URL(fetchMock.mock.calls[0][0]).searchParams.get("startIndex"),
    ).toBe("15");
  });

  it("returns no more than the requested maxResults", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        totalItems: 3,
        items: ["Dune", "Dune Messiah", "Children of Dune"].map(
          (title, index) => ({
            id: `book-${index + 1}`,
            volumeInfo: { title },
          }),
        ),
      }),
    });

    const result = await searchGoogleBooks("Dune", 0, 2);

    expect(result.books.map((book) => book.title)).toEqual([
      "Dune",
      "Dune Messiah",
    ]);
    expect(
      new URL(fetchMock.mock.calls[0][0]).searchParams.get("maxResults"),
    ).toBe("2");
  });

  it("throws when the Google Books API returns an error", async () => {
    fetchMock.mockResolvedValue({ ok: false });

    await expect(searchGoogleBooks("Dune")).rejects.toThrow(
      "Failed to fetch search books from Google Books.",
    );
  });

  it("caps the result count at the last page that contains books", async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          totalItems: 580,
          items: [{ id: "first-page-book", volumeInfo: { title: "First" } }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ totalItems: 600, items: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          totalItems: 600,
          items: [{ id: "page-15-book", volumeInfo: { title: "Page 15" } }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          totalItems: 600,
          items: [{ id: "page-22-book", volumeInfo: { title: "Page 22" } }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ totalItems: 600, items: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          totalItems: 600,
          items: [
            { id: "page-23-book", volumeInfo: { title: "Last accessible" } },
          ],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ totalItems: 600, items: [] }),
      });

    const result = await searchGoogleBooksPage("game of thrones", 29, 20);

    expect(result.totalItems).toBe(441);
    expect(result.currentPage).toBe(23);
    expect(result.books[0]?.title).toBe("Last accessible");
    expect(
      fetchMock.mock.calls.map(([url]) =>
        new URL(url).searchParams.get("startIndex"),
      ),
    ).toEqual(["0", "560", "280", "420", "480", "440", "460"]);
  });
});
