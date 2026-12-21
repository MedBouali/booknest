import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createListing,
  deleteListing,
  getActiveListingsByBookId,
  getFilteredListings,
  getListingById,
  getListingsBySeller,
  getRecentListings,
  updateListing,
} from "./listing-service";
import {
  FirestoreError,
  firestoreRequest,
  getFirestoreDocumentData,
} from "@/lib/api/firebase/firestore";
import type { ExploreFilters } from "@/features/explore/types/explore-filters";
import type { ListingSortOption } from "@/features/explore/types/explore-sorting";
import type { CreateListingInput, Listing } from "@/types/listing";

vi.mock("@/lib/api/firebase/firestore", () => ({
  FirestoreError: class FirestoreError extends Error {
    constructor(
      message: string,
      readonly status: number,
      readonly code?: string,
    ) {
      super(message);
      this.name = "FirestoreError";
    }
  },
  firestoreRequest: vi.fn(),
  encodeFields: vi.fn((fields: Record<string, unknown>) => fields),
  encodeValue: vi.fn((value: unknown) => {
    if (typeof value === "string") {
      return { stringValue: value };
    }
    if (typeof value === "number") {
      return { doubleValue: value };
    }
    if (typeof value === "boolean") {
      return { booleanValue: value };
    }
    return { nullValue: null };
  }),
  getFirebaseUidFromIdToken: vi.fn((idToken: string) => {
    const payload = idToken.split(".")[1];
    if (!payload) {
      throw new Error("A valid Firebase ID token is required.");
    }

    const claims = JSON.parse(atob(payload));
    return claims.sub as string;
  }),
  getFirestoreDocumentData: vi.fn(),
}));

const idToken = `header.${btoa(JSON.stringify({ sub: "seller-123" }))}.signature`;
const mockInput: CreateListingInput = {
  googleBookId: "book-123",
  title: "Atomic Habits",
  authors: ["James Clear"],
  coverImage: "https://example.com/cover.jpg",
  price: 12,
  currency: "USD",
  condition: "like-new",
  quantity: 1,
  description: "Excellent condition.",
};
const mockListing: Listing = {
  id: "listing-123",
  ...mockInput,
  sellerId: "seller-123",
  status: "active",
  createdAt: "2026-12-16T12:00:00.000Z",
  updatedAt: "2026-12-16T12:00:00.000Z",
};
function getStoredFields(listing: Listing): Record<string, unknown> {
  const fields: Record<string, unknown> = { ...listing };
  delete fields.id;
  return fields;
}

const mockDocument = {
  name: "projects/booknest/databases/(default)/documents/listings/listing-123",
  fields: {},
};
const filteredListingSortCases: {
  sort: ListingSortOption | undefined;
  fieldPath: string;
  direction: "ASCENDING" | "DESCENDING";
  serverLimit: number | undefined;
}[] = [
  {
    sort: undefined,
    fieldPath: "price",
    direction: "ASCENDING",
    serverLimit: undefined,
  },
  {
    sort: "newest",
    fieldPath: "price",
    direction: "ASCENDING",
    serverLimit: undefined,
  },
  {
    sort: "price-asc",
    fieldPath: "price",
    direction: "ASCENDING",
    serverLimit: 7,
  },
  {
    sort: "price-desc",
    fieldPath: "price",
    direction: "DESCENDING",
    serverLimit: 7,
  },
  {
    sort: "title-asc",
    fieldPath: "price",
    direction: "ASCENDING",
    serverLimit: undefined,
  },
];

