<template>
  <!-- Site guide: Luffy waits at the bottom corner (above the bottom nav on
       mobile, clear of the scroll-to-top button). On the home page
       he hops and comments whenever a new section scrolls into view; on other
       pages he greets you once per page. Click him for
       a rubbery stretch and a random quip. -->
  <div
    ref="root"
    class="mascot fixed z-30 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] end-20 w-14 h-28 md:bottom-0 md:end-24 md:w-20 md:h-40 lg:w-24 lg:h-48 pointer-events-none"
  >
    <Transition name="bubble">
      <p
        v-if="line"
        class="absolute bottom-full mb-1 end-0 w-max max-w-44 md:max-w-52 rounded-xl border border-border bg-background px-3 py-2 text-center text-label-sm font-medium text-text-primary shadow-lg"
        role="status"
      >
        {{ line }}
      </p>
    </Transition>

    <button
      type="button"
      class="mascot-body pointer-events-auto block h-full w-full cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      :class="{
        'is-hopping': hopping,
        'is-stretching': stretching,
      }"
      :style="{ '--tx': tx, '--ty': ty }"
      :aria-label="t('ui.vMascot.label')"
      @click="poke"
    >
      <span class="mascot-shadow" aria-hidden="true" />
      <span class="mascot-tilt" aria-hidden="true">
        <img
          src="/img/Monkey_D_Luffy.png"
          alt=""
          draggable="false"
          class="mascot-img"
        />
      </span>
    </button>
  </div>
</template>

<script lang="ts" setup>
const { t } = useLocale();
const reducedMotion = usePreferredReducedMotion();

/** Ids are set on the wrappers in pages/index.vue */
const GUIDE_SECTIONS = [
  { id: "section-hero", key: "hero" },
  { id: "section-work", key: "work" },
  { id: "section-capabilities", key: "capabilities" },
  { id: "section-experience", key: "experience" },
  { id: "section-contact", key: "contact" },
] as const;

const root = ref<HTMLElement>();
const tx = ref(0); // -1..1: where the cursor is relative to him, horizontally
const ty = ref(0); // -1..1: vertically

// 3D tilt: he turns to face the cursor wherever it is on the screen
useEventListener(window, "pointermove", (e: PointerEvent) => {
  if (reducedMotion.value === "reduce" || !root.value) return;
  const r = root.value.getBoundingClientRect();
  if (r.width === 0) return;
  const norm = (n: number) => Math.max(-1, Math.min(1, n));
  tx.value = norm((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2));
  ty.value = norm((e.clientY - (r.top + r.height / 3)) / (window.innerHeight / 2));
});

const line = ref("");
const hopping = ref(false);
const stretching = ref(false);

let lineTimer: ReturnType<typeof setTimeout> | undefined;
let animTimer: ReturnType<typeof setTimeout> | undefined;
let lineIndex = 0;
let current = "";
let observer: IntersectionObserver | undefined;

const say = (text: string, ms = 3200) => {
  line.value = text;
  clearTimeout(lineTimer);
  lineTimer = setTimeout(() => (line.value = ""), ms);
};

const play = (kind: "hop" | "stretch") => {
  if (reducedMotion.value === "reduce") return;
  hopping.value = false;
  stretching.value = false;
  // next frame so the animation restarts when triggered back to back
  requestAnimationFrame(() => {
    if (kind === "hop") hopping.value = true;
    else stretching.value = true;
    clearTimeout(animTimer);
    animTimer = setTimeout(() => {
      hopping.value = false;
      stretching.value = false;
    }, 700);
  });
};

const enter = (key: string) => {
  if (key === current) return;
  const first = current === "";
  current = key;
  // The greeting waits a moment so it doesn't fight the hero animation
  setTimeout(
    () => {
      if (current !== key) return;
      say(t(`ui.vMascot.${key}`));
      play("hop");
    },
    first ? 1800 : 0,
  );
};

const route = useRoute();

/** "/en/work/abc" -> "work"; "/en" -> "" (home, guided by sections) */
const pageKey = () => {
  const seg = route.path.replace(/^\/(en|ar)(?=\/|$)/, "").split("/")[1];
  return seg === "work" || seg === "about" || seg === "contact" ? seg : "";
};

const track = () => {
  observer?.disconnect();
  observer = undefined;
  current = "";
  const page = pageKey();
  if (page) {
    enter(page);
    return;
  }
  // A section counts as current while it crosses the middle of the viewport
  observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const section = GUIDE_SECTIONS.find((s) => s.id === e.target.id);
        if (section) enter(section.key);
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  for (const s of GUIDE_SECTIONS) {
    const el = document.getElementById(s.id);
    if (el) observer.observe(el);
  }
};

onMounted(() => {
  track();
});
// Wait for the new page to mount before looking for its sections
watch(
  () => route.path,
  () => setTimeout(track, 400),
);

const poke = () => {
  lineIndex = (lineIndex + 1) % 4;
  say(t(`ui.vMascot.line${lineIndex + 1}`), 2800);
  play("stretch");
};

onBeforeUnmount(() => {
  observer?.disconnect();
  clearTimeout(lineTimer);
  clearTimeout(animTimer);
});
</script>

<style scoped>
.mascot-body {
  position: relative;
  transform-origin: 50% 100%;
  animation: mascotBob 3s ease-in-out infinite;
}

/* 3D: perspective on the button, tilt on the wrapper, so it never fights the
   hop / stretch animations on the elements around it */
.mascot-body {
  perspective: 520px;
}

.mascot-tilt {
  position: absolute;
  inset: 0;
  transform-origin: 50% 85%;
  transform: rotateY(calc(var(--tx, 0) * 24deg))
    rotateX(calc(var(--ty, 0) * -10deg));
  transition: transform 160ms ease-out;
}

.mascot-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
  filter: drop-shadow(0 4px 6px rgb(0 0 0 / 0.25));
}

.mascot-shadow {
  translate: calc(var(--tx, 0) * -8px) 0;
  position: absolute;
  left: 18%;
  right: 18%;
  bottom: 0;
  height: 8px;
  border-radius: 50%;
  background: rgb(0 0 0 / 0.2);
  filter: blur(3px);
}

.mascot-body.is-hopping {
  animation: mascotHop 650ms cubic-bezier(0.22, 1, 0.36, 1);
}

.mascot-body.is-stretching {
  animation: gomuStretch 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

.bubble-enter-active,
.bubble-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.bubble-enter-from,
.bubble-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

@keyframes mascotBob {
  50% {
    transform: translateY(-4px);
  }
}
@keyframes mascotHop {
  35% {
    transform: translateY(-34px) rotate(-5deg);
  }
  70% {
    transform: translateY(0) scale(1.05, 0.93);
  }
}
@keyframes gomuStretch {
  25% {
    transform: scale(1.35, 0.82);
  }
  50% {
    transform: scale(0.88, 1.12) rotate(-3deg);
  }
  75% {
    transform: scale(1.08, 0.96) rotate(2deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mascot-body,
  .mascot-body.is-hopping,
  .mascot-body.is-stretching {
    animation: none;
  }
  .mascot-tilt {
    transition: none;
  }
  .bubble-enter-active,
  .bubble-leave-active {
    transition: none;
  }
}
</style>
