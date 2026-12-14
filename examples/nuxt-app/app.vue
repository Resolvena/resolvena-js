<script setup lang="ts">
import { useResolvena } from "@resolvena/vue";

const { toggle, state } = useResolvena();
</script>

<template>
  <main style="font-family: system-ui, sans-serif; margin: 3rem; line-height: 1.8">
    <h1>فروشگاه نمونه</h1>
    <p>یک اپ Nuxt 3 با ماژول گویا۲۴؛ کلید از NUXT_PUBLIC_RESOLVENA_KEY می‌آید.</p>
    <p>
      <button
        style="font: inherit; padding: 0.6rem 1.2rem; border-radius: 0.6rem; cursor: pointer"
        @click="toggle"
      >
        پشتیبانی<span v-if="state.unread"> ({{ state.unread }})</span>
      </button>
      <small>
        {{ state.ready ? "آماده" : "در حال بارگذاری" }} · {{ state.open ? "باز" : "بسته" }}</small
      >
    </p>
    <!-- The messenger in a block of the page: registered by the module, no import. -->
    <ResolvenaInline :style="{ maxWidth: '480px' }" :look="{ radius: 16, font: 'default' }" />
  </main>
</template>
