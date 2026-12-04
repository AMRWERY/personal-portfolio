<template>
  <span class="inline-grid">
    <!-- Screen readers get the final value straight away, never the counting -->
    <span class="sr-only">{{ value }}</span>
    <!-- Invisible copy of the final value reserves its width: no layout shift while counting -->
    <span class="invisible col-start-1 row-start-1" aria-hidden="true">{{
      value
    }}</span>
    <span class="col-start-1 row-start-1" aria-hidden="true">{{ shown }}</span>
  </span>
</template>

<script lang="ts" setup>
import { TransitionPresets } from "@vueuse/core";
import type { Props } from "~/types/shared/VCountUp";

const props = withDefaults(defineProps<Props>(), {
  start: true,
  duration: 1400,
  delay: 0,
});

// "100+" -> prefix "", number 100, suffix "+"; anything else is shown as-is
const parts = computed(() => {
  const m = props.value.match(/^(\D*)(\d+(?:\.\d+)?)(\D*)$/);
  return m
    ? {
        prefix: m[1],
        num: Number(m[2]),
        decimals: (m[2].split(".")[1] ?? "").length,
        suffix: m[3],
      }
    : null;
});

// 0..1 progress. Rests at 1 so server render, no-JS and reduced motion all show the final value.
const reducedMotion = usePreferredReducedMotion();
const target = ref(1);
const instant = ref(false);
const progress = useTransition(target, {
  duration: () => props.duration,
  delay: () => props.delay,
  transition: TransitionPresets.easeOutCubic,
  disabled: instant,
});

const shown = computed(() => {
  const p = parts.value;
  if (!p) return props.value;
  const current = (p.num * progress.value).toFixed(p.decimals);
  return `${p.prefix}${current}${p.suffix}`;
});

let armed = false;

onMounted(async () => {
  if (reducedMotion.value === "reduce" || !parts.value) return; // stay on the final value

  // Jump to 0 without animating (safe: the section is hidden until revealed)
  instant.value = true;
  target.value = 0;
  await nextTick();
  instant.value = false;
  armed = true;
  if (props.start) target.value = 1;
});

watch(
  () => props.start,
  (start) => {
    if (start && armed && target.value === 0) target.value = 1;
  },
);
</script>