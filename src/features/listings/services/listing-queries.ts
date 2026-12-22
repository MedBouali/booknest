import {
  FirestoreError,
  firestoreRequest,
  getFirebaseUidFromIdToken,
  encodeValue,
  type FirestoreDocument,
  type FirestoreValue,
} from "@/lib/api/firebase/firestore";
import type { ExploreFilters } from "@/features/explore/types/explore-filters";
import type { ListingSortOption } from "@/features/explore/types/explore-sorting";
import type { Listing } from "@/types/listing";

import { mapListing } from "./listing-firestore";
import { isListingCondition, isValidFilterPrice } from "./listing-validation";

interface FirestoreQueryResult {
  document?: FirestoreDocument;
}

interface FirestoreFieldFilter {
  fieldFilter: {
    field: { fieldPath: string };
    op: "EQUAL" | "GREATER_THAN_OR_EQUAL" | "LESS_THAN_OR_EQUAL";
    value: FirestoreValue;
  };
}

const sortOrder = {
  newest: {
    field: "createdAt",
    direction: "DESCENDING",
  },
  "price-asc": {
    field: "price",
    direction: "ASCENDING",
  },
  "price-desc": {
    field: "price",
    direction: "DESCENDING",
  },
  "title-asc": {
    field: "title",
    direction: "ASCENDING",
  },
} satisfies Record<
  ListingSortOption,
  {
    field: "createdAt" | "price" | "title";
    direction: "ASCENDING" | "DESCENDING";
  }
>;

function mapQueryResults(results?: FirestoreQueryResult[]): Listing[] {
  return (results ?? [])
    .filter(
      (
        result,
      ): result is FirestoreQueryResult & { document: FirestoreDocument } =>
        Boolean(result.document),
    )
    .map((result) => mapListing(result.document));
}

export async function getListingById(
  listingId: string,
  idToken?: string,
): Promise<Listing | null> {
  try {
    const document = await firestoreRequest<FirestoreDocument>(
      `listings/${encodeURIComponent(listingId)}`,
      idToken,
    );

    return document ? mapListing(document) : null;
  } catch (error) {
    if (error instanceof FirestoreError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function getRecentListings(
  idToken?: string,
  limit = 20,
): Promise<Listing[]> {
  const safeLimit = Number.isFinite(limit)
    ? Math.min(Math.max(Math.trunc(limit), 1), 20)
    : 20;
  const results = await firestoreRequest<FirestoreQueryResult[]>(
    ":runQuery",
    idToken,
    {
      method: "POST",
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "listings" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "status" },
              op: "EQUAL",
              value: { stringValue: "active" },
            },
          },
          orderBy: [
            {
              field: { fieldPath: "createdAt" },
              direction: "DESCENDING",
            },
          ],
          limit: safeLimit,
        },
      }),
    },
  );

  return mapQueryResults(results);
}

export async function getActiveListingsByBookId(
  googleBookId: string,
  limit = 20,
): Promise<Listing[]> {
  if (
    typeof googleBookId !== "string" ||
    !googleBookId.trim() ||
    googleBookId.length > 256
  ) {
    throw new Error("A valid Google Books ID is required.");
  }

  const safeLimit = Number.isFinite(limit)
    ? Math.min(Math.max(Math.trunc(limit), 1), 50)
    : 20;

  const results = await firestoreRequest<FirestoreQueryResult[]>(
    ":runQuery",
    undefined,
    {
      method: "POST",
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "listings" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                {
                  fieldFilter: {
                    field: { fieldPath: "googleBookId" },
                    op: "EQUAL",
                    value: encodeValue(googleBookId),
                  },
                },
                {
                  fieldFilter: {
                    field: { fieldPath: "status" },
                    op: "EQUAL",
                    value: encodeValue("active"),
                  },
                },
              ],
            },
          },
          limit: safeLimit,
        },
      }),
    },
  );

  return mapQueryResults(results);
}

