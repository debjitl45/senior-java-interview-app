import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../../game/game.css';
import './intro.css';
import { Bust, noirAsset } from '../../game/comic/Bust';
import { readSave } from '../../game/useGame';
import { LOADING_LINES, dealScenes, noteShown, readRecent, type LoadingScene } from './scenes';
import { DROP, cueTheme, endTheme, setThemeOn, startTheme, useThemeLocked, useThemeOn, wake } from './theme';
import { upNext, type UpNext } from './upNext';

/*
 * Milliseconds. The icon boots, the camera goes through its screen, then the cutscenes.
 * The theme song is written to these numbers, so change them together (docs/theme-song.md).
 */
const BOOT = 2150;
const DIVE = 620;
const SCENE = 3000;
const FINALE = 4200;
/** A picture this late still keeps the beat by staying up a little shorter. */
const SLACK = 900;
/** A picture that takes longer than this to load is passed over. */
const PATIENCE = 2500;

const lessMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Resolves true once the picture can be painted without a flash. */
const loadPicture = (src: string): Promise<boolean> =>
  new Promise((done) => {
    const img = new Image();
    img.onload = () => (img.decode ? img.decode().then(() => done(true), () => done(true)) : done(true));
    img.onerror = () => done(false);
    img.src = src;
    window.setTimeout(() => done(false), PATIENCE + BOOT);
  });

/* ------------------------------------------------------------------ *
 * The app icon, booting like the machine drawn on it
 * ------------------------------------------------------------------ */

const ICON = noirAsset('boot/icon.webp');
const GRAINS = [6, 12, 24, 48, 96];
const COMMAND = 'java -jar SachinsJobHunt.jar';

const BootIcon: React.FC<{ diving: boolean }> = ({ diving }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [typed, setTyped] = useState(0);

  // It starts as a handful of blocks and sharpens, step by step.
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const timers: number[] = [];
    const img = new Image();
    const small = document.createElement('canvas');
    const paint = (grain: number) => {
      if (grain >= el.width) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, 0, 0, el.width, el.height);
        return;
      }
      small.width = small.height = grain;
      small.getContext('2d')?.drawImage(img, 0, 0, grain, grain);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, el.width, el.height);
    };
    img.onload = () => {
      if (lessMotion()) return paint(el.width);
      paint(GRAINS[0]);
      [...GRAINS.slice(1), el.width].forEach((g, i) => timers.push(window.setTimeout(() => paint(g), 330 + i * 95)));
    };
    img.src = ICON;
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setTyped((n) => Math.min(COMMAND.length, n + 1)), 34);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="boot" data-dive={diving}>
      <div className="boot-tube">
        <canvas ref={canvas} width={768} height={768} className="boot-icon" />
        <span className="boot-cursor" />
        <span className="boot-run" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="boot-steam" style={{ left: `${46 + ((i * 5) % 11)}%`, animationDelay: `${700 + i * 190}ms` }} />
        ))}
        <div className="boot-lines" />
      </div>
      <div className="boot-type" aria-hidden>
        <b>$</b> {COMMAND.slice(0, typed)}
        <i />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Cutscenes
 * ------------------------------------------------------------------ */

const Words: React.FC<{ tag?: string; title: string[]; line: string; finale?: boolean }> = ({ tag, title, line, finale }) => (
  <div className="ld-words" data-finale={finale}>
    {tag && <div className="ld-tag">{tag}</div>}
    <h2 className="ld-title">
      {title.map((t, i) => (
        <span key={t} style={{ animationDelay: `${260 + i * 260}ms` }}>
          {t}{' '}
        </span>
      ))}
    </h2>
    <p className="caption caption-dark ld-line" style={{ animationDelay: `${420 + title.length * 260}ms` }}>
      {line}
    </p>
  </div>
);

/** Every other picture pushes in, the rest pull back or drift, so no two in a row move alike. */
const MOVES = ['in', 'left', 'out', 'right'] as const;

