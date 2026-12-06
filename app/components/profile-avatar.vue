<template>
  <!-- Compact circle (header, 28–32px): a tighter crop on the face so it stays recognisable -->
  <span
    v-if="variant === 'compact'"
    class="hidden min-[480px]:flex w-7 h-7 md:w-8 md:h-8 rounded-full overflow-hidden items-center justify-center shrink-0 transition-transform duration-(--duration-fast) ease-standard group-hover:scale-105 motion-reduce:transition-none"
  >
    <img
      v-if="showRealImage()"
      src="/img/personal-photo-header.png"
      alt="personal-photo"
      width="32"
      height="32"
      class="w-full h-full object-cover"
      @error="hasImageError = true"
    />
    <span v-else class="font-headline font-bold text-accent-ink text-label-sm">
      {{ monogram }}
    </span>
  </span>

  <!-- Editorial 4:5 portrait (Home hero + About). Same photo, same crop, only the size differs. -->
  <div
    v-else
    class="relative aspect-4/5 max-w-full rounded-2xl dark:rounded-none overflow-hidden dark:overflow-visible"
    :class="
      size === 'md'
        ? 'w-72 sm:w-96 md:w-[480px] lg:w-80 xl:w-96 2xl:w-[26rem]'
        : 'w-80 sm:w-[380px] md:w-[480px] lg:w-[440px]'
    "
  >
    <!-- Two renders of the same portrait: a lighter gradient circle for light mode -->
    <template v-if="showRealImage()">
      <img
        :src="lightSrc"
        :alt="altText"
        :width="size === 'md' ? 208 : 340"
        :height="size === 'md' ? 260 : 425"
        decoding="async"
        :loading="size === 'md' ? 'lazy' : 'eager'"
        :fetchpriority="size === 'md' ? 'auto' : 'high'"
        class="absolute inset-0 w-full h-full object-cover object-center dark:hidden"
        @error="hasImageError = true"
      />
      <img
        :src="src"
        :alt="altText"
        :width="size === 'md' ? 208 : 340"
        :height="size === 'md' ? 260 : 425"
        decoding="async"
        :loading="size === 'md' ? 'lazy' : 'eager'"
        :fetchpriority="size === 'md' ? 'auto' : 'high'"
        class="absolute inset-0 w-full h-full object-cover object-center hidden dark:block"
        @error="hasImageError = true"
      />
    </template>

    <!-- Placeholder: the AM monogram inside the exact final frame -->
    <div
      v-else
      class="absolute inset-0 flex flex-col items-center justify-center text-center p-4"
    >
      <div
        class="rounded-xl bg-background border border-border flex items-center justify-center shadow-inner mb-3"
        :class="size === 'md' ? 'w-16 h-16' : 'w-20 h-20 lg:w-24 lg:h-24'"
      >
        <span
          class="font-headline font-bold text-accent-ink tracking-tighter"
          :class="
            size === 'md'
              ? 'text-headline-md'
              : 'text-headline-lg lg:text-display-lg'
          "
        >
          {{ monogram }}
        </span>
      </div>
      <p
        class="font-headline font-bold text-text-primary"
        :class="size === 'md' ? 'text-body-md' : 'text-headline-sm'"
      >
        {{ name }}
      </p>
      <p class="text-body-sm text-text-secondary mt-0.5 font-medium">
        {{ roleText }}
      </p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { Props } from "~/types/profile-avatar";

const { t } = useLocale();

const props = withDefaults(defineProps<Props>(), {
  variant: "hero",
  size: "lg",
  src: "",
  monogram: "AM",
  name: "Amr Mohamed",
});

// Defaults come from the locale files so the alt text / role follow the language
const altText = computed(() => props.alt ?? t("ui.profileAvatar.alt"));
const roleText = computed(() => props.role ?? t("ui.profileAvatar.role"));

// "/img/personal-photo.png" -> "/img/personal-photo-light.png"
const lightSrc = computed(() => props.src.replace(/\.png$/, "-light.png"));

const hasImageError = ref(false);

const showRealImage = () => Boolean(props.src) && !hasImageError.value;
</script>
