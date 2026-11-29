<template>
  <article
    class="group glow-card rounded-xl lg:rounded-2xl border border-border bg-surface overflow-hidden flex flex-col transition-ui duration-(--duration-standard) ease-standard hover:border-accent hover:-translate-y-1 hover:shadow-xl"
    :class="project.featured ? 'lg:col-span-2 lg:flex-row' : 'justify-between'"
  >
    <!-- Media stage -->
    <div
      class="relative w-full bg-surface-elevated border-b border-border overflow-hidden flex flex-col items-center justify-center p-4 lg:p-6 text-center"
      :class="
        project.featured
          ? 'aspect-16/10 lg:aspect-auto lg:w-7/12 lg:border-b-0 lg:border-e lg:min-h-[300px] lg:p-8'
          : 'aspect-16/10'
      "
    >
      <LazyVProjectCover :src="project.screenshotSrc" :alt="project.title">
        <LazyVAppIcon
          name="lucide:image"
          class="text-text-secondary mb-1.5 group-hover:text-accent-ink transition-colors duration-(--duration-fast)"
          :class="
            project.featured
              ? 'w-10 h-10 lg:w-12 lg:h-12'
              : 'w-8 h-8 lg:w-10 lg:h-10'
          "
        />
        <span
          class="font-semibold text-text-primary"
          :class="
            project.featured
              ? 'text-body-md lg:text-title-lg font-bold'
              : 'text-body-sm lg:text-label-md'
          "
        >
          {{ project.title }}
        </span>
      </LazyVProjectCover>

      <div
        v-if="project.status"
        class="absolute top-3 lg:top-5 start-3 lg:start-5"
      >
        <LazyVProjectStatusBadge :status="project.status" />
      </div>

      <div class="cover-badge">
        {{ t(project.categoryBadge) }}
      </div>
    </div>

    <!-- Content -->
    <div
      class="p-5 md:p-6 flex flex-col flex-1 justify-between"
      :class="project.featured ? 'lg:w-5/12 lg:p-10' : 'lg:p-8'"
    >
      <div class="space-y-3" :class="project.featured && 'lg:space-y-4'">
        <div
          class="hidden md:flex items-center justify-between gap-3 text-label-sm"
        >
          <span class="font-semibold text-accent-ink uppercase tracking-wider">
            {{ t(project.role) }}
          </span>
          <span class="text-text-secondary font-mono text-end">
            {{ t(project.period) }}
          </span>
        </div>

        <h2
          class="font-headline font-bold text-text-primary group-hover:text-accent-ink transition-colors duration-(--duration-fast) text-balance"
          :class="
            project.featured
              ? 'text-title-lg lg:text-headline-md'
              : 'text-title-lg lg:text-headline-sm'
          "
        >
          {{ project.title }}
        </h2>

        <VWordReveal class="body-muted" :text="t(project.summary)" />

        <div
          v-if="project.featured && project.highlight"
          class="hidden lg:block p-4 rounded-xl bg-surface-elevated border border-border text-body-sm text-text-secondary space-y-1.5"
        >
          <div class="font-semibold text-text-primary text-label-sm">
            {{ t(project.highlight.label) }}
          </div>
          <VWordReveal :text="t(project.highlight.text)" />
        </div>
      </div>

      <div class="pt-4 border-t border-border mt-5 space-y-4">
        <div class="flex flex-wrap gap-1.5 lg:gap-2">
          <LazyVTechBadge
            v-for="tech in project.stack"
            :key="tech"
            :label="tech"
          />
        </div>

        <div
          class="flex flex-col items-center gap-1 sm:flex-row sm:flex-wrap sm:justify-between sm:gap-3"
        >
          <LazyVButton :to="`/work/${project.slug}`" variant="ghost">
            {{ t("ui.workProjectCard.viewCaseStudy") }}
            <LazyVAppIcon name="lucide:arrow-right" class="icon-arrow" />
          </LazyVButton>

          <div
            v-if="liveLinks.length"
            class="flex flex-wrap items-center justify-center gap-x-4"
          >
            <a
              v-for="link in liveLinks"
              :key="link.href"
              :href="link.href"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-1 min-h-11 min-w-11 lg:pointer-fine:min-h-0 lg:pointer-fine:min-w-0 text-label-sm font-medium text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
            >
              <span>{{ link.host }}</span>
              <LazyVAppIcon
                name="lucide:external-link"
                class="w-3.5 h-3.5"
              />
            </a>
          </div>
          <span
            v-else-if="!project.links.length && project.privateNote"
            class="text-label-sm text-text-secondary italic"
          >
            {{ t(project.privateNote) }}
          </span>
        </div>
      </div>
    </div>
  </article>
</template>

<script lang="ts" setup>
import type { WorkProjectCardProps } from "~/types/work";

const { t } = useLocale();

const props = defineProps<WorkProjectCardProps>();

// Repositories are shown on the case-study page only; cards keep live links.
const hostOf = (href: string): string => {
  try {
    return new URL(href).hostname.replace(/^www./, "");
  } catch {
    return href;
  }
};

// Live links are labelled with their own address, e.g. "toyota.com.eg"
const liveLinks = computed(() =>
  props.project.links
    .filter((link) => link.kind !== "repo")
    .slice(0, 2)
    .map((link) => ({ ...link, host: hostOf(link.href) })),
);
</script>