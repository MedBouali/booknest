import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MarketplaceFilters } from "./marketplace-filters";

describe("MarketplaceFilters", () => {
  it("renders design-system controls with the current filter values", async () => {
    const user = userEvent.setup();

    render(
      <MarketplaceFilters
        category="fantasy"
        condition="like-new"
        minPrice="5"
        maxPrice="50"
        availableOnly={false}
      />,
    );

    expect(screen.getByRole("combobox", { name: "Category" })).toHaveTextContent(
      "Fantasy",
    );
    expect(
      screen.getByRole("combobox", { name: "Book condition" }),
    ).toHaveTextContent("like new");
    expect(screen.getByLabelText("Minimum")).toHaveValue(5);
    expect(screen.getByLabelText("Maximum")).toHaveValue(50);
    expect(screen.getByRole("checkbox")).toHaveAttribute(
      "data-state",
      "unchecked",
    );
    expect(
      screen.getByRole("button", { name: "Apply filters" }),
    ).toHaveAttribute("type", "submit");

    await user.click(screen.getByRole("combobox", { name: "Category" }));
    await user.click(screen.getByRole("option", { name: "All categories" }));

    expect(
      screen.getByRole("combobox", { name: "Category" }),
    ).toHaveTextContent("All categories");
  });
});