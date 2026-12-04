/**
 * Site audio: plays the song at public/audio/song.mp3 (looped) when that file
 * exists, otherwise a soft synthesized ambient track (Web Audio), plus tiny UI
 * blips. Browsers only allow audio after a user gesture, so
 * `startSound()` must be called from one; everything is a no-op on the server.
 */
interface Chord {
  pad: number[];
  arp: number[];
}

// Am – F – C – G, one chord per bar (frequencies in Hz)
const CHORDS: Chord[] = [
  { pad: [110, 164.81, 220], arp: [220, 261.63, 329.63, 440] },
  { pad: [87.31, 130.81, 174.61], arp: [174.61, 220, 261.63, 349.23] },
  { pad: [130.81, 196, 261.63], arp: [261.63, 329.63, 392, 523.25] },
  { pad: [98, 146.83, 196], arp: [196, 246.94, 293.66, 392] },
];
const BAR = 4; // seconds
const MASTER_LEVEL = 0.5;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let music: GainNode | null = null;
let schedulerId: ReturnType<typeof setInterval> | undefined;
let nextBar = 0;
let barIndex = 0;
let running = false;

const SONG_URL = "/audio/song.mp3";
const SONG_VOLUME = 0.35;
let song: HTMLAudioElement | null = null;
/** True from startSound() until stopSound(): the visitor wants audio. */
let active = false;

let fadeId: ReturnType<typeof setInterval> | undefined;
const fadeSong = (to: number, done?: () => void) => {
  clearInterval(fadeId);
  fadeId = setInterval(() => {
    if (!song) return clearInterval(fadeId);
    const step = to > song.volume ? 0.02 : -0.04;
    const next = song.volume + step;
    song.volume = Math.min(1, Math.max(0, step > 0 ? Math.min(next, to) : Math.max(next, to)));
    if (song.volume === to) {
      clearInterval(fadeId);
      done?.();
    }
  }, 60);
};

type SongResult = "playing" | "blocked" | "missing";

/**
 * play() is called synchronously (no await before it) so mobile browsers still
 * count it as part of the visitor's tap. "blocked" = autoplay policy,
 * "missing" = no/unsupported file (the synth takes over).
 */
const playSong = (): Promise<SongResult> => {
  try {
    if (!song) {
      song = new Audio(SONG_URL);
      song.loop = true;
      song.preload = "auto";
    }
    song.volume = 0;
    return song.play().then(
      () => {
        fadeSong(SONG_VOLUME);
        return "playing" as const;
      },
      (error: unknown) =>
        (error as DOMException)?.name === "NotAllowedError"
          ? ("blocked" as const)
          : ("missing" as const),
    );
  } catch {
    return Promise.resolve("missing");
  }
};

const startSynth = (context: AudioContext) => {
  if (running) return;
  running = true;
  nextBar = context.currentTime + 0.1;
  tick();
  schedulerId = setInterval(tick, 1000);
};

const ensureContext = (): AudioContext | null => {
  if (!import.meta.client) return null;
  if (ctx) return ctx;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();

  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Music bus: low-pass to keep it mellow, plus a soft echo for space
  music = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 1800;
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.36;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.35;
  const echo = ctx.createGain();
  echo.gain.value = 0.4;
  music.connect(lowpass);
  lowpass.connect(master);
  lowpass.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(echo);
  echo.connect(master);
  return ctx;
};

const tone = (
  freq: number,
  start: number,
  length: number,
  peak: number,
  type: OscillatorType,
  attack: number,
  destination: AudioNode,
) => {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain);
  gain.connect(destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
};

const scheduleBar = (at: number) => {
  if (!music) return;
  const chord = CHORDS[barIndex % CHORDS.length]!;
  barIndex++;
  chord.pad.forEach((freq) =>
    tone(freq, at, BAR + 0.8, 0.05, "sine", 1.2, music!),
  );
  // Eight plucked notes per bar, a slow rising-and-falling pattern
  const pattern = [0, 1, 2, 3, 2, 1, 2, 1];
  pattern.forEach((noteIndex, step) => {
    tone(
      chord.arp[noteIndex]!,
      at + step * (BAR / 8),
      0.9,
      0.045,
      "triangle",
      0.02,
      music!,
    );
  });
};

const tick = () => {
  if (!ctx || !running) return;
  // Keep one bar scheduled ahead of the playhead
  while (nextBar < ctx.currentTime + BAR) {
    scheduleBar(Math.max(nextBar, ctx.currentTime + 0.05));
    nextBar += BAR;
  }
};

/**
 * Start (or resume) the audio with a fade-in. Normally called from a user
 * gesture. With `auto` it is an autoplay attempt (page load): it returns false,
 * having started nothing, if the browser blocks it, so the caller can wait for
 * a gesture instead. Returns true once audio is playing.
 */
export const startSound = async (auto = false): Promise<boolean> => {
  const context = ensureContext();
  if (!context || !master) return false;
  // Gesture-sensitive calls go first, synchronously, before any await
  const resumed = context.resume().catch(() => {});
  const songResult = playSong();
  if (auto) {
    // A blocked context never resolves resume(), so look at its state instead
    await new Promise((resolve) => setTimeout(resolve, 150));
    if (context.state !== "running") {
      void songResult.then((r) => r === "playing" && song?.pause());
      return false;
    }
  } else {
    await Promise.race([resumed, new Promise((r) => setTimeout(r, 1000))]);
  }
  active = true;
  master.gain.cancelScheduledValues(context.currentTime);
  master.gain.setValueAtTime(master.gain.value, context.currentTime);
  master.gain.linearRampToValueAtTime(MASTER_LEVEL, context.currentTime + 2);

  const result = await songResult;
  if (result === "playing") return active;
  if (result === "blocked" && auto) {
    active = false;
    return false; // the song itself was blocked: wait for a gesture
  }
  if (active) startSynth(context);
  return active && context.state === "running";
};

/** Fade out and pause everything so nothing runs while muted. */
export const stopSound = (): void => {
  active = false;
  if (song) fadeSong(0, () => song?.pause());
  if (!ctx || !master) return;
  running = false;
  clearInterval(schedulerId);
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
  const context = ctx;
  setTimeout(() => {
    if (!active) void context.suspend();
  }, 500);
};

/**
 * The music keeps playing while the tab is in the background. This only
 * recovers if the browser paused it on its own: when the tab is visible again
 * and the sound is meant to be on, resume whatever got suspended.
 */
export const setSoundVisible = (visible: boolean, enabled: boolean): void => {
  if (!visible || !enabled || !active) return;
  if (ctx && ctx.state === "suspended") void ctx.resume();
  if (song && song.paused && song.volume > 0) void song.play().catch(() => {});
};

export type SfxKind = "click" | "on";

/** A very short UI blip; silent unless the audio has been started. */
export const playSfx = (kind: SfxKind): void => {
  if (!ctx || !master || !active || ctx.state !== "running") return;
  const now = ctx.currentTime;
  if (kind === "click") {
    tone(660, now, 0.09, 0.08, "square", 0.005, master);
  } else {
    tone(523.25, now, 0.12, 0.09, "square", 0.005, master);
    tone(783.99, now + 0.08, 0.16, 0.09, "square", 0.005, master);
  }
};
