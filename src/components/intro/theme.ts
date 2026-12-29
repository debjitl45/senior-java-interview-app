/**
 * The theme song: an original jazz-club tune written for the opening (see docs/theme-song.md).
 * It runs at 120 beats a minute, so the 3-second pictures always change on a beat, and the
 * pictures and the song keep one clock: moving on early moves the song to the same spot.
 */
import { useSyncExternalStore } from 'react';

/** Relative, like the photos, so it is found on a website and inside the app alike. */
const SRC = './audio/theme.mp3';
/** Seconds into the song where the first picture lands; the ones after follow every 3 seconds. */
export const DROP = 2.77;
const VOLUME = 0.8;
/** Closer than this the ear can't tell, and a jump would be worse. */
const NEAR = 0.07;

/* ---------------- On or off, remembered ---------------- */

const KEY = 'JavaMaster_Theme';
const read = () => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
};
let on = read();
/** True while the browser wants a tap before it plays anything. The Android app never asks for one. */
let locked = false;
const watchers = new Set<() => void>();
const changed = () => watchers.forEach((w) => w());
const watch = (w: () => void) => {
  watchers.add(w);
  return () => void watchers.delete(w);
};

export const useThemeOn = (): boolean => useSyncExternalStore(watch, () => on);
export const useThemeLocked = (): boolean => useSyncExternalStore(watch, () => locked);

/* ---------------- Playing it ---------------- */

type Clock = { at: number; since: number };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let song: AudioBuffer | null = null;
let playing: { node: AudioBufferSourceNode; gain: GainNode; offset: number; started: number } | null = null;
/** How far ahead to play, so the sound leaves the speaker with the picture. */
let lead = 0;
/** Where the song should be: `at` seconds in, at `since` on the page's clock. Null when the opening is over. */
let clock: Clock | null = null;

const wanted = () => (clock ? clock.at + (performance.now() - clock.since) / 1000 : -1);

const hush = (seconds: number) => {
  if (!playing || !ctx) return;
  const { node, gain } = playing;
  playing = null;
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setTargetAtTime(0, ctx.currentTime, seconds / 3);
  node.stop(ctx.currentTime + seconds + 0.05);
};

/** Puts the song where the pictures are, unless it's there already. */
const align = () => {
  if (!ctx || !master || !song || !clock || !on || ctx.state !== 'running' || document.hidden) return;
  if (!playing) lead = Math.min(0.15, ctx.outputLatency || ctx.baseLatency || 0);
  const at = wanted() + lead;
  if (at < 0 || at > song.duration - 0.2) return;
  if (playing) {
    const now = playing.offset + ctx.currentTime - playing.started;
    if (Math.abs(now - at) < NEAR) return;
    hush(0.04);
  }
  const node = ctx.createBufferSource();
  const gain = ctx.createGain();
  node.buffer = song;
  node.connect(gain).connect(master);
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.015);
  node.start(0, at);
  playing = { node, gain, offset: at, started: ctx.currentTime };
  const mine = playing;
  node.onended = () => {
    if (playing === mine) playing = null;
  };
};

const noteLock = () => {
  const next = on && !!ctx && ctx.state !== 'running' && !document.hidden && !!clock;
  if (next === locked) return;
  locked = next;
  changed();
};

export const wake = () => {
  void ctx?.resume().then(() => {
    noteLock();
    align();
  });
};

const onVisible = () => {
  if (document.hidden) void ctx?.suspend();
  else wake();
};

/** Everything about the song is optional: with no sound, the pictures still play. */
const load = () => {
  if (ctx || !on || typeof AudioContext === 'undefined') return;
  let mine: AudioContext;
  try {
    mine = ctx = new AudioContext();
  } catch {
    return;
  }
  master = ctx.createGain();
  master.gain.value = VOLUME;
  master.connect(ctx.destination);
  ctx.onstatechange = () => {
    noteLock();
    align();
  };
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('pointerdown', wake);
  window.addEventListener('keydown', wake);
  noteLock();
  void fetch(SRC)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((bytes) => mine.decodeAudioData(bytes))
    .then((buffer) => {
      if (ctx !== mine) return;
      song = buffer;
      align();
    })
    .catch(() => {});
};

/** The opening starts, `at` seconds into the song. */
export const startTheme = (at: number) => {
  clock = { at, since: performance.now() };
  load();
  align();
};

/** The pictures are now `at` seconds into the opening. */
export const cueTheme = (at: number) => {
  if (!clock) return;
  clock = { at, since: performance.now() };
  align();
};

/** The opening is over. Cut short it fades; played to the end, the last chord rings out over the menu. */
export const endTheme = (cut: boolean) => {
  if (!clock) return;
  const rest = song ? Math.max(0, song.duration - wanted()) : 0;
  clock = null;
  if (cut) hush(0.5);
  const done = ctx;
  playing = ctx = master = song = null;
  document.removeEventListener('visibilitychange', onVisible);
  window.removeEventListener('pointerdown', wake);
  window.removeEventListener('keydown', wake);
  noteLock();
  if (done) window.setTimeout(() => void done.close().catch(() => {}), (cut || rest <= 0 ? 0.7 : rest + 0.3) * 1000);
};

export const setThemeOn = (next: boolean) => {
  on = next;
  try {
    localStorage.setItem(KEY, next ? 'on' : 'off');
  } catch {
    /* it just won't be remembered */
  }
  if (!next) hush(0.12);
  else if (clock) {
    load();
    wake();
  }
  noteLock();
  changed();
};
