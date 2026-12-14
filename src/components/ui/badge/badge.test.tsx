import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders its children", () => {
    render(<Badge>Available</Badge>);

    expect(screen.getByText("Available")).toBeInTheDocument();
  });

  it("uses default styling", () => {
    render(<Badge>Default</Badge>);

    expect(screen.getByText("Default")).toHaveClass(
      "bg-gray-100",
      "text-foreground",
    );
  });

  it("supports the primary variant", () => {
    render(<Badge variant="primary">Featured</Badge>);

    expect(screen.getByText("Featured")).toHaveClass("text-primary");
  });

  it("supports the success variant", () => {
    render(<Badge variant="success">In stock</Badge>);

    expect(screen.getByText("In stock")).toHaveClass("text-success");
  });

  it("supports the danger variant", () => {
    render(<Badge variant="danger">Sold out</Badge>);

    expect(screen.getByText("Sold out")).toHaveClass("text-danger");
  });

  it("supports the outline variant", () => {
    render(<Badge variant="outline">Used</Badge>);

    expect(screen.getByText("Used")).toHaveClass("border");
  });

  it("accepts custom class names", () => {
    render(<Badge className="custom-badge">Custom</Badge>);

    expect(screen.getByText("Custom")).toHaveClass("custom-badge");
  });

  it("forwards HTML attributes", () => {
    render(<Badge data-testid="book-status">New</Badge>);

    expect(screen.getByTestId("book-status")).toBeInTheDocument();
  });
});
