import { describe, expect, it } from "vitest";

import { parseListingSort } from "./parse-listing-sort";

describe("parseListingSort", () => {
  it("defaults to newest", () => {
    expect(parseListingSort()).toBe("newest");
  });

  it("accepts price ascending", () => {
    expect(parseListingSort("price-asc")).toBe("price-asc");
  });

  it("accepts price descending", () => {
    expect(parseListingSort("price-desc")).toBe("price-desc");
  });

  it("accepts title ascending", () => {
    expect(parseListingSort("title-asc")).toBe("title-asc");
  });

  it("rejects invalid sorting options", () => {
    expect(parseListingSort("invalid")).toBe("newest");
  });
});
