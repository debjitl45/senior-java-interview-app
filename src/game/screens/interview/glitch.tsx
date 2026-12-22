import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/** The screen is as broken as it gets at this level. */
const MAX_GLITCH = 5;

/**
 * How broken the question and options look, from 0 (a clean screen) to 5. Each wrong answer breaks
 * the screen one level more and each correct one repairs a level. Capped as it goes, so even after
 * a long bad run the very next correct answer shows.
 */
export const glitchLevel = (results: boolean[]): number =>
  results.reduce((level, ok) => (ok ? Math.max(0, level - 1) : Math.min(MAX_GLITCH, level + 1)), 0);

/** From this level on, letters flicker into noise. */
const SCRAMBLE_FROM = 3;
const NOISE = '█▓▒░#%&@$?/\\<>{}[]=+*';

/** Swaps a few letters for noise. Spaces stay, so the words keep their shape. */
const corrupt = (text: string, share: number): string =>
  Array.from(text, (ch) => (ch !== ' ' && Math.random() < share ? NOISE[Math.floor(Math.random() * NOISE.length)] : ch)).join('');

/**
 * Text that breaks up with the stage's `data-glitch` level: colour fringes and torn slices in CSS,
 * plus short bursts of scrambled letters. The real text always stays in the layout underneath, so
 * nothing reflows, and it is back within a third of a second, so it can be read against the clock.
 */
export const GlitchText: React.FC<{ text: string; level: number; scramble?: boolean }> = ({ text, level, scramble = true }) => {
  const reduce = useReducedMotion();
  const [noise, setNoise] = useState<string | null>(null);
  const on = scramble && !reduce && level >= SCRAMBLE_FROM;

  useEffect(() => {
    if (!on) return;
    let timer = 0;
    const heat = level - SCRAMBLE_FROM; // 0, 1, 2
    const burst = (frames: number) => {
      if (frames > 0) {
        setNoise(corrupt(text, 0.1 + heat * 0.08));
        timer = window.setTimeout(() => burst(frames - 1), 85);
        return;
      }
      setNoise(null);
      timer = window.setTimeout(() => burst(2 + Math.round(Math.random())), (3200 - heat * 900) * (0.6 + Math.random() * 0.8));
    };
    timer = window.setTimeout(() => burst(2), 300 + Math.random() * 1500);
    return () => {
      clearTimeout(timer);
      setNoise(null);
    };
  }, [on, text, level]);

  return (
    <span className="gx" data-text={noise ?? text} data-noise={noise ? true : undefined}>
      {text}
    </span>
  );
};

/** Stack traces from Sachin's brain. They blink in over the question, never for long. */
const TAGS = [
  'NullPointerException: confidence',
  '404 · answer not found',
  'at Sachin.think(Sachin.java:24)',
  '<div class="hope">undefined</div>',
  'ERR_BRAIN_TIMED_OUT',
  'WARN offer.probability = NaN',
];

/** Torn bars and stray error tags across a block, from level 3 up. */
export const GlitchDebris: React.FC<{ level: number; seed: number }> = ({ level, seed }) => {
  if (level < 3) return null;
  return (
    <div className="gx-debris" aria-hidden>
      {Array.from({ length: level - 2 }, (_, i) => (
        <i key={i} className="gx-tear" />
      ))}
      {Array.from({ length: Math.max(0, level - 3) }, (_, i) => (
        <span key={`${seed}-${i}`} className="gx-tag">
          {TAGS[(seed + i * 2) % TAGS.length]}
        </span>
      ))}
    </div>
  );
};

/** The moment a wrong answer lands: one red flash and a tear across the whole screen. */
export const HitFlash: React.FC<{ level: number }> = ({ level }) => (
  <div className="hit-flash" style={{ '--hit': level } as React.CSSProperties} aria-hidden>
    <i />
    <i />
    <i />
  </div>
);
