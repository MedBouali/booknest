import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExploreTabs } from "./explore-tabs";

describe("ExploreTabs", () => {
  it("renders all tabs", () => {
    render(<ExploreTabs />);

    expect(screen.getByText("All books")).toBeInTheDocument();
    expect(screen.getByText("For sale")).toBeInTheDocument();
    expect(screen.getByText("Discover")).toBeInTheDocument();
  });

  it("marks the active tab", () => {
    render(<ExploreTabs activeTab="listings" />);

    expect(screen.getByText("For sale")).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("links to the correct tab", () => {
    render(<ExploreTabs />);

    expect(screen.getByText("Discover")).toHaveAttribute(
      "href",
      "/explore?tab=discover",
    );
  });
});
