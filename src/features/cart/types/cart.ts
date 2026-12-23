export interface CartItem {
  listingId: string;
  title: string;
  cover: string | null;
  price: number;
  currency: string;
  seller: string;
  quantity: number;
  availableQuantity: number;
}

export type CartListing = Omit<CartItem, "quantity">;
