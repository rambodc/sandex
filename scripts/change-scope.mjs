import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function classify(files) {
  const scopes = { hosting: false, functions: false, rules: false };
  for (const file of files) {
    if (/^(firebase\.json|\.firebaserc)$/.test(file)) {
      Object.keys(scopes).forEach((key) => {
        scopes[key] = true;
      });
    }
    if (
      /^(src\/|public\/|index\.html$|package(-lock)?\.json$|vite\.config\.|postcss\.config\.|\.env|tsconfig)/.test(
        file,
      )
    ) {
      scopes.hosting = true;
    }
    if (file.startsWith("functions/") && !file.startsWith("functions/test/")) {
      scopes.functions = true;
    }
    if (/^(firestore\.(rules|indexes\.json)|storage\.rules)$/.test(file)) scopes.rules = true;
  }
  return scopes;
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { BASE_SHA, HEAD_SHA = "HEAD", DEPLOY_SCOPE = "auto" } = process.env;
  if (!["auto", "all", "hosting", "functions", "rules"].includes(DEPLOY_SCOPE)) {
    throw new Error("Invalid deployment scope");
  }
  const scopes = {};
  for (const component of ["hosting", "functions", "rules"]) {
    let files = [];
    if (DEPLOY_SCOPE === "auto") {
      let base = BASE_SHA;
      try {
        base = git("rev-parse", "--verify", "--quiet", `refs/tags/deployed-${component}`);
      } catch {
        /* First release uses the push base. */
      }
      if (base && !/^0+$/.test(base)) {
        files = git("diff", "--name-only", "--no-renames", base, HEAD_SHA, "--").split("\n");
      }
      scopes[component] = classify(files.filter(Boolean))[component] || !base || /^0+$/.test(base);
    } else {
      scopes[component] = DEPLOY_SCOPE === "all" || DEPLOY_SCOPE === component;
    }
  }
  const output =
    Object.entries(scopes)
      .map(([key, value]) => `${key}=${value}`)
      .join("\n") + "\n";
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, output);
  console.log(output.trim());
}
