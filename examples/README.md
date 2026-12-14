# Examples

Each folder is a small, runnable app that CI builds on every change, so the snippets in the READMEs are known to work.

| Folder         | Shows                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `vanilla`      | `@resolvena/messenger` from plain TypeScript with Vite                                                                                     |
| `next-app`     | `@resolvena/react` in a Next.js App Router layout, with a support button, no bubble on `/account`, and the messenger in a block on `/help` |
| `vite-vue`     | `@resolvena/vue` as a plugin, `useResolvena()` in a component                                                                              |
| `nuxt-app`     | `@resolvena/nuxt` with the key from the environment, and `<ResolvenaInline>` on the page                                                   |
| `own-launcher` | `launcher: false` — the site's own open and close buttons, our bubble gone ([README](own-launcher/README.md))                              |

Copy `.env.example` to `.env` in the example you want, put your workspace key in it, then `pnpm dev` inside the folder. `*_RESOLVENA_ORIGIN` points the messenger at a local resolvena while developing the platform itself; leave it out otherwise.
