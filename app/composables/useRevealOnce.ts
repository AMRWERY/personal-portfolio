import { type Ref } from "vue";

/**
 * Reveals a section once, the first time it scrolls into view. Visitors who
 * prefer reduced motion see it straight away. The reduced-motion check waits
 * for mount so the first client render matches the server's markup.
 */
export const useRevealOnce = (target: Ref<HTMLElement | null>) => {
  const reducedMotion = usePreferredReducedMotion();
  const mounted = useMounted();
  // Trigger when the section's top has risen 12% into the viewport. A share of the
  // section's own height can never be reached by a section taller than ~8 screens
  // (a long timeline on a phone), which left it invisible.
  const seen = useElementVisibility(target, {
    threshold: 0,
    rootMargin: "0px 0px -12% 0px",
    once: true,
  });

  const isVisible = computed(
    () => seen.value || (mounted.value && reducedMotion.value === "reduce"),
  );

  const revealClass = computed(() =>
    isVisible.value ? "reveal-group-in" : "reveal-group-out",
  );

  return { isVisible, revealClass };
};
