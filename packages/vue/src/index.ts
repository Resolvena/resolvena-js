import {
  defineComponent,
  h,
  inject,
  onBeforeUnmount,
  onMounted,
  readonly,
  ref,
  shallowRef,
  watch,
  type App,
  type InjectionKey,
  type Plugin,
  type PropType,
  type Ref,
} from "vue";
import {
  load,
  type Messenger,
  type MessengerLook,
  type MessengerOptions,
  type MessengerState,
  type MountTarget,
  type UpdateOptions,
  type User,
} from "@resolvena/messenger";

export type {
  Alignment,
  Locale,
  Messenger,
  MessengerEvent,
  MessengerEvents,
  MessengerLook,
  MessengerOptions,
  MessengerState,
  MountTarget,
  Theme,
  UpdateOptions,
  User,
} from "@resolvena/messenger";

export interface Resolvena {
  open: () => void;
  close: () => void;
  toggle: () => void;
  /** Tell the messenger who is signed in. Prefer `userToken` in the plugin options for a proven identity. */
  identify: (user: User) => void;
  /**
   * End a verified session. Resolves once the messenger is gone. Load
   * again afterwards, without a token, to bring it back as anonymous.
   */
  logout: () => Promise<void>;
  /**
   * Move the messenger, or take our launcher away and bring it back, without
   * reloading it — from a route's `setup()` that wants the bubble gone while
   * it is on screen, say. The plugin's options are where it starts.
   */
  update: (options: UpdateOptions) => void;
  /**
   * Put the messenger in a block of the page — an element, or a selector —
   * with an optional look for it. `<ResolvenaInline>` does this for you; this
   * is for an element you render yourself. Safe before the messenger loads.
   */
  mount: (target: MountTarget, look?: MessengerLook) => void;
  /** Give the block back: the messenger returns to a `data-resolvena-inline` block, else its corner. */
  unmount: () => void;
  /** The messenger's state, reactive: `ready`, `open`, `unread`, `inline`. */
  state: Readonly<Ref<MessengerState>>;
  /** Remove the messenger from the page. The plugin does this when the app unmounts. */
  destroy: () => void;
}

export const resolvenaKey: InjectionKey<Resolvena> = Symbol("resolvena");

/** What the page's one block was last given to, so a `<ResolvenaInline>` that
 *  goes gives back only its own claim, never a later one's. */
let claimed: MountTarget | null = null;

/**
 * Vue plugin. `app.use(createResolvena({ key }))` puts the messenger on the
 * page once the app is in a browser, and `useResolvena()` controls it from any
 * component.
 *
 * ```ts
 * app.use(createResolvena({ key: import.meta.env.VITE_RESOLVENA_KEY, locale: "fa" }));
 * ```
 *
 * A site with its own support button passes `launcher: false` and opens the
 * panel from it: `const { open } = useResolvena()`.
 */
