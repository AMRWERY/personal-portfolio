<template>
  <div
    class="fixed inset-x-0 top-0 z-60 h-0.5 pointer-events-none"
    aria-hidden="true"
  >
    <div
      class="h-full origin-left rtl:origin-right bg-linear-to-r from-accent via-sky-300 to-cyan-300"
      :style="{ transform: `scaleX(${progress})` }"
    />
  </div>
</template>

<script lang="ts" setup>
// Reading progress of the current page (0..1), updated at most once per frame
const progress = ref(0);
const route = useRoute();

let frame = 0;

const update = () => {
  frame = 0;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
};

const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(update);
};

onMounted(() => {
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
  if (frame) cancelAnimationFrame(frame);
});

// New page = new length: re-measure after navigation
watch(
  () => route.path,
  () => nextTick(update),
);
</script>
