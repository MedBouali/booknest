import {
  encodeFields,
  firestoreRequest,
  getFirebaseUidFromIdToken,
  type FirestoreDocument,
} from "@/lib/api/firebase/firestore";
import type {
  CreateListingInput,
  Listing,
  UpdateListingInput,
} from "@/types/listing";

import {
  CREATE_LISTING_FIELDS,
  UPDATE_LISTING_FIELDS,
  isValidListingFields,
} from "./listing-validation";
import {
  getListingForOwner,
  getListingUpdateMask,
  mapListing,
} from "./listing-firestore";

export {
  getActiveListingsByBookId,
  getFilteredListings,
  getListingById,
  getListingsBySeller,
  getRecentListings,
} from "./listing-queries";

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
