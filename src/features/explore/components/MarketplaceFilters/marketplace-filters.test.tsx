import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MarketplaceFilters } from "./marketplace-filters";

describe("MarketplaceFilters", () => {
  it("renders supported listing filters with the current values", () => {
    render(
      <MarketplaceFilters
        condition="like-new"
        minPrice="5"
        maxPrice="50"
      />,
    );

    expect(
      screen.getByRole("combobox", { name: "Book condition" }),
    ).toHaveTextContent("like new");
    expect(screen.getByLabelText("Minimum")).toHaveValue(5);
    expect(screen.getByLabelText("Maximum")).toHaveValue(50);
    expect(screen.queryByRole("combobox", { name: "Category" })).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Apply filters" }),
    ).toHaveAttribute("type", "submit");
  });
});