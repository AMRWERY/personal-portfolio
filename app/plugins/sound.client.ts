import { playSfx, setSoundVisible, startSound } from "~/utils/site-sound";

/**
 * Wires the site audio to the visitor: music starts at the first gesture
 * (browsers refuse earlier), UI blips play on links and buttons, and audio
 * pauses while the tab is hidden.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const { enabled, load } = useSound();
  const blocked = useState<boolean>("site-sound-blocked", () => false);

  nuxtApp.hook("app:mounted", () => {
    load();

    // Try to autoplay right away; if the browser says no, wait for a gesture
    if (enabled.value) {
      void startSound(true).then((started) => {
        blocked.value = !started;
      });
    }

    const GESTURES = ["pointerdown", "keydown", "touchend"] as const;
    const onGesture = () => {
      if (!enabled.value) return; // keep listening: they may switch it on later
      GESTURES.forEach((type) => window.removeEventListener(type, onGesture));
      blocked.value = false;
      void startSound();
    };
    GESTURES.forEach((type) =>
      window.addEventListener(type, onGesture, { passive: true }),
    );

    document.addEventListener(
      "click",
      (event) => {
        if (!enabled.value) return;
        const target = event.target as Element | null;
        if (target?.closest("[data-sound-toggle]")) return;
        if (target?.closest("a, button, [role='button'], summary")) {
          playSfx("click");
        }
      },
      { passive: true },
    );

    document.addEventListener("visibilitychange", () =>
      setSoundVisible(!document.hidden, enabled.value),
    );
  });
});
