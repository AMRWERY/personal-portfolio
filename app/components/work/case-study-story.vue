<template>
  <section
    v-if="steps.length"
    class="max-w-(--container-max) mx-auto px-5 lg:px-12 py-6 md:py-12"
  >
    <LazyVEyebrowLabel class="hidden md:inline-flex mb-2">
      {{ t("ui.caseStudyStory.eyebrow") }}
    </LazyVEyebrowLabel>
    <h2 class="section-heading mb-6 md:mb-10">
      {{ t("ui.caseStudyStory.title") }}
    </h2>

    <ol class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      <li
        v-for="(step, index) in steps"
        :key="step.key"
        class="border border-border rounded-xl bg-surface p-5 md:p-6 space-y-2"
      >
        <span
          class="font-headline text-label-sm font-semibold text-accent-ink uppercase tracking-wider"
        >
          {{ String(index + 1).padStart(2, "0") }} ·
          {{ t(`ui.caseStudyStory.${step.key}`) }}
        </span>
        <p class="text-body-sm md:text-body-md text-text-secondary leading-relaxed">
          {{ t(step.text) }}
        </p>
      </li>
    </ol>
  </section>
</template>

<script lang="ts" setup>
import type { CaseStudyProps } from "~/types/work";

const { t } = useLocale();
const props = defineProps<CaseStudyProps>();

const KEYS = ["problem", "approach", "challenge", "outcome", "learned"] as const;

// Only the sections that have real text are shown
const steps = computed(() =>
  KEYS.flatMap((key) => {
    const text = props.project.caseStudy?.[key];
    return text ? [{ key, text }] : [];
  }),
);
</script>
