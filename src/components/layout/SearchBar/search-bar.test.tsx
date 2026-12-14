import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchBar } from "./search-bar";

describe("SearchBar", () => {
  it("renders the search input", () => {
    render(<SearchBar />);

    expect(
      screen.getByRole("searchbox", { name: "Search books" }),
    ).toBeInTheDocument();
  });

  it("renders the default placeholder", () => {
    render(<SearchBar />);

    expect(
      screen.getByPlaceholderText("Search books, authors, ISBN..."),
    ).toBeInTheDocument();
  });

  it("supports a custom placeholder", () => {
    render(<SearchBar placeholder="Find your next book..." />);

    expect(
      screen.getByPlaceholderText("Find your next book..."),
    ).toBeInTheDocument();
  });

  it("supports a default search value", () => {
    render(<SearchBar defaultValue="Clean Code" />);

    expect(screen.getByRole("searchbox")).toHaveValue("Clean Code");
  });

  it("uses the correct search endpoint", () => {
    render(<SearchBar />);

    expect(screen.getByRole("search")).toHaveAttribute("action", "/explore");

    expect(screen.getByRole("search")).toHaveAttribute("method", "get");
  });

  it("uses q as the search parameter", () => {
    render(<SearchBar />);

    expect(screen.getByRole("searchbox")).toHaveAttribute("name", "q");
  });

  it("renders the submit button", () => {
    render(<SearchBar />);

    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
  });

  it("allows users to enter a search query", async () => {
    const user = userEvent.setup();

    render(<SearchBar />);

    const input = screen.getByRole("searchbox");

    await user.type(input, "Clean Code");

    expect(input).toHaveValue("Clean Code");
  });

  it("supports custom CSS classes", () => {
    render(<SearchBar className="custom-search" />);

    expect(screen.getByRole("search")).toHaveClass("custom-search");
  });
});
