import type { AudioKind, ChopsStepId, RegionId } from "./types";

export function homeTrackKey(
  kind: AudioKind,
  region: RegionId | null,
): string {
  if (kind === "deep") return region ? `region-${region}-deep` : "home-deep";
  return region ? `region-${region}` : "home-intro";
}

export function chopsTrackKey(kind: AudioKind, step: ChopsStepId): string {
  return kind === "deep" ? `chops-${step}-deep` : `chops-${step}`;
}

export function ambientKey(page: "home" | "chops"): string {
  return page === "chops" ? "ambient-chops" : "ambient-home";
}

export function homeTrackTitle(
  kind: AudioKind,
  regionName: string | null,
): string {
  if (kind === "deep") return regionName ? `${regionName} geology` : "Bitumen and heavy oil";
  return regionName ? `${regionName} region` : "What oil sands are";
}
