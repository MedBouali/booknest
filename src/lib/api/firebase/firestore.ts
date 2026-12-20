const FIRESTORE_BASE_URL = "https://firestore.googleapis.com/v1";

export type FirestoreValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null }
  | { timestampValue: string }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

export interface FirestoreDocument {
  name: string;
  fields?: Record<string, FirestoreValue>;
  createTime?: string;
  updateTime?: string;
}

interface FirestoreErrorResponse {
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

export class FirestoreError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "FirestoreError";
    this.status = status;
    this.code = code;
  }
}

export function getFirestoreProjectId(): string {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();

  if (!projectId) {
    throw new Error(
      "Firebase project ID is missing. Set NEXT_PUBLIC_FIREBASE_PROJECT_ID.",
    );
  }

  return projectId;
}

export function buildFirestoreUrl(path: string): string {
  const projectId = getFirestoreProjectId();
  const normalizedPath = path.replace(/^\/+/, "");
  const separator = normalizedPath.startsWith(":") ? "" : "/";

  return (
    `${FIRESTORE_BASE_URL}/projects/${encodeURIComponent(projectId)}` +
    `/databases/(default)/documents${separator}${normalizedPath}`
  );
}

export function encodeValue(value: unknown): FirestoreValue {
  if (value === null || value === undefined) {
    return { nullValue: null };
  }

  if (typeof value === "string") {
    return { stringValue: value };
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error("Firestore numbers must be finite.");
    }

    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }

  if (typeof value === "boolean") {
    return { booleanValue: value };
  }

  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map(encodeValue) } };
  }

  if (typeof value === "object") {
    return {
      mapValue: {
        fields: encodeFields(value as Record<string, unknown>),
      },
    };
  }

  throw new Error("Unsupported Firestore value.");
}

export function encodeFields(
  data: Record<string, unknown>,
): Record<string, FirestoreValue> {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, encodeValue(value)]),
  );
}

export function decodeValue(value: FirestoreValue): unknown {
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("nullValue" in value) return null;
  if ("timestampValue" in value) return value.timestampValue;
  if ("arrayValue" in value) {
    return (value.arrayValue.values ?? []).map(decodeValue);
  }
  if ("mapValue" in value) {
    return decodeFields(value.mapValue.fields ?? {});
  }

  return null;
}

function decodeFields(
  fields: Record<string, FirestoreValue>,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [key, decodeValue(value)]),
  );
}

export function getFirestoreDocumentData(
  document: FirestoreDocument,
): Record<string, unknown> {
  return decodeFields(document.fields ?? {});
}

export function getFirebaseUidFromIdToken(idToken: string): string {
  const payload = idToken.split(".")[1];

  if (!payload) {
    throw new Error("A valid Firebase ID token is required.");
  }

  let claims: unknown;
  try {
    const normalizedPayload = payload.replace(/-/g, "+").replace(/_/g, "/");
    claims = JSON.parse(atob(normalizedPayload));
  } catch {
    throw new Error("A valid Firebase ID token is required.");
  }

  if (
    typeof claims !== "object" ||
    claims === null ||
    !("sub" in claims) ||
    typeof claims.sub !== "string" ||
    claims.sub.length === 0
  ) {
    throw new Error("The Firebase ID token does not contain a user ID.");
  }

  return claims.sub;
}

export async function firestoreRequest<T>(
  path: string,
  idToken?: string,
  options: RequestInit = {},
): Promise<T | undefined> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (idToken) {
    headers.set("Authorization", `Bearer ${idToken}`);
  }

  const url = buildFirestoreUrl(path);

  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    console.error("Firestore network request failed:", {
      url,
      error,
    });

    throw error;
  }

  if (!response.ok) {
    let responseBody = "";

    if (typeof response.text === "function") {
      responseBody = await response.text();
    } else if (typeof response.json === "function") {
      try {
        responseBody = JSON.stringify(await response.json());
      } catch {
        // Preserve the raw response if it isn't JSON.
      }
    }

    let errorResponse: FirestoreErrorResponse | undefined;

    try {
      errorResponse = JSON.parse(responseBody) as FirestoreErrorResponse;
    } catch {
      // Keep the original response body.
    }

    console.error("FIRESTORE RAW ERROR:", {
      url,
      status: response.status,
      statusText: response.statusText,
      responseBody,
    });

    throw new FirestoreError(
      errorResponse?.error?.message ||
        responseBody ||
        `Firestore request failed: ${response.statusText}`,
      response.status,
      errorResponse?.error?.status,
    );
  }

  if (response.status === 204) {
    return undefined;
  }

  return (await response.json()) as T;
}
