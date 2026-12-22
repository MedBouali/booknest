import {
  FirestoreError,
  firestoreRequest,
  getFirestoreDocumentData,
  type FirestoreDocument,
} from "@/lib/api/firebase/firestore";
import type { Listing } from "@/types/listing";

import { isStoredListingFields } from "./listing-validation";

function getDocumentId(name: string): string {
  const documentId = name.split("/").pop();

  if (!documentId) {
    throw new Error("Firestore returned a document without an ID.");
  }

  return documentId;
}

export function mapListing(document: FirestoreDocument): Listing {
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

export function getListingUpdateMask(fields: Record<string, unknown>): string {
  const params = new URLSearchParams();
  Object.keys(fields).forEach((field) => {
    params.append("updateMask.fieldPaths", field);
  });
  return params.toString();
}

export async function getListingForOwner(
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
