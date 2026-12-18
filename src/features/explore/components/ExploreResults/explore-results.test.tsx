import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExploreResults } from "./explore-results";

describe("ExploreResults", () => {
  it("renders the empty state by default", () => {
    render(<ExploreResults />);

    expect(screen.getByText("Ready to discover?")).toBeInTheDocument();
  });

  it("renders the loading state", () => {
    render(<ExploreResults isLoading />);

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Loading books...")).toBeInTheDocument();
  });

  it("does not render the empty state when results exist", () => {
    render(<ExploreResults hasResults />);

    expect(screen.queryByText("Ready to discover?")).not.toBeInTheDocument();
  });

  it("displays Google Books results", () => {
    const books = [
      {
        id: "book-123",
        title: "Atomic Habits",
        authors: ["James Clear"],
      },
    ];

    render(
      <ExploreResults books={books} query="Atomic Habits" totalItems={1} />,
    );

    expect(screen.getByText("Showing 1 of 1 results")).toBeInTheDocument();
  });
});
