import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MarketplaceSort } from "./marketplace-sort";

describe("MarketplaceSort", () => {
  it("renders the sorting options", () => {
    render(<MarketplaceSort value="newest" />);

    expect(screen.getByLabelText("Sort listings")).toBeInTheDocument();
    expect(screen.getByText("Price: Low to High")).toBeInTheDocument();
    expect(screen.getByText("Price: High to Low")).toBeInTheDocument();
    expect(screen.getByText("Title: A to Z")).toBeInTheDocument();
  });

  it("selects the current sorting option", () => {
    render(<MarketplaceSort value="price-asc" />);

    expect(screen.getByRole("combobox", { name: "Sort listings" })).toHaveTextContent(
      "Price: Low to High",
    );
  });

  it("preserves existing filters", () => {
    render(
      <MarketplaceSort
        value="newest"
        queryParams={{
          category: "fiction",
          condition: "good",
        }}
      />,
    );

    expect(screen.getByDisplayValue("fiction")).toHaveAttribute(
      "name",
      "category",
    );

    expect(screen.getByDisplayValue("good")).toHaveAttribute(
      "name",
      "condition",
    );
  });
});
