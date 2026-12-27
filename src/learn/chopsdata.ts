import type { ChopsStepId } from "./types";

export type ChopsStep = {
  k: ChopsStepId;
  t: string;
  s: string;
  b: string;
  f: [string, string][];
  d: ChopsStepId;
  deep: string;
};

export const STEPS: ChopsStep[] = [
  {
    k: "well",
    t: "Drill and case the well",
    s: "The well",
    b: "A CHOPS well is drilled straight down, or slanted up to 45°, into a thin layer of loose sand soaked with heavy oil. Steel casing is cemented in place all the way to the bottom.",
    f: [
      ["Depth", "Mostly 350 to 1,000 m in the Heavy Oil Belt"],
      ["Casing", "7-inch steel in a 9-inch hole"],
      ["Liner", "None. No screen or gravel pack"],
    ],
    d: "well",
    deep: "Casing, cement and the sump",
  },
  {
    k: "perf",
    t: "Open large holes into the sand",
    s: "Perforations",
    b: "Large holes are shot through the casing and cement into the oil sand. They are left open on purpose, so sand can flow in along with the oil.",
    f: [
      ["Hole size", "Over 20 mm, usually 23 to 28 mm"],
      ["Density", "26 or 39 holes per metre"],
      ["Pattern", "Spaced all the way around the pipe"],
    ],
    d: "perf",
    deep: "Perforation design",
  },
  {
    k: "worm",
    t: "Sand flows in and wormholes grow",
    s: "Wormholes",
    b: "As sand is carried out, the sand around the well loosens and branching channels called wormholes spread outward. These channels give the oil an easier path to the well.",
    f: [
      ["At start-up", "Sand can be 10 to 40% of the flow"],
      ["Later", "It settles to about 0.5 to 10%"],
      ["Inside", "Loose sand in oil, not empty tunnels"],
    ],
    d: "worm",
    deep: "How wormholes keep growing",
  },
  {
    k: "foam",
    t: "Foamy oil pushes from within",
    s: "Foamy oil",
    b: "Gas dissolved in the oil comes out as tiny bubbles when pressure drops. The thick oil holds them in place, and as they expand they drive the mixture toward the well.",
    f: [
      ["Gas", "More than 90% methane"],
      ["Behaviour", "Bubbles stay dispersed instead of merging"],
      ["Effect", "Keeps pressure up and helps loosen sand"],
    ],
    d: "foam",
    deep: "Foamy-oil flow",
  },
  {
    k: "pump",
    t: "The pump lifts the slurry",
    s: "The pump",
    b: "A progressing cavity pump hangs near the bottom. A twisting steel rotor turns inside a lined tube and carries the oil, sand and water up the tubing to the surface.",
    f: [
      ["Tubing", "3½ or 4½ inches; slurry rises inside it"],
      ["Intake", "1 to 2 m below the lowest perforation"],
      ["Gas", "Free methane escapes up outside the tubing"],
    ],
    d: "pump",
    deep: "The progressing cavity pump",
  },
];
