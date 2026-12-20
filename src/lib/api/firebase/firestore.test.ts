import { afterEach, describe, expect, it, vi } from "vitest";

import {
  buildFirestoreUrl,
  getFirestoreDocumentData,
  encodeFields,
  firestoreRequest,
  FirestoreError,
} from "./firestore";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Firestore REST helpers", () => {
  it("requires the Firebase project ID", () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "");

    expect(() => buildFirestoreUrl("users")).toThrow(
      "Firebase project ID is missing.",
    );
  });

  it("builds Firestore document and query URLs", () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "booknest-test");

    expect(buildFirestoreUrl("users/user-1")).toBe(
      "https://firestore.googleapis.com/v1/projects/booknest-test/databases/(default)/documents/users/user-1",
    );
    expect(buildFirestoreUrl(":runQuery")).toBe(
      "https://firestore.googleapis.com/v1/projects/booknest-test/databases/(default)/documents:runQuery",
    );
  });

  it("encodes and decodes Firestore-compatible field values", () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "booknest-test");
    const encoded = encodeFields({
      title: "Test",
      price: 2.5,
      available: true,
      tags: ["fiction", null],
    });

    expect(encoded).toEqual({
      title: { stringValue: "Test" },
      price: { doubleValue: 2.5 },
      available: { booleanValue: true },
      tags: {
        arrayValue: {
          values: [{ stringValue: "fiction" }, { nullValue: null }],
        },
      },
    });
    expect(
      getFirestoreDocumentData({ name: "test", fields: encoded }),
    ).toEqual({
      title: "Test",
      price: 2.5,
      available: true,
      tags: ["fiction", null],
    });
  });

  it("sends the Firebase ID token as a bearer token", async () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "booknest-test");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ name: "test-document" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await firestoreRequest("users/user-1", "private-id-token");

    const [url, options] = fetchMock.mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toContain("/documents/users/user-1");
    expect(url).not.toContain("private-id-token");
    expect(new Headers(options.headers).get("Authorization")).toBe(
      "Bearer private-id-token",
    );
    expect(options.cache).toBe("no-store");
  });

  it("returns a structured error for Firestore failures", async () => {
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "booknest-test");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        json: async () => ({
          error: { message: "Permission denied.", status: "PERMISSION_DENIED" },
        }),
      }),
    );

    await expect(firestoreRequest("users/user-1", "token")).rejects.toMatchObject(
      {
        name: "FirestoreError",
        message: "Permission denied.",
        status: 403,
        code: "PERMISSION_DENIED",
      } satisfies Partial<FirestoreError>,
    );
  });
});
