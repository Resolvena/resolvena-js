// Fails if the SDK's previous brand name appears in this repository outside
// the one file that has to name it: scripts/publish-alias.mjs, which publishes
// each release under the old package names too.
//
//   node scripts/check-brand.mjs

import { execFileSync } from "node:child_process";

const ALLOWED = new Set([
  "scripts/check-brand.mjs",
  "scripts/old-brand.mjs",
  "scripts/publish-alias.mjs",
]);
// Written in pieces so that this file does not match itself.
const pattern = ["go", "ya"].join("");

let out = "";
try {
  out = execFileSync("git", ["grep", "-n", "-i", "-I", pattern], { encoding: "utf8" });
} catch (error) {
  if (error.status === 1) process.exit(0); // no match
  throw error;
}

const hits = out
  .split("\n")
  .filter((line) => line && !ALLOWED.has(line.slice(0, line.indexOf(":"))));
if (hits.length > 0) {
  console.error(`The previous brand name appears in ${hits.length} line(s):\n${hits.join("\n")}`);
  process.exit(1);
}
