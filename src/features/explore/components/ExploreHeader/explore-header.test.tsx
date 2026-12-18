import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExploreHeader } from "./explore-header";

describe("ExploreHeader", () => {
  it("renders the heading", () => {
    render(<ExploreHeader />);
    expect(
      screen.getByRole("heading", { name: "Explore books" }),
    ).toBeInTheDocument();
  });

  it("renders the search input", () => {
    render(<ExploreHeader />);
    expect(
      screen.getByRole("searchbox", { name: "Search books" }),
    ).toBeInTheDocument();
  });

  it("submits searches to the explore page", () => {
    render(<ExploreHeader />);
    expect(
      screen.getByRole("button", { name: "Search" }).closest("form"),
    ).toHaveAttribute("action", "/explore");
  });
});
