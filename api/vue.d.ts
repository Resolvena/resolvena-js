import * as vue from 'vue';
import { Ref, PropType, Plugin, InjectionKey } from 'vue';
import { User, UpdateOptions, MountTarget, MessengerLook, MessengerState, MessengerOptions } from '@resolvena/messenger';
export { Alignment, Locale, Messenger, MessengerEvent, MessengerEvents, MessengerLook, MessengerOptions, MessengerState, MountTarget, Theme, UpdateOptions, User } from '@resolvena/messenger';

interface Resolvena {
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
declare const resolvenaKey: InjectionKey<Resolvena>;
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
declare function createResolvena(options: MessengerOptions): Plugin;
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
declare function useResolvena(): Resolvena;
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
declare const ResolvenaInline: vue.DefineComponent<vue.ExtractPropTypes<{
    /**
     * How the messenger looks in this block. Compared by value, so an object
     * written in the template does not resend it on every render; a change
     * restyles the messenger where it is, without reloading it.
     */
    look: {
        type: PropType<MessengerLook>;
        default: undefined;
    };
    /**
     * The block's height until your own CSS says otherwise, so the page does
     * not jump when the messenger arrives. A number is px. A `height` in
     * `style` wins; `null` leaves it to your stylesheet.
     */
    height: {
        type: PropType<number | string | null>;
        default: number;
    };
}>, () => vue.VNode<vue.RendererNode, vue.RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, vue.ComponentOptionsMixin, vue.ComponentOptionsMixin, {}, string, vue.PublicProps, Readonly<vue.ExtractPropTypes<{
    /**
     * How the messenger looks in this block. Compared by value, so an object
     * written in the template does not resend it on every render; a change
     * restyles the messenger where it is, without reloading it.
     */
    look: {
        type: PropType<MessengerLook>;
        default: undefined;
    };
    /**
     * The block's height until your own CSS says otherwise, so the page does
     * not jump when the messenger arrives. A number is px. A `height` in
     * `style` wins; `null` leaves it to your stylesheet.
     */
    height: {
        type: PropType<number | string | null>;
        default: number;
    };
}>> & Readonly<{}>, {
    look: MessengerLook;
    height: string | number | null;
}, {}, {}, {}, string, vue.ComponentProvideOptions, true, {}, any>;

export { type Resolvena, ResolvenaInline, createResolvena, resolvenaKey, useResolvena };
