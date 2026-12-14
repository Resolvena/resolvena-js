// The SDK's previous brand, and how text written for Resolvena is turned
// into text for it. Used by publish-alias.mjs (the old npm package names) and
// mirror-old-brand.mjs (the repository in the old brand's organization).
//
// This file, publish-alias.mjs and check-brand.mjs are the only files in the
// repository that name the old brand (check-brand.mjs enforces it).

export const OLD = { lower: "goya24", title: "Goya24", upper: "GOYA24" };
export const NEW = { lower: "resolvena", title: "Resolvena", upper: "RESOLVENA" };

// This repository, and its copy under the old brand.
export const REPOSITORY = "Resolvena/resolvena-js";
export const MIRROR = "Goya-24/goya24-js";
// Each organization's profile repository, where the README logo lives.
const PROFILE = { from: "Resolvena/.github", to: "Goya-24/.github" };

// Links to this repository point at the mirror, which keeps the old brand's
// logo at the path the package READMEs use (assets/icon.png:
// mirror-old-brand.mjs never overwrites it). publish-alias.mjs puts back the
// one link npm provenance needs: package.json's repository.

/** Old-brand text for `text`. */
export function toOldBrand(text) {
  return text
    .replaceAll(REPOSITORY, MIRROR)
    .replaceAll(PROFILE.from, PROFILE.to)
    .replaceAll(NEW.title, OLD.title)
    .replaceAll(NEW.upper, OLD.upper)
    .replaceAll(NEW.lower, OLD.lower);
}
