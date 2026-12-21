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

interface StoredListingFields extends Record<string, unknown> {
  googleBookId: string;
  sellerId: string;
  title: string;
  authors: string[];
  coverImage: string | null;
  price: number;
  currency: string;
  condition: ListingCondition;
  quantity: number;
  description: string;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

const CREATE_LISTING_FIELDS = [
  "googleBookId",
  "title",
  "authors",
  "coverImage",
  "price",
  "currency",
  "condition",
  "quantity",
  "description",
] as const;
const UPDATE_LISTING_FIELDS = [
  "title",
  "authors",
  "coverImage",
  "price",
  "currency",
  "condition",
  "quantity",
  "description",
  "status",
] as const;
const STORED_LISTING_FIELDS = [
  ...CREATE_LISTING_FIELDS,
  "sellerId",
  "status",
  "createdAt",
  "updatedAt",
] as const;

const CONDITIONS: readonly ListingCondition[] = [
  "new",
  "like-new",
  "good",
  "acceptable",
];
const STATUSES: readonly ListingStatus[] = ["active", "sold", "inactive"];
const MAX_PRICE = 100_000;
const MAX_QUANTITY = 9_999;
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

function isListingCondition(value: unknown): value is ListingCondition {
  return CONDITIONS.some((condition) => condition === value);
}

function isListingStatus(value: unknown): value is ListingStatus {
  return STATUSES.some((status) => status === value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= 20 &&
    value.every(
      (item: unknown) => typeof item === "string" && item.length <= 500,
    )
  );
}

function isValidPrice(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= MAX_PRICE
  );
}

function isValidFilterPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isValidQuantity(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= MAX_QUANTITY
  );
}

function isBoundedString(
  value: unknown,
  maxLength: number,
  allowEmpty = true,
): value is string {
  return (
    typeof value === "string" &&
    value.length <= maxLength &&
    (allowEmpty || value.length > 0)
  );
}

function isValidListingFields(
  fields: Record<string, unknown>,
  requiredFields: readonly string[],
  allowedFields: readonly string[],
): boolean {
  const fieldNames = Object.keys(fields);

  if (
    fieldNames.some((field) => !allowedFields.includes(field)) ||
    requiredFields.some(
      (field) => !Object.prototype.hasOwnProperty.call(fields, field),
    )
  ) {
    return false;
  }

  const has = (field: string) =>
    Object.prototype.hasOwnProperty.call(fields, field);

  return (
    (!has("googleBookId") ||
      isBoundedString(fields.googleBookId, 256, false)) &&
    (!has("sellerId") || isBoundedString(fields.sellerId, 128, false)) &&
    (!has("title") || isBoundedString(fields.title, 500, false)) &&
    (!has("authors") || isStringArray(fields.authors)) &&
    (!has("coverImage") ||
      fields.coverImage === null ||
      isBoundedString(fields.coverImage, 2048)) &&
    (!has("price") || isValidPrice(fields.price)) &&
    (!has("currency") ||
      (typeof fields.currency === "string" &&
        /^[A-Z]{3}$/.test(fields.currency))) &&
    (!has("condition") || isListingCondition(fields.condition)) &&
    (!has("quantity") || isValidQuantity(fields.quantity)) &&
    (!has("description") || isBoundedString(fields.description, 5000)) &&
    (!has("status") || isListingStatus(fields.status)) &&
    (!has("createdAt") || isBoundedString(fields.createdAt, 64, false)) &&
    (!has("updatedAt") || isBoundedString(fields.updatedAt, 64, false))
  );
}

function isStoredListingFields(
  fields: Record<string, unknown>,
): fields is StoredListingFields {
  return isValidListingFields(
    fields,
    STORED_LISTING_FIELDS,
    STORED_LISTING_FIELDS,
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

  if (!isStoredListingFields(data)) {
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
  const inputFields: Record<string, unknown> = { ...input };

  if (
    !isValidListingFields(
      inputFields,
      CREATE_LISTING_FIELDS,
      CREATE_LISTING_FIELDS,
    )
  ) {
    throw new Error("Listing fields are invalid.");
  }

  const now = new Date().toISOString();

  const fields = encodeFields({
    googleBookId: input.googleBookId,
    title: input.title,
    authors: input.authors,
    coverImage: input.coverImage,
    price: input.price,
    currency: input.currency,
    condition: input.condition,
    quantity: input.quantity,
    description: input.description,
    sellerId,
    status: "active",
  });

  fields.createdAt = { stringValue: now };
  fields.updatedAt = { stringValue: now };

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

  return (results ?? [])
    .filter(
      (
        result,
      ): result is FirestoreQueryResult & {
        document: FirestoreDocument;
      } => Boolean(result.document),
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

  const listings = (results ?? [])
    .filter(
      (
        result,
      ): result is FirestoreQueryResult & { document: FirestoreDocument } =>
        Boolean(result.document),
    )
    .map((result) => mapListing(result.document));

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

  const fields: Record<string, unknown> = Object.fromEntries(
    Object.entries(updates).filter(([, value]) => value !== undefined),
  );

  if (
    Object.keys(fields).length === 0 ||
    !isValidListingFields(fields, [], UPDATE_LISTING_FIELDS)
  ) {
    throw new Error("Listing updates are invalid.");
  }

  await getListingForOwner(listingId, idToken, authenticatedUid);

  const updatedAt = new Date().toISOString();
  const encodedFields = encodeFields(fields);

  encodedFields.updatedAt = { stringValue: updatedAt };

  const document = await firestoreRequest<FirestoreDocument>(
    `listings/${encodeURIComponent(listingId)}?${getListingUpdateMask({
      ...fields,
      updatedAt,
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
