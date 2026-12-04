import { playSfx, setSoundVisible, startSound } from "~/utils/site-sound";

/**
 * Wires the site audio to the visitor: music starts at the first gesture
 * (browsers refuse earlier), UI blips play on links and buttons, and it
 * keeps playing while the tab is in the background.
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

    const stopGesture = useEventListener(
      window,
      // Only real activation gestures: touch `pointerdown`/`touchstart` do not
      // unlock audio on mobile (a scroll may follow); `click`/`touchend` do.
      ["click", "touchend", "keydown"],
      () => {
        if (!enabled.value) return; // keep listening: they may switch it on later
        // Stop listening only once audio really started, so a failed try retries
        void startSound().then((started) => {
          if (!started) return;
          blocked.value = false;
          stopGesture();
        });
      },
      { passive: true },
    );

    useEventListener(
      document,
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

    const visibility = useDocumentVisibility();
    watch(visibility, (state) =>
      setSoundVisible(state === "visible", enabled.value),
    );
  });
});
