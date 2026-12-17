export type UserRole = "user" | "admin";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  phoneNumber: string | null;
  address: string | null;
  bio: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
  phoneNumber?: string | null;
}

export type CreateUserProfileInput = Pick<
  UserProfile,
  "uid" | "email" | "displayName" | "photoURL" | "phoneNumber" | "address" | "bio"
>;

export type UpdateUserProfileInput = Partial<
  Pick<UserProfile, "displayName" | "photoURL" | "phoneNumber" | "address" | "bio">
>;
