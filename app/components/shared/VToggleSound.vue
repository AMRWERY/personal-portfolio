<template>
  <LazyVButton
    :variant="variant"
    :size="size"
    :aria-label="label"
    :aria-pressed="isMounted ? enabled : undefined"
    data-sound-toggle
    @click="toggle"
  >
    <!--
      Both icons are rendered; <html data-sound> (set before first paint) picks
      which one shows, so the right icon is in the first paint with no client-only render.
    -->
    <span class="inline-grid w-4 h-4" aria-hidden="true">
      <VAppIcon
        name="lucide:volume-2"
        plain
        class="col-start-1 row-start-1 w-4 h-4 transition-standard opacity-0 scale-50 [html[data-sound=on]_&]:opacity-100 [html[data-sound=on]_&]:scale-100 flex items-center justify-center"
      />
      <VAppIcon
        name="lucide:volume-x"
        plain
        class="col-start-1 row-start-1 w-4 h-4 transition-standard [html[data-sound=on]_&]:opacity-0 [html[data-sound=on]_&]:scale-50"
      />
    </span>
  </LazyVButton>
</template>

<script lang="ts" setup>
import type { Props } from "~/types/shared/VToggle";

const { t } = useLocale();
const { enabled, toggle } = useSound();

withDefaults(defineProps<Props>(), {
  variant: "outline",
  size: "icon",
});

// The saved choice is only known on the client; neutral label until mounted
const isMounted = ref(false);
onMounted(() => {
  isMounted.value = true;
});

const label = computed(() => {
  if (!isMounted.value) return t("ui.vToggleSound.toggle");
  return enabled.value
    ? t("ui.vToggleSound.soundOff")
    : t("ui.vToggleSound.soundOn");
});
</script>
