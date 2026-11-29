<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script lang="ts" setup>
// Keep <html lang/dir> in sync with the active locale so Arabic renders right-to-left
const { locale } = useI18n();

useHead({
  htmlAttrs: {
    lang: () => locale.value,
    dir: () => (locale.value === "ar" ? "rtl" : "ltr"),
  },
});
</script>

<style>
/* Page change: the old page lifts away fast, the new one rises in with a soft
   blur-to-sharp focus pull. */
.page-leave-active {
  transition:
    opacity 140ms var(--ease-standard),
    translate 140ms var(--ease-standard),
    filter 140ms var(--ease-standard);
}

.page-enter-active {
  transition:
    opacity 420ms var(--ease-enter),
    translate 420ms var(--ease-enter),
    filter 420ms var(--ease-enter);
}

.page-enter-from {
  opacity: 0;
  translate: 0 18px;
  filter: blur(6px);
}

.page-leave-to {
  opacity: 0;
  translate: 0 -8px;
  filter: blur(3px);
}

.layout-enter-active,
.layout-leave-active {
  transition: opacity var(--duration-standard) var(--ease-standard);
}

.layout-enter-from,
.layout-leave-to {
  opacity: 0;
}
</style>