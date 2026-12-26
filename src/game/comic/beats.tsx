import React, { useEffect, useRef, useState } from 'react';
import type { CastId, StoryCue } from '../types';
import { CAST } from '../data/cast';
import { FIRST_LINES, type Beat, type Cast, type Say, type Who } from '../data/stories';
import { CAST_LOOKS, SACHIN_LOOK, strangerLook } from './people';
import type { Look } from './Bust';
import { Avatar, ChatPanel, Panel, type Actor, type Lettering, type StripItem } from './Panel';
import { SceneArt } from './scenes';
import { TermText, TermWindow } from './Terminal';
import { Hold } from './stories';

/* ------------------------------------------------------------------ *
 * Who is in it, and what was said
 * ------------------------------------------------------------------ */

type Fill = (text: string) => string;

/** “Raincheck? I’m already in pyjamas.” It is 6 PM. → what she wrote, and what the narrator thinks of it. */
const splitLine = (line = ''): { said: string; aside: string } => {
  const m = line.match(/“([^”]+)”\s*([\s\S]*)/);
  return m ? { said: m[1], aside: m[2] } : { said: line, aside: line };
};

/** Puts the people and the words of this particular evening into a story. */
export const fillFor = (cue: StoryCue): Fill => {
  const her = CAST[cue.who ?? 'match'];
  const { said, aside } = splitLine(cue.line);
  const tokens: Record<string, string> = { '{her}': her.name, '{first}': FIRST_LINES[her.id] ?? 'You look exactly like your photos. That almost never happens.', '{no}': said, '{aside}': aside, '{line}': cue.line ?? '' };
  return (text) => text.replace(/\{(her|first|no|aside|line)\}/g, (t) => tokens[t]).trim();
};

const lookOf = (who: Who | string, cue: StoryCue): Look | undefined =>
  who === 'me' ? SACHIN_LOOK : who === 'her' ? CAST_LOOKS[cue.who ?? 'match'] : who === 'rival' ? strangerLook(cue.id) : CAST_LOOKS[who as CastId];

const nameOf = (who: Who | string, cue: StoryCue): string => (who === 'me' ? 'Sachin' : who === 'her' ? CAST[cue.who ?? 'match'].name : (CAST[who as CastId]?.name ?? who));

const actorsOf = (cast: Cast[] | undefined, cue: StoryCue): Actor[] =>
  (cast ?? []).map(({ who, face, ...rest }) => ({ look: lookOf(who, cue) ?? SACHIN_LOOK, expression: face, ...rest }));

const letteringOf = (say: Say[] | undefined, fill: Fill): Lettering[] =>
  (say ?? [])
    .map((s): Lettering =>
      'cap' in s ? { kind: 'caption', text: fill(s.cap), dark: s.dark, at: s.bottom ? 'bottom' : 'top' } : { kind: 'balloon', text: fill(s.text), from: s.from, style: s.style },
    )
    .filter((l) => l.text);

/* ------------------------------------------------------------------ *
 * The memes
 * ------------------------------------------------------------------ */

interface Pace {
  typing: boolean;
  onDone: () => void;
}

