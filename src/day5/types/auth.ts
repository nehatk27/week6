export type UserRole = "ADMIN" | "AGENT" | "CUSTOMER";

export interface AuthenticatedUser {
  userId: number;
  email: string;
  role: UserRole;
}
