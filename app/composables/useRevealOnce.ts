import { type Ref } from "vue";

/**
 * Reveals a section once, the first time it scrolls into view. Visitors who
 * prefer reduced motion see it straight away. The reduced-motion check waits
 * for mount so the first client render matches the server's markup.
 */
export const useRevealOnce = (target: Ref<HTMLElement | null>) => {
  const reducedMotion = usePreferredReducedMotion();
  const mounted = useMounted();
  const seen = useElementVisibility(target, { threshold: 0.12, once: true });

  const isVisible = computed(
    () => seen.value || (mounted.value && reducedMotion.value === "reduce"),
  );

  const revealClass = computed(() =>
    isVisible.value ? "reveal-group-in" : "reveal-group-out",
  );

  return { isVisible, revealClass };
};
