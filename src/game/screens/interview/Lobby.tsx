import React, { useMemo, useState } from 'react';
import { DoorOpen } from 'lucide-react';
import type { InterviewSession } from '../../types';
import { getCompany } from '../../data/companies';
import { placeOf } from '../../data/places';
import { ARRIVAL } from '../../data/pressure';
import { INCIDENTS } from '../../data/incidents';
import { WEATHER_LINES } from '../../data/weather';
import type { Beat } from '../../data/stories';
import { BUFF_META, HR_VETO, PASS_MARK, ROUND_LENGTH, bpm, formatPkg, levelMix, levelsFor } from '../../engine';
import { Btn, CompanyMark, useHotkeys } from '../../kit';
import type { GameActions } from '../../useGame';
import { Tappable } from '../../../components/ui';
import { Avatar, ComicStrip, Panel, type StripItem } from '../../comic/Panel';
import { beatStrip } from '../../comic/beats';
import { SACHIN_LOOK, personaLook } from '../../comic/people';
import type { SceneKind } from '../../comic/scenes';
import { NervesMeter } from './room';

const LIFELINE_LABEL = { fifty: '50:50', senior: 'Phone a senior', poll: 'LinkedIn poll', clarify: 'Clarify' } as const;

const OUTDOORS = new Set<SceneKind>(['outside', 'tapri', 'busstop', 'park', 'balcony', 'terrace']);

const seedOf = (s: string) => [...s].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);

