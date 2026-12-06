<template>
  <section
    class="relative isolate max-w-(--container-max) mx-auto px-5 lg:px-12 pt-8 md:pt-24 pb-10 md:pb-16"
  >
    <div
      class="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 lg:gap-16 items-center"
    >
      <div class="lg:col-span-8 space-y-4 md:space-y-6">
        <LazyVEyebrowLabel with-dot>
          {{ t(ABOUT_INTRO.eyebrow) }}
        </LazyVEyebrowLabel>

        <h1
          class="page-title"
        >
          {{ t(ABOUT_INTRO.title) }}
        </h1>

        <VWordReveal
          immediate
          class="text-body-sm md:text-body-lg text-text-secondary max-w-2xl font-light leading-relaxed text-pretty"
          :text="t(ABOUT_INTRO.bio, { years: YEARS_OF_EXPERIENCE })"
        />

        <ul
          class="hidden md:flex pt-4 flex-wrap items-center gap-x-6 gap-y-3 text-body-sm text-text-secondary"
        >
          <li
            v-for="fact in ABOUT_INTRO.facts"
            :key="fact.icon"
            class="flex items-center gap-2"
          >
            <LazyVAppIcon :name="fact.icon" class="w-4 h-4 text-accent-ink" />
            <span>{{ t(fact.text) }}</span>
          </li>
        </ul>
      </div>

      <!-- Desktop: portrait column. Mobile: faded backdrop behind the whole intro. -->
      <div
        class="lg:col-span-4 flex justify-center lg:justify-end animate-about-portrait max-lg:absolute max-lg:inset-x-0 max-lg:top-0 max-lg:-z-10 max-lg:h-full max-lg:items-start max-lg:overflow-hidden max-lg:opacity-15 max-lg:pointer-events-none max-lg:[mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
      >
        <profile-avatar
          size="md"
          :src="PROFILE.avatarSrc"
          :monogram="PROFILE.monogram"
          :name="PROFILE.name"
        />
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { PROFILE, YEARS_OF_EXPERIENCE } from "~/data/home";
import { ABOUT_INTRO } from "~/data/about";

const { t } = useLocale();
</script>