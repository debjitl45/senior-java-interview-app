import React, { useEffect, useState } from 'react';
import { BookOpen, Bug, Building2, ChevronRight, Clapperboard, Crosshair, Flame, HeartPulse, Layers, ListChecks, MessageCircleQuestion, Mic, Music, Trophy, Users, type LucideIcon } from 'lucide-react';
import './menu.css';
import { useApp } from '../../context/AppContext';
import { CATEGORIES, CODE_DEFECTS } from '../../data/questions';
import { COMPANY_PREP } from '../../data/companies';
import { COMPANY_IDS } from '../../game/data/companies';
import { SCENARIOS } from '../../game/data/scenarios';
import { ENDING_IDS } from '../../game/data/endings';
import { SEASON_WEEKS } from '../../game/engine';
import { peekSave } from '../../game/useGame';
import { setThemeOn, useThemeOn } from '../intro/theme';
import { CampaignArt, TrainingArt } from './MenuArt';

type Mode = 'campaign' | 'training';

interface Props {
  /** False while something sits on top (the game), so the menu ignores the keyboard. */
  active: boolean;
  onCampaign: () => void;
  onTraining: (tab?: string) => void;
}

const QUICK: { tab: string; label: string; icon: LucideIcon; wide?: boolean }[] = [
  { tab: 'ananya', label: 'Mock with Ananya', wide: true, icon: MessageCircleQuestion },
  { tab: 'companies', label: 'By company', icon: Building2 },
  { tab: 'interview', label: 'Mock interview', icon: Mic },
  { tab: 'flashcards', label: 'Flashcards', icon: Layers },
  { tab: 'defects', label: 'Spot the bug', icon: Bug },
  { tab: 'library', label: 'Question library', icon: BookOpen },
  { tab: 'dsa', label: 'DSA sheets', icon: ListChecks },
];

