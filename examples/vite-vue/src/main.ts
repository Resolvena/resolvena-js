import { createApp } from "vue";
import { createResolvena } from "@resolvena/vue";
import App from "./App.vue";

createApp(App)
  .use(
    createResolvena({
      key: import.meta.env.VITE_RESOLVENA_KEY ?? "d24_pk_replace_me",
      ...(import.meta.env.VITE_RESOLVENA_ORIGIN
        ? { origin: import.meta.env.VITE_RESOLVENA_ORIGIN }
        : {}),
      locale: "fa",
    }),
  )
  .mount("#app");
