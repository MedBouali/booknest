import {
  FirestoreError,
  encodeFields,
  firestoreRequest,
  getFirebaseUidFromIdToken,
  getFirestoreDocumentData,
  type FirestoreDocument,
} from "@/lib/api/firebase/firestore";
import type { PublicSellerProfile } from "@/types/seller";

type PublicSellerProfileInput = Pick<
  PublicSellerProfile,
  "displayName" | "photoURL"
>;

const PUBLIC_PROFILE_FIELDS = ["displayName", "photoURL", "createdAt"] as const;
const PROFILE_INPUT_FIELDS = ["displayName", "photoURL"] as const;

function isBoundedNullableString(
  value: unknown,
  maxLength: number,
): value is string | null {
  return (
    value === null ||
    (typeof value === "string" && value.length <= maxLength)
  );
}

function isIsoTimestamp(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const timestamp = Date.parse(value);
  return (
    Number.isFinite(timestamp) &&
    new Date(timestamp).toISOString() === value
  );
}

function isFirestoreStringValue(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length === 1 &&
    "stringValue" in value &&
    typeof value.stringValue === "string"
  );
}

function isFirestoreNullableStringValue(value: unknown): boolean {
  return (
    isFirestoreStringValue(value) ||
    (typeof value === "object" &&
      value !== null &&
      !Array.isArray(value) &&
      Object.keys(value).length === 1 &&
      "nullValue" in value &&
      value.nullValue === null)
  );
}

function isValidProfileInput(
  input: unknown,
): input is PublicSellerProfileInput {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return false;
  }

  const keys = Object.keys(input);

  return (
    keys.length === PROFILE_INPUT_FIELDS.length &&
    keys.every((key) => PROFILE_INPUT_FIELDS.some((field) => field === key)) &&
    PROFILE_INPUT_FIELDS.every((key) =>
      Object.prototype.hasOwnProperty.call(input, key),
    ) &&
    "displayName" in input &&
    "photoURL" in input &&
    isBoundedNullableString(input.displayName, 100) &&
    isBoundedNullableString(input.photoURL, 2048)
  );
}

function validateUid(uid: string): void {
  if (
    typeof uid !== "string" ||
    uid.length === 0 ||
    uid.length > 128 ||
    uid.includes("/")
  ) {
    throw new Error("A valid seller UID is required.");
  }
}

function mapPublicSellerProfile(
  document: FirestoreDocument,
  expectedUid: string,
): PublicSellerProfile {
  const fields = document.fields;
  if (
    typeof document.name !== "string" ||
    typeof fields !== "object" ||
    fields === null ||
    Array.isArray(fields)
  ) {
    throw new Error("Firestore returned an invalid public seller profile.");
  }

  const fieldNames = Object.keys(fields);
  if (
    fieldNames.length !== PUBLIC_PROFILE_FIELDS.length ||
    fieldNames.some(
      (key) => !PUBLIC_PROFILE_FIELDS.some((field) => field === key),
    ) ||
    !isFirestoreNullableStringValue(fields.displayName) ||
    !isFirestoreNullableStringValue(fields.photoURL) ||
    !isFirestoreStringValue(fields.createdAt)
  ) {
    throw new Error("Firestore returned an invalid public seller profile.");
  }

  const pathSegments = document.name.split("/");
  const documentId = pathSegments.at(-1);
  const collectionId = pathSegments.at(-2);
  const data = getFirestoreDocumentData(document);
  const keys = Object.keys(data);

  if (
    collectionId !== "sellerProfiles" ||
    documentId !== expectedUid ||
    keys.length !== PUBLIC_PROFILE_FIELDS.length ||
    keys.some((key) => !PUBLIC_PROFILE_FIELDS.some((field) => field === key)) ||
    !PUBLIC_PROFILE_FIELDS.every((key) =>
      Object.prototype.hasOwnProperty.call(data, key),
    ) ||
    !isBoundedNullableString(data.displayName, 100) ||
    !isBoundedNullableString(data.photoURL, 2048) ||
    !isIsoTimestamp(data.createdAt)
  ) {
    throw new Error("Firestore returned an invalid public seller profile.");
  }

  return {
    displayName: data.displayName,
    photoURL: data.photoURL,
    createdAt: data.createdAt,
  };
}

export async function getPublicSellerProfile(
  uid: string,
): Promise<PublicSellerProfile | null> {
  validateUid(uid);

  try {
    const document = await firestoreRequest<FirestoreDocument>(
      `sellerProfiles/${encodeURIComponent(uid)}`,
    );

    return document ? mapPublicSellerProfile(document, uid) : null;
  } catch (error) {
    if (error instanceof FirestoreError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function getPublicSellerProfiles(
  uids: string[],
): Promise<Record<string, PublicSellerProfile | null>> {
  const uniqueUids = [...new Set(uids)];
  const profiles = await Promise.all(
    uniqueUids.map(
      async (uid) => [uid, await getPublicSellerProfile(uid)] as const,
    ),
  );

  return Object.fromEntries(profiles);
}

function buildUpdatePath(uid: string): string {
  const updateMask = new URLSearchParams();
  PROFILE_INPUT_FIELDS.forEach((field) => {
    updateMask.append("updateMask.fieldPaths", field);
  });

  return `sellerProfiles/${encodeURIComponent(uid)}?${updateMask.toString()}`;
}

async function updatePublicSellerProfile(
  uid: string,
  input: PublicSellerProfileInput,
  idToken: string,
): Promise<PublicSellerProfile> {
  const document = await firestoreRequest<FirestoreDocument>(
    buildUpdatePath(uid),
    idToken,
    {
      method: "PATCH",
      body: JSON.stringify({
        fields: encodeFields({
          displayName: input.displayName,
          photoURL: input.photoURL,
        }),
      }),
    },
  );

  if (!document) {
    throw new Error("Firestore did not return the updated seller profile.");
  }

  return mapPublicSellerProfile(document, uid);
}

export async function syncPublicSellerProfile(
  input: PublicSellerProfileInput,
  idToken: string,
): Promise<PublicSellerProfile> {
  const uid = getFirebaseUidFromIdToken(idToken);
  const profileFields: Record<string, unknown> = { ...input };

  if (!isValidProfileInput(profileFields)) {
    throw new Error("Public seller profile fields are invalid.");
  }

  const existingProfile = await getPublicSellerProfile(uid);
  if (existingProfile) {
    return updatePublicSellerProfile(uid, profileFields, idToken);
  }

  const fields = encodeFields({
    ...profileFields,
    createdAt: new Date().toISOString(),
  });

  try {
    const document = await firestoreRequest<FirestoreDocument>(
      `sellerProfiles?documentId=${encodeURIComponent(uid)}`,
      idToken,
      {
        method: "POST",
        body: JSON.stringify({ fields }),
      },
    );

    if (!document) {
      throw new Error("Firestore did not return the created seller profile.");
    }

    return mapPublicSellerProfile(document, uid);
  } catch (error) {
    if (error instanceof FirestoreError && error.status === 409) {
      const profileCreatedByAnotherSignIn = await getPublicSellerProfile(uid);
      if (profileCreatedByAnotherSignIn) {
        return updatePublicSellerProfile(uid, profileFields, idToken);
      }
    }

    throw error;
  }
}
