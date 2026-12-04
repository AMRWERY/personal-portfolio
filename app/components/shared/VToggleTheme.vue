<template>
  <LazyVButton
    :variant="variant"
    :size="size"
    :aria-label="label"
    @click="toggleTheme"
  >
    <!--
      The server can't know the visitor's stored theme, so both icons are
      rendered and the `dark` class on <html> (set before first paint) picks
      which one shows. No client-only render, so the icon is in the first paint.
    -->
    <span class="inline-grid w-4 h-4" aria-hidden="true">
      <VAppIcon
        name="lucide:sun"
        class="col-start-1 row-start-1 w-4 h-4 transition-standard dark:opacity-0 dark:-rotate-90 dark:scale-50"
      />
      <VAppIcon
        name="lucide:moon"
        class="col-start-1 row-start-1 w-4 h-4 transition-standard opacity-0 rotate-90 scale-50 dark:opacity-100 dark:rotate-0 dark:scale-100"
      />
    </span>
  </LazyVButton>
</template>

<script lang="ts" setup>
import type { Props } from "~/types/shared/VToggle";

const { t } = useLocale();

const { theme, toggleTheme } = useTheme();

withDefaults(defineProps<Props>(), {
  variant: "outline",
  size: "icon",
});

// Neutral label until mounted: the real one depends on the stored theme, which the
// server doesn't know. After mount it names the action the button will perform.
const isMounted = ref(false);

onMounted(() => {
  isMounted.value = true;
});

const label = computed(() => {
  if (!isMounted.value) return t("ui.vToggleTheme.toggle");
  return theme.value === "dark"
    ? t("ui.vToggleTheme.switchToLight")
    : t("ui.vToggleTheme.switchToDark");
});
</script>