import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "./input";

describe("Input", () => {
  it("renders an input element", () => {
    render(<Input aria-label="Book title" />);

    expect(
      screen.getByRole("textbox", { name: "Book title" }),
    ).toBeInTheDocument();
  });

  it("uses text as the default type", () => {
    render(<Input aria-label="Book title" />);

    expect(screen.getByRole("textbox")).toHaveAttribute("type", "text");
  });

  it("supports different input types", () => {
    render(<Input type="email" aria-label="Email" />);

    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
  });

  it("accepts user input", async () => {
    const user = userEvent.setup();

    render(<Input aria-label="Search books" />);

    const input = screen.getByRole("textbox", { name: "Search books" });
    await user.type(input, "Clean Code");

    expect(input).toHaveValue("Clean Code");
  });

  it("supports placeholder text", () => {
    render(<Input placeholder="Search books..." />);

    expect(screen.getByPlaceholderText("Search books...")).toBeInTheDocument();
  });

  it("can be disabled", () => {
    render(<Input disabled aria-label="Disabled input" />);

    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("supports custom class names", () => {
    render(<Input className="custom-class" aria-label="Custom input" />);

    expect(screen.getByRole("textbox")).toHaveClass("custom-class");
  });
});
