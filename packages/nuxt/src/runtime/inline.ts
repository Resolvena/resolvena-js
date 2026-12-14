// `<ResolvenaInline>`, registered by the module so a page uses it without an
// import. A file of its own next to the plugin, rather than a path into
// @resolvena/vue, so that it resolves from here — where @resolvena/vue is a
// dependency — and not from the app, which under pnpm may not have it.
//
// Rendered on the server too: there it is the empty, sized block, so the
// page does not jump when the browser fills it. It touches nothing on the
// server; the messenger is handed the block in `onMounted`, which only the
// browser runs.
export { ResolvenaInline as default } from "@resolvena/vue";
