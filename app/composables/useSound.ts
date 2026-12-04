import { playSfx, startSound, stopSound } from "~/utils/site-sound";

const STORAGE_KEY = "site-sound";

/**
 * Site sound on/off. On by default (off for visitors who ask for reduced
 * motion), remembered after the first choice. `<html data-sound>` mirrors it
 * (set before first paint by the head script) so the toggle icon is right in
 * the first render. Audio itself starts at the visitor's first gesture.
 */
export const useSound = () => {
  const enabled = useState<boolean>("site-sound-enabled", () => false);
  const blocked = useState<boolean>("site-sound-blocked", () => false);

  const mirror = (on: boolean) => {
    document.documentElement.dataset.sound = on ? "on" : "off";
  };

  const load = (): void => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* storage blocked: use the default */
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    enabled.value = stored === "on" || (stored !== "off" && !reduced);
    mirror(enabled.value);
  };

  const toggle = (): void => {
    enabled.value = !enabled.value;
    try {
      localStorage.setItem(STORAGE_KEY, enabled.value ? "on" : "off");
    } catch {
      /* ignore */
    }
    mirror(enabled.value);
    blocked.value = false;
    if (enabled.value) {
      void startSound().then(() => playSfx("on"));
    } else {
      stopSound();
    }
  };

  return { enabled, load, toggle };
};
