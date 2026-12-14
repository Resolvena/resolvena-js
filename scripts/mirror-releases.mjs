// Gives the mirror a GitHub release for every version in its packages'
// changelogs that does not have one yet, with that version's changelog
// section as the notes. A version without a tag in the mirror is tagged at
// the mirror's main, which has just been synced.
//
//   GH_REPO=owner/name GH_TOKEN=… node scripts/mirror-releases.mjs <mirror working tree> [--dry-run]
//
// Releases are created oldest first, so the newest ends up as "Latest".

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const mirror = resolve(process.argv[2] ?? "");
const DRY_RUN = process.argv.includes("--dry-run");
const gh = (args, input) =>
  execFileSync("gh", args, { encoding: "utf8", input, stdio: ["pipe", "pipe", "inherit"] });

const existing = new Set(
  gh([
    "api",
    "--paginate",
    `repos/${process.env.GH_REPO}/releases?per_page=100`,
    "--jq",
    ".[].tag_name",
  ])
    .split("\n")
    .filter(Boolean),
);

/** Each "## x.y.z" section of a changesets changelog: [version, notes]. */
function sections(changelog) {
  const parts = changelog.split(/^## /m).slice(1);
  return parts.map((part) => {
    const newline = part.indexOf("\n");
    return [part.slice(0, newline).trim(), part.slice(newline + 1).trim()];
  });
}

const compare = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split(/[.-]/).map((n) => Number(n) || 0));
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  }
  return 0;
};

const wanted = [];
for (const dir of readdirSync(join(mirror, "packages"))) {
  let manifest;
  let changelog;
  try {
    manifest = JSON.parse(readFileSync(join(mirror, "packages", dir, "package.json"), "utf8"));
    changelog = readFileSync(join(mirror, "packages", dir, "CHANGELOG.md"), "utf8");
  } catch {
    continue;
  }
  if (manifest.private) continue;
  for (const [version, notes] of sections(changelog)) {
    const tag = `${manifest.name}@${version}`;
    if (!existing.has(tag)) wanted.push({ tag, version, notes });
  }
}

wanted.sort((a, b) => compare(a.version, b.version) || a.tag.localeCompare(b.tag));
for (const { tag, notes } of wanted) {
  console.log(`${DRY_RUN ? "would release" : "release"} ${tag}`);
  if (DRY_RUN) continue;
  // --target only applies when the tag does not exist yet.
  gh(["release", "create", tag, "--title", tag, "--target", "main", "--notes-file", "-"], notes);
}
if (wanted.length === 0) console.log("Every version has its release.");
