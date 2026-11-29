<template>
  <!-- Utility icons (arrows, chevrons, check, close…) stay plain glyphs -->
  <Icon
    v-if="isPlain"
    v-bind="$attrs"
    :name="name"
    aria-hidden="true"
    class="shrink-0"
  />

  <!-- Everything else: the glyph on a colourful circle badge -->
  <span
    v-else
    v-bind="$attrs"
    class="inline-flex shrink-0 items-center justify-center rounded-full min-w-6 min-h-6"
    :style="{ backgroundColor: palette.bg, color: palette.fg }"
    aria-hidden="true"
  >
    <Icon :name="name" class="w-[58%] h-[58%]" />
  </span>
</template>

<script lang="ts" setup>
import type { Props } from "~/types/shared/VAppIcon";

// Attributes are bound explicitly on whichever root renders (v-if / v-else),
// so server and client always apply the caller's size classes identically.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<Props>(), { plain: false });

/** Glyphs that are UI chrome rather than content, so they never get a badge. */
const PLAIN_PATTERN =
  /^lucide:(arrow-|chevron-|check|x$|menu|external-link|moon|sun|rotate-ccw|download|send|image|alert|triangle-alert|circle-check)/;

// Badge colours: bright fill + dark glyph, plus one soft-tint variant
const PALETTE = [
  { bg: "#fbbf24", fg: "#1c1b4b" }, // yellow
  { bg: "#fb923c", fg: "#1c1b4b" }, // orange
  { bg: "#22b8cf", fg: "#06283d" }, // cyan
  { bg: "#f472b6", fg: "#3b0a2a" }, // pink
  { bg: "#8fd14f", fg: "#112b0a" }, // green
  { bg: "#56b4f8", fg: "#081a33" }, // sky
  { bg: "#e0e9ff", fg: "#2f45c9" }, // soft blue
  { bg: "#34d3a0", fg: "#06291f" }, // mint
];

const isPlain = computed(
  () => props.plain || PLAIN_PATTERN.test(String(props.name)),
);

// Same icon name -> same colour on every page and render
const palette = computed(() => {
  let hash = 0;
  for (const char of String(props.name)) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length]!;
});
</script>
