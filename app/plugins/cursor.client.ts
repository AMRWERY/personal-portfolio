/**
 * Custom pointer follower: a dot that tracks the pointer exactly plus a ring
 * that trails it and grows over links/buttons.
 *  - mouse: dot + ring replace the arrow (text fields keep the I-beam). Nothing
 *    is hidden until the first real mouse move, so touch-only devices and
 *    hybrids that never use a mouse are untouched;
 *  - touch / pen (phones, tablets): there is no hover, so each tap leaves a
 *    dot and an expanding ring at the touch point, and a dot follows a drag.
 * Reduced motion: the ring follows without easing and taps show no ripple.
 */
const INTERACTIVE =
  "a, button, summary, label, select, [role='button'], [data-magnetic], input[type='checkbox'], input[type='radio'], input[type='range']";
const EASING = 0.18;

export default defineNuxtPlugin(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const make = (cls: string) => {
    const el = document.createElement("div");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    return el;
  };
  const dot = make("cursor-dot");
  const ring = make("cursor-ring");
  const root = document.documentElement;

  let x = -100;
  let y = -100;
  let rx = -100;
  let ry = -100;
  let frame = 0;
  let mouseActive = false;

  const place = (el: HTMLElement, px: number, py: number) => {
    el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
  };

  const loop = () => {
    frame = 0;
    if (reducedMotion.matches) {
      rx = x;
      ry = y;
    } else {
      rx += (x - rx) * EASING;
      ry += (y - ry) * EASING;
    }
    place(ring, rx, ry);
    if (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) {
      frame = requestAnimationFrame(loop);
    }
  };
  const kick = () => {
    if (!frame) frame = requestAnimationFrame(loop);
  };

  const showMouse = (on: boolean) => {
    mouseActive = on;
    root.classList.toggle("has-cursor", on);
    dot.classList.toggle("is-on", on);
    ring.classList.toggle("is-on", on);
  };

  const ripple = (px: number, py: number) => {
    if (reducedMotion.matches) return;
    const el = make("tap-ripple");
    el.style.left = `${px}px`;
    el.style.top = `${py}px`;
    el.addEventListener("animationend", () => el.remove(), { once: true });
  };

  // A dot that follows a finger while it drags
  const touchDot = make("touch-dot");
  const hideTouchDot = () => touchDot.classList.remove("is-on");

  document.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") {
        if (!mouseActive) {
          x = rx = e.clientX;
          y = ry = e.clientY;
          showMouse(true);
        }
        x = e.clientX;
        y = e.clientY;
        place(dot, x, y);
        ring.classList.toggle(
          "is-hover",
          !!(e.target as Element | null)?.closest(INTERACTIVE),
        );
        kick();
      } else if (e.buttons || e.pointerType === "touch") {
        touchDot.classList.add("is-on");
        place(touchDot, e.clientX, e.clientY);
      }
    },
    { passive: true },
  );

  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "mouse") {
        ring.classList.add("is-down");
      } else {
        // touch or pen: switch back to the native pointer on hybrids
        if (mouseActive) showMouse(false);
        place(touchDot, e.clientX, e.clientY);
        ripple(e.clientX, e.clientY);
      }
    },
    { passive: true },
  );

  const up = () => {
    ring.classList.remove("is-down");
    hideTouchDot();
  };
  document.addEventListener("pointerup", up, { passive: true });
  document.addEventListener("pointercancel", up, { passive: true });

  root.addEventListener("pointerleave", () => {
    dot.classList.remove("is-on");
    ring.classList.remove("is-on");
  });
  root.addEventListener("pointerenter", () => {
    if (mouseActive) {
      dot.classList.add("is-on");
      ring.classList.add("is-on");
    }
  });
});
