export type ListingCondition = "new" | "like-new" | "good" | "acceptable";

export type ListingStatus = "active" | "sold" | "inactive";

export interface Listing {
  id: string;
  googleBookId: string;
  sellerId: string;
  title: string;
  authors: string[];
  coverImage: string | null;
  price: number;
  currency: string;
  condition: ListingCondition;
  quantity: number;
  description: string;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export type CreateListingInput = Omit<
  Listing,
  "id" | "sellerId" | "status" | "createdAt" | "updatedAt"
>;

export type UpdateListingInput = Partial<
  Omit<
    Listing,
    "id" | "sellerId" | "googleBookId" | "createdAt" | "updatedAt"
  >
>;