export async function getFilteredListings(
  filters: ExploreFilters,
  limit = 20,
  sort: ListingSortOption = "newest",
): Promise<Listing[]> {
  const safeLimit = Number.isFinite(limit)
    ? Math.min(Math.max(Math.trunc(limit), 1), 20)
    : 20;
  if (
    (filters.condition && !isListingCondition(filters.condition)) ||
    (filters.minPrice !== undefined &&
      !isValidFilterPrice(filters.minPrice)) ||
    (filters.maxPrice !== undefined &&
      !isValidFilterPrice(filters.maxPrice)) ||
    (filters.minPrice !== undefined &&
      filters.maxPrice !== undefined &&
      filters.minPrice > filters.maxPrice)
  ) {
    throw new Error("Marketplace filters are invalid.");
  }

  const ordering = sortOrder[sort];
  if (!ordering) {
    throw new Error("Marketplace sort option is invalid.");
  }

  const fieldFilters: FirestoreFieldFilter[] = [
    {
      fieldFilter: {
        field: { fieldPath: "status" },
        op: "EQUAL",
        value: encodeValue("active"),
      },
    },
  ];

  if (filters.condition) {
    fieldFilters.push({
      fieldFilter: {
        field: { fieldPath: "condition" },
        op: "EQUAL",
        value: encodeValue(filters.condition),
      },
    });
  }

  if (filters.minPrice !== undefined) {
    fieldFilters.push({
      fieldFilter: {
        field: { fieldPath: "price" },
        op: "GREATER_THAN_OR_EQUAL",
        value: encodeValue(filters.minPrice),
      },
    });
  }

  if (filters.maxPrice !== undefined) {
    fieldFilters.push({
      fieldFilter: {
        field: { fieldPath: "price" },
        op: "LESS_THAN_OR_EQUAL",
        value: encodeValue(filters.maxPrice),
      },
    });
  }

  const where =
    fieldFilters.length === 1
      ? fieldFilters[0]
      : {
          compositeFilter: {
            op: "AND",
            filters: fieldFilters,
          },
        };
  const hasPriceRange =
    filters.minPrice !== undefined || filters.maxPrice !== undefined;
  const sortAfterPriceFilter = hasPriceRange && ordering.field !== "price";
  const queryOrdering = sortAfterPriceFilter
    ? { field: "price", direction: "ASCENDING" as const }
    : ordering;
  const results = await firestoreRequest<FirestoreQueryResult[]>(
    ":runQuery",
    undefined,
    {
      method: "POST",
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "listings" }],
          where,
          orderBy: [
            {
              field: {
                fieldPath: queryOrdering.field,
              },
              direction: queryOrdering.direction,
            },
          ],
          ...(sortAfterPriceFilter ? {} : { limit: safeLimit }),
        },
      }),
    },
  );

  const listings = mapQueryResults(results);

  if (!sortAfterPriceFilter) {
    return listings;
  }

  return listings
    .sort((left, right) => {
      const leftValue = left[ordering.field];
      const rightValue = right[ordering.field];
      const comparison =
        typeof leftValue === "number" && typeof rightValue === "number"
          ? leftValue - rightValue
          : String(leftValue).localeCompare(String(rightValue));

      return (
        (ordering.direction === "ASCENDING" ? comparison : -comparison) ||
        left.id.localeCompare(right.id)
      );
    })
    .slice(0, safeLimit);
}

export async function getListingsBySeller(
  sellerId: string,
  idToken: string,
  limit = 20,
): Promise<Listing[]> {
  const authenticatedUid = getFirebaseUidFromIdToken(idToken);

  if (sellerId !== authenticatedUid) {
    throw new FirestoreError(
      "You can only retrieve your own listings.",
      403,
      "PERMISSION_DENIED",
    );
  }

  const safeLimit = Number.isFinite(limit)
    ? Math.min(Math.max(Math.trunc(limit), 1), 50)
    : 20;
  const results = await firestoreRequest<FirestoreQueryResult[]>(
    ":runQuery",
    idToken,
    {
      method: "POST",
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "listings" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "sellerId" },
              op: "EQUAL",
              value: { stringValue: authenticatedUid },
            },
          },
          orderBy: [
            {
              field: { fieldPath: "createdAt" },
              direction: "DESCENDING",
            },
          ],
          limit: safeLimit,
        },
      }),
    },
  );

  return mapQueryResults(results);
}