export const Lobby: React.FC<{ session: InterviewSession; actions: GameActions }> = ({ session, actions }) => {
  const c = getCompany(session.company);
  const counts = session.lifelines.reduce<Record<string, number>>((acc, l) => ({ ...acc, [l]: (acc[l] ?? 0) + 1 }), {});
  const [skip, setSkip] = useState(false);
  const [told, setTold] = useState(false);

  const items = useMemo<StripItem[]>(() => {
    const seed = seedOf(session.mailId);
    const weather = session.weather ?? 'cloudy';
    const incident = INCIDENTS.find((x) => x.id === session.incident) ?? INCIDENTS[seed % INCIDENTS.length];
    const line = (all: string[]) => all[seed % all.length];
    // The captions and Sachin go wherever the company's sign isn't.
    const { where, sign } = placeOf(c.id);
    const at = sign[1] > 50 ? undefined : 'bottom';
    // The lobby has this company's name on the wall, and the street has today's weather.
    const beats = incident.beats.map((b): Beat => (b.kind !== 'panel' ? b : b.scene === 'reception' ? { ...b, opts: { company: c.id } } : OUTDOORS.has(b.scene) ? { ...b, weather } : b));
    return [
      {
        key: 'arrival',
        render: (p) => (
          <Panel
            {...p}
            scene="street"
            opts={{ company: c.id }}
            className="arrival-panel"
            weather={weather}
            ratio="16 / 9"
            actors={[{ look: SACHIN_LOOK, side: sign[0] < 48 ? 'right' : 'left', back: true, size: 0.7 }]}
            lettering={[
              { kind: 'caption', text: `${where}. ${line(WEATHER_LINES[weather])}`, at },
              { kind: 'caption', text: line(ARRIVAL[c.kind]), at },
            ]}
          />
        ),
      },
      ...beatStrip(beats, { id: session.mailId, effects: {} }, incident.id),
      {
        key: 'door',
        // Fills the row when the story before it left half of one.
        span: beats.filter((b) => b.kind === 'panel' && b.span === 'half').length % 2 ? 'half' : 'full',
        render: (p) => (
          <Panel
            {...p}
            scene="reception"
            opts={{ company: c.id }}
            ratio={beats.filter((b) => b.kind === 'panel' && b.span === 'half').length % 2 ? '4 / 3' : '16 / 9'}
            actors={[{ look: personaLook(c.interviewer), expression: 'cold', side: 'right', size: 0.9 }]}
            lettering={[
              { kind: 'balloon', text: incident.door, from: 'right' },
              { kind: 'caption', text: `Heart rate: ${bpm(session.nerves)} BPM. And climbing.`, at: 'bottom', dark: true },
            ]}
          />
        ),
      },
    ];
  }, [c, session.mailId, session.nerves, session.weather, session.incident]);

  useHotkeys((e) => {
    if (e.key !== 'Enter' || (e.target as HTMLElement | null)?.tagName === 'BUTTON') return;
    if (told) actions.beginTech();
    else setSkip(true);
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4 pb-10 md:p-7" data-accent={c.accent}>
      <div className="flex items-center gap-3">
        <CompanyMark id={c.id} size={36} />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Interview day</div>
          <div className="truncate text-[14px] font-bold text-white">{c.name}</div>
        </div>
        <NervesMeter nerves={session.nerves} />
      </div>

      <ComicStrip items={items} skip={skip} onDone={() => setTold(true)} />
      {!told && (
        <div className="text-right">
          <Tappable onClick={() => setSkip(true)} className="font-comic rounded-lg px-3 py-1.5 text-[13px] font-semibold tracking-wider text-[#ece3c8]/70 uppercase hover:text-[#ece3c8]">
            Skip ▸▸
          </Tappable>
        </div>
      )}

      <section className="card p-4">
        <div className="eyebrow mb-3">Today’s panel</div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { p: c.interviewer, r: 'Round 1 · Tech screen', d: 'Questions 1–5' },
            { p: c.barRaiser, r: 'Round 2 · Bar raiser', d: `Questions 6–${ROUND_LENGTH}` },
            { p: c.hr, r: 'Round 3 · HR & culture', d: `${session.hrIds.length} questions` },
          ].map(({ p, r, d }) => (
            <div key={r} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
              <div className="flex items-center gap-2.5">
                <Avatar look={personaLook(p)} size={44} expression="cold" />
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-bold text-white">{p.name}</div>
                  <div className="truncate text-[10.5px] text-[var(--dim)]">{p.title}</div>
                </div>
              </div>
              <div className="mt-2 text-[10.5px] font-bold text-[var(--a)]">{r}</div>
              <div className="text-[10.5px] text-[var(--dim)]">{d}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11.5px] text-[var(--muted)]">
          <strong className="text-white">Questions: {levelMix(levelsFor(c, session.buffs.includes('headhunted')))}.</strong> Get {PASS_MARK}/{ROUND_LENGTH} right in the technical rounds for an offer ({formatPkg(c, c.ctc[0])}–{formatPkg(c, c.ctc[1])}). Expect pressure: silences, “are you
          sure?”, interruptions. High nerves shorten the clock — take a breath when you need one. {HR_VETO} red flags with HR end it, whatever the score.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="card p-4">
          <div className="eyebrow mb-2">Walking in with</div>
          {session.buffs.length ? (
            <ul className="space-y-2">
              {session.buffs.map((b) => (
                <li key={b} className="flex gap-2 text-[12px]">
                  <span aria-hidden>{BUFF_META[b].emoji}</span>
                  <span>
                    <strong className={BUFF_META[b].good ? 'text-emerald-300' : 'text-rose-300'}>{BUFF_META[b].label}.</strong>{' '}
                    <span className="text-[var(--muted)]">{BUFF_META[b].desc}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12px] text-[var(--muted)]">No buffs, no debuffs. Just Sachin and his preparation.</p>
          )}
        </section>
        <section className="card p-4">
          <div className="eyebrow mb-2">Lifelines</div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(counts).map(([k, n]) => (
              <span key={k} className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-[11px] font-bold text-amber-200">
                {LIFELINE_LABEL[k as keyof typeof LIFELINE_LABEL]}
                {n > 1 ? ` ×${n}` : ''}
              </span>
            ))}
            <span className="rounded-full border border-sky-300/30 bg-sky-300/10 px-2.5 py-1 text-[11px] font-bold text-sky-200">Deep breath ×{session.breaths}</span>
          </div>
          <div className="eyebrow mt-4 mb-1">Panel impression</div>
          <p className="text-[12px] text-[var(--muted)]">
            Starts at <strong className="text-white">{session.impression}</strong>/100. Right answers and good HR answers raise it.
          </p>
        </section>
      </div>

      <Btn onClick={actions.beginTech} className="w-full py-4">
        <DoorOpen className="h-4 w-4" /> Walk into the interview room
      </Btn>
      <p className="text-center text-[11px] text-[var(--dim)]">Keys A–D pick an answer, Enter locks it.</p>
    </div>
  );
};
