export default defineNuxtConfig({
  modules: ["@resolvena/nuxt"],
  // The key comes from NUXT_PUBLIC_RESOLVENA_KEY in the environment.
  resolvena: { locale: "fa" },
  compatibilityDate: "2025-01-01",
});
