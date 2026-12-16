import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPopularBooks } from "./google-books";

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
