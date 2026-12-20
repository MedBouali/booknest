import {
  FirestoreError,
  firestoreRequest,
  getFirebaseUidFromIdToken,
  getFirestoreDocumentData,
  encodeFields,
  encodeValue,
  type FirestoreDocument,
  type FirestoreValue,
} from "@/lib/api/firebase/firestore";
import type { ExploreFilters } from "@/features/explore/types/explore-filters";
import type { ListingSortOption } from "@/features/explore/types/explore-sorting";
import type {
  CreateListingInput,
  Listing,
  ListingCondition,
  ListingStatus,
  UpdateListingInput,
} from "@/types/listing";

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

const CONDITIONS: readonly ListingCondition[] = [
  "new",
  "like-new",
  "good",
  "acceptable",
];
const STATUSES: readonly ListingStatus[] = ["active", "sold", "inactive"];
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
  { field: string; direction: "ASCENDING" | "DESCENDING" }
>;

function isListingCondition(value: unknown): value is ListingCondition {
  return CONDITIONS.some((condition) => condition === value);
}

function isListingStatus(value: unknown): value is ListingStatus {
  return STATUSES.some((status) => status === value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => typeof item === "string")
  );
}

function getDocumentId(name: string): string {
  const documentId = name.split("/").pop();

  if (!documentId) {
    throw new Error("Firestore returned a document without an ID.");
  }

  return documentId;
}

function mapListing(document: FirestoreDocument): Listing {
  const data = getFirestoreDocumentData(document);

  if (
    typeof data.googleBookId !== "string" ||
    typeof data.sellerId !== "string" ||
    typeof data.title !== "string" ||
    !isStringArray(data.authors) ||
    (typeof data.coverImage !== "string" && data.coverImage !== null) ||
    typeof data.price !== "number" ||
    typeof data.currency !== "string" ||
    !isListingCondition(data.condition) ||
    typeof data.quantity !== "number" ||
    typeof data.description !== "string" ||
    !isListingStatus(data.status) ||
    typeof data.createdAt !== "string" ||
    typeof data.updatedAt !== "string"
  ) {
    throw new Error("Firestore returned an invalid listing document.");
  }

  return {
    id: getDocumentId(document.name),
    googleBookId: data.googleBookId,
    sellerId: data.sellerId,
    title: data.title,
    authors: data.authors,
    coverImage: data.coverImage,
    price: data.price,
    currency: data.currency,
    condition: data.condition,
    quantity: data.quantity,
    description: data.description,
    status: data.status,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function getListingUpdateMask(fields: Record<string, unknown>): string {
  const params = new URLSearchParams();
  Object.keys(fields).forEach((field) => {
    params.append("updateMask.fieldPaths", field);
  });
  return params.toString();
}

async function getListingForOwner(
  listingId: string,
  idToken: string,
  authenticatedUid: string,
): Promise<Listing> {
  let document: FirestoreDocument | undefined;

  try {
    document = await firestoreRequest<FirestoreDocument>(
      `listings/${encodeURIComponent(listingId)}`,
      idToken,
    );
  } catch (error) {
    if (error instanceof FirestoreError && error.status === 404) {
      throw new FirestoreError("Listing not found.", 404, "NOT_FOUND");
    }

    throw error;
  }

  if (!document) {
    throw new FirestoreError("Listing not found.", 404, "NOT_FOUND");
  }

  const listing = mapListing(document);

  if (listing.sellerId !== authenticatedUid) {
    throw new FirestoreError(
      "You can only modify your own listings.",
      403,
      "PERMISSION_DENIED",
    );
  }

  return listing;
}

export async function createListing(
  input: CreateListingInput,
  idToken: string,
): Promise<Listing> {
  const sellerId = getFirebaseUidFromIdToken(idToken);

  const price = Number(input.price);

  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Listing price must be a valid non-negative number.");
  }

  const now = new Date().toISOString();

  const fields = encodeFields({
    ...input,
    price,
    sellerId,
    status: "active",
  });

  fields.createdAt = { timestampValue: now };
  fields.updatedAt = { timestampValue: now };

  const document = await firestoreRequest<FirestoreDocument>(
    "listings",
    idToken,
    {
      method: "POST",
      body: JSON.stringify({ fields }),
    },
  );

  if (!document) {
    throw new Error("Firestore did not return the created listing.");
  }

  return mapListing(document);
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

  return (results ?? [])
    .filter(
      (
        result,
      ): result is FirestoreQueryResult & { document: FirestoreDocument } =>
        Boolean(result.document),
    )
    .map((result) => mapListing(result.document));
}

export async function getFilteredListings(
  filters: ExploreFilters,
  limit = 20,
  sort: ListingSortOption = "newest",
): Promise<Listing[]> {
  const safeLimit = Number.isFinite(limit)
    ? Math.min(Math.max(Math.trunc(limit), 1), 20)
    : 20;
  const ordering = sortOrder[sort];
  const fieldFilters: FirestoreFieldFilter[] = [
    {
      fieldFilter: {
        field: { fieldPath: "status" },
        op: "EQUAL",
        value: encodeValue("active"),
      },
    },
  ];

  if (filters.category) {
    fieldFilters.push({
      fieldFilter: {
        field: { fieldPath: "category" },
        op: "EQUAL",
        value: encodeValue(filters.category),
      },
    });
  }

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
                fieldPath: ordering.field,
              },
              direction: ordering.direction,
            },
          ],
          limit: safeLimit,
        },
      }),
    },
  );

  return (results ?? [])
    .filter(
      (
        result,
      ): result is FirestoreQueryResult & { document: FirestoreDocument } =>
        Boolean(result.document),
    )
    .map((result) => mapListing(result.document));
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

  return (results ?? [])
    .filter(
      (
        result,
      ): result is FirestoreQueryResult & { document: FirestoreDocument } =>
        Boolean(result.document),
    )
    .map((result) => mapListing(result.document));
}

export async function updateListing(
  listingId: string,
  updates: UpdateListingInput,
  idToken: string,
): Promise<Listing> {
  const authenticatedUid = getFirebaseUidFromIdToken(idToken);

  await getListingForOwner(listingId, idToken, authenticatedUid);

  const fields: Record<string, unknown> = {
    ...updates,
  };

  if (updates.price !== undefined) {
    const price = Number(updates.price);

    if (!Number.isFinite(price) || price < 0) {
      throw new Error("Listing price must be a valid non-negative number.");
    }

    fields.price = price;
  }

  const encodedFields = encodeFields(fields);

  encodedFields.updatedAt = {
    timestampValue: new Date().toISOString(),
  };

  const document = await firestoreRequest<FirestoreDocument>(
    `listings/${encodeURIComponent(listingId)}?${getListingUpdateMask({
      ...fields,
      updatedAt: new Date().toISOString(),
    })}`,
    idToken,
    {
      method: "PATCH",
      body: JSON.stringify({
        fields: encodedFields,
      }),
    },
  );

  if (!document) {
    throw new Error("Firestore did not return the updated listing.");
  }

  return mapListing(document);
}

export async function deleteListing(
  listingId: string,
  idToken: string,
): Promise<void> {
  const authenticatedUid = getFirebaseUidFromIdToken(idToken);
  await getListingForOwner(listingId, idToken, authenticatedUid);
  await firestoreRequest<void>(
    `listings/${encodeURIComponent(listingId)}`,
    idToken,
    { method: "DELETE" },
  );
}
