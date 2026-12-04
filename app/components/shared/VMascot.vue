<template>
  <!-- Site guide: Luffy waits at the bottom corner on desktop. On the home page
       he hops and comments whenever a new section scrolls into view; on other
       pages he greets you once per page. Click him for
       a rubbery stretch and a random quip. -->
  <div
    ref="root"
    class="mascot hidden lg:block fixed z-30 bottom-0 end-24 w-24 h-48 pointer-events-none"
    :style="posStyle"
  >
    <Transition name="bubble">
      <p
        v-if="line"
        :class="bubbleBelow ? 'top-full mt-1' : 'bottom-full mb-1'"
        class="absolute end-0 w-max max-w-52 rounded-xl border border-border bg-background px-3 py-2 text-center text-label-sm font-medium text-text-primary shadow-lg"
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
        'is-dragging': dragging,
      }"
      :aria-label="t('ui.vMascot.label')"
      @click="poke"
      @pointerdown="dragStart"
      @pointermove="dragMove"
      @pointerup="dragEnd"
      @pointercancel="dragEnd"
    >
      <span class="mascot-shadow" aria-hidden="true" />
      <img
        src="/img/Monkey_D_Luffy.png"
        alt=""
        draggable="false"
        class="mascot-img"
      />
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

onMounted(track);
// Wait for the new page to mount before looking for its sections
watch(
  () => route.path,
  () => setTimeout(track, 400),
);

// --- Drag & drop: drag him anywhere; the spot is remembered ---------------
const POS_KEY = "mascot-pos";
const DRAG_THRESHOLD = 5;
const pos = ref<{ x: number; y: number } | null>(null);
const dragging = ref(false);

const posStyle = computed(() =>
  pos.value
    ? {
        left: `${pos.value.x}px`,
        top: `${pos.value.y}px`,
        right: "auto",
        bottom: "auto",
        insetInlineEnd: "auto",
      }
    : undefined,
);
// Flip the bubble under him when he is near the top edge
const bubbleBelow = computed(() => (pos.value?.y ?? Infinity) < 150);

let grab: { x: number; y: number; ox: number; oy: number } | null = null;
let suppressClick = false;

const place = (x: number, y: number) => {
  const el = root.value;
  if (!el) return;
  pos.value = {
    x: Math.round(Math.min(Math.max(0, x), window.innerWidth - el.offsetWidth)),
    y: Math.round(Math.min(Math.max(0, y), window.innerHeight - el.offsetHeight)),
  };
};

const dragStart = (e: PointerEvent) => {
  if (e.button !== 0 || !root.value) return;
  const r = root.value.getBoundingClientRect();
  grab = { x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top };
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
};

const dragMove = (e: PointerEvent) => {
  if (!grab) return;
  if (!dragging.value) {
    if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < DRAG_THRESHOLD) return;
    dragging.value = true;
    line.value = "";
  }
  place(e.clientX - grab.ox, e.clientY - grab.oy);
};

const dragEnd = (e: PointerEvent) => {
  if (!grab) return;
  (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
  grab = null;
  if (!dragging.value) return;
  dragging.value = false;
  suppressClick = true; // the click that follows a drag is not a poke
  play("hop");
  try {
    localStorage.setItem(POS_KEY, JSON.stringify(pos.value));
  } catch {}
};

onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(POS_KEY) ?? "null");
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      place(saved.x, saved.y);
    }
  } catch {}
});

// Keep him on screen when the window shrinks
useEventListener(window, "resize", () => {
  if (pos.value) place(pos.value.x, pos.value.y);
});

const poke = () => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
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

.mascot-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
  filter: drop-shadow(0 4px 6px rgb(0 0 0 / 0.25));
}

.mascot-shadow {
  position: absolute;
  left: 18%;
  right: 18%;
  bottom: 0;
  height: 8px;
  border-radius: 50%;
  background: rgb(0 0 0 / 0.2);
  filter: blur(3px);
}

.mascot-body {
  touch-action: none;
  cursor: grab;
}

.mascot-body.is-dragging {
  cursor: grabbing;
  animation: none;
  transform: rotate(-6deg) scale(1.04);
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
  .bubble-enter-active,
  .bubble-leave-active {
    transition: none;
  }
}
</style>
