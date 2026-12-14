// Publishes every package a second time under the brand the SDK had before
// Resolvena, so that sites on the old packages keep getting every release
// with the names they already use.
//
// For each package in packages/*, at the version in its package.json:
//   - skip it unless @resolvena/<name>@<version> is already on npm (the
//     changesets publish went out, or this version was published earlier);
//   - skip it if the old-brand <name>@<version> is already on npm;
//   - otherwise `pnpm pack` it (which turns workspace:^ into real ranges),
//     rewrite the brand in its package.json, built files and README (package
//     scope, component and hook names, config keys, environment variables,
//     default origin), and `npm publish` the result.
//
// The link to this repository is left as it is: npm provenance checks that
// repository.url names the repository the build ran in.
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

// The old brand is the one word this repository keeps, here and only here.
const OLD = { lower: "goya24", title: "Goya24", upper: "GOYA24" };
const NEW = { lower: "resolvena", title: "Resolvena", upper: "RESOLVENA" };
const FROM_SCOPE = `@${NEW.lower}`;
const REPOSITORY = "github.com/Resolvena/resolvena-js";
const DRY_RUN = process.argv.includes("--dry-run");

const root = resolve(import.meta.dirname, "..");
const packagesDir = join(root, "packages");

// Files whose text is rewritten. Everything else in the tarball is copied as is.
const TEXT_FILE = /\.(c|m)?js$|\.d\.(c|m)?ts$|\.(c|m)?ts$|\.map$|\.json$|\.md$|\.vue$|LICENSE$/;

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

// A version published a moment ago can take minutes to show in `npm view`
// (the first 0.4.0 and 0.4.1 runs skipped every package for that reason), so
// when this run follows a publish, wait for it. With nothing published, the
// changesets step has already said so and the wait is skipped.
const WAIT = process.env.ALIAS_WAIT_SECONDS ? Number(process.env.ALIAS_WAIT_SECONDS) : 0;
async function seenOnNpm(spec) {
  const until = Date.now() + WAIT * 1000;
  for (;;) {
    if (onNpm(spec)) return true;
    if (Date.now() >= until) return false;
    console.log(`waiting for ${spec} to show on npm…`);
    await new Promise((done) => setTimeout(done, 20_000));
  }
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const KEEP = "\u0000repository\u0000";
const rename = (text) =>
  text
    .replaceAll(REPOSITORY, KEEP)
    .replaceAll(NEW.title, OLD.title)
    .replaceAll(NEW.upper, OLD.upper)
    .replaceAll(NEW.lower, OLD.lower)
    .replaceAll(KEEP, REPOSITORY);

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

  if (!(await seenOnNpm(`${name}@${version}`))) {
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
  if (!packed.repository?.url?.includes(REPOSITORY)) {
    throw new Error(`${alias}: repository.url must stay ${REPOSITORY} for provenance`);
  }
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
