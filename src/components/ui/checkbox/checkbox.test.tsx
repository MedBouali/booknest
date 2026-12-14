import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "./checkbox";

describe("Checkbox", () => {
  it("renders an accessible checkbox", () => {
    render(<Checkbox aria-label="Accept terms" />);

    expect(
      screen.getByRole("checkbox", { name: "Accept terms" }),
    ).toBeInTheDocument();
  });

  it("starts unchecked by default", () => {
    render(<Checkbox aria-label="Accept terms" />);

    expect(screen.getByRole("checkbox")).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("toggles when clicked", async () => {
    const user = userEvent.setup();

    render(<Checkbox aria-label="Accept terms" />);

    const checkbox = screen.getByRole("checkbox");

    await user.click(checkbox);

    expect(checkbox).toHaveAttribute("data-state", "checked");
  });

  it("calls onCheckedChange when toggled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();

    render(
      <Checkbox aria-label="Accept terms" onCheckedChange={onCheckedChange} />,
    );

    await user.click(screen.getByRole("checkbox"));

    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("supports a controlled checked value", () => {
    render(<Checkbox aria-label="Accept terms" checked />);

    expect(screen.getByRole("checkbox")).toHaveAttribute(
      "data-state",
      "checked",
    );
  });

  it("supports disabled state", () => {
    render(<Checkbox aria-label="Accept terms" disabled />);

    expect(screen.getByRole("checkbox")).toBeDisabled();
  });

  it("supports custom classes", () => {
    render(<Checkbox aria-label="Accept terms" className="custom-checkbox" />);

    expect(screen.getByRole("checkbox")).toHaveClass("custom-checkbox");
  });
});
