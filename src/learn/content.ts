import type { MethodId, RegionId } from "./types";

export type RegionInfo = {
  name: string;
  color: string;
  text: string;
  methods: MethodId[];
  anchor: [number, number];
};

export type MethodInfo = {
  name: string;
  full?: string;
  short: string;
  text: string;
  regions: RegionId[];
  lesson?: "/learn/chops";
};

export const REGIONS: Record<RegionId, RegionInfo> = {
  athabasca: {
    name: "Athabasca",
    color: "#f2a04f",
    text: "The largest oil sands area, about 93,000 km². Bitumen sits mainly in the Wabiskaw and McMurray sands. The shallow part near Fort McMurray is the only place in Alberta where oil sands are mined. Deeper down, steam is used.",
    methods: ["mining", "sagd", "solvent"],
    anchor: [-112.6, 57.2],
  },
  peace: {
    name: "Peace River",
    color: "#8fb4e8",
    text: "The westernmost oil sands area, over 29,000 km². Bitumen in the Bluesky sands lies around 500 to 650 m down and is produced with steam, mainly cyclic steam.",
    methods: ["css", "sagd", "multi"],
    anchor: [-116.4, 57.7],
  },
  cold: {
    name: "Cold Lake",
    color: "#ef7a5c",
    text: "Nearly 18,000 km² along the Saskatchewan border. Thick Clearwater sands, up to 40 m, hold bitumen about 350 to 550 m down. This is the main home of cyclic steam in Alberta. CHOPS is used in its southern part.",
    methods: ["css", "sagd", "chops", "solvent"],
    anchor: [-110.8, 54.45],
  },
  clearwater: {
    name: "Clearwater",
    color: "#7fd1a8",
    text: "Heavy oil in the Clearwater Formation west and northwest of Cold Lake. Since 2017 it has been developed with open-hole multilateral wells and no steam. Waterflooding is now used to raise recovery.",
    methods: ["multi", "solvent"],
    anchor: [-114.6, 54.3],
  },
  lloyd: {
    name: "Lloydminster belt",
    color: "#e6cf7a",
    text: "The heavy-oil belt that straddles the Alberta–Saskatchewan border. Thin, loose Mannville sands lie mostly 350 to 1,000 m down. This is the heartland of CHOPS. New drilling here is now mostly multilateral.",
    methods: ["chops", "multi", "sagd", "solvent"],
    anchor: [-109.6, 52.6],
  },
};

export const METHODS: Record<MethodId, MethodInfo> = {
  mining: {
    name: "Surface mining",
    short: "Dig it up",
    text: "Where oil sands lie less than 75 m underground, shovels and haul trucks mine them in open pits. Hot water then separates the bitumen from the sand.",
    regions: ["athabasca"],
  },
  sagd: {
    name: "SAGD",
    full: "Steam-assisted gravity drainage",
    short: "Heat it and let it drain",
    text: "Two horizontal wells run one above the other, about 5 m apart. Steam from the upper well warms the bitumen, which drains down to the lower well and is pumped up.",
    regions: ["athabasca", "cold", "peace", "lloyd"],
  },
  css: {
    name: "Cyclic steam",
    short: "Steam, soak, produce",
    text: "One well does both jobs. It injects steam, lets the heat soak in, then produces the warmed oil. The cycle repeats.",
    regions: ["cold", "peace"],
  },
  chops: {
    name: "CHOPS",
    full: "Cold heavy oil production with sand",
    short: "Pump the oil and the sand",
    text: "No heat. A well in loose sand deliberately lets sand flow in with the heavy oil, opening paths that carry more oil to the well.",
    regions: ["lloyd", "cold"],
    lesson: "/learn/chops",
  },
  multi: {
    name: "Multilateral cold flow",
    short: "Many legs, one well",
    text: "Several horizontal legs branch from a single wellbore, often about six and around 1,500 m each. The legs are usually left as open hole and produce without steam.",
    regions: ["clearwater", "lloyd", "peace"],
  },
  solvent: {
    name: "Solvent and enhanced recovery",
    short: "Get more out",
    text: "Fluids are injected to free oil that primary production leaves behind: solvent mixed with steam, cyclic solvent injection, waterfloods and polymer floods.",
    regions: ["athabasca", "cold", "clearwater", "lloyd"],
  },
};

export const METHOD_ORDER = Object.keys(METHODS) as MethodId[];