describe("Listing service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(firestoreRequest).mockReset();
    vi.mocked(firestoreRequest).mockResolvedValue(mockDocument);
    vi.mocked(getFirestoreDocumentData).mockReturnValue(
      getStoredFields(mockListing),
    );
  });

  it("creates an active listing owned by the UID in the ID token", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(mockDocument);

    const result = await createListing(mockInput, idToken);

    expect(firestoreRequest).toHaveBeenCalledWith(
      "listings",
      idToken,
      expect.objectContaining({ method: "POST" }),
    );
    expect(result.id).toBe("listing-123");
    expect(result.sellerId).toBe("seller-123");
    expect(result.status).toBe("active");
    const requestBody = JSON.parse(
      vi.mocked(firestoreRequest).mock.calls[0][2]?.body as string,
    );
    expect(requestBody.fields.sellerId).toBe("seller-123");
    expect(requestBody.fields.status).toBe("active");
    expect(requestBody.fields.createdAt).toMatchObject({
      stringValue: expect.any(String),
    });
    expect(requestBody.fields.updatedAt).toMatchObject({
      stringValue: expect.any(String),
    });
  });

  it("retrieves an active listing by document ID without signing in", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(mockDocument);

    await expect(getListingById("listing-123")).resolves.toEqual(
      mockListing,
    );
    expect(firestoreRequest).toHaveBeenCalledWith(
      "listings/listing-123",
      undefined,
    );
  });

  it("returns null when the listing does not exist", async () => {
    vi.mocked(firestoreRequest).mockRejectedValue(
      new FirestoreError("Not found", 404, "NOT_FOUND"),
    );

    await expect(getListingById("missing-listing")).resolves.toBeNull();
  });

  it("queries recent active listings in descending creation order", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue([{ document: mockDocument }]);

    const result = await getRecentListings(undefined, 100);

    expect(result).toEqual([mockListing]);
    expect(firestoreRequest).toHaveBeenCalledWith(
      ":runQuery",
      undefined,
      expect.objectContaining({ method: "POST" }),
    );
    const requestBody = JSON.parse(
      vi.mocked(firestoreRequest).mock.calls[0][2]?.body as string,
    );
    expect(requestBody.structuredQuery.where.fieldFilter.value.stringValue).toBe(
      "active",
    );
    expect(requestBody.structuredQuery.limit).toBe(20);
    expect(
      requestBody.structuredQuery.orderBy[0].direction,
    ).toBe("DESCENDING");
  });

  it("retrieves active listings for a specific Google Books ID", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue([{ document: mockDocument }]);

    const result = await getActiveListingsByBookId("book-123");

    expect(result).toEqual([mockListing]);
    expect(firestoreRequest).toHaveBeenCalledWith(
      ":runQuery",
      undefined,
      expect.objectContaining({ method: "POST" }),
    );

    const requestBody = JSON.parse(
      vi.mocked(firestoreRequest).mock.calls[0][2]?.body as string,
    );

    const filters =
      requestBody.structuredQuery.where.compositeFilter.filters;

    expect(
      filters.map(
        (filter: { fieldFilter: { field: { fieldPath: string } } }) =>
          filter.fieldFilter.field.fieldPath,
      ),
    ).toEqual(["googleBookId", "status"]);

    expect(filters[0].fieldFilter.value).toEqual({
      stringValue: "book-123",
    });
    expect(filters[1].fieldFilter.value).toEqual({
      stringValue: "active",
    });
    expect(requestBody.structuredQuery.limit).toBe(20);
  });

  it("caps book listing queries at 50 results", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue([]);

    await getActiveListingsByBookId("book-123", 100);

    const requestBody = JSON.parse(
      vi.mocked(firestoreRequest).mock.calls[0][2]?.body as string,
    );

    expect(requestBody.structuredQuery.limit).toBe(50);
  });

  it.each(["", "   ", "a".repeat(257)])(
    "rejects an invalid Google Books ID: %s",
    async (googleBookId) => {
      await expect(
        getActiveListingsByBookId(googleBookId),
      ).rejects.toThrow("A valid Google Books ID is required.");

      expect(firestoreRequest).not.toHaveBeenCalled();
    },
  );

  it.each(filteredListingSortCases)(
    "queries filtered listings using the $sort ordering",
    async ({ sort, fieldPath, direction, serverLimit }) => {
      vi.mocked(firestoreRequest).mockResolvedValue([
        { document: mockDocument },
      ]);
      const filters: ExploreFilters = {
        condition: "good",
        minPrice: 5,
        maxPrice: 20,
      };

      await getFilteredListings(filters, 7, sort);

      expect(firestoreRequest).toHaveBeenCalledWith(
        ":runQuery",
        undefined,
        expect.objectContaining({ method: "POST" }),
      );
      const requestBody = JSON.parse(
        vi.mocked(firestoreRequest).mock.calls[0][2]?.body as string,
      );
      const structuredQuery = requestBody.structuredQuery;

      expect(structuredQuery.orderBy).toEqual([
        {
          field: { fieldPath },
          direction,
        },
      ]);
      expect(structuredQuery.limit).toBe(serverLimit);
      expect(
        structuredQuery.where.compositeFilter.filters.map(
          (filter: { fieldFilter: { field: { fieldPath: string } } }) =>
            filter.fieldFilter.field.fieldPath,
        ),
      ).toEqual(["status", "condition", "price", "price"]);
      expect(
        structuredQuery.where.compositeFilter.filters[0].fieldFilter.value,
      ).toEqual({ stringValue: "active" });
    },
  );

  it("sorts and limits locally when price bounds conflict with the selected sort", async () => {
    const documents = [
      { ...mockDocument, name: "projects/booknest/documents/listings/cheap-z" },
      { ...mockDocument, name: "projects/booknest/documents/listings/mid-a" },
      { ...mockDocument, name: "projects/booknest/documents/listings/high-b" },
    ];
    vi.mocked(firestoreRequest).mockResolvedValue(
      documents.map((document) => ({ document })),
    );
    vi.mocked(getFirestoreDocumentData)
      .mockReturnValueOnce(
        getStoredFields({ ...mockListing, title: "Zebra", price: 5 }),
      )
      .mockReturnValueOnce(
        getStoredFields({ ...mockListing, title: "Apple", price: 10 }),
      )
      .mockReturnValueOnce(
        getStoredFields({ ...mockListing, title: "Birch", price: 15 }),
      );

    const result = await getFilteredListings(
      {
        condition: "",
        minPrice: 5,
        maxPrice: 20,
      },
      2,
      "title-asc",
    );

    expect(result.map((listing) => listing.title)).toEqual(["Apple", "Birch"]);
    const requestBody = JSON.parse(
      vi.mocked(firestoreRequest).mock.calls[0][2]?.body as string,
    );
    expect(requestBody.structuredQuery.orderBy).toEqual([
      { field: { fieldPath: "price" }, direction: "ASCENDING" },
    ]);
    expect(requestBody.structuredQuery).not.toHaveProperty("limit");
  });

  it("combines active status, condition, sorting, and server limit without price bounds", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue([{ document: mockDocument }]);

    await getFilteredListings(
      { condition: "good", minPrice: undefined, maxPrice: undefined },
      3,
      "title-asc",
    );

    const requestBody = JSON.parse(
      vi.mocked(firestoreRequest).mock.calls[0][2]?.body as string,
    );
    expect(requestBody.structuredQuery.where.compositeFilter.filters.map(
      (filter: { fieldFilter: { field: { fieldPath: string } } }) =>
        filter.fieldFilter.field.fieldPath,
    )).toEqual(["status", "condition"]);
    expect(requestBody.structuredQuery.orderBy).toEqual([
      { field: { fieldPath: "title" }, direction: "ASCENDING" },
    ]);
    expect(requestBody.structuredQuery.limit).toBe(3);
  });

  it("does not allow retrieving another seller's listings", async () => {
    await expect(
      getListingsBySeller("seller-456", idToken),
    ).rejects.toMatchObject({ status: 403 });
    expect(firestoreRequest).not.toHaveBeenCalled();
  });

  it("does not allow updating a listing owned by another user", async () => {
    vi.mocked(getFirestoreDocumentData).mockReturnValue({
      ...getStoredFields(mockListing),
      sellerId: "seller-456",
    });

    await expect(
      updateListing("listing-123", { title: "Changed" }, idToken),
    ).rejects.toMatchObject({ status: 403 });
    expect(firestoreRequest).toHaveBeenCalledTimes(1);
  });

  it("does not allow deleting a listing owned by another user", async () => {
    vi.mocked(getFirestoreDocumentData).mockReturnValue({
      ...getStoredFields(mockListing),
      sellerId: "seller-456",
    });

    await expect(deleteListing("listing-123", idToken)).rejects.toMatchObject({
      status: 403,
    });
    expect(firestoreRequest).toHaveBeenCalledTimes(1);
  });

  it("propagates Firestore errors", async () => {
    vi.mocked(firestoreRequest).mockRejectedValue(
      new FirestoreError("Firestore request failed.", 500),
    );

    await expect(createListing(mockInput, idToken)).rejects.toThrow(
      "Firestore request failed.",
    );
  });

  it("requires a token-derived UID when creating listings", async () => {
    await expect(createListing(mockInput, "invalid-token")).rejects.toThrow(
      "A valid Firebase ID token is required.",
    );
    expect(firestoreRequest).not.toHaveBeenCalled();
  });

  it.each([
    { price: 100_001 },
    { quantity: 1.5 },
    { quantity: 0 },
    { currency: "usd" },
    { authors: ["valid", 42] },
    { unexpectedField: "not stored in the listing schema" },
  ])("rejects invalid listing fields before writing: %o", async (overrides) => {
    const input = Object.assign({}, mockInput, overrides);

    await expect(createListing(input, idToken)).rejects.toThrow(
      "Listing fields are invalid.",
    );
    expect(firestoreRequest).not.toHaveBeenCalled();
  });

  it("rejects invalid updates before reading or writing a listing", async () => {
    await expect(
      updateListing("listing-123", { quantity: 10_000 }, idToken),
    ).rejects.toThrow("Listing updates are invalid.");
    expect(firestoreRequest).not.toHaveBeenCalled();
  });

  it("rejects malformed listing documents returned by Firestore", async () => {
    vi.mocked(getFirestoreDocumentData).mockReturnValue({
      ...getStoredFields(mockListing),
      quantity: 1.5,
    });

    await expect(getListingById("listing-123")).rejects.toThrow(
      "Firestore returned an invalid listing document.",
    );
  });

  it("supports owner updates and deletes", async () => {
    vi.mocked(firestoreRequest)
      .mockResolvedValueOnce(mockDocument)
      .mockResolvedValueOnce(mockDocument)
      .mockResolvedValueOnce(mockDocument)
      .mockResolvedValueOnce(undefined);

    await expect(
      updateListing("listing-123", { title: "Updated" }, idToken),
    ).resolves.toEqual(mockListing);
    const updateBody = JSON.parse(
      vi.mocked(firestoreRequest).mock.calls[1][2]?.body as string,
    );
    expect(updateBody.fields.updatedAt).toMatchObject({
      stringValue: expect.any(String),
    });
    await expect(deleteListing("listing-123", idToken)).resolves.toBeUndefined();
    expect(firestoreRequest).toHaveBeenCalledTimes(4);
    expect(firestoreRequest).toHaveBeenLastCalledWith(
      "listings/listing-123",
      idToken,
      { method: "DELETE" },
    );
  });
});