export function createResolvena(options: MessengerOptions): Plugin {
  return {
    install(app: App) {
      const state = shallowRef<MessengerState>({
        ready: false,
        open: false,
        unread: 0,
        inline: false,
      });
      let messenger: Messenger | null = null;
      let destroyed = false;
      const offs: Array<() => void> = [];
      const logoutWaiters: Array<() => void> = [];
      // A component's setup() runs before the app has mounted, and so before
      // the messenger exists. Calls made then are kept, not dropped.
      const pending: Array<(messenger: Messenger) => void> = [];
      const call = (fn: (messenger: Messenger) => void) => {
        if (destroyed) return;
        if (messenger) fn(messenger);
        else pending.push(fn);
      };
      // Read whole on every event, and after mount() and unmount(): where
      // the frame sits changes without an event of its own.
      const sync = () => {
        if (messenger) state.value = messenger.getState();
      };

      const mount = () => {
        if (messenger || destroyed || typeof window === "undefined") return;
        messenger = load(options);
        state.value = messenger.getState();
        offs.push(
          messenger.on("ready", sync),
          messenger.on("open", sync),
          messenger.on("close", sync),
          messenger.on("unread", sync),
        );
        for (const fn of pending.splice(0)) fn(messenger);
      };

      const destroy = () => {
        destroyed = true;
        pending.length = 0;
        for (const off of offs.splice(0)) off();
        messenger?.destroy();
        messenger = null;
        state.value = { ready: false, open: false, unread: 0, inline: false };
        for (const resolve of logoutWaiters.splice(0)) resolve();
      };

      const handle: Resolvena = {
        open: () => call((m) => m.open()),
        close: () => call((m) => m.close()),
        toggle: () => call((m) => m.toggle()),
        identify: (user) => call((m) => m.identify(user)),
        logout: () =>
          new Promise<void>((resolve) => {
            if (destroyed) {
              resolve();
              return;
            }
            logoutWaiters.push(resolve);
            const settle = () => {
              const at = logoutWaiters.indexOf(resolve);
              if (at >= 0) logoutWaiters.splice(at, 1);
              resolve();
            };
            call((m) => {
              void Promise.resolve(m.logout()).then(() => {
                state.value = { ready: false, open: false, unread: 0, inline: false };
                settle();
              }, settle);
            });
          }),
        update: (options) => call((m) => m.update(options)),
        mount: (target, look) => {
          claimed = target;
          call((m) => {
            m.mount(target, look);
            sync();
          });
        },
        unmount: () => {
          claimed = null;
          call((m) => {
            m.unmount();
            sync();
          });
        },
        state: readonly(state),
        destroy,
      };

      app.provide(resolvenaKey, handle);
      app.config.globalProperties.$resolvena = handle;

      // Server-side rendering has no page to put a frame on; the browser
      // mounts it. `mount` runs after `app.mount()` on the client.
      const originalMount = app.mount;
      app.mount = (...args: Parameters<App["mount"]>) => {
        const result = originalMount.call(app, ...args);
        mount();
        return result;
      };
      const originalUnmount = app.unmount;
      app.unmount = () => {
        destroy();
        originalUnmount.call(app);
      };
    },
  };
}

/**
 * Control the messenger from any component under an app that installed
 * `createResolvena()`.
 *
 * ```vue
 * <script setup>
 * const { open, state } = useResolvena();
 * </script>
 * <button @click="open">پشتیبانی <span v-if="state.unread">{{ state.unread }}</span></button>
 * ```
 */
export function useResolvena(): Resolvena {
  const handle = inject(resolvenaKey, null);
  if (!handle) {
    throw new Error("useResolvena() needs the plugin: app.use(createResolvena({ key })).");
  }
  return handle;
}

declare module "vue" {
  interface ComponentCustomProperties {
    $resolvena: Resolvena;
  }
}

/**
 * The messenger in a block of your page, rather than in its corner: open,
 * filling the block, with no bubble and nothing to close it down to.
 * Renders a `<div>` (your `class` and `style` land on it) and hands it to
 * the messenger once it is in the page; gives it back when it goes. Needs
 * the plugin, `app.use(createResolvena({ key }))`.
 *
 * A page has one messenger, so one block: the last one mounted takes it,
 * and when it goes the messenger returns to a `data-resolvena-inline` element
 * if the page has one, else to its corner.
 *
 * ```vue
 * <ResolvenaInline :look="{ radius: 16, accent: '#7a4a2a', font: 'lalezar' }" />
 * ```
 */
export const ResolvenaInline = defineComponent({
  name: "ResolvenaInline",
  props: {
    /**
     * How the messenger looks in this block. Compared by value, so an object
     * written in the template does not resend it on every render; a change
     * restyles the messenger where it is, without reloading it.
     */
    look: { type: Object as PropType<MessengerLook>, default: undefined },
    /**
     * The block's height until your own CSS says otherwise, so the page does
     * not jump when the messenger arrives. A number is px. A `height` in
     * `style` wins; `null` leaves it to your stylesheet.
     */
    height: {
      type: [Number, String] as PropType<number | string | null>,
      default: 600,
    },
  },
  setup(props) {
    const resolvena = useResolvena();
    const block = ref<HTMLElement | null>(null);
    const mountHere = () => {
      if (block.value) resolvena.mount(block.value, props.look);
    };
    // In the browser only: neither hook runs while rendering on the server.
    onMounted(mountHere);
    onBeforeUnmount(() => {
      if (block.value && claimed === block.value) resolvena.unmount();
    });
    watch(() => JSON.stringify(props.look ?? null), mountHere);
    return () =>
      h("div", {
        ref: block,
        style:
          props.height === null
            ? undefined
            : { height: typeof props.height === "number" ? `${props.height}px` : props.height },
      });
  },
});