export const MainMenu: React.FC<Props> = ({ active, onCampaign, onTraining }) => {
  const { stats } = useApp();
  const save = peekSave();
  const themeOn = useThemeOn();
  const [focus, setFocus] = useState<Mode>('campaign');

  const modes: Record<
    Mode,
    {
      label: string;
      accent: string;
      tag: string;
      name: string;
      pitch: string;
      expect: { icon: LucideIcon; text: string }[];
      status: string;
      cta: string;
      go: () => void;
    }
  > = {
    campaign: {
      label: 'Campaign',
      accent: '#f5c542',
      tag: 'Story mode · Season 02',
      name: 'Sachin’s Job Hunt',
      pitch: `A ${SEASON_WEEKS}-week career story. Interview at ${COMPANY_IDS.length} companies, survive office politics, and live with the consequences.`,
      expect: [
        { icon: HeartPulse, text: 'KBC-style interviews with panels that push back: long silences, “are you sure?”, a heart rate that climbs' },
        { icon: Clapperboard, text: `${SCENARIOS.length} office dilemmas told as noir comics — conflict, politics, romance, POSH, WFO` },
        { icon: Users, text: `Stats, perks and ${ENDING_IDS.length} endings. Your choices decide who Sachin becomes` },
        { icon: Trophy, text: 'Sessions of 10–20 minutes · progress saves automatically' },
      ],
      status: save ? (save.finished ? 'Season complete · see how it ended' : `Saved game · Week ${Math.min(save.week, SEASON_WEEKS)} · Level ${save.level}`) : 'No save yet · a new season awaits',
      cta: save && !save.finished ? 'Continue campaign' : 'Start campaign',
      go: onCampaign,
    },
    training: {
      label: 'Training',
      accent: '#22d3ee',
      tag: 'Practice mode · just reps',
      name: 'JavaMaster Boot Camp',
      pitch: 'Drill the real interview: questions sorted by company, a mock with Ananya, flashcards and bug hunts.',
      expect: [
        { icon: BookOpen, text: `${stats.total} questions across ${CATEGORIES.length} domains, from core Java and SQL to production incidents` },
        { icon: Building2, text: `Study plans for ${COMPANY_PREP.length} interviews, from Google and Uber to Oracle and TCS` },
        { icon: Mic, text: 'Mock interviews with Ananya, who asks follow-ups, or on your own with flip cards' },
        { icon: Crosshair, text: `Flashcards, ${CODE_DEFECTS.length} spot-the-bug snippets and links to the best DSA sheets` },
        { icon: Flame, text: 'XP, levels, streaks and badges that track your readiness' },
      ],
      status: `Level ${stats.level} · ${stats.rank.name} · ${stats.mastered}/${stats.total} mastered · ${stats.streak}-day streak`,
      cta: 'Enter training',
      go: () => onTraining(),
    },
  };
  const m = modes[focus];
  const order: Mode[] = ['campaign', 'training'];

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        setFocus((f) => (f === 'campaign' ? 'training' : 'campaign'));
      } else if (k === 'enter' && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') {
        modes[focus].go();
      } else if (k === '1' || k === 'c') {
        setFocus('campaign');
      } else if (k === '2' || k === 't') {
        setFocus('training');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <main className="cod cod-root" aria-label="Main menu" style={{ ['--cod-accent' as string]: m.accent }}>
      {/* Backdrops crossfade with the focused mode */}
      <div className="cod-art" style={{ opacity: focus === 'campaign' ? 1 : 0 }} aria-hidden>
        <div className="cod-art-inner">
          <CampaignArt />
        </div>
        <div className="cod-rain" />
      </div>
      <div className="cod-art" style={{ opacity: focus === 'training' ? 1 : 0 }} aria-hidden>
        <div className="cod-art-inner">
          <TrainingArt />
        </div>
        <div className="cod-sweep" />
      </div>
      <div className="cod-shade" />
      <div className="cod-scan" />

      <div className="pt-safe pb-safe relative z-10 mx-auto flex h-full max-w-7xl flex-col overflow-y-auto px-4 py-4 md:px-10 md:py-8">
        {/* Top bar */}
        <header className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[13px] font-semibold tracking-[0.42em] text-white/55 uppercase">Season 02</div>
            <h1 className="text-[34px] leading-none font-extrabold tracking-[0.06em] text-white uppercase md:text-[54px]">
              Java<span style={{ color: m.accent }}>Master</span>
            </h1>
            <div className="mt-1 text-[14px] font-semibold tracking-[0.3em] text-white/60 uppercase md:text-[16px]">Modern Interviewfare</div>
          </div>
          <div className="flex shrink-0 items-start gap-2">
            <button
              onClick={() => setThemeOn(!themeOn)}
              aria-pressed={themeOn}
              aria-label="Theme music on the loading screen"
              title={`Theme music on the loading screen: ${themeOn ? 'on' : 'off'}`}
              className="flex items-center gap-2 border border-white/15 bg-black/40 px-3 py-2 text-[13px] font-bold tracking-[0.12em] uppercase transition-colors hover:border-white/40"
            >
              <Music className={`h-4 w-4 ${themeOn ? '' : 'opacity-50'}`} style={{ color: themeOn ? m.accent : undefined }} />
              <span className={themeOn ? 'text-white' : 'text-white/50'}>{themeOn ? 'On' : 'Off'}</span>
            </button>
            <div className="cod-frame hidden min-w-[220px] px-4 py-3 sm:block">
              <div className="text-[11px] font-bold tracking-[0.3em] text-white/50 uppercase">Operator</div>
              <div className="mt-0.5 flex items-center gap-2 text-[20px] leading-none font-bold text-white">
                <span aria-hidden>{stats.rank.emoji}</span> {stats.rank.name}
              </div>
              <div className="mt-2 flex items-center justify-between text-[12px] font-semibold text-white/60">
                <span>Lv {stats.level}</span>
                <span>{stats.xp.toLocaleString()} XP</span>
              </div>
              <div className="mt-1 h-1.5 bg-white/10">
                <div className="h-full" style={{ width: `${Math.round(stats.levelProgress * 100)}%`, background: m.accent }} />
              </div>
            </div>
          </div>
        </header>

        <div className="mt-6 grid flex-1 grid-cols-1 gap-6 md:mt-10 md:grid-cols-[minmax(260px,380px)_minmax(0,1fr)] md:items-start md:gap-10">
          {/* Modes */}
          <nav aria-label="Game modes" className="space-y-1">
            {order.map((id, i) => {
              const on = focus === id;
              return (
                <button
                  key={id}
                  className="cod-item"
                  data-on={on}
                  aria-current={on ? 'true' : undefined}
                  onMouseEnter={() => setFocus(id)}
                  onFocus={() => setFocus(id)}
                  onClick={() => (on ? modes[id].go() : setFocus(id))}
                >
                  <span className="w-5 text-[13px] font-bold text-white/40 tabular">{i + 1}</span>
                  <span className="flex-1">
                    <span className="block text-[40px] leading-[0.95] font-extrabold tracking-[0.04em] uppercase md:text-[52px]">{modes[id].label}</span>
                    <span className="block text-[13px] font-semibold tracking-[0.2em] uppercase opacity-70">{modes[id].tag}</span>
                  </span>
                  {on && <ChevronRight className="h-7 w-7" style={{ color: m.accent }} />}
                </button>
              );
            })}

            {focus === 'training' && (
              <div className="cod-enter pt-4 pl-5">
                <div className="mb-2 text-[12px] font-bold tracking-[0.3em] text-white/45 uppercase">Quick deploy</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK.map((q) => {
                    const Icon = q.icon;
                    return (
                      <button
                        key={q.tab}
                        onClick={() => onTraining(q.tab)}
                        className={`flex items-center gap-2 border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-[15px] font-semibold tracking-wide text-white/80 uppercase transition-colors hover:border-cyan-300/60 hover:text-white ${q.wide ? 'col-span-2' : ''}`}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-cyan-300" /> {q.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </nav>

          {/* Intel on the focused mode */}
          {/* On phones the button sits right under the pitch; on wider screens it closes the panel. */}
          <section key={focus} className="cod-enter cod-frame flex flex-col p-5 md:p-7" aria-live="polite">
            <div className="text-[13px] font-bold tracking-[0.32em] uppercase" style={{ color: m.accent }}>
              {m.tag}
            </div>
            <h2 className="mt-1 text-[34px] leading-none font-extrabold tracking-[0.02em] text-white md:text-[46px]">{m.name}</h2>
            <p className="mt-3 max-w-2xl cod-body text-[14.5px] leading-relaxed text-white/75">{m.pitch}</p>

            <div className="order-2 mt-5 text-[13px] font-bold tracking-[0.3em] text-white/50 uppercase">What to expect</div>
            <ul className="order-2 mt-2 grid grid-cols-1 gap-2.5 lg:grid-cols-2">
              {m.expect.map((x) => {
                const Icon = x.icon;
                return (
                  <li key={x.text} className="flex gap-3 border-l-2 border-white/10 py-1 pl-3">
                    <Icon className="mt-0.5 h-4.5 w-4.5 shrink-0" style={{ color: m.accent }} />
                    <span className="cod-body text-[13px] leading-snug text-white/80">{x.text}</span>
                  </li>
                );
              })}
            </ul>

            <div className="order-1 mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between md:order-3 md:mt-6">
              <div className="cod-body text-[12.5px] text-white/55">{m.status}</div>
              <button
                onClick={m.go}
                className="cod-cta px-7 py-3 text-[20px] font-extrabold tracking-[0.12em] text-[#0b0b0d] uppercase transition-[filter] hover:brightness-110"
                style={{ background: m.accent }}
              >
                {m.cta} ▸
              </button>
            </div>
          </section>
        </div>

        <footer className="mt-6 hidden items-center justify-between text-[13px] font-semibold tracking-[0.18em] text-white/45 uppercase md:flex">
          <span className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="cod-key">↑</span>
              <span className="cod-key">↓</span> Navigate
            </span>
            <span className="flex items-center gap-1.5">
              <span className="cod-key">Enter</span> Select
            </span>
          </span>
          <span>Pick a mode · switch anytime from the menu</span>
        </footer>
      </div>
    </main>
  );
};
