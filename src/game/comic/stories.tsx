import React, { useEffect, useRef } from 'react';
import type { CastId, DecisionRecord, Scenario } from '../types';
import { CAST } from '../data/cast';
import { OUTSIDE } from '../data/places';
import { ChapterCard, ChatPanel, Panel, type Actor, type ChatApp, type ChatMessage, type Lettering, type StripItem } from './Panel';
import { CAST_LOOKS, SACHIN_LOOK } from './people';
import { roomNumber, type SceneKind } from './scenes';
import { chapterTitle, decisionFace, deliveryOf, isLate, partFor, setLabel, outcomeFace, speakerFace, stagingFor, toneFace } from './direction';

/** A static strip item (title cards): holds for a beat while typing, then hands over. */
export const Hold: React.FC<{ typing: boolean; onDone: () => void; ms?: number; children: React.ReactNode }> = ({ typing, onDone, ms = 900, children }) => {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    if (!typing) {
      done.current();
      return;
    }
    const t = setTimeout(() => done.current(), ms);
    return () => clearTimeout(t);
  }, [typing, ms]);
  return <>{children}</>;
};

/** Call scenes keep the backdrop's own shape so the video tile lines up with the painted one. */
const CALL_RATIO = '16 / 10';

const other = (side: 'left' | 'right'): 'left' | 'right' => (side === 'left' ? 'right' : 'left');

const chatTitle = (s: Scenario, app: ChatApp): string => {
  const head = s.location.split('·')[0].trim();
  if (app === 'whatsapp') return /college/i.test(head) ? 'College Gang \u{1F393}' : 'Backend Squad \u{1F680}';
  if (app === 'slack') {
    if (head.startsWith('#')) return head;
    // One sender reads as their DM; several senders as the DM list.
    const senders = new Set(s.dialogue.map((d) => d.who));
    return senders.size > 1 ? 'Direct messages' : CAST[s.dialogue[0]?.who ?? 'rakesh'].name;
  }
  return head;
};

const message = (who: CastId, text: string): ChatMessage => ({ who: CAST[who].name, look: CAST_LOOKS[who], text, color: CAST[who].color });

/* ------------------------------------------------------------------ *
 * A scenario as a comic page
 * ------------------------------------------------------------------ */

/** Stories in the shared parts of the office open on the city outside. */
const OPENS_OUTSIDE: SceneKind[] = ['office', 'conference', 'stage', 'cafeteria'];

