import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Footer } from "./footer";

vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
}));

async function renderFooter() {
  render(await Footer());
}

describe("Footer", () => {
  it("renders the BookNest branding", async () => {
    await renderFooter();

    expect(
      screen.getByRole("link", { name: /booknest home/i }),
    ).toBeInTheDocument();
  });

  it("renders the footer navigation groups", async () => {
    await renderFooter();

    expect(
      screen.getByRole("navigation", { name: "Discover" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("navigation", { name: "Your account" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("navigation", { name: "Sell on BookNest" }),
    ).toBeInTheDocument();
  });

  it("renders the expected navigation links", async () => {
    await renderFooter();

    expect(screen.getByRole("link", { name: "Explore books" })).toHaveAttribute(
      "href",
      "/explore",
    );

    expect(screen.getByRole("link", { name: "Categories" })).toHaveAttribute(
      "href",
      "/categories",
    );

    expect(screen.getByRole("link", { name: "Start selling" })).toHaveAttribute(
      "href",
      "/account/listings/new",
    );

    expect(screen.getByRole("link", { name: "My listings" })).toHaveAttribute(
      "href",
      "/account/listings",
    );
  });

  it("renders the current year in the copyright notice", async () => {
    await renderFooter();

    expect(
      screen.getByText(
        `© ${new Date().getFullYear()} BookNest. All rights reserved.`,
      ),
    ).toBeInTheDocument();
  });

  it("renders the footer description", async () => {
    await renderFooter();

    expect(screen.getByText(/a place for every reader/i)).toBeInTheDocument();
  });
});
