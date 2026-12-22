import { test } from "node:test";
import assert from "node:assert/strict";
import { classify } from "../scripts/change-scope.mjs";
import { sourceFunctionNames } from "../scripts/source-functions.mjs";
import { readFileSync } from "node:fs";

test("deployment selects only affected services", () => {
  assert.deepEqual(classify(["src/App.tsx", "public/favicon.svg"]), {
    hosting: true,
    functions: false,
    rules: false,
  });
  assert.deepEqual(classify(["functions/index.js"]), {
    hosting: false,
    functions: true,
    rules: false,
  });
  assert.deepEqual(classify(["firestore.rules"]), {
    hosting: false,
    functions: false,
    rules: true,
  });
  assert.deepEqual(classify(["storage.rules"]), {
    hosting: false,
    functions: false,
    rules: true,
  });
  assert.deepEqual(classify(["firebase.json"]), {
    hosting: true,
    functions: true,
    rules: true,
  });
});

test("functions deploy lists source exports only", () => {
  const names = sourceFunctionNames(readFileSync(new URL("../functions/index.js", import.meta.url), "utf8"));
  assert.deepEqual(names, ["bootstrapAdmin", "inviteUser", "listUsers", "updateUser"]);
});
