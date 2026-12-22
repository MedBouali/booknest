import type {
  ListingCondition,
  ListingStatus,
} from "@/types/listing";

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

export const CREATE_LISTING_FIELDS = [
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

export const UPDATE_LISTING_FIELDS = [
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

export function isValidFilterPrice(value: unknown): value is number {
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

export function isListingCondition(value: unknown): value is ListingCondition {
  return CONDITIONS.some((condition) => condition === value);
}

export function isValidListingFields(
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

export function isStoredListingFields(
  fields: Record<string, unknown>,
): fields is StoredListingFields {
  return isValidListingFields(
    fields,
    STORED_LISTING_FIELDS,
    STORED_LISTING_FIELDS,
  );
}
