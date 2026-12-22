export type Role = "admin" | "staff";
export type Status = "pending" | "active" | "disabled";
export type MiniAppId = "profile" | "users";

export interface Profile {
  uid: string;
  email: string;
  name: string;
  title: string;
  phone: string;
  notes: string;
  photoURL: string;
  role: Role;
  status: Status;
  allowedApps: MiniAppId[];
}

export const PROFILE_FIELDS = ["name", "title", "phone", "notes"] as const;
