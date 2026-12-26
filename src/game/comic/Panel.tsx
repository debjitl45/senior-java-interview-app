import React, { useEffect, useRef, useState } from 'react';
import type { Weather } from '../data/weather';
import { Typewriter } from '../kit';
import { Bust, type Expression, type Look } from './Bust';
import { SceneArt, type SceneKind, type SceneOpts } from './scenes';

/* ------------------------------------------------------------------ *
 * Types
 * ------------------------------------------------------------------ */

export interface Actor {
  look: Look;
  expression?: Expression;
  /** 'tile' places the actor inside the active tile of a video-call scene. */
  side: 'left' | 'right' | 'center' | 'tile';
  /** Height as a fraction of the panel. */
  size?: number;
  /** Over-the-shoulder silhouette. */
  back?: boolean;
  /** Pushed into the background. */
  dim?: boolean;
  sweat?: boolean;
  /** Name shown on a video-call tile. */
  name?: string;
}

export interface Lettering {
  kind: 'caption' | 'balloon';
  text: string;
  /** Captions only: top (default) or bottom of the panel. */
  at?: 'top' | 'bottom';
  /** Balloons only: which side the speaker stands on. */
  from?: 'left' | 'right' | 'center';
  dark?: boolean;
  style?: 'speech' | 'whisper' | 'thought';
}

/** Lets a panel pace its lettering: typed one piece at a time, or all at once. */
interface Pacing {
  typing?: boolean;
  onDone?: () => void;
}

/* ------------------------------------------------------------------ *
 * Lettering
 * ------------------------------------------------------------------ */

const BalloonTail: React.FC<{ side: 'left' | 'right' | 'center'; dashed?: boolean }> = ({ side, dashed }) => (
  <svg
    className="balloon-tail"
    viewBox="0 0 18 14"
    style={side === 'left' ? { left: 16 } : side === 'right' ? { right: 16, transform: 'scaleX(-1)' } : { left: 'calc(50% - 9px)' }}
    aria-hidden
  >
    <path d="M0 -1.5 L18 -1.5 L2 14 Z" fill="#f6f2e8" />
    <path d="M0 0 L2 14 L18 0" fill="none" stroke="#111" strokeWidth="1.5" strokeDasharray={dashed ? '3 2' : undefined} strokeLinejoin="round" />
  </svg>
);

const Piece: React.FC<{ l: Lettering; state: 'typing' | 'done'; onDone: () => void }> = ({ l, state, onDone }) => {
  const text = state === 'typing' ? <Typewriter text={l.text} speed={14} onDone={onDone} /> : l.text;
  if (l.kind === 'caption') {
    return <div className={`caption self-start ${l.dark ? 'caption-dark' : ''}`}>{text}</div>;
  }
  const from = l.from ?? 'left';
  // The balloon sits on the opposite half from its speaker so it never covers their face; the tail points back.
  const align = from === 'left' ? 'self-end' : from === 'right' ? 'self-start' : 'self-center';
  const long = l.text.length > 150;
  return (
    <div className={`balloon mb-3 ${align}`} data-kind={l.style ?? 'speech'} style={{ fontSize: long ? 13 : undefined, maxWidth: long ? '80%' : undefined }}>
      {text}
      {l.style !== 'thought' && <BalloonTail side={from === 'left' ? 'left' : from === 'right' ? 'right' : 'center'} dashed={l.style === 'whisper'} />}
    </div>
  );
};

/** Steps through a list of lettering, one piece at a time. */
const useSequence = (count: number, typing: boolean, onDone?: () => void) => {
  const [step, setStep] = useState(typing ? 0 : count);
  const at = typing ? step : count;
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  const fired = useRef(false);
  useEffect(() => {
    if (at >= count && !fired.current) {
      fired.current = true;
      done.current?.();
    }
  }, [at, count]);
  return { at, next: () => setStep((s) => s + 1) };
};

/* ------------------------------------------------------------------ *
 * Panel
 * ------------------------------------------------------------------ */

