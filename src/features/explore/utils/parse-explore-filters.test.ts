import { describe, expect, it } from "vitest";

import { parseExploreFilters } from "./parse-explore-filters";

describe("parseExploreFilters", () => {
  it("returns default filters when parameters are empty", () => {
    expect(parseExploreFilters({})).toEqual({
      category: "",
      condition: "",
      minPrice: undefined,
      maxPrice: undefined,
      availableOnly: true,
    });
  });

  it("parses valid filters", () => {
    expect(
      parseExploreFilters({
        category: "fiction",
        condition: "good",
        minPrice: "5",
        maxPrice: "25",
        availableOnly: "true",
      }),
    ).toEqual({
      category: "fiction",
      condition: "good",
      minPrice: 5,
      maxPrice: 25,
      availableOnly: true,
    });
  });

  it("rejects invalid conditions", () => {
    const result = parseExploreFilters({
      condition: "damaged",
    });

    expect(result.condition).toBe("");
  });

  it("rejects negative prices", () => {
    const result = parseExploreFilters({
      minPrice: "-10",
    });

    expect(result.minPrice).toBeUndefined();
  });

  it("rejects invalid prices", () => {
    const result = parseExploreFilters({
      minPrice: "invalid",
      maxPrice: "NaN",
    });

    expect(result.minPrice).toBeUndefined();
    expect(result.maxPrice).toBeUndefined();
  });

  it("handles maximum price lower than minimum price", () => {
    const result = parseExploreFilters({
      minPrice: "50",
      maxPrice: "20",
    });

    expect(result.minPrice).toBe(50);
    expect(result.maxPrice).toBeUndefined();
  });

  it("allows disabling available-only filtering", () => {
    const result = parseExploreFilters({
      availableOnly: "false",
    });

    expect(result.availableOnly).toBe(false);
  });
});
