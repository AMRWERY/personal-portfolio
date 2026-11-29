/**
 * Pointer interactions, driven by one delegated listener (no per-card setup):
 *  - cards (.card-hover / .glow-card): a glow follows the cursor (--mx / --my)
 *    and the card tilts slightly toward it;
 *  - buttons ([data-magnetic]): pulled gently toward the cursor.
 * Only runs for mouse-like pointers. Reduced motion keeps the glow, drops the movement.
 */
const CARD_SELECTOR = ".card-hover, .glow-card";
const MAGNET_SELECTOR = "[data-magnetic]";

const MAX_TILT_DEG = 4;
const MAGNET_PULL = 0.28;
const MAGNET_MAX_PX = 10;
const EASING = 0.16;

interface Motion {
  el: HTMLElement;
  kind: "card" | "magnet";
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export default defineNuxtPlugin(() => {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!finePointer.matches) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motions = new Map<HTMLElement, Motion>();
  let frame = 0;
  let hovered: { card: HTMLElement | null; magnet: HTMLElement | null } = {
    card: null,
    magnet: null,
  };

  const apply = (m: Motion) => {
    m.el.style.transform =
      m.kind === "card"
        ? `perspective(900px) rotateX(${m.y.toFixed(2)}deg) rotateY(${m.x.toFixed(2)}deg)`
        : `translate(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px)`;
  };

  const tick = () => {
    frame = 0;
    motions.forEach((m, el) => {
      m.x += (m.targetX - m.x) * EASING;
      m.y += (m.targetY - m.y) * EASING;
      const settled =
        m.targetX === 0 &&
        m.targetY === 0 &&
        Math.abs(m.x) < 0.02 &&
        Math.abs(m.y) < 0.02;
      if (settled) {
        el.style.transform = "";
        motions.delete(el);
      } else {
        apply(m);
      }
    });
    if (motions.size) frame = requestAnimationFrame(tick);
  };

  const aim = (
    el: HTMLElement,
    kind: Motion["kind"],
    targetX: number,
    targetY: number,
  ) => {
    const m = motions.get(el) ?? { el, kind, x: 0, y: 0, targetX, targetY };
    m.targetX = targetX;
    m.targetY = targetY;
    motions.set(el, m);
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const release = (el: HTMLElement | null, kind: Motion["kind"]) => {
    if (!el) return;
    if (motions.has(el)) aim(el, kind, 0, 0);
    if (kind === "card") {
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    }
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const target = event.target as Element | null;
    const card = target?.closest<HTMLElement>(CARD_SELECTOR) ?? null;
    const magnet = target?.closest<HTMLElement>(MAGNET_SELECTOR) ?? null;

    if (hovered.card !== card) release(hovered.card, "card");
    if (hovered.magnet !== magnet) release(hovered.magnet, "magnet");
    hovered = { card, magnet };

    if (card) {
      const rect = card.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      card.style.setProperty("--mx", `${px}px`);
      card.style.setProperty("--my", `${py}px`);
      if (!reducedMotion.matches) {
        // -1..1 from the card centre; rotateY follows x, rotateX is inverted y
        const nx = (px / rect.width - 0.5) * 2;
        const ny = (py / rect.height - 0.5) * 2;
        aim(card, "card", nx * MAX_TILT_DEG, -ny * MAX_TILT_DEG);
      }
    }

    if (magnet && !reducedMotion.matches) {
      const rect = magnet.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const clamp = (v: number) =>
        Math.max(-MAGNET_MAX_PX, Math.min(MAGNET_MAX_PX, v * MAGNET_PULL));
      aim(magnet, "magnet", clamp(dx), clamp(dy));
    }
  };

  const onLeaveWindow = () => {
    release(hovered.card, "card");
    release(hovered.magnet, "magnet");
    hovered = { card: null, magnet: null };
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeaveWindow);
});
