<template>
  <div ref="stackRoot">
    <div class="page-stack"><about-intro /></div>

    <div class="page-stack page-stack-over"><about-approach /></div>

    <div class="page-stack page-stack-over"><about-experience /></div>

    <div class="page-stack page-stack-over"><about-skills /></div>

    <div class="page-stack page-stack-over"><about-education-languages /></div>

    <div class="page-stack page-stack-over">
      <work-cta-section
        :eyebrow="'ui.aboutPage.collaborate'"
        :title="'ui.aboutPage.letsBuildSomethingReliableTogether'"
        :description="'ui.aboutPage.whetherYouHaveAnUpcoming'"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { YEARS_OF_EXPERIENCE } from "~/data/home";

const stackRoot = ref<HTMLElement | null>(null);
usePageStack(stackRoot);

const { t } = useLocale();

usePageSeo({
  title: () => t("ui.aboutPage.aboutAmrMohamed"),
  description: () =>
    t("ui.aboutPage.frontendDeveloperInCairoWith", {
      years: YEARS_OF_EXPERIENCE,
    }),
  type: "profile",
  jsonLd: (abs) => [
    {
      "@type": "ProfilePage",
      url: abs("/about"),
      mainEntity: personSchema(abs),
    },
  ],
});
</script>