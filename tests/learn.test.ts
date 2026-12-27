import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { chopsTrackKey, homeTrackKey } from "../src/learn/audioKeys";
import { readManifest, trackSrc } from "../src/learn/audioManifest";
import { METHODS } from "../src/learn/content";
import { STEPS } from "../src/learn/chopsdata";

describe("learn audio keys", () => {
  it("uses intro and region tracks, and ignores a selected method", () => {
    expect(homeTrackKey("narr", null)).toBe("home-intro");
    expect(homeTrackKey("deep", null)).toBe("home-deep");
    expect(homeTrackKey("narr", "lloyd")).toBe("region-lloyd");
    expect(homeTrackKey("deep", "athabasca")).toBe("region-athabasca-deep");
  });

  it("maps each CHOPS step to narration and deep-dive keys", () => {
    expect(chopsTrackKey("narr", "worm")).toBe("chops-worm");
    expect(chopsTrackKey("deep", "foam")).toBe("chops-foam-deep");
    expect(STEPS).toHaveLength(5);
  });
});

describe("recovery methods", () => {
  it("keeps CHOPS as the only lesson and marks the rest coming soon", () => {
    expect(METHODS.chops.lesson).toBe("/learn/chops");
    for (const id of ["mining", "sagd", "css", "multi", "solvent"] as const) {
      expect(METHODS[id].lesson).toBeUndefined();
    }
  });
});

describe("audio manifest", () => {
  it("lists every keyed track and points at a public file", () => {
    const manifest = readManifest(
      JSON.parse(readFileSync(resolve("public/audio/manifest.json"), "utf8")),
    );
    const keys = [
      "home-intro",
      "home-deep",
      "region-athabasca",
      "region-peace",
      "region-cold",
      "region-clearwater",
      "region-lloyd",
      "region-athabasca-deep",
      "region-peace-deep",
      "region-cold-deep",
      "region-clearwater-deep",
      "region-lloyd-deep",
      "chops-well",
      "chops-perf",
      "chops-worm",
      "chops-foam",
      "chops-pump",
      "chops-well-deep",
      "chops-perf-deep",
      "chops-worm-deep",
      "chops-foam-deep",
      "chops-pump-deep",
      "ambient-home",
      "ambient-chops",
    ];
    expect(Object.keys(manifest).sort()).toEqual([...keys].sort());
    for (const key of keys) {
      expect(trackSrc(manifest[key])).toBe(`/audio/${manifest[key].file}`);
      expect(manifest[key].duration).toBeGreaterThan(0);
      readFileSync(resolve("public/audio", manifest[key].file));
    }
  });
});