interface PanelProps extends Pacing {
  scene: SceneKind;
  opts?: SceneOpts;
  actors?: Actor[];
  lettering?: Lettering[];
  sfx?: { text: string; x: string; y: string; rotate?: number };
  rain?: boolean;
  /** The sky outside. `rain` is short for the wet one. */
  weather?: Weather;
  /** CSS aspect-ratio; the panel still grows if its lettering needs the room. */
  ratio?: string;
  className?: string;
  children?: React.ReactNode;
}

const actorStyle = (a: Actor): React.CSSProperties => {
  const h = `${(a.size ?? 0.88) * 100}%`;
  const base: React.CSSProperties = { position: 'absolute', bottom: 0, height: h, width: 'auto', zIndex: a.back ? 2 : 1 };
  if (a.dim) base.filter = 'brightness(0.5) blur(0.6px)';
  switch (a.side) {
    case 'left':
      return { ...base, left: a.back ? '-14%' : '-1%' };
    case 'right':
      return { ...base, right: a.back ? '-14%' : '-1%', transform: 'scaleX(-1)' };
    case 'center':
    default:
      return { ...base, left: '50%', transform: 'translateX(-50%)' };
  }
};

export const Panel: React.FC<PanelProps> = ({ scene, opts, actors = [], lettering = [], sfx, rain, weather = rain ? 'rain' : undefined, ratio = '16 / 10', className = '', typing = false, onDone, children }) => {
  const { at, next } = useSequence(lettering.length, typing, onDone);
  const top = lettering.map((l, i) => ({ l, i })).filter(({ l }) => !(l.kind === 'caption' && l.at === 'bottom'));
  const bottom = lettering.map((l, i) => ({ l, i })).filter(({ l }) => l.kind === 'caption' && l.at === 'bottom');
  const render = ({ l, i }: { l: Lettering; i: number }) =>
    i < at ? <Piece key={i} l={l} state="done" onDone={next} /> : i === at ? <Piece key={i} l={l} state="typing" onDone={next} /> : null;
  const tile = actors.find((a) => a.side === 'tile');
  // On a call, whoever speaks sits to the left of the tile, out from under their balloon.
  const speaking = lettering.some((l) => l.kind === 'balloon');
  // On a phone, a caption across the top of a wide panel would cover the face below it.
  const crowded = top.some(({ l }) => l.kind === 'caption' && l.text.length > 28) && actors.some((a) => !a.back && a.side !== 'tile');

  return (
    <div className={`panel flex flex-col ${crowded ? 'panel-crowded' : ''} ${className}`} style={{ aspectRatio: ratio }}>
      <div className={`panel-art ${weather ? `lit-${weather}` : ''}`}>
        <SceneArt kind={scene} opts={opts} />
      </div>
      {weather && <div className={weather === 'rain' ? 'rain' : `sky sky-${weather}`} aria-hidden />}
      {tile && (
        <div className="absolute overflow-hidden rounded-[4px]" style={{ left: '2.5%', top: '11%', width: '61.9%', height: '76%', boxShadow: 'inset 0 0 0 2px #3ddc84', zIndex: 1 }}>
          <Bust look={tile.look} expression={tile.expression} sweat={tile.sweat} style={{ position: 'absolute', bottom: 0, left: speaking ? '32%' : '50%', height: '96%', width: 'auto', transform: 'translateX(-50%)' }} />
          {tile.name && <span className="absolute bottom-1 left-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-semibold text-white">{tile.name}</span>}
        </div>
      )}
      {actors
        .filter((a) => a.side !== 'tile')
        .map((a, i) => (
          <Bust key={i} look={a.look} expression={a.expression} back={a.back} sweat={a.sweat} style={actorStyle(a)} />
        ))}
      <div className="panel-print" aria-hidden />
      {sfx && (
        <span className="sfx" style={{ left: sfx.x, top: sfx.y, transform: `rotate(${sfx.rotate ?? -8}deg)` }}>
          {sfx.text}
        </span>
      )}
      <div className="relative z-[3] flex flex-1 flex-col justify-between gap-2 p-2.5">
        <div className="flex flex-col gap-2">{top.map(render)}</div>
        {bottom.length > 0 && <div className="flex flex-col gap-2">{bottom.map(render)}</div>}
      </div>
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Chat panels: WhatsApp, Slack, email and tickets
 * ------------------------------------------------------------------ */

export type ChatApp = 'whatsapp' | 'slack' | 'email' | 'ticket';

export interface ChatMessage {
  who: string;
  look?: Look;
  text: string;
  /** Sent by Sachin. */
  me?: boolean;
  color?: string;
}

interface ChatPanelProps extends Pacing {
  app: ChatApp;
  title: string;
  subtitle?: string;
  messages: ChatMessage[];
  backdrop?: SceneKind;
  opts?: SceneOpts;
  caption?: string;
  ratio?: string;
  className?: string;
}

/** A face crop of a portrait, for chat avatars. */
export const Avatar: React.FC<{ look?: Look; size: number; round?: boolean; expression?: Expression }> = ({ look, size, round, expression }) => (
  <span className={`relative block shrink-0 overflow-hidden bg-[#2a2f3a] ${round ? 'rounded-full' : 'rounded-md'}`} style={{ width: size, height: size }}>
    {look && <Bust look={look} expression={expression} style={{ position: 'absolute', width: '142%', height: 'auto', left: '-21%', top: '-16%' }} />}
  </span>
);

const TypingDots: React.FC = () => (
  <span className="inline-flex gap-1 py-1" aria-label="typing">
    {[0, 1, 2].map((i) => (
      <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-current opacity-70" style={{ animationDelay: `${i * 0.15}s` }} />
    ))}
  </span>
);

export const ChatPanel: React.FC<ChatPanelProps> = ({ app, title, subtitle, messages, backdrop = 'desk', opts, caption, ratio = '16 / 10', className = '', typing = false, onDone }) => {
  // Each message shows a short "typing…" beat before it lands, like the real thing.
  const [shown, setShown] = useState(typing ? 0 : messages.length);
  const [dots, setDots] = useState(typing && messages.length > 0);
  const count = typing ? shown : messages.length;
  const done = useRef(onDone);
  // Read through a ref: parents rebuild the array on every render, which must not restart the beat.
  const msgs = useRef(messages);
  useEffect(() => {
    done.current = onDone;
    msgs.current = messages;
  });
  useEffect(() => {
    if (!typing) return;
    if (shown >= msgs.current.length) {
      const t = setTimeout(() => done.current?.(), 500);
      return () => clearTimeout(t);
    }
    setDots(true);
    const t = setTimeout(() => {
      setDots(false);
      setShown((s) => s + 1);
    }, 700 + Math.min(1400, msgs.current[shown].text.length * 12));
    return () => clearTimeout(t);
  }, [typing, shown, messages.length]);
  const fired = useRef(false);
  useEffect(() => {
    if (!typing && !fired.current) {
      fired.current = true;
      done.current?.();
    }
  }, [typing]);

  const visible = messages.slice(0, count);
  const pending = typing && dots && shown < messages.length ? messages[shown] : null;

  const body = (() => {
    switch (app) {
      case 'whatsapp':
        return (
          <div className="mx-auto flex h-full w-[min(78%,300px)] flex-col overflow-hidden rounded-[18px] border-[5px] border-[#111] bg-[#0b141a] shadow-2xl">
            <div className="flex items-center gap-2 bg-[#1f2c34] px-2.5 py-1.5">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-[#2a3942] text-[11px]">{'\u{1F465}'}</span>
              <div className="min-w-0 leading-tight">
                <div className="truncate text-[11px] font-semibold text-[#e9edef]">{title}</div>
                <div className="truncate text-[9px] text-[#8696a0]">{pending ? `${pending.who} is typing…` : (subtitle ?? 'tap for info')}</div>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-end gap-1.5 overflow-hidden p-2">
              {visible.map((m, i) => (
                <div key={i} className={`max-w-[86%] rounded-lg px-2 py-1 text-[11.5px] leading-snug text-[#e9edef] ${m.me ? 'self-end bg-[#005c4b]' : 'self-start bg-[#1f2c34]'}`}>
                  {!m.me && <div className="text-[9.5px] font-semibold" style={{ color: m.color ?? '#53bdeb' }}>{m.who}</div>}
                  {m.text}
                </div>
              ))}
              {pending && (
                <div className="self-start rounded-lg bg-[#1f2c34] px-2 text-[#8696a0]">
                  <TypingDots />
                </div>
              )}
            </div>
          </div>
        );
      case 'email':
        return (
          <div className="mx-auto flex h-full w-[min(94%,520px)] flex-col overflow-hidden rounded-lg border border-white/10 bg-[#f4f1ea] text-[#1f2328] shadow-2xl">
            <div className="flex items-center gap-1.5 bg-[#1f3a5f] px-2.5 py-1 text-[10px] font-semibold text-white">
              <span className="h-2 w-2 rounded-full bg-[#ff6b5a]" />
              <span className="h-2 w-2 rounded-full bg-[#ffcc4d]" />
              <span className="ml-1 truncate">{subtitle ?? 'Inbox'}</span>
            </div>
            <div className="border-b border-black/10 px-3 py-1.5">
              <div className="truncate text-[12px] font-bold">{title}</div>
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-hidden px-3 py-2">
              {visible.map((m, i) => (
                <div key={i} className="flex gap-2">
                  <Avatar look={m.look} size={22} round />
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-bold">{m.who}</div>
                    <p className="text-[11.5px] leading-snug text-[#3a3f46]" style={{ fontFamily: 'Georgia, serif' }}>
                      {m.text}
                    </p>
                  </div>
                </div>
              ))}
              {pending && <div className="text-[10px] text-[#6b7280] italic">Composing…</div>}
            </div>
          </div>
        );
      case 'ticket':
        return (
          <div className="mx-auto flex h-full w-[min(94%,520px)] flex-col overflow-hidden rounded-lg border border-white/10 bg-[#1d2125] text-[#c7d1db] shadow-2xl">
            <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-1.5">
              <span className="rounded bg-[#0c66e4] px-1.5 py-0.5 text-[9px] font-bold text-white">{subtitle ?? 'TICKET'}</span>
              <span className="truncate text-[11.5px] font-semibold text-white">{title}</span>
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-hidden px-2.5 py-2">
              {visible.map((m, i) => (
                <div key={i} className="flex gap-2">
                  <Avatar look={m.look} size={22} round />
                  <div className="min-w-0 rounded-md bg-white/[0.04] px-2 py-1">
                    <div className="text-[10px] font-bold text-white">{m.who}</div>
                    <p className="text-[11.5px] leading-snug">{m.text}</p>
                  </div>
                </div>
              ))}
              {pending && (
                <div className="text-[#8c9bab]">
                  <TypingDots />
                </div>
              )}
            </div>
          </div>
        );
      case 'slack':
      default:
        return (
          <div className="mx-auto flex h-full w-[min(96%,560px)] overflow-hidden rounded-lg border border-white/10 bg-[#1a1d21] text-[#d1d2d3] shadow-2xl">
            <div className="hidden w-[24%] shrink-0 flex-col gap-1 bg-[#3f0e40] p-2 text-[9.5px] text-[#cfc3cf] sm:flex">
              <div className="mb-1 truncate text-[10.5px] font-bold text-white">Infinite Loop</div>
              {['# general', '# team-backend', '# incidents', '# random'].map((c) => (
                <div key={c} className={`truncate rounded px-1 ${c.includes(title.replace(/^#\s*/, '')) ? 'bg-[#1164a3] text-white' : ''}`}>
                  {c}
                </div>
              ))}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="truncate border-b border-white/10 px-2.5 py-1.5 text-[11.5px] font-bold text-white">{title}</div>
              <div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden px-2.5 py-2">
                {visible.map((m, i) => (
                  <div key={i} className="flex gap-2">
                    <Avatar look={m.look} size={24} />
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-bold text-white">
                        {m.who} <span className="font-normal text-[#9a9b9d]">{['9:41 PM', '9:42 PM', '9:44 PM', '9:45 PM'][i % 4]}</span>
                      </div>
                      <p className="text-[11.5px] leading-snug">{m.text}</p>
                    </div>
                  </div>
                ))}
                {pending && (
                  <div className="text-[10px] text-[#9a9b9d]">
                    <b className="text-[#d1d2d3]">{pending.who}</b> is typing <TypingDots />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
    }
  })();

  return (
    <div className={`panel flex flex-col ${className}`} style={{ aspectRatio: ratio }}>
      <div className="panel-art" style={{ filter: 'saturate(0.4) brightness(0.45) blur(1.5px)' }}>
        <SceneArt kind={backdrop} opts={opts} />
      </div>
      <div className="relative z-[3] flex flex-1 flex-col gap-2 p-2.5">
        {caption && <div className="caption relative self-start">{caption}</div>}
        <div className="min-h-[150px] flex-1">{body}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ *
 * Strip: panels revealed one after another, like turning a page
 * ------------------------------------------------------------------ */

export interface StripItem {
  key: string;
  /** 'pair' is a half that stays a half on phones. */
  span?: 'full' | 'half' | 'pair' | 'third' | 'two-thirds';
  render: (pace: { typing: boolean; onDone: () => void }) => React.ReactNode;
}

const SPAN: Record<NonNullable<StripItem['span']>, string> = {
  full: 'col-span-6',
  half: 'col-span-6 sm:col-span-3',
  pair: 'col-span-3',
  third: 'col-span-6 sm:col-span-2',
  'two-thirds': 'col-span-6 sm:col-span-4',
};

export const ComicStrip: React.FC<{ items: StripItem[]; skip?: boolean; onDone?: () => void; className?: string }> = ({ items, skip, onDone, className = '' }) => {
  const [shown, setShown] = useState(1);
  const [finished, setFinished] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  // A beat between panels, then the next one lands.
  useEffect(() => {
    if (skip || finished < shown) return;
    if (shown >= items.length) {
      done.current?.();
      return;
    }
    const t = setTimeout(() => setShown((s) => Math.max(s, finished + 1)), 450);
    return () => clearTimeout(t);
  }, [finished, shown, items.length, skip]);

  useEffect(() => {
    if (skip) done.current?.();
  }, [skip]);

  const visible = skip ? items.length : shown;
  return (
    <div className={`comic-page grid grid-cols-6 gap-[6px] ${className}`}>
      {items.slice(0, visible).map((it, i) => (
        <div key={it.key} className={`panel-in ${SPAN[it.span ?? 'full']}`}>
          {it.render({
            typing: !skip && i === visible - 1 && finished <= i,
            onDone: () => setFinished((f) => Math.max(f, i + 1)),
          })}
        </div>
      ))}
    </div>
  );
};

/** A graphic-novel chapter title: part, chapter number, title and place. */
export const ChapterCard: React.FC<{ part: string; chapter: number; title: string; place?: string; className?: string }> = ({ part, chapter, title, place, className = '' }) => (
  <div className={`chapter-card panel flex flex-col items-center justify-center gap-1 px-4 py-5 ${className}`} style={{ background: '#050506' }}>
    <div className="text-[10px] tracking-[0.42em] text-[#ece3c8]/60 uppercase">{part}</div>
    <div className="mt-1 text-[11px] tracking-[0.3em] text-[#ece3c8]/80 uppercase italic">Chapter {chapter}</div>
    <h2 className="text-2xl leading-tight text-[#f3ead2] md:text-[28px]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
      {title}
    </h2>
    {place && <div className="mt-1 text-[11px] text-[#ece3c8]/60" style={{ fontFamily: '"Courier Prime", "Courier New", monospace' }}>{place}</div>}
  </div>
);
