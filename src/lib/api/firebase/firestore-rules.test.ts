import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const rules = readFileSync(join(process.cwd(), "firestore.rules"), "utf8");
const sellerProfileMatch = rules.match(
  /match \/sellerProfiles\/\{uid\} \{([\s\S]*?)\n    \}/,
)?.[1];
const sellerProfileValidator = rules.match(
  /function isValidSellerProfile\(data\) \{([\s\S]*?)\n    \}/,
)?.[1];

describe("Firestore public seller profile rules", () => {
  it("allows public reads and restricts writes to the profile owner", () => {
    expect(sellerProfileMatch).toBeDefined();
    expect(sellerProfileMatch).toMatch(/allow read: if true;/);
    expect(sellerProfileMatch).toMatch(
      /allow create: if isOwner\(uid\)\s+&& isValidSellerProfile\(request\.resource\.data\);/,
    );
    expect(sellerProfileMatch).toMatch(
      /allow update: if isOwner\(uid\)/,
    );
  });

  it("allows only public fields and protects createdAt on updates", () => {
    expect(sellerProfileValidator).toBeDefined();
    expect(sellerProfileValidator).toMatch(
      /hasAll\(\['displayName', 'photoURL', 'createdAt'\]\)/,
    );
    expect(sellerProfileValidator).toMatch(
      /hasOnly\(\['displayName', 'photoURL', 'createdAt'\]\)/,
    );
    expect(sellerProfileValidator).not.toMatch(/email|phoneNumber|address|role/);
    expect(sellerProfileValidator).toMatch(/data\.displayName, 100/);
    expect(sellerProfileValidator).toMatch(/data\.photoURL, 2048/);
    expect(sellerProfileValidator).toMatch(/data\.createdAt is string/);
    expect(sellerProfileMatch).toMatch(
      /request\.resource\.data\.createdAt == resource\.data\.createdAt/,
    );
    expect(sellerProfileMatch).toMatch(
      /affectedKeys\(\)\.hasOnly\(\[\s*'displayName', 'photoURL'\s*\]\)/,
    );
    expect(sellerProfileMatch).toMatch(/allow delete: if false;/);
  });
});
