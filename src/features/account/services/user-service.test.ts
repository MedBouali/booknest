import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createUserProfile,
  getOrCreateUserProfile,
  getUserProfile,
  updateUserProfile,
} from "./user-service";
import {
  FirestoreError,
  firestoreRequest,
  getFirestoreDocumentData,
} from "@/lib/api/firebase/firestore";
import { syncPublicSellerProfile } from "@/features/seller/services";
import type { UserProfile } from "@/types/user";

vi.mock("@/features/seller/services", () => ({
  syncPublicSellerProfile: vi.fn(),
}));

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
  getFirebaseUidFromIdToken: vi.fn((idToken: string) => {
    const claims = JSON.parse(atob(idToken.split(".")[1]));
    return claims.sub as string;
  }),
  getFirestoreDocumentData: vi.fn(),
}));

const uid = "user-123";
const idToken = `header.${btoa(JSON.stringify({ sub: uid }))}.signature`;
const profile: UserProfile = {
  uid,
  email: "reader@example.com",
  displayName: "Book Reader",
  photoURL: "https://example.com/avatar.png",
  role: "user",
  phoneNumber: null,
  address: null,
  bio: null,
  isActive: true,
  createdAt: "2026-12-16T12:00:00.000Z",
  updatedAt: "2026-12-16T12:00:00.000Z",
};
const document = {
  name: `projects/booknest/databases/(default)/documents/users/${uid}`,
  fields: {},
};

describe("User profile service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(firestoreRequest).mockReset();
    vi.mocked(getFirestoreDocumentData).mockReturnValue({ ...profile });
  });

  it("creates a regular user profile with timestamps", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(document);

    await expect(
      createUserProfile(
        {
          uid,
          email: profile.email,
          displayName: profile.displayName,
          photoURL: profile.photoURL,
          phoneNumber: null,
          address: null,
          bio: null,
        },
        idToken,
      ),
    ).resolves.toEqual(profile);

    const [path, token, options] = vi.mocked(firestoreRequest).mock.calls[0];
    expect(path).toBe(`users?documentId=${uid}`);
    expect(token).toBe(idToken);
    expect(options?.method).toBe("POST");
    const body = JSON.parse(options?.body as string);
    expect(body.fields.role).toBe("user");
    expect(body.fields.isActive).toBe(true);
    expect(body.fields.createdAt).toEqual(expect.any(String));
    expect(body.fields.updatedAt).toEqual(expect.any(String));
  });

  it("retrieves an existing user profile", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(document);

    await expect(getUserProfile(uid, idToken)).resolves.toEqual(profile);
    expect(firestoreRequest).toHaveBeenCalledWith(`users/${uid}`, idToken);
  });

  it("returns null for a missing profile", async () => {
    vi.mocked(firestoreRequest).mockRejectedValue(
      new FirestoreError("Not found", 404, "NOT_FOUND"),
    );

    await expect(getUserProfile(uid, idToken)).resolves.toBeNull();
  });

  it("returns an existing profile without replacing Google Sign-In data", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(document);

    const result = await getOrCreateUserProfile(
      {
        uid,
        email: "changed@example.com",
        displayName: "Changed name",
      },
      idToken,
    );

    expect(result).toEqual(profile);
    expect(firestoreRequest).toHaveBeenCalledTimes(1);
    expect(firestoreRequest).toHaveBeenCalledWith(`users/${uid}`, idToken);
    expect(syncPublicSellerProfile).toHaveBeenCalledWith(
      {
        displayName: "Changed name",
        photoURL: null,
      },
      idToken,
    );
  });

  it("creates a profile when none exists", async () => {
    vi.mocked(firestoreRequest)
      .mockRejectedValueOnce(new FirestoreError("Not found", 404, "NOT_FOUND"))
      .mockResolvedValueOnce(document);

    const result = await getOrCreateUserProfile(
      { uid, email: profile.email, displayName: profile.displayName },
      idToken,
    );

    expect(result).toEqual(profile);
    expect(firestoreRequest).toHaveBeenCalledTimes(2);
    expect(firestoreRequest).toHaveBeenLastCalledWith(
      `users?documentId=${uid}`,
      idToken,
      expect.objectContaining({ method: "POST" }),
    );
    expect(syncPublicSellerProfile).toHaveBeenCalledWith(
      {
        displayName: profile.displayName,
        photoURL: null,
      },
      idToken,
    );
  });

  it("reports public profile sync failures without failing sign-in", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(document);
    vi.mocked(syncPublicSellerProfile).mockRejectedValueOnce(
      new Error("Public profile unavailable"),
    );
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    try {
      await expect(
        getOrCreateUserProfile(
          { uid, email: profile.email, displayName: profile.displayName },
          idToken,
        ),
      ).resolves.toEqual(profile);

      expect(errorSpy).toHaveBeenCalledWith(
        "Failed to synchronize public seller profile:",
        expect.any(Error),
      );
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("updates editable profile fields without sending role or UID", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(document);

    await expect(
      updateUserProfile(uid, { bio: "Loves reading" }, idToken),
    ).resolves.toEqual(profile);

    const [path, , options] = vi.mocked(firestoreRequest).mock.calls[0];
    expect(path).toContain(`users/${uid}?`);
    const body = JSON.parse(options?.body as string);
    expect(body.fields).toEqual({
      bio: "Loves reading",
      updatedAt: expect.any(String),
    });
    expect(body.fields.role).toBeUndefined();
    expect(body.fields.uid).toBeUndefined();
  });

  it("rejects attempts to update protected fields", async () => {
    const maliciousUpdates = Object.assign(
      { displayName: "Changed" },
      { role: "admin", uid: "another-user" },
    );

    await expect(
      updateUserProfile(uid, maliciousUpdates, idToken),
    ).rejects.toThrow("User profile updates cannot change protected fields.");
    expect(firestoreRequest).not.toHaveBeenCalled();
  });

  it("rejects access to a UID that does not match the token", async () => {
    await expect(getUserProfile("another-user", idToken)).rejects.toMatchObject({
      status: 403,
    });
    expect(firestoreRequest).not.toHaveBeenCalled();
  });
});