export const scenarioStrip = (s: Scenario, chapter: number, week: number): StripItem[] => {
  const staging = stagingFor(s.location);
  const opts = { label: setLabel(s.location, staging.scene), seed: s.id, late: isLate(s.location) };
  const onScreen = staging.chat === 'whatsapp' || staging.chat === 'slack';
  const cast = [...new Set(s.dialogue.map((d) => d.who))];
  const items: StripItem[] = [
    {
      key: 'title',
      render: (p) => (
        <Hold {...p}>
          <ChapterCard part={partFor(week)} chapter={chapter} title={chapterTitle(s.codename)} place={s.location} />
        </Hold>
      ),
    },
  ];

  if (OPENS_OUTSIDE.includes(staging.scene) && s.category !== 'posh') {
    items.push({
      key: 'outside',
      render: (p) => <Panel {...p} scene="outside" opts={opts} ratio="21 / 7" lettering={[{ kind: 'caption', text: OUTSIDE[roomNumber('outside', opts) - 1].line, at: 'bottom', dark: true }]} />,
    });
  }

  // Establishing shot: the room, or Sachin lit by whatever screen it's happening on.
  const establishing: Actor[] =
    staging.scene === 'call'
      ? [{ look: SACHIN_LOOK, expression: 'worried', side: 'tile', name: 'You' }]
      : staging.chat
        ? [{ look: SACHIN_LOOK, expression: 'worried', side: 'right', size: 0.84 }]
        : [{ look: SACHIN_LOOK, side: 'left', back: true, size: 0.8 }];
  items.push({
    key: 'establishing',
    render: (p) => (
      <Panel
        {...p}
        scene={staging.scene}
        opts={{ ...opts, names: cast.map((c) => CAST[c].name) }}
        ratio={staging.scene === 'call' ? CALL_RATIO : '21 / 9'}
        actors={establishing}
        lettering={[{ kind: 'caption', text: s.briefing }]}
      />
    ),
  });

  if (onScreen) {
    const app = staging.chat!;
    items.push({
      key: 'chat',
      render: (p) => <ChatPanel {...p} app={app} title={chatTitle(s, app)} messages={s.dialogue.map((d) => message(d.who, deliveryOf(d.line).text))} backdrop={staging.scene} opts={opts} ratio="16 / 9" />,
    });
  } else {
    s.dialogue.forEach((d, i) => {
      const line = deliveryOf(d.line);
      const n = s.dialogue.length;
      const span: StripItem['span'] = n === 1 || (n % 2 === 1 && i === n - 1) ? 'full' : 'half';
      const ratio = span === 'full' ? '16 / 8' : '4 / 3';
      const face = d.face ?? speakerFace(d.who, line.text, d.aside);
      const extra: Lettering[] = line.direction ? [{ kind: 'caption', text: `(${line.direction})`, at: 'bottom' }] : [];

      if (line.app) {
        const app = line.app;
        const title =
          app === 'email' ? `Re: ${s.location.split('·')[0].trim()}` : app === 'slack' ? (/incident/i.test(line.marker ?? '') ? '# incidents' : '# team-backend') : 'Backend Squad \u{1F680}';
        items.push({
          key: `line${i}`,
          span,
          render: (p) => <ChatPanel {...p} app={app} title={title} messages={[message(d.who, line.text)]} backdrop={staging.scene} opts={opts} ratio={ratio} />,
        });
        return;
      }

      // Sam is always remote; so is anyone in a call scene.
      if (d.who === 'sam' || line.video || staging.scene === 'call') {
        items.push({
          key: `line${i}`,
          span,
          render: (p) => (
            <Panel
              {...p}
              scene="call"
              opts={{ label: opts.label ?? 'Video call', names: ['Sachin', ...cast.filter((c) => c !== d.who).map((c) => CAST[c].name)] }}
              ratio={CALL_RATIO}
              actors={[{ look: CAST_LOOKS[d.who], expression: face, side: 'tile', name: CAST[d.who].name }]}
              lettering={[{ kind: 'balloon', text: line.text, from: 'left', style: line.whisper ? 'whisper' : 'speech' }, ...extra]}
            />
          ),
        });
        return;
      }

      const side: 'left' | 'right' = i % 2 === 0 ? 'right' : 'left';
      items.push({
        key: `line${i}`,
        span,
        render: (p) => (
          <Panel
            {...p}
            scene={staging.scene}
            opts={opts}
            ratio={ratio}
            actors={[
              { look: CAST_LOOKS[d.who], expression: face, side, size: 0.86, dim: d.aside && !line.whisper },
              { look: SACHIN_LOOK, side: other(side), back: true, size: 0.7 },
            ]}
            lettering={[{ kind: 'balloon', text: line.text, from: side, style: line.whisper ? 'whisper' : 'speech' }, ...extra]}
          />
        ),
      });
    });
  }

  items.push({
    key: 'decision',
    render: (p) => (
      <Panel
        {...p}
        scene={staging.scene === 'call' ? 'home' : staging.scene}
        opts={opts}
        ratio="21 / 8"
        actors={[{ look: SACHIN_LOOK, expression: decisionFace[s.category], side: 'right', size: 0.96, sweat: s.category === 'posh' || s.category === 'politics' }]}
        lettering={[{ kind: 'caption', text: s.prompt, dark: true }]}
      />
    ),
  });
  return items;
};

/* ------------------------------------------------------------------ *
 * What happened next
 * ------------------------------------------------------------------ */

export const debriefStrip = (s: Scenario, entry: DecisionRecord): StripItem[] => {
  const staging = stagingFor(s.location);
  const scene = staging.scene === 'call' ? 'office' : staging.scene;
  const opts = { seed: s.id, late: isLate(s.location) };
  const choice = s.choices.find((c) => c.id === entry.choiceId) ?? null;
  const main = s.dialogue[0]?.who ?? 'rakesh';
  // “Deal.” Then tell Rakesh. — the spoken part goes in the balloon, the rest under it.
  const [, said, then] = choice?.text.match(/^[“"]([^”"]*)[”"]\s*([\s\S]*)$/) ?? [];
  const move: Lettering[] = !choice
    ? [{ kind: 'caption', text: 'Sachin froze. Ten seconds became thirty. The moment walked out of the room without him.' }]
    : said
      ? [{ kind: 'balloon', text: said, from: 'left' }, ...(then ? [{ kind: 'caption' as const, text: then, at: 'bottom' as const }] : [])]
      : [{ kind: 'caption', text: `${choice.tone}. ${choice.text}` }];

  return [
    {
      key: 'move',
      span: 'half',
      render: (p) => (
        <Panel
          {...p}
          scene={scene}
          opts={opts}
          ratio="4 / 3"
          actors={[{ look: SACHIN_LOOK, expression: choice ? toneFace[choice.tone] : 'cold', side: 'left', size: 0.88 }]}
          lettering={move}
        />
      ),
    },
    {
      key: 'outcome',
      span: 'half',
      render: (p) => (
        <Panel
          {...p}
          scene={scene}
          opts={opts}
          ratio="4 / 3"
          actors={[{ look: CAST_LOOKS[main], expression: outcomeFace(main, entry.verdict), side: 'right', size: 0.88 }]}
          lettering={[{ kind: 'caption', text: choice ? choice.outcome : s.timeout.outcome, at: 'bottom' }]}
        />
      ),
    },
  ];
};
