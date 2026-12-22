import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExplorePagination } from "./explore-pagination";

function getPaginationGroup(responsiveClass: string) {
  const group = screen
    .getAllByRole("group", { name: "Pagination pages" })
    .find((element) => element.classList.contains(responsiveClass));

  if (!group) {
    throw new Error(`Missing pagination group for ${responsiveClass}`);
  }

  return within(group);
}

describe("ExplorePagination", () => {
  it("shows links for adjacent pages and preserves the search query", () => {
    render(
      <ExplorePagination
        currentPage={2}
        totalItems={45}
        pageSize={20}
        query="Dune & Frank Herbert"
      />,
    );

    expect(screen.getByRole("link", { name: /previous/i })).toHaveAttribute(
      "href",
      "/explore?q=Dune+%26+Frank+Herbert",
    );
    expect(screen.getByRole("link", { name: /next/i })).toHaveAttribute(
      "href",
      "/explore?q=Dune+%26+Frank+Herbert&page=3",
    );
    expect(screen.getByText("Previous")).toHaveClass("hidden", "sm:inline");
    expect(screen.getByText("Next")).toHaveClass("hidden", "sm:inline");
    expect(screen.getByRole("link", { name: "Previous page" })).toHaveClass(
      "w-9",
      "px-0",
      "sm:w-auto",
      "sm:px-3",
    );
    const pagination = getPaginationGroup("lg:flex");
    expect(pagination.getByRole("link", { name: "1" })).toHaveAttribute(
      "href",
      "/explore?q=Dune+%26+Frank+Herbert",
    );
    expect(pagination.getByRole("link", { name: "2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(pagination.getByRole("link", { name: "2" })).toHaveClass(
      "bg-primary",
      "text-white",
      "focus-visible:ring-2",
    );
    expect(pagination.getByRole("link", { name: "3" })).toHaveAttribute(
      "href",
      "/explore?q=Dune+%26+Frank+Herbert&page=3",
    );
  });

  it("omits pagination when there is only one page", () => {
    const { container } = render(
      <ExplorePagination
        currentPage={1}
        totalItems={20}
        pageSize={20}
        query="Dune"
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("shows page ranges with ellipses that expand as the viewport widens", () => {
    render(
      <ExplorePagination
        currentPage={10}
        totalItems={200}
        pageSize={10}
        query="Dune"
      />,
    );

    expect(
      getPaginationGroup("sm:hidden")
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["1", "10", "20"]);
    expect(
      getPaginationGroup("sm:flex")
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["1", "9", "10", "11", "20"]);
    expect(
      getPaginationGroup("lg:flex")
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["1", "8", "9", "10", "11", "12", "20"]);
  });

  it.each([
    {
      currentPage: 1,
      expectedPages: ["1", "2", "3", "4", "5", "6", "7", "20"],
    },
    {
      currentPage: 20,
      expectedPages: ["1", "14", "15", "16", "17", "18", "19", "20"],
    },
  ])(
    "shows the correct page range at page $currentPage",
    ({ currentPage, expectedPages }) => {
      render(
        <ExplorePagination
          currentPage={currentPage}
          totalItems={200}
          pageSize={10}
          query="Dune"
        />,
      );

      expect(
        getPaginationGroup("lg:flex")
          .getAllByRole("link")
          .map((link) => link.textContent),
      ).toEqual(expectedPages);
    },
  );
});