// Publishes every package a second time under another npm scope, so that the
// same release is installable as @goya24/* and as @resolvena/*.
//
// For each package in packages/*, at the version in its package.json:
//   - skip it unless FROM_SCOPE/<name>@<version> is already on npm (the
//     changesets publish went out, or this version was published earlier);
//   - skip it if TO_SCOPE/<name>@<version> is already on npm;
//   - otherwise `pnpm pack` it (which turns workspace:^ into real ranges),
//     rewrite FROM_SCOPE/ to TO_SCOPE/ in its package.json, built files and
//     README, and `npm publish` the result.
//
// It only ever publishes versions the source scope already has, and never one
// twice, so it is safe to run after every release and fills in any version a
// failed run left out.
//
//   node scripts/publish-alias.mjs            # publish
//   node scripts/publish-alias.mjs --dry-run  # pack, rewrite, npm publish --dry-run

import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const FROM_SCOPE = "@goya24";
const TO_SCOPE = "@resolvena";
const DRY_RUN = process.argv.includes("--dry-run");

const root = resolve(import.meta.dirname, "..");
const packagesDir = join(root, "packages");

// Files whose text is rewritten. Everything else in the tarball is copied as is.
const TEXT_FILE = /\.(c|m)?js$|\.d\.(c|m)?ts$|\.(c|m)?ts$|\.map$|\.json$|\.md$|\.vue$/;

const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], ...opts });

function onNpm(spec) {
  try {
    return (
      run("npm", ["view", spec, "version", "--json"], {
        stdio: ["ignore", "pipe", "ignore"],
      }).trim() !== ""
    );
  } catch {
    return false; // E404: the package or the version does not exist
  }
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const rename = (text) => text.replaceAll(`${FROM_SCOPE}/`, `${TO_SCOPE}/`);

let failed = false;

for (const dir of readdirSync(packagesDir)) {
  const manifestPath = join(packagesDir, dir, "package.json");
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    continue;
  }
  if (manifest.private || !manifest.name?.startsWith(`${FROM_SCOPE}/`)) continue;

  const { name, version } = manifest;
  const alias = rename(name);

  if (!onNpm(`${name}@${version}`)) {
    console.log(`skip ${name}@${version}: not on npm under ${FROM_SCOPE} yet`);
    continue;
  }
  if (onNpm(`${alias}@${version}`)) {
    console.log(`skip ${alias}@${version}: already published`);
    continue;
  }

  const work = mkdtempSync(join(tmpdir(), `alias-${dir}-`));
  run("pnpm", ["pack", "--pack-destination", work], { cwd: join(packagesDir, dir) });
  const tarball = readdirSync(work).find((f) => f.endsWith(".tgz"));
  run("tar", ["-xzf", join(work, tarball), "-C", work]);
  const pkgDir = join(work, "package");

  for (const file of walk(pkgDir)) {
    if (!TEXT_FILE.test(file)) continue;
    const before = readFileSync(file, "utf8");
    const after = rename(before);
    if (after !== before) writeFileSync(file, after);
  }

  const packed = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  if (packed.name !== alias) throw new Error(`${dir}: expected ${alias}, got ${packed.name}`);
  for (const field of ["dependencies", "peerDependencies", "optionalDependencies"]) {
    for (const dep of Object.keys(packed[field] ?? {})) {
      if (dep.startsWith(`${FROM_SCOPE}/`))
        throw new Error(`${alias}: ${field} still names ${dep}`);
    }
  }

  console.log(
    `${DRY_RUN ? "would publish" : "publish"} ${alias}@${version} (from ${name}@${version})`,
  );
  try {
    // Provenance comes from NPM_CONFIG_PROVENANCE in CI, as for the main publish.
    execFileSync(
      "npm",
      ["publish", pkgDir, "--access", "public", ...(DRY_RUN ? ["--dry-run"] : [])],
      {
        stdio: "inherit",
      },
    );
  } catch {
    console.error(`::error::publishing ${alias}@${version} failed`);
    failed = true;
  }
}

if (failed) process.exit(1);
