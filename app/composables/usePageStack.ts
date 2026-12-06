import { type Ref } from "vue";

/**
 * Keeps every `.page-stack` section inside `root` pinned at the right spot for the
 * stacked-pages effect (the CSS lives in main.css). A section shorter than the
 * screen pins at the top; a taller one pins once its bottom edge is on screen, so
 * none of its content is hidden before the next section covers it.
 */
export const usePageStack = (root: Ref<HTMLElement | null>) => {
  let observer: ResizeObserver | undefined;

  const update = () => {
    root.value?.querySelectorAll<HTMLElement>(".page-stack").forEach((el) => {
      const top = Math.min(0, window.innerHeight - el.offsetHeight);
      el.style.setProperty("--stack-top", `${top}px`);
    });
  };

  onMounted(() => {
    if (!root.value) return;
    update();
    observer = new ResizeObserver(update);
    observer.observe(root.value);
    root.value
      .querySelectorAll(".page-stack")
      .forEach((el) => observer?.observe(el));
    window.addEventListener("resize", update, { passive: true });
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    window.removeEventListener("resize", update);
  });
};
