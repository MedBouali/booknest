import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { MobileNavigation } from "./mobile-navigation";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

const mockedUsePathname = vi.mocked(usePathname);

describe("MobileNavigation", () => {
  it("renders the navigation", () => {
    mockedUsePathname.mockReturnValue("/");

    render(<MobileNavigation />);

    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeInTheDocument();
  });

  it("renders all five navigation links", () => {
    mockedUsePathname.mockReturnValue("/");

    render(<MobileNavigation />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Explore" })).toHaveAttribute(
      "href",
      "/explore",
    );
    expect(screen.getByRole("link", { name: "Wishlist" })).toHaveAttribute(
      "href",
      "/wishlist",
    );
    expect(screen.getByRole("link", { name: "Cart" })).toHaveAttribute(
      "href",
      "/cart",
    );
    expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute(
      "href",
      "/account",
    );
  });

  it("marks Home as active on the homepage", () => {
    mockedUsePathname.mockReturnValue("/");

    render(<MobileNavigation />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("marks Explore as active on the explore page", () => {
    mockedUsePathname.mockReturnValue("/explore");

    render(<MobileNavigation />);

    expect(screen.getByRole("link", { name: "Explore" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("marks Wishlist as active on nested wishlist routes", () => {
    mockedUsePathname.mockReturnValue("/wishlist/saved");

    render(<MobileNavigation />);

    expect(screen.getByRole("link", { name: "Wishlist" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("does not mark Home as active on other pages", () => {
    mockedUsePathname.mockReturnValue("/explore");

    render(<MobileNavigation />);

    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("marks Account as active on account pages", () => {
    mockedUsePathname.mockReturnValue("/account/listings");

    render(<MobileNavigation />);

    expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
