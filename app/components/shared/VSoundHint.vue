<template>
  <!-- Shown only when the browser blocked autoplay; it never takes clicks, so
       the visitor's first click anywhere both starts the music and works normally -->
  <Transition
    enter-active-class="transition-standard motion-reduce:transition-none"
    enter-from-class="opacity-0 translate-y-2"
    leave-active-class="transition-fast motion-reduce:transition-none"
    leave-to-class="opacity-0 translate-y-2"
  >
    <div
      v-if="visible"
      class="fixed inset-x-0 z-50 flex justify-center px-3 pointer-events-none bottom-[calc(6.5rem+env(safe-area-inset-bottom))] md:bottom-6"
      role="status"
    >
      <p
        class="flex items-center gap-2 rounded-full border border-border bg-background/95 backdrop-blur-md px-4 py-2 text-body-sm font-medium text-text-primary shadow-lg shadow-black/20"
      >
        <VAppIcon name="lucide:volume-2" class="w-4 h-4 text-accent-ink" plain />
        {{ t("ui.vSoundHint.message") }}
      </p>
    </div>
  </Transition>
</template>

<script lang="ts" setup>
const { t } = useLocale();
const { enabled } = useSound();
const blocked = useState<boolean>("site-sound-blocked", () => false);

// Only after mount (the server never knows), and not forever
const mounted = ref(false);
const expired = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

onMounted(() => {
  mounted.value = true;
});

watch(blocked, (isBlocked) => {
  clearTimeout(timer);
  expired.value = false;
  if (isBlocked) timer = setTimeout(() => (expired.value = true), 10000);
});

const visible = computed(
  () => mounted.value && blocked.value && enabled.value && !expired.value,
);

onBeforeUnmount(() => clearTimeout(timer));
</script>
