export const REGION_IDS = [
  "athabasca",
  "peace",
  "cold",
  "clearwater",
  "lloyd",
] as const;

export type RegionId = (typeof REGION_IDS)[number];

export const METHOD_IDS = [
  "mining",
  "sagd",
  "css",
  "chops",
  "multi",
  "solvent",
] as const;

export type MethodId = (typeof METHOD_IDS)[number];

export const CHOPS_STEP_IDS = ["well", "perf", "worm", "foam", "pump"] as const;

export type ChopsStepId = (typeof CHOPS_STEP_IDS)[number];

export type AudioKind = "narr" | "deep";

export type MapPoint = [number, number];

export type MapPoly = {
  o: MapPoint[];
  h: MapPoint[][];
};

export type MapData = {
  extent: {
    x0: number;
    x1: number;
    y0: number;
    y1: number;
    gw: number;
    gh: number;
  };
  ab: MapPoly[];
  sk: MapPoly[];
  regions: Record<RegionId, MapPoly[]>;
  sma: MapPoly[];
  cw: MapPoint[];
  sch: {
    sagd: MapPoint[];
    css: MapPoint[];
    eor: MapPoint[];
  };
  cities: Record<string, MapPoint>;
};

export type AudioTrack = {
  file: string;
  title: string;
  kind: "narration" | "deep" | "ambient";
  duration: number;
  transcript: string;
};

export type AudioManifest = Record<string, AudioTrack>;

export function isRegionId(value: string | null): value is RegionId {
  return REGION_IDS.includes(value as RegionId);
}

export function isMethodId(value: string | null): value is MethodId {
  return METHOD_IDS.includes(value as MethodId);
}

export function isChopsStepId(value: string | null): value is ChopsStepId {
  return CHOPS_STEP_IDS.includes(value as ChopsStepId);
}
