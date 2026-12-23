import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ListingDetailsError from "./error";

describe("ListingDetailsError", () => {
  it("retries loading the listing when Try again is clicked", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ListingDetailsError
        error={new Error("Listing request failed")}
        retry={retry}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledOnce();
  });
});