const Scene: React.FC<{ scene: LoadingScene; n: number; leaving: boolean; loaded?: Promise<boolean> }> = ({ scene, n, leaving, loaded }) => {
  const src = noirAsset(`loading/${scene.id}.webp`);
  const [x, y] = scene.at ?? [50, 90];
  const crop = { objectPosition: `${x}% 50%` };
  // The background has a gap where the people stand, so the two layers only ever appear together.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    void loaded?.then((ok) => live && ok && setReady(true));
    return () => {
      live = false;
    };
  }, [loaded]);
  return (
    <section className="ld-scene" data-n={n % 2} data-leaving={leaving} data-low={y > 50 || undefined} data-ready={ready} data-move={MOVES[n % MOVES.length]} aria-hidden={leaving}>
      {/* On a wide screen the picture is a tall panel, and this fills the room around it. */}
      <img src={src} alt="" className="ld-wash" draggable={false} />
      <div className="ld-frame">
        <img src={src} alt="" className="ld-back" draggable={false} style={crop} />
        <img src={noirAsset(`loading/${scene.id}.front.webp`)} alt="" className="ld-front" draggable={false} style={{ ...crop, transformOrigin: `50% ${y}%` }} />
        {scene.air && <div className="ld-air" data-air={scene.air} />}
        <div className="ld-dots" />
      </div>
      <div className="ld-shade" />
      {scene.ping && (
        <div className="ld-ping">
          <span className="ld-ping-dot" />
          <span className="min-w-0 flex-1">
            <b>{scene.ping.from}</b>
            <span>{scene.ping.text}</span>
          </span>
          <time>{scene.ping.at}</time>
        </div>
      )}
      <Words tag={scene.place} title={scene.title} line={scene.line} />
    </section>
  );
};

/**
 * A company's photo (16:10) on a phone: slid sideways until the sign is in the middle, and up until it
 * clears the face in front of it.
 */
const onSign = ([x, y]: [number, number]) => {
  const seen = Math.min(0.99, window.innerWidth / window.innerHeight / 1.6);
  const slide = ((x / 100 - seen / 2) / (1 - seen)) * 100;
  return { x: Math.min(100, Math.max(0, slide)), up: Math.min(68, Math.max(0, y - 16)) };
};

const Finale: React.FC<{ next: UpNext }> = ({ next }) => {
  const sign = next.who && next.photo.startsWith('companies/') ? onSign(next.focus) : null;
  return (
    <section className="ld-scene" data-n="0" data-move="in" data-wide={next.who ? true : undefined} data-low={!next.who || undefined}>
      {!next.who && <img src={noirAsset(next.photo)} alt="" className="ld-wash" draggable={false} />}
      <div className="ld-frame" data-sign={sign ? true : undefined} style={sign ? ({ '--up': `${sign.up}%` } as React.CSSProperties) : undefined}>
        <img src={noirAsset(next.photo)} alt="" className="ld-back" draggable={false} style={{ objectPosition: `${sign ? sign.x : next.focus[0]}% ${next.focus[1]}%` }} />
        <div className="ld-dots" />
      </div>
      {next.who && <Bust look={next.who.look} expression={next.who.expression} back={next.who.back} className="ld-who" />}
      <div className="ld-shade" />
      <Words finale tag={next.tag} title={next.title} line={next.line} />
    </section>
  );
};

/* ------------------------------------------------------------------ *
 * The whole opening
 * ------------------------------------------------------------------ */

