import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createListing,
  deleteListing,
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
const mockDocument = {
  name: "projects/booknest/databases/(default)/documents/listings/listing-123",
  fields: {},
};
const filteredListingSortCases: {
  sort: ListingSortOption | undefined;
  fieldPath: string;
  direction: "ASCENDING" | "DESCENDING";
}[] = [
  { sort: undefined, fieldPath: "createdAt", direction: "DESCENDING" },
  { sort: "newest", fieldPath: "createdAt", direction: "DESCENDING" },
  { sort: "price-asc", fieldPath: "price", direction: "ASCENDING" },
  { sort: "price-desc", fieldPath: "price", direction: "DESCENDING" },
  { sort: "title-asc", fieldPath: "title", direction: "ASCENDING" },
];

describe("Listing service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(firestoreRequest).mockReset();
    vi.mocked(firestoreRequest).mockResolvedValue(mockDocument);
    vi.mocked(getFirestoreDocumentData).mockReturnValue({ ...mockListing });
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
  });

  it("retrieves a listing by document ID", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(mockDocument);

    await expect(getListingById("listing-123", idToken)).resolves.toEqual(
      mockListing,
    );
    expect(firestoreRequest).toHaveBeenCalledWith(
      "listings/listing-123",
      idToken,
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

  it.each(filteredListingSortCases)(
    "queries filtered listings using the $sort ordering",
    async ({ sort, fieldPath, direction }) => {
      vi.mocked(firestoreRequest).mockResolvedValue([
        { document: mockDocument },
      ]);
      const filters: ExploreFilters = {
        category: "fiction",
        condition: "good",
        minPrice: 5,
        maxPrice: 20,
        availableOnly: true,
      };

      await getFilteredListings(filters, 7, sort);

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
      expect(structuredQuery.limit).toBe(7);
      expect(
        structuredQuery.where.compositeFilter.filters.map(
          (filter: { fieldFilter: { field: { fieldPath: string } } }) =>
            filter.fieldFilter.field.fieldPath,
        ),
      ).toEqual(["status", "category", "condition", "price", "price"]);
    },
  );

  it("does not allow retrieving another seller's listings", async () => {
    await expect(
      getListingsBySeller("seller-456", idToken),
    ).rejects.toMatchObject({ status: 403 });
    expect(firestoreRequest).not.toHaveBeenCalled();
  });

  it("does not allow updating a listing owned by another user", async () => {
    vi.mocked(getFirestoreDocumentData).mockReturnValue({
      ...mockListing,
      sellerId: "seller-456",
    });

    await expect(
      updateListing("listing-123", { title: "Changed" }, idToken),
    ).rejects.toMatchObject({ status: 403 });
    expect(firestoreRequest).toHaveBeenCalledTimes(1);
  });

  it("does not allow deleting a listing owned by another user", async () => {
    vi.mocked(getFirestoreDocumentData).mockReturnValue({
      ...mockListing,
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

  it("supports owner updates and deletes", async () => {
    vi.mocked(firestoreRequest)
      .mockResolvedValueOnce(mockDocument)
      .mockResolvedValueOnce(mockDocument)
      .mockResolvedValueOnce(mockDocument)
      .mockResolvedValueOnce(undefined);

    await expect(
      updateListing("listing-123", { title: "Updated" }, idToken),
    ).resolves.toEqual(mockListing);
    await expect(deleteListing("listing-123", idToken)).resolves.toBeUndefined();
    expect(firestoreRequest).toHaveBeenCalledTimes(4);
    expect(firestoreRequest).toHaveBeenLastCalledWith(
      "listings/listing-123",
      idToken,
      { method: "DELETE" },
    );
  });
});
