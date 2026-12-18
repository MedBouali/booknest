import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExploreFilters } from "./explore-filters";

describe("ExploreFilters", () => {
  it("renders the filters heading", () => {
    render(<ExploreFilters />);
    expect(screen.getByText("Filters")).toBeInTheDocument();
  });

  it("renders the category selector", () => {
    render(<ExploreFilters />);
    expect(
      screen.getByRole("combobox", { name: "Category" }),
    ).toBeInTheDocument();
  });

  it("renders availability filter", () => {
    render(<ExploreFilters />);
    expect(
      screen.getByRole("checkbox", { name: "Available for sale" }),
    ).toBeInTheDocument();
  });
});
