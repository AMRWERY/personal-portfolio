<template>
  <nav
    :aria-label="t('ui.sectionRail.label')"
    class="hidden xl:flex fixed end-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3"
  >
    <button
      v-for="section in SECTIONS"
      :key="section.id"
      type="button"
      class="group/dot flex items-center gap-3 cursor-pointer focus-visible:outline-none"
      :aria-current="active === section.id ? 'true' : undefined"
      @click="scrollTo(section.id)"
    >
      <span
        class="text-label-sm font-medium px-2 py-1 rounded-md bg-surface-elevated border border-border text-text-primary opacity-0 translate-x-1 rtl:-translate-x-1 group-hover/dot:opacity-100 group-hover/dot:translate-x-0 group-focus-visible/dot:opacity-100 group-focus-visible/dot:translate-x-0 transition-ui duration-(--duration-fast) pointer-events-none"
      >
        {{ t(section.label) }}
      </span>
      <span
        class="block rounded-full transition-all duration-(--duration-standard) ease-standard group-focus-visible/dot:ring-2 group-focus-visible/dot:ring-accent"
        :class="
          active === section.id
            ? 'h-6 w-2 bg-accent shadow-[0_0_12px_rgb(86_180_248/0.7)]'
            : 'h-2 w-2 bg-text-muted/50 group-hover/dot:bg-accent-ink'
        "
      />
    </button>
  </nav>
</template>

<script lang="ts" setup>
const { t } = useLocale();

/** Ids are set on the wrappers in pages/index.vue */
const SECTIONS = [
  { id: "section-hero", label: "ui.sectionRail.intro" },
  { id: "section-work", label: "ui.sectionRail.work" },
  { id: "section-capabilities", label: "ui.sectionRail.capabilities" },
  { id: "section-experience", label: "ui.sectionRail.experience" },
  { id: "section-contact", label: "ui.sectionRail.contact" },
];

const active = ref(SECTIONS[0]!.id);

let observer: IntersectionObserver | null = null;

onMounted(() => {
  // The section crossing the middle band of the viewport is the active one
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (visible) active.value = visible.target.id;
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  SECTIONS.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (el) observer?.observe(el);
  });
});

onBeforeUnmount(() => observer?.disconnect());

const scrollTo = (id: string) => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
};
</script>
