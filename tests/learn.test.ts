import { describe, expect, it } from "vitest";
import { chopsTrackKey, homeTrackKey } from "../src/learn/audioKeys";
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
