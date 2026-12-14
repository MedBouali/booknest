import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./button";

describe("Button", () => {
  it("renders its children", () => {
    render(<Button>Explore books</Button>);

    expect(
      screen.getByRole("button", { name: "Explore books" }),
    ).toBeInTheDocument();
  });

  it("uses primary styling by default", () => {
    render(<Button>Primary</Button>);

    expect(screen.getByRole("button")).toHaveClass("bg-primary");
  });

  it("supports different variants", () => {
    render(<Button variant="outline">Outline</Button>);

    expect(screen.getByRole("button")).toHaveClass("border");
  });

  it("supports different sizes", () => {
    render(<Button size="lg">Large</Button>);

    expect(screen.getByRole("button")).toHaveClass("h-12");
  });

  it("supports full width", () => {
    render(<Button fullWidth>Full width</Button>);

    expect(screen.getByRole("button")).toHaveClass("w-full");
  });

  it("can be disabled", () => {
    render(<Button disabled>Disabled</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("calls its click handler", async () => {
    const user = userEvent.setup();
    let clicked = false;

    render(<Button onClick={() => (clicked = true)}>Click me</Button>);

    await user.click(screen.getByRole("button"));

    expect(clicked).toBe(true);
  });

  it("defaults to type button", () => {
    render(<Button>Submit</Button>);

    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });
});
