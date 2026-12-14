import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("renders successfully", () => {
    render(<Skeleton data-testid="skeleton" />);

    expect(screen.getByTestId("skeleton")).toBeInTheDocument();
  });

  it("has the pulse animation class", () => {
    render(<Skeleton data-testid="skeleton" />);

    expect(screen.getByTestId("skeleton")).toHaveClass("animate-pulse");
  });

  it("has a default background color", () => {
    render(<Skeleton data-testid="skeleton" />);

    expect(screen.getByTestId("skeleton")).toHaveClass("bg-gray-200");
  });

  it("is hidden from assistive technologies", () => {
    render(<Skeleton data-testid="skeleton" />);

    expect(screen.getByTestId("skeleton")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("accepts custom class names", () => {
    render(<Skeleton className="h-10 w-full" data-testid="skeleton" />);

    expect(screen.getByTestId("skeleton")).toHaveClass("h-10", "w-full");
  });

  it("forwards HTML attributes", () => {
    render(<Skeleton data-testid="custom-skeleton" />);

    expect(screen.getByTestId("custom-skeleton")).toBeInTheDocument();
  });
});
