import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import BookError from "./error";

describe("BookError", () => {
  it("retries loading the book when Try again is clicked", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();

    render(<BookError retry={retry} />);

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledOnce();
  });
});
