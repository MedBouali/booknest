import {
  FirestoreError,
  firestoreRequest,
  getFirebaseUidFromIdToken,
  getFirestoreDocumentData,
  encodeFields,
  type FirestoreDocument,
} from "@/lib/api/firebase/firestore";
import type {
  AuthUser,
  CreateUserProfileInput,
  UpdateUserProfileInput,
  UserProfile,
} from "@/types/user";
import { syncPublicSellerProfile } from "@/features/seller/services";

const PROFILE_UPDATE_FIELDS = new Set([
  "displayName",
  "photoURL",
  "phoneNumber",
  "address",
  "bio",
]);
const PROFILE_CREATE_FIELDS = new Set([
  "uid",
  "email",
  "displayName",
  "photoURL",
  "phoneNumber",
  "address",
  "bio",
]);

function assertAuthenticatedUid(uid: string, idToken: string): void {
  if (!uid || getFirebaseUidFromIdToken(idToken) !== uid) {
    throw new FirestoreError(
      "You can only access your own user profile.",
      403,
      "PERMISSION_DENIED",
    );
  }
}

function mapUserProfile(document: FirestoreDocument): UserProfile {
  const data = getFirestoreDocumentData(document);

  if (
    typeof data.uid !== "string" ||
    typeof data.email !== "string" ||
    (typeof data.displayName !== "string" && data.displayName !== null) ||
    (typeof data.photoURL !== "string" && data.photoURL !== null) ||
    (data.role !== "user" && data.role !== "admin") ||
    (typeof data.phoneNumber !== "string" && data.phoneNumber !== null) ||
    (typeof data.address !== "string" && data.address !== null) ||
    (typeof data.bio !== "string" && data.bio !== null) ||
    typeof data.isActive !== "boolean" ||
    typeof data.createdAt !== "string" ||
    typeof data.updatedAt !== "string"
  ) {
    throw new Error("Firestore returned an invalid user profile.");
  }

  return {
    uid: data.uid,
    email: data.email,
    displayName: data.displayName,
    photoURL: data.photoURL,
    role: data.role,
    phoneNumber: data.phoneNumber,
    address: data.address,
    bio: data.bio,
    isActive: data.isActive,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function getUserProfile(
  uid: string,
  idToken: string,
): Promise<UserProfile | null> {
  assertAuthenticatedUid(uid, idToken);

  try {
    const document = await firestoreRequest<FirestoreDocument>(
      `users/${encodeURIComponent(uid)}`,
      idToken,
    );

    return document ? mapUserProfile(document) : null;
  } catch (error) {
    if (error instanceof FirestoreError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function createUserProfile(
  profile: CreateUserProfileInput,
  idToken: string,
): Promise<UserProfile> {
  assertAuthenticatedUid(profile.uid, idToken);

  const suppliedKeys = Object.keys(profile);
  if (suppliedKeys.some((key) => !PROFILE_CREATE_FIELDS.has(key))) {
    throw new Error("User profile creation contains protected fields.");
  }

  const now = new Date().toISOString();
  const fields = encodeFields({
    uid: profile.uid,
    email: profile.email,
    displayName: profile.displayName,
    photoURL: profile.photoURL,
    role: "user",
    phoneNumber: profile.phoneNumber,
    address: profile.address,
    bio: profile.bio,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });
  const document = await firestoreRequest<FirestoreDocument>(
    `users?documentId=${encodeURIComponent(profile.uid)}`,
    idToken,
    {
      method: "POST",
      body: JSON.stringify({ fields }),
    },
  );

  if (!document) {
    throw new Error("Firestore did not return the created user profile.");
  }

  return mapUserProfile(document);
}

export async function updateUserProfile(
  uid: string,
  updates: UpdateUserProfileInput,
  idToken: string,
): Promise<UserProfile> {
  assertAuthenticatedUid(uid, idToken);

  const updateEntries = Object.entries(updates);
  if (updateEntries.some(([key]) => !PROFILE_UPDATE_FIELDS.has(key))) {
    throw new Error("User profile updates cannot change protected fields.");
  }
  if (updateEntries.length === 0) {
    throw new Error("At least one editable profile field is required.");
  }

  const now = new Date().toISOString();
  const updateFields = Object.fromEntries([
    ...updateEntries,
    ["updatedAt", now],
  ]);
  const updateMask = new URLSearchParams();
  Object.keys(updateFields).forEach((field) => {
    updateMask.append("updateMask.fieldPaths", field);
  });

  const document = await firestoreRequest<FirestoreDocument>(
    `users/${encodeURIComponent(uid)}?${updateMask.toString()}`,
    idToken,
    {
      method: "PATCH",
      body: JSON.stringify({ fields: encodeFields(updateFields) }),
    },
  );

  if (!document) {
    throw new Error("Firestore did not return the updated user profile.");
  }

  return mapUserProfile(document);
}

export async function getOrCreateUserProfile(
  authUser: AuthUser,
  idToken: string,
): Promise<UserProfile> {
  assertAuthenticatedUid(authUser.uid, idToken);

  const existingProfile = await getUserProfile(authUser.uid, idToken);
  let userProfile = existingProfile;

  if (!userProfile) {
    try {
      userProfile = await createUserProfile(
        {
          uid: authUser.uid,
          email: authUser.email ?? "",
          displayName: authUser.displayName ?? null,
          photoURL: authUser.photoURL ?? null,
          phoneNumber: authUser.phoneNumber ?? null,
          address: null,
          bio: null,
        },
        idToken,
      );
    } catch (error) {
      if (error instanceof FirestoreError && error.status === 409) {
        userProfile = await getUserProfile(authUser.uid, idToken);
      }

      if (!userProfile) {
        throw error;
      }
    }
  }

  try {
    await syncPublicSellerProfile(
      {
        displayName: authUser.displayName ?? null,
        photoURL: authUser.photoURL ?? null,
      },
      idToken,
    );
  } catch (error) {
    console.error("Failed to synchronize public seller profile:", error);
  }

  return userProfile;
}
