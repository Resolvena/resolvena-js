# @resolvena/nuxt

## 0.5.0

### Minor Changes

- [#44](https://github.com/Resolvena/resolvena-js/pull/44) [`46549cf`](https://github.com/Resolvena/resolvena-js/commit/46549cfdc68e4a948aeaa94d65c32777ffc40214) Thanks [@Reso-Dev](https://github.com/Reso-Dev)! - JWT (HS256) identity handoff: `userToken` on `load()` and the wrapper options, written on the loader tag as `data-user-token`, and `logout()` to end a verified session. `user.token` is also accepted. Legacy HMAC `user.id` + `user.hash` still works; a JWT takes precedence when both are given. Sign the token on your server — never put the signing key in the browser.

### Patch Changes

- Updated dependencies [[`ef57908`](https://github.com/Resolvena/resolvena-js/commit/ef57908c1de1fd8c3f792c628b3240d60a32bb23), [`46549cf`](https://github.com/Resolvena/resolvena-js/commit/46549cfdc68e4a948aeaa94d65c32777ffc40214)]:
  - @resolvena/messenger@0.5.0
  - @resolvena/vue@0.5.0

## 0.4.1

### Patch Changes

- [#33](https://github.com/Resolvena/resolvena-js/pull/33) [`97dd439`](https://github.com/Resolvena/resolvena-js/commit/97dd439cbcb4410ba59cff8e1d91a7c0a03bbf60) Thanks [@amirmohsenasaran](https://github.com/amirmohsenasaran)! - The Resolvena logo at the top of each package's README, so it shows on npm.

- Updated dependencies [[`97dd439`](https://github.com/Resolvena/resolvena-js/commit/97dd439cbcb4410ba59cff8e1d91a7c0a03bbf60)]:
  - @resolvena/messenger@0.4.1
  - @resolvena/vue@0.4.1

## 0.4.0

### Minor Changes

- [#25](https://github.com/Resolvena/resolvena-js/pull/25) [`5a7d3dc`](https://github.com/Resolvena/resolvena-js/commit/5a7d3dcd841ab24ae235623e7ecf46099882c4e7) Thanks [@aryasadeghy](https://github.com/aryasadeghy)! - The messenger in a block of the page. `mount(target, look?)` moves the messenger out of its corner into an element of the page (or a selector), open and filling it, with no bubble and no close or expand button; `unmount()` gives it back — to the first `data-resolvena-inline` element on the page, else to the corner. Both are queued until `widget.js` has loaded, like every other call. `look` gives the block its own appearance (`MessengerLook`: `radius`, `followUps`, `accent`, `header`, `background`, `title`, `subtitle`, `avatar`, `greeting`, `greetingStyle`, `suggestionStyle`, `restart`, `placeholder`, `send`, `attachments`, `voice` and `font` — a font slug from the workspace's library, or `"default"`); a field of the wrong shape is left out with a console warning, and calling `mount()` again on the same element with a new look restyles it without a reload. `getState()` now also has `inline`. React has `<ResolvenaInline look className style />` and Vue `<ResolvenaInline :look>`, which render the block (600px tall unless told otherwise), compare `look` by value, and unmount on teardown; `useResolvena()` has `mount` and `unmount` in both. The Nuxt module registers `<ResolvenaInline>` for every page: on the server it renders the empty block and touches nothing. A page has one messenger, so one block: the last one mounted takes it. It needs the `widget.js` resolvena.com serves from this release on; an older one leaves the messenger in its corner and says so once on the console. `update({ suggestions })` sets the page's starting questions — a list in place of the workspace's, `false` for none, `null` to hand them back.

### Patch Changes

- [#28](https://github.com/Resolvena/resolvena-js/pull/28) [`8e15b8f`](https://github.com/Resolvena/resolvena-js/commit/8e15b8faab5992c7b9f6b00d81d1faf2fa724405) Thanks [@amirmohsenasaran](https://github.com/amirmohsenasaran)! - The SDK's repository is now https://github.com/Resolvena/resolvena-js; the package links point there.

- Updated dependencies [[`5a7d3dc`](https://github.com/Resolvena/resolvena-js/commit/5a7d3dcd841ab24ae235623e7ecf46099882c4e7), [`8e15b8f`](https://github.com/Resolvena/resolvena-js/commit/8e15b8faab5992c7b9f6b00d81d1faf2fa724405)]:
  - @resolvena/messenger@0.4.0
  - @resolvena/vue@0.4.0

## 0.3.1

### Patch Changes

- [#21](https://github.com/Resolvena/resolvena-js/pull/21) [`a08a04a`](https://github.com/Resolvena/resolvena-js/commit/a08a04a8bb77d57611e6a5fc5e7e4819d760a860) Thanks [@aryasadeghy](https://github.com/aryasadeghy)! - A key given as `NUXT_PUBLIC_RESOLVENA_KEY` now reaches the messenger, and a page that calls `useResolvena()` renders on the server instead of failing. Nuxt applies an environment variable only to a runtime config field that already exists, and the module never declared `key`, so the variable the README recommends was ignored: the browser said "no key" and the messenger never loaded. The module now declares every field the environment may set (`key`, `origin`, `locale`, `theme`, `alignment`, `launcher`). The plugin was browser-only, so any page calling `useResolvena()` threw while being rendered on the server and answered 500. It now runs on the server as well, where it loads nothing, and without a key it gives a handle that does nothing instead of throwing.

## 0.3.0

### Minor Changes

- [#19](https://github.com/Resolvena/resolvena-js/pull/19) [`c2d5c08`](https://github.com/Resolvena/resolvena-js/commit/c2d5c08e912f17b935d2cb114d052492577c4ec8) Thanks [@aryasadeghy](https://github.com/aryasadeghy)! - `update({ launcher, alignment, padding })` moves the messenger, or takes the launcher away and brings it back, after it has loaded — without reloading it, so a conversation in progress stays open. A key left out keeps its value; `null` hands it back to the workspace's own setting. `get()?.update(…)` works from any page of a single-page app. In React, changing the `launcher`, `alignment` or `padding` props now calls it instead of tearing the messenger down and loading it again, and `update()` is on the handle `useResolvena()` returns in React and in Vue. It needs the `widget.js` resolvena.com serves from this release on; an older one leaves the messenger where it was and says so once on the console.

### Patch Changes

- Updated dependencies [[`c2d5c08`](https://github.com/Resolvena/resolvena-js/commit/c2d5c08e912f17b935d2cb114d052492577c4ec8), [`c2d5c08`](https://github.com/Resolvena/resolvena-js/commit/c2d5c08e912f17b935d2cb114d052492577c4ec8)]:
  - @resolvena/messenger@0.3.0
  - @resolvena/vue@0.3.0

## 0.2.0

### Minor Changes

- [#14](https://github.com/Resolvena/resolvena-js/pull/14) [`559362e`](https://github.com/Resolvena/resolvena-js/commit/559362e916f94c9fa8b044829da6bdf68f365b92) Thanks [@aryasadeghy](https://github.com/aryasadeghy)! - `launcher: false` hides the messenger's own bubble, for a site that has drawn its own support button: nothing is placed in the corner, the shut messenger takes no space and no clicks anywhere on the page, and the open panel has no bubble under it either — its header's close button is the way out. The panel is opened with `open()`, as it already could be. Every site that does not pass the option is unaffected.

### Patch Changes

- [`5582a3d`](https://github.com/Resolvena/resolvena-js/commit/5582a3dbf4285808cc035318a079f65df898d204) Thanks [@aryasadeghy](https://github.com/aryasadeghy)! - Types now resolve correctly for CommonJS consumers too: the `exports` map declares separate `types` for the `import` and `require` conditions (`index.d.ts` / `index.d.cts`), as publint and arethetypeswrong require.

- Updated dependencies [[`559362e`](https://github.com/Resolvena/resolvena-js/commit/559362e916f94c9fa8b044829da6bdf68f365b92), [`5582a3d`](https://github.com/Resolvena/resolvena-js/commit/5582a3dbf4285808cc035318a079f65df898d204)]:
  - @resolvena/messenger@0.2.0
  - @resolvena/vue@0.2.0

## 0.1.0

### Minor Changes

- [`0d12200`](https://github.com/Resolvena/resolvena-js/commit/0d12200b2d4dfc2c892078e767db0ec353289f39) Thanks [@aryasadeghy](https://github.com/aryasadeghy)! - First release: a framework-free core that loads the resolvena messenger and controls it (`open`, `close`, `toggle`, `identify`, events for `ready`/`open`/`close`/`unread`/`error`), and thin wrappers for React and Next.js (`<Resolvena />`, `<ResolvenaProvider>`, `useResolvena()`), Vue 3 (`createResolvena()`, `useResolvena()`) and Nuxt 3 (`@resolvena/nuxt` module with `runtimeConfig.public.resolvena`).

### Patch Changes

- Updated dependencies [[`0d12200`](https://github.com/Resolvena/resolvena-js/commit/0d12200b2d4dfc2c892078e767db0ec353289f39)]:
  - @resolvena/messenger@0.1.0
  - @resolvena/vue@0.1.0