/** Lines that land one by one; everything at once when skipped. */
const useLines = (count: number, { typing, onDone }: Pace, ms = 520) => {
  const [shown, setShown] = useState(typing ? 1 : count);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  const at = typing ? shown : count;
  useEffect(() => {
    if (at >= count) {
      const t = setTimeout(() => done.current(), typing ? 500 : 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setShown((s) => s + 1), ms);
    return () => clearTimeout(t);
  }, [at, count, ms, typing]);
  return at;
};

/** Blurred room behind a phone, a post or a terminal. */
const Backdrop: React.FC<{ scene: React.ComponentProps<typeof SceneArt>['kind'] }> = ({ scene }) => (
  <div className="panel-art" style={{ filter: 'saturate(0.45) brightness(0.42) blur(1.5px)' }}>
    <SceneArt kind={scene} />
  </div>
);

type BeatOf<K extends Beat['kind']> = Extract<Beat, { kind: K }>;

const Poster: React.FC<{ beat: BeatOf<'poster'>; cue: StoryCue; fill: Fill } & Pace> = ({ beat, cue, fill, ...pace }) => (
  <Hold {...pace} ms={1300}>
    <figure className="panel flex flex-col items-center bg-black px-5 pt-5 pb-4 text-center" style={{ background: '#000' }}>
      <div className="w-full max-w-[460px] border border-[#ece3c8]/60 p-1">
        <Panel scene={beat.scene} actors={actorsOf(beat.cast, cue)} rain={beat.rain} ratio="16 / 9" />
      </div>
      <figcaption>
        <div className="mt-3 pl-[0.3em] text-[24px] tracking-[0.3em] text-[#f3ead2] uppercase sm:text-[30px]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          {fill(beat.word)}
        </div>
        <p className="mt-1 text-[13px] leading-snug text-[#ece3c8]/80" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          {fill(beat.text)}
        </p>
      </figcaption>
    </figure>
  </Hold>
);

const News: React.FC<{ beat: BeatOf<'news'>; cue: StoryCue; fill: Fill } & Pace> = ({ beat, cue, fill, ...pace }) => (
  <Hold {...pace} ms={1500}>
    <div className="news-panel">
      <Panel scene={beat.scene} actors={actorsOf(beat.cast, cue)} rain={beat.rain} ratio="16 / 10">
        <div className="absolute top-2.5 left-2.5 z-[4] flex items-center gap-1.5 text-[11px] font-black text-white">
          <span className="flex items-center gap-1 bg-[#c4161c] px-1.5 py-0.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> LIVE
          </span>
          <span className="bg-black/70 px-1.5 py-0.5 tracking-wide">NEWS 25×8</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-[4]">
          <span className="font-comic ml-2.5 inline-block bg-[#c4161c] px-2 py-0.5 text-[13px] font-extrabold tracking-[0.12em] text-white">BREAKING</span>
          <div className="border-t-2 border-[#c4161c] bg-[#f4f1ea] px-2.5 py-1.5 text-[#101114]">
            <div className="font-comic text-[21px] leading-[1.05] font-extrabold uppercase sm:text-[28px]">{fill(beat.headline)}</div>
            <div className="mt-0.5 text-[12px] leading-snug font-semibold text-[#3a3f46]">{fill(beat.sub)}</div>
          </div>
          <div className="overflow-hidden bg-[#101a33] py-1 text-[11.5px] font-semibold whitespace-nowrap text-white">
            <span className="news-ticker">{fill(beat.ticker)}  •  {fill(beat.ticker)}</span>
          </div>
        </div>
      </Panel>
    </div>
  </Hold>
);

const TerminalPanel: React.FC<{ beat: BeatOf<'terminal'>; fill: Fill } & Pace> = ({ beat, fill, ...pace }) => {
  const at = useLines(beat.lines.length, pace);
  const cap = beat.cap && fill(beat.cap);
  return (
    <div className="panel flex flex-col justify-center gap-3 p-3 sm:px-8 sm:py-6">
      <Backdrop scene={beat.scene} />
      {cap && <div className="caption self-start">{cap}</div>}
      <TermWindow title="sachin@pg-room: ~/feelings" className="relative z-[3]">
        {beat.lines.map((l, i) => (
          <div key={i} style={{ visibility: i < at ? undefined : 'hidden' }}>
            <TermText line={{ ...l, text: fill(l.text) }} />
          </div>
        ))}
      </TermWindow>
    </div>
  );
};

const Post: React.FC<{ beat: BeatOf<'post'>; cue: StoryCue; fill: Fill } & Pace> = ({ beat, cue, fill, ...pace }) => {
  // The post is there at once; the comments drop in one at a time.
  const at = useLines(beat.comments.length + 1, pace, 900) - 1;
  return (
    <div className="panel p-3 sm:px-8 sm:py-5">
      <Backdrop scene={beat.scene} />
      <div className="relative z-[3] mx-auto max-w-[480px] rounded-lg bg-[#fbfaf7] p-3 text-[#1f2328] shadow-2xl">
        <div className="flex items-center gap-2">
          <Avatar look={SACHIN_LOOK} size={38} round expression="smile" />
          <div className="min-w-0 leading-tight">
            <div className="text-[13px] font-bold">Sachin</div>
            <div className="truncate text-[11px] text-[#5b626b]">Java Developer | Storyteller | Ex-Topper | Open to work</div>
          </div>
        </div>
        <div className="mt-2 space-y-1.5 text-[13px] leading-snug">
          {beat.text.map((t) => (
            <p key={t}>{fill(t)}</p>
          ))}
        </div>
        <div className="mt-2.5 border-t border-black/10 pt-1.5 text-[11.5px] text-[#5b626b]">👍 😢 💡 {fill(beat.likes)}</div>
        <ul className="mt-2 space-y-1.5">
          {beat.comments.map((c, i) => (
            <li key={i} className="flex gap-2 transition-opacity duration-300" style={{ opacity: i < at ? 1 : 0 }}>
              <Avatar look={lookOf(c.who, cue)} size={26} round expression="smirk" />
              <div className="min-w-0 rounded-lg bg-[#ecebe5] px-2 py-1">
                <div className="text-[11px] font-bold">{nameOf(c.who, cue)}</div>
                <div className="text-[12px] leading-snug">{fill(c.text)}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */

const drawBeat = (beat: Beat, cue: StoryCue, fill: Fill, pace: Pace): React.ReactNode => {
  switch (beat.kind) {
    case 'panel':
      return (
        <Panel
          {...pace}
          scene={beat.scene}
          opts={beat.opts}
          actors={actorsOf(beat.cast, cue)}
          lettering={letteringOf(beat.say, fill)}
          rain={beat.rain}
          weather={beat.weather}
          sfx={beat.sfx}
          ratio={beat.ratio ?? (beat.span === 'half' ? (beat.tag ? '1 / 1' : '5 / 4') : '16 / 9')}
          // A long caption along the bottom would cover chins on a phone; a square panel has the room.
          className={beat.cast?.length && beat.say?.some((s) => 'cap' in s && s.bottom && s.cap.length > 28) ? 'panel-crowded' : ''}
        >
          {beat.tag && <span className="panel-tag font-comic">{beat.tag}</span>}
        </Panel>
      );
    case 'chat':
      return (
        <ChatPanel
          {...pace}
          app={beat.app}
          title={fill(beat.title)}
          subtitle={beat.subtitle && fill(beat.subtitle)}
          backdrop={beat.scene}
          caption={beat.cap && fill(beat.cap)}
          // A height, not a shape: on a phone 16:9 is too low for a chat.
          ratio="auto"
          className="h-[264px] sm:h-[350px]"
          messages={beat.lines.map((l) => ({ who: nameOf(l.who, cue), look: lookOf(l.who, cue), text: fill(l.text), me: l.who === 'me' }))}
        />
      );
    case 'poster':
      return <Poster {...pace} beat={beat} cue={cue} fill={fill} />;
    case 'news':
      return <News {...pace} beat={beat} cue={cue} fill={fill} />;
    case 'terminal':
      return <TerminalPanel {...pace} beat={beat} fill={fill} />;
    case 'post':
      return <Post {...pace} beat={beat} cue={cue} fill={fill} />;
  }
};

/** A story's beats as comic-strip items. Halves with a tag and no words sit side by side on phones too. */
export const beatStrip = (beats: Beat[], cue: StoryCue, prefix: string): StripItem[] => {
  const fill = fillFor(cue);
  return beats.map((beat, i) => ({
    key: `${prefix}-${i}`,
    span: beat.kind === 'panel' && beat.span === 'half' ? (beat.tag ? 'pair' : 'half') : 'full',
    render: (pace) => drawBeat(beat, cue, fill, pace),
  }));
};
