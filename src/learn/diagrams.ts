import type { ChopsStepId } from "./types";

const A = "#f0a35a";
const S = "rgba(241,238,232,.55)";
const T = "rgba(241,238,232,.85)";
const B = "#7fb0e0";
const wrap = (inner: string) =>
  `<svg viewBox="0 0 360 140" fill="none" font-family="Inter Tight" font-size="13">${inner}</svg>`;
const tx = (
  x: number,
  y: number,
  s: string,
  a = "start",
  c = T,
) => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}">${s}</text>`;

export const DIAG: Record<ChopsStepId, string> = {
  well: wrap(`
<rect x="0" y="16" width="360" height="124" fill="rgba(255,255,255,.03)"/>
<rect x="0" y="80" width="360" height="24" fill="rgba(240,163,90,.16)"/>
<line x1="0" y1="16" x2="360" y2="16" stroke="${S}"/>
<path d="M40 16v108h18V16" stroke="rgba(200,195,185,.35)" stroke-width="6"/>
<path d="M42 16v106h14V16" stroke="#dfe4ea" stroke-width="1.5"/>
<path d="M35 16v24M63 16v24" stroke="#dfe4ea" stroke-width="1.5"/>
${tx(76, 32, "Surface casing")}${tx(76, 62, "7-inch casing, cemented")}${tx(76, 96, "Oil sand", "start", A)}${tx(76, 124, "Sump below the sand")}
<path d="M262 16v108" stroke="${S}" stroke-opacity=".35"/>
<path d="M262 16l50 100" stroke="#dfe4ea" stroke-dasharray="3 4"/>
<path d="M262 46a30 30 0 0 0 13-3" stroke="${A}"/>
${tx(358, 44, "up to 45°", "end", A)}${tx(318, 136, "Slant", "middle")}`),
  perf: wrap(`
<circle cx="70" cy="70" r="46" stroke="${S}" stroke-width="10" stroke-opacity=".3"/>
<circle cx="70" cy="70" r="38" stroke="#dfe4ea" stroke-width="3"/>
${[0, 60, 120, 180, 240, 300]
  .map((a) => {
    const r = (a * Math.PI) / 180;
    return `<line x1="${70 + Math.cos(r) * 34}" y1="${70 + Math.sin(r) * 34}" x2="${70 + Math.cos(r) * 58}" y2="${70 + Math.sin(r) * 58}" stroke="${A}" stroke-width="5" stroke-linecap="round"/>`;
  })
  .join("")}
${tx(70, 74, "Casing", "middle")}
<rect x="170" y="14" width="34" height="112" stroke="#dfe4ea" stroke-width="1.4"/>
${Array.from({ length: 9 }, (_, i) => `<circle cx="${178 + (i % 3) * 9}" cy="${24 + i * 11.5}" r="3.2" fill="${A}"/>`).join("")}
${tx(214, 40, "Holes pass through")}${tx(214, 57, "steel and cement")}
${tx(214, 88, "Spiral pattern around")}${tx(214, 105, "the full casing")}`),
  worm: wrap(`
<line x1="30" y1="118" x2="340" y2="118" stroke="${S}"/><line x1="30" y1="14" x2="30" y2="118" stroke="${S}"/>
<path d="M30 22C60 30 70 92 130 100S260 104 340 106" stroke="#d9c29c" stroke-width="2"/>
<path d="M30 112C80 110 100 44 170 40S290 70 340 84" stroke="${A}" stroke-width="2"/>
${tx(48, 26, "Sand share", "start", "#d9c29c")}${tx(176, 32, "Oil rate", "start", A)}
${tx(340, 134, "Time (illustrative)", "end")}${tx(36, 134, "Start-up")}
${tx(250, 94, "0.5–10%", "start", "#d9c29c")}`),
  foam: wrap(`
<rect x="10" y="20" width="150" height="100" rx="10" fill="#2a1a0e" stroke="rgba(240,163,90,.4)"/>
${(
  [
    [34, 44, 4],
    [70, 38, 6],
    [112, 50, 5],
    [140, 36, 3],
    [50, 80, 7],
    [92, 76, 5],
    [128, 92, 8],
    [30, 104, 4],
    [78, 106, 4],
  ] as const
)
  .map(
    ([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" stroke="${B}" fill="rgba(127,176,224,.18)"/>`,
  )
  .join("")}
<path d="M176 70h30m-7-6 7 6-7 6" stroke="${A}" stroke-width="1.6"/>
${tx(216, 46, "Pressure drops")}${tx(216, 70, "Bubbles form and grow", "start", B)}${tx(216, 94, "Oil moves to the well", "start", A)}`),
  pump: wrap(`
<rect x="30" y="6" width="84" height="128" stroke="#dfe4ea" stroke-opacity=".5"/>
<rect x="58" y="6" width="28" height="56" stroke="#dfe4ea"/>
<line x1="72" y1="6" x2="72" y2="62" stroke="${S}"/>
<rect x="54" y="62" width="36" height="46" fill="rgba(255,255,255,.06)" stroke="#dfe4ea"/>
<path d="M72 62c-10 6 10 10 0 16s10 10 0 16 10 8 0 14" stroke="#dfe4ea" stroke-width="2"/>
<rect x="62" y="108" width="20" height="18" stroke="#dfe4ea"/>
<path d="M68 112v10M76 112v10" stroke="${A}"/>
<path d="M80 54V14m-4 5 4-5 4 5" stroke="${A}" stroke-width="1.8"/>
<path d="M44 56V16m-4 5 4-5 4 5" stroke="${B}" stroke-width="1.4"/>
<path d="M100 30V16m-4 5 4-5 4 5" stroke="${B}" stroke-width="1.4"/>
${tx(140, 26, "Slurry up inside the tubing", "start", A)}<path d="M134 22H86" stroke="${A}" stroke-opacity=".5"/>
${tx(140, 50, "Gas up the annulus", "start", B)}<path d="M134 46H104" stroke="${B}" stroke-opacity=".5"/>
${tx(140, 90, "Rotor inside the stator")}<path d="M134 86H92" stroke="${S}" stroke-opacity=".5"/>
${tx(140, 121, "Slotted intake tailpipe")}<path d="M134 117H84" stroke="${S}" stroke-opacity=".5"/>`),
};
