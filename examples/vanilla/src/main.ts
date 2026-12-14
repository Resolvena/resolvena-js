import { load } from "@resolvena/messenger";

const messenger = load({
  key: import.meta.env.VITE_RESOLVENA_KEY ?? "d24_pk_replace_me",
  // Point at your own deployment while developing; leave out for resolvena.com.
  ...(import.meta.env.VITE_RESOLVENA_ORIGIN
    ? { origin: import.meta.env.VITE_RESOLVENA_ORIGIN }
    : {}),
  locale: "fa",
});

const button = document.querySelector<HTMLButtonElement>("#support")!;
const badge = document.querySelector<HTMLSpanElement>("#badge")!;
const state = document.querySelector<HTMLParagraphElement>("#state")!;

button.addEventListener("click", () => messenger.toggle());

const show = () => {
  const s = messenger.getState();
  state.textContent = `${s.ready ? "آماده" : "در حال بارگذاری"} · ${s.open ? "باز" : "بسته"}`;
};
messenger.on("ready", show);
messenger.on("open", show);
messenger.on("close", show);
messenger.on("unread", ({ count }) => {
  badge.textContent = count ? String(count) : "";
});
messenger.on("error", ({ reason }) => {
  state.textContent = `پیام‌رسان بالا نیامد: ${reason}`;
});
show();
