import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ListingDetailsPage from "./page";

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

    render(page);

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

    render(page);

    expect(
      screen.getAllByText("BookNest seller").length,
    ).toBeGreaterThanOrEqual(1);
  });
});
