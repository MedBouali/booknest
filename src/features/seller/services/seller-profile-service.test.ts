import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  FirestoreError,
  firestoreRequest,
  getFirestoreDocumentData,
} from "@/lib/api/firebase/firestore";
import type { PublicSellerProfile } from "@/types/seller";
import {
  getPublicSellerProfile,
  getPublicSellerProfiles,
  syncPublicSellerProfile,
} from "./seller-profile-service";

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
    const payload = idToken.split(".")[1];
    if (!payload) {
      throw new Error("A valid Firebase ID token is required.");
    }

    return JSON.parse(atob(payload)).sub as string;
  }),
  getFirestoreDocumentData: vi.fn(),
}));

const uid = "seller-123";
const idToken = `header.${btoa(JSON.stringify({ sub: uid }))}.signature`;
const profile: PublicSellerProfile = {
  displayName: "Book Reader",
  photoURL: "https://example.com/avatar.png",
  createdAt: "2026-12-16T12:00:00.000Z",
};
const document = {
  name: `projects/booknest/databases/(default)/documents/sellerProfiles/${uid}`,
  fields: {
    displayName: { stringValue: profile.displayName },
    photoURL: { stringValue: profile.photoURL },
    createdAt: { stringValue: profile.createdAt },
  },
};

describe("Public seller profile service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(firestoreRequest).mockReset();
    vi.mocked(getFirestoreDocumentData).mockReturnValue({ ...profile });
  });

  it("retrieves a public seller profile without an ID token", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(document);

    await expect(getPublicSellerProfile(uid)).resolves.toEqual(profile);
    expect(firestoreRequest).toHaveBeenCalledWith(`sellerProfiles/${uid}`);
  });

  it("returns null when a public seller profile is missing", async () => {
    vi.mocked(firestoreRequest).mockRejectedValue(
      new FirestoreError("Not found", 404, "NOT_FOUND"),
    );

    await expect(getPublicSellerProfile(uid)).resolves.toBeNull();
  });

  it("creates profiles at the UID derived from the signed-in ID token", async () => {
    vi.mocked(firestoreRequest)
      .mockRejectedValueOnce(new FirestoreError("Not found", 404, "NOT_FOUND"))
      .mockResolvedValueOnce(document);

    await expect(
      syncPublicSellerProfile(
        {
          displayName: profile.displayName,
          photoURL: profile.photoURL,
        },
        idToken,
      ),
    ).resolves.toEqual(profile);

    expect(firestoreRequest).toHaveBeenNthCalledWith(
      2,
      `sellerProfiles?documentId=${uid}`,
      idToken,
      expect.objectContaining({ method: "POST" }),
    );
    const requestBody = JSON.parse(
      vi.mocked(firestoreRequest).mock.calls[1][2]?.body as string,
    );
    expect(Object.keys(requestBody.fields).sort()).toEqual([
      "createdAt",
      "displayName",
      "photoURL",
    ]);
    expect(requestBody.fields.createdAt).toEqual(expect.any(String));
  });

  it("updates only public editable fields and preserves createdAt", async () => {
    vi.mocked(firestoreRequest)
      .mockResolvedValueOnce(document)
      .mockResolvedValueOnce(document);
    vi.mocked(getFirestoreDocumentData)
      .mockReturnValueOnce({ ...profile })
      .mockReturnValueOnce({ ...profile, displayName: "New name" });

    await expect(
      syncPublicSellerProfile(
        {
          displayName: "New name",
          photoURL: profile.photoURL,
        },
        idToken,
      ),
    ).resolves.toEqual({ ...profile, displayName: "New name" });

    const [path, token, options] = vi.mocked(firestoreRequest).mock.calls[1];
    expect(path).toContain(`sellerProfiles/${uid}?`);
    expect(path).toContain("updateMask.fieldPaths=displayName");
    expect(path).toContain("updateMask.fieldPaths=photoURL");
    expect(token).toBe(idToken);
    expect(options?.method).toBe("PATCH");
    expect(JSON.parse(options?.body as string).fields).toEqual({
      displayName: "New name",
      photoURL: profile.photoURL,
    });
  });

  it.each([
    { displayName: "Name", photoURL: null, uid: "another-seller" },
    { displayName: "Name", photoURL: null, email: "private@example.com" },
    { displayName: "x".repeat(101), photoURL: null },
    { displayName: "Name", photoURL: "x".repeat(2049) },
  ])("rejects invalid or private profile input: %o", async (input) => {
    await expect(
      syncPublicSellerProfile(input, idToken),
    ).rejects.toThrow("Public seller profile fields are invalid.");
    expect(firestoreRequest).not.toHaveBeenCalled();
  });

  it.each([
    { ...profile, email: "private@example.com" },
    { ...profile, displayName: 123 },
    { ...profile, createdAt: "not-a-timestamp" },
  ])("rejects malformed public profile documents: %o", async (data) => {
    vi.mocked(firestoreRequest).mockResolvedValue(document);
    vi.mocked(getFirestoreDocumentData).mockReturnValue(data);

    await expect(getPublicSellerProfile(uid)).rejects.toThrow(
      "Firestore returned an invalid public seller profile.",
    );
  });

  it("rejects Firestore values with an unexpected field type", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue({
      ...document,
      fields: {
        displayName: { integerValue: "123" },
        photoURL: { stringValue: profile.photoURL },
        createdAt: { stringValue: profile.createdAt },
      },
    });

    await expect(getPublicSellerProfile(uid)).rejects.toThrow(
      "Firestore returned an invalid public seller profile.",
    );
  });

  it("deduplicates seller UIDs before requesting profiles", async () => {
    vi.mocked(firestoreRequest).mockResolvedValue(document);

    await expect(
      getPublicSellerProfiles([uid, uid]),
    ).resolves.toEqual({ [uid]: profile });
    expect(firestoreRequest).toHaveBeenCalledTimes(1);
  });
});
