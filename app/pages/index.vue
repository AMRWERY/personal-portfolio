<template>
  <div ref="stackRoot">
    <div id="section-hero" class="page-stack"><hero-section /></div>

    <div class="page-stack page-stack-over"><impact-strip /></div>

    <div id="section-work" class="page-stack page-stack-over"><featured-work-section /></div>

    <div id="section-capabilities" class="page-stack page-stack-over"><capabilities-section /></div>

    <div id="section-experience" class="page-stack page-stack-over"><experience-preview-section /></div>

    <div id="section-contact" class="page-stack page-stack-over"><skills-and-contact-section /></div>

    <section-rail />
  </div>
</template>

<script lang="ts" setup>
const stackRoot = ref<HTMLElement | null>(null);
usePageStack(stackRoot);

const { t } = useLocale();

usePageSeo({
  title: () => t("ui.homePage.amrMohamedPersonalPortfolio"),
  description: () => t("ui.homePage.frontendDeveloperInCairoBuilding"),
  jsonLd: (abs) => [
    {
      "@type": "WebSite",
      "@id": abs("/#website"),
      name: "Amr Mohamed | Personal Portfolio",
      url: abs("/"),
      inLanguage: ["en", "ar"],
      author: { "@id": abs("/#person") },
    },
    personSchema(abs),
  ],
});
</script>