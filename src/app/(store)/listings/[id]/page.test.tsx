import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ListingDetailsPage from "./page";

import { CartProvider } from "@/features/cart/hooks/cart-provider";
import { readCart } from "@/features/cart/services/cart-service";
import { getListingById } from "@/features/listings/services/listing-service";
import { getPublicSellerProfile } from "@/features/seller/services/seller-profile-service";

vi.mock("@/features/listings/services/listing-service", () => ({
  getListingById: vi.fn(),
}));

vi.mock("@/features/seller/services/seller-profile-service", () => ({
  getPublicSellerProfile: vi.fn(),
}));

const mockListing = {
  id: "listing-123",
  googleBookId: "book-123",
  sellerId: "seller-123",
  title: "The Great Gatsby",
  authors: ["F. Scott Fitzgerald"],
  coverImage: "https://example.com/gatsby.jpg",
  price: 12.5,
  currency: "USD",
  condition: "good" as const,
  quantity: 3,
  description: "A well-maintained copy of this classic novel.",
  status: "active" as const,
  createdAt: "2026-12-20T10:00:00.000Z",
  updatedAt: "2026-12-20T10:00:00.000Z",
};

describe("ListingDetailsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    vi.mocked(getListingById).mockResolvedValue(mockListing);
    vi.mocked(getPublicSellerProfile).mockResolvedValue({
      displayName: "Alex Morgan",
      photoURL: null,
      createdAt: "2026-12-20T10:00:00.000Z",
    });
  });

  it("renders the listing information", async () => {
    const page = await ListingDetailsPage({
      params: Promise.resolve({ id: "listing-123" }),
    });

    render(page, { wrapper: CartProvider });

    expect(
      screen.getByRole("heading", { name: "The Great Gatsby" }),
    ).toBeInTheDocument();

    expect(screen.getByText(/F\. Scott Fitzgerald/)).toBeInTheDocument();

    expect(
      screen.getByText("A well-maintained copy of this classic novel."),
    ).toBeInTheDocument();

    expect(screen.getByText("Alex Morgan")).toBeInTheDocument();

    expect(getListingById).toHaveBeenCalledWith("listing-123");
    expect(getPublicSellerProfile).toHaveBeenCalledWith("seller-123");
  });

  it("uses the fallback seller name when the profile is unavailable", async () => {
    vi.mocked(getPublicSellerProfile).mockResolvedValue(null);

    const page = await ListingDetailsPage({
      params: Promise.resolve({ id: "listing-123" }),
    });

    render(page, { wrapper: CartProvider });

    expect(
      screen.getAllByText("BookNest seller").length,
    ).toBeGreaterThanOrEqual(1);
  });

  it("adds the listing and seller details to the persisted cart", async () => {
    const user = userEvent.setup();
    const page = await ListingDetailsPage({
      params: Promise.resolve({ id: "listing-123" }),
    });

    render(page, { wrapper: CartProvider });

    const addButton = await screen.findByRole("button", {
      name: "Add The Great Gatsby to cart",
    });
    await waitFor(() => expect(addButton).toBeEnabled());
    await user.click(addButton);
    await waitFor(() => expect(readCart()).toHaveLength(1));

    expect(readCart()[0]).toMatchObject({
      listingId: "listing-123",
      title: "The Great Gatsby",
      cover: "https://example.com/gatsby.jpg",
      price: 12.5,
      seller: "Alex Morgan",
      quantity: 1,
      availableQuantity: 3,
    });
  });
});
