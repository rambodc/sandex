import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function sourceFunctionNames(source) {
  const names = new Set();
  for (const match of source.matchAll(/export const ([A-Za-z_$][\w$]*)\s*=/g)) {
    names.add(match[1]);
  }
  return [...names].sort();
}

export function sourceFunctionTargets(source) {
  const names = sourceFunctionNames(source);
  if (!names.length) throw new Error("No Cloud Functions are exported from functions/index.js");
  return names.map((name) => `functions:${name}`).join(",");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = readFileSync(new URL("../functions/index.js", import.meta.url), "utf8");
  process.stdout.write(`${sourceFunctionTargets(source)}\n`);
}
