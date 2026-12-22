import { defineNuxtPlugin, useRuntimeConfig } from "nuxt/app";
import { readonly, shallowRef } from "vue";
import { createResolvena, resolvenaKey, type Resolvena } from "@resolvena/vue";
import type { MessengerOptions, MessengerState } from "@resolvena/messenger";

/** The options the site actually gave. The module declares every field the
 *  environment may set with an empty value; those are left out here, so an
 *  empty `locale` does not stand in for the page's own. */
function given(options: Record<string, unknown> | undefined): Partial<MessengerOptions> {
  const out: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(options ?? {})) {
    if (value !== "" && value !== null && value !== undefined) out[name] = value;
  }
  return out as Partial<MessengerOptions>;
}

/** A handle that does nothing, for an app with no key: its pages still
 *  render and its buttons are inert, rather than a page failing because the
 *  support widget is not configured. */
function inert(): Resolvena {
  const nothing = () => {};
  return {
    open: nothing,
    close: nothing,
    toggle: nothing,
    identify: nothing,
    logout: () => Promise.resolve(),
    update: nothing,
    mount: nothing,
    unmount: nothing,
    destroy: nothing,
    state: readonly(
      shallowRef<MessengerState>({ ready: false, open: false, unread: 0, inline: false }),
    ),
  };
}

// On the server as well as in the browser — the module registers it for
// both. A page that calls useResolvena() is rendered on the server first, and a
// composable that finds no plugin throws: every such page was a 500. On the
// server the handle never loads anything, because createResolvena() mounts the
// messenger from app.mount(), which server rendering never calls.
export default defineNuxtPlugin((nuxtApp) => {
  const options = given(useRuntimeConfig().public.resolvena as Record<string, unknown> | undefined);
  if (options.key) {
    nuxtApp.vueApp.use(createResolvena(options as MessengerOptions));
    return;
  }
  // Said once, in the browser where the site's developer looks — not on
  // every request the server renders.
  if (typeof window !== "undefined") {
    console.warn(
      "@resolvena/nuxt: no key. Set `resolvena.key` in nuxt.config or NUXT_PUBLIC_RESOLVENA_KEY in the environment.",
    );
  }
  const handle = inert();
  nuxtApp.vueApp.provide(resolvenaKey, handle);
  nuxtApp.vueApp.config.globalProperties.$resolvena = handle;
});
