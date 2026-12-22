import { UserRound, UsersRound, type LucideIcon } from "lucide-react";
import type { MiniAppId, Profile } from "../types";

export type { MiniAppId };

export interface MiniApp {
  id: MiniAppId;
  label: string;
  description: string;
  path: string;
  icon: LucideIcon;
  access: "everyone" | "admin" | "assigned";
}

export const MINI_APPS: MiniApp[] = [
  {
    id: "profile",
    label: "Profile",
    description: "Your name, contact details, and account security.",
    path: "/portal/profile",
    icon: UserRound,
    access: "everyone",
  },
  {
    id: "users",
    label: "Users",
    description: "Approve access requests and manage roles and mini-apps.",
    path: "/portal/users",
    icon: UsersRound,
    access: "admin",
  },
];

export function canOpenApp(profile: Profile, id: MiniAppId) {
  if (profile.status !== "active") return false;
  const app = MINI_APPS.find((item) => item.id === id);
  if (!app) return false;
  if (app.access === "everyone") return true;
  if (app.access === "admin") {
    return profile.role === "admin";
  }
  return profile.allowedApps.includes(id);
}

export const visibleMiniApps = (profile: Profile) =>
  MINI_APPS.filter((app) => canOpenApp(profile, app.id));

export const ASSIGNABLE_APP_IDS = MINI_APPS.filter(
  (app) => app.access !== "everyone" && app.access !== "admin",
).map((app) => app.id);
