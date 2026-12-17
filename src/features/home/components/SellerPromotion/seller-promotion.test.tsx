import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SellerPromotion } from "./seller-promotion";

describe("SellerPromotion", () => {
  it("renders the promotional heading", () => {
    render(<SellerPromotion />);

    expect(
      screen.getByRole("heading", {
        name: /have books to sell/i,
      }),
    ).toBeInTheDocument();
  });

  it("renders the promotional description", () => {
    render(<SellerPromotion />);

    expect(
      screen.getByText(/turn the books you no longer need/i),
    ).toBeInTheDocument();
  });

  it("links to the new listing page", () => {
    render(<SellerPromotion />);

    expect(
      screen.getByRole("link", { name: /start selling/i }),
    ).toHaveAttribute("href", "/account/listings/new");
  });
});
