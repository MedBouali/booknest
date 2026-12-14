import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./card";

describe("Card", () => {
  it("renders its children", () => {
    render(<Card>Book information</Card>);

    expect(screen.getByText("Book information")).toBeInTheDocument();
  });

  it("uses default styling", () => {
    render(<Card>Default card</Card>);

    expect(screen.getByText("Default card")).toHaveClass(
      "rounded-card",
      "bg-surface",
    );
  });

  it("supports the interactive variant", () => {
    render(<Card variant="interactive">Interactive card</Card>);

    expect(screen.getByText("Interactive card")).toHaveClass(
      "hover:-translate-y-1",
    );
  });

  it("accepts custom class names", () => {
    render(<Card className="custom-card">Custom card</Card>);

    expect(screen.getByText("Custom card")).toHaveClass("custom-card");
  });

  it("forwards HTML attributes", () => {
    render(<Card data-testid="book-card">Book</Card>);

    expect(screen.getByTestId("book-card")).toBeInTheDocument();
  });
});

describe("Card composition", () => {
  it("renders all card sections", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Clean Code</CardTitle>
          <CardDescription>
            A book about software craftsmanship.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p>Book details</p>
        </CardContent>

        <CardFooter>
          <button type="button">View book</button>
        </CardFooter>
      </Card>,
    );

    expect(
      screen.getByRole("heading", { name: "Clean Code" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("A book about software craftsmanship."),
    ).toBeInTheDocument();

    expect(screen.getByText("Book details")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "View book" }),
    ).toBeInTheDocument();
  });
});