const Speaker: React.FC = () => {
  const on = useThemeOn();
  const locked = useThemeLocked();
  return (
    <button
      className="ld-sound"
      aria-pressed={on}
      aria-label={on ? 'Music is on' : 'Music is off'}
      title={on ? 'Turn the music off' : 'Turn the music on'}
      onClick={(e) => {
        e.stopPropagation();
        // With sound still waiting for its first tap, this is that tap.
        if (on && locked) wake();
        else setThemeOn(!on);
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.key !== 'Escape' && e.stopPropagation()}
    >
      {on && locked && <span className="ld-sound-hint">Tap for sound</span>}
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M11 5 6.5 9H3v6h3.5L11 19z" fill="currentColor" />
        {on ? <path d="M15 9.2a4 4 0 0 1 0 5.6M17.8 6.4a8 8 0 0 1 0 11.2" /> : <path d="m16 9.5 5 5m0-5-5 5" />}
      </svg>
    </button>
  );
};

/** Plays on every launch, over the menu. A tap moves on to the next picture; Skip goes straight to the menu. */
export const Intro: React.FC<{ onLeave: () => void; onDone: () => void }> = ({ onLeave, onDone }) => {
  const [hand] = useState(() => dealScenes(readRecent()));
  const [next] = useState(() => upNext(readSave()?.game ?? null));
  const [quips] = useState(() => [...LOADING_LINES].sort(() => Math.random() - 0.5));
  const [stage, setStage] = useState<'boot' | 'dive' | 'play' | 'out'>('boot');
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const loads = useRef<Promise<boolean>[]>([]);
  /** When this stage was due to start, on the page's clock: stages are timed from here so the cuts stay on the beat. */
  const due = useRef(0);
  const last = hand.length;

  useEffect(() => {
    root.current?.focus();
    loads.current = hand.map((s) => {
      const layers = [`loading/${s.id}.webp`, `loading/${s.id}.front.webp`].map((f) => loadPicture(noirAsset(f)));
      return Promise.all(layers).then((ok) => ok.every(Boolean));
    });
    loads.current.push(loadPicture(noirAsset(next.photo)));
    noteShown(hand.map((s) => s.id));
  }, [hand, next]);

  useEffect(() => {
    due.current = performance.now();
    startTheme(lessMotion() ? DROP - 0.9 : 0);
    return () => endTheme(false);
  }, []);

  const leave = useCallback(
    (cut = true) => {
      endTheme(cut);
      setStage('out');
      onLeave();
    },
    [onLeave],
  );

  const go = useCallback(
    (to: number) => {
      if (to > last) return leave(false);
      setAt(to);
      setStage('play');
    },
    [last, leave],
  );

  useEffect(() => {
    let live = true;
    let id = 0;
    /** The stage lasts `ms` from when it was due, and the next one is due when it ends. */
    const lasts = (ms: number, then: () => void) => {
      const ends = due.current + ms;
      id = window.setTimeout(() => {
        if (!live) return;
        due.current = ends;
        then();
      }, Math.max(0, ends - performance.now()));
    };
    if (stage === 'boot') lasts(lessMotion() ? 900 : BOOT, () => setStage('dive'));
    if (stage === 'dive') lasts(lessMotion() ? 0 : DIVE, () => go(0));
    if (stage === 'out') id = window.setTimeout(() => live && onDone(), 420);
    if (stage === 'play') {
      void loads.current[at]?.then((ok) => {
        if (!live) return;
        if (!ok && at !== last) return go(at + 1);
        if (performance.now() - due.current > SLACK) due.current = performance.now();
        cueTheme(DROP + at * (SCENE / 1000) + (performance.now() - due.current) / 1000);
        lasts(at === last ? FINALE : SCENE, () => go(at + 1));
      });
    }
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [stage, at, last, go, onDone]);

  const forward = useCallback(() => {
    due.current = performance.now();
    if (stage === 'boot') {
      cueTheme(DROP - DIVE / 1000);
      setStage('dive');
    }
    if (stage === 'play') go(at + 1);
  }, [stage, at, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') leave();
      else if (['Enter', ' ', 'ArrowRight'].includes(e.key) && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') {
        e.preventDefault();
        forward();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [forward, leave]);

  const playing = stage === 'play' || stage === 'out';
  const done = playing ? (at + 1) / (last + 1) : stage === 'dive' ? 0.06 : 0.03;
  const shown = useMemo(() => (stage === 'boot' ? [] : [at - 1, at].filter((i) => i >= 0)), [stage, at]);

  return (
    <div ref={root} tabIndex={-1} className="ld cod" data-stage={stage} role="dialog" aria-modal="true" aria-label="Loading" onClick={forward}>
      {shown.map((i) => (i < last ? <Scene key={hand[i].id} scene={hand[i]} n={i} leaving={i !== at} loaded={loads.current[i]} /> : <Finale key="finale" next={next} />))}
      {(stage === 'boot' || stage === 'dive') && <BootIcon diving={stage === 'dive'} />}
      {stage !== 'out' && <Speaker />}
      {playing && (
        <>
          <div className="ld-brand" aria-hidden>
            Java<b>Master</b>
          </div>
          <button
            className="ld-skip"
            onClick={(e) => {
              e.stopPropagation();
              leave();
            }}
          >
            Skip ▸▸
          </button>
        </>
      )}
      {playing && (
        <div className="ld-foot">
          <div className="ld-status">
            <span key={at}>{at === last ? 'Ready' : `${quips[at % quips.length]}…`}</span>
            <span className="ld-hint">Tap for next</span>
          </div>
          <div className="ld-bar" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(done * 100)}>
            <i style={{ width: `${done * 100}%`, transitionDuration: `${at === last ? FINALE * 0.6 : SCENE}ms` }} />
          </div>
        </div>
      )}
    </div>
  );
};
