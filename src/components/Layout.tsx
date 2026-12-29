import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Bug,
  Building2,
  Flame,
  Gamepad2,
  Home,
  Layers,
  ListChecks,
  Mic,
  User,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Tappable } from './ui';
import './ops.css';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  /** Back to the Campaign / Training menu. */
  onMainMenu?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  short: string;
  icon: LucideIcon;
  /** Too many for a phone’s bar: there, these light up another tab and are reached from Home. */
  under?: string;
}

const NAV: NavItem[] = [
  { id: 'dashboard', label: 'Home', short: 'Home', icon: Home },
  { id: 'library', label: 'Question Library', short: 'Learn', icon: BookOpen },
  { id: 'companies', label: 'By Company', short: 'Companies', icon: Building2, under: 'library' },
  { id: 'flashcards', label: 'Flashcards', short: 'Cards', icon: Layers },
  { id: 'defects', label: 'Spot the Bug', short: 'Bugs', icon: Bug },
  { id: 'interview', label: 'Mock Interview', short: 'Mock', icon: Mic },
  { id: 'dsa', label: 'DSA Sheets', short: 'DSA', icon: ListChecks, under: 'library' },
  { id: 'info', label: 'Profile & Data', short: 'You', icon: User },
];

const SPRING = { type: 'spring', stiffness: 420, damping: 34 } as const;

/** Same lockup as the main menu, with the mode underneath. */
const Wordmark: React.FC<{ compact?: boolean }> = ({ compact }) =>
  compact ? (
    <div className="leading-none">
      <h1 className="text-[21px] leading-none font-extrabold tracking-[0.06em] text-white uppercase">
        Java<span className="text-[var(--a)]">Master</span>
      </h1>
      <div className="font-display mt-0.5 text-[10px] font-bold tracking-[0.34em] text-white/45 uppercase">Training</div>
    </div>
  ) : (
    <div className="leading-none">
      <div className="font-display text-[11px] font-semibold tracking-[0.42em] text-white/50 uppercase">Boot camp</div>
      <h1 className="mt-1.5 text-[31px] leading-none font-extrabold tracking-[0.06em] text-white uppercase">
        Java<span className="text-[var(--a)]">Master</span>
      </h1>
      <div className="font-display mt-1.5 text-[12px] font-semibold tracking-[0.3em] text-white/55 uppercase">
        Training mode
      </div>
    </div>
  );

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onMainMenu }) => {
  const { state, stats, toggleVoice } = useApp();
  const levelPct = Math.round(stats.levelProgress * 100);
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    page.current?.scrollTo({ top: 0 });
  }, [activeTab]);
  const barTab = NAV.find((n) => n.id === activeTab)?.under ?? activeTab;

  return (
    <div className="ops relative flex h-full w-full overflow-hidden">
      <div className="ops-bg" aria-hidden />
      <div className="ops-scan" aria-hidden />

      {/* ---------------- Desktop rail ---------------- */}
      <aside className="relative z-10 hidden w-[268px] shrink-0 flex-col border-r border-white/[0.07] bg-black/40 backdrop-blur-xl select-none md:flex">
        <div className="px-6 pt-7 pb-6">
          <Wordmark />
        </div>

        <nav className="flex-1 overflow-y-auto pb-3" aria-label="Training">
          {onMainMenu && (
            <div className="px-4 pb-5">
              <Tappable
                onClick={onMainMenu}
                className="font-display flex w-full items-center gap-2.5 border border-white/10 bg-white/[0.03] px-3 py-2 text-[14px] font-bold tracking-[0.16em] text-white/60 uppercase transition-colors hover:border-[var(--a-line)] hover:text-white"
              >
                <Gamepad2 className="h-4 w-4" />
                Main menu
                <span className="ml-auto text-[11px] tracking-[0.2em] text-white/35">Campaign</span>
              </Tappable>
            </div>
          )}

          <div className="eyebrow px-6 pb-2">Training</div>
          {NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <Tappable
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                data-on={isActive}
                aria-current={isActive ? 'page' : undefined}
                className="ops-nav"
              >
                {isActive && <motion.span layoutId="railActive" className="ops-nav-lit" transition={SPRING} />}
                <Icon className={`relative h-[18px] w-[18px] shrink-0 ${isActive ? 'text-[var(--a)]' : ''}`} />
                <span className="relative">{item.label}</span>
              </Tappable>
            );
          })}
        </nav>

        {/* Operator card, as on the main menu */}
        <div className="p-4">
          <div className="card hud relative p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="eyebrow">Operator</div>
                <div className="font-display mt-1 flex items-center gap-2 text-[19px] leading-none font-bold text-white">
                  <span className="text-base" aria-hidden>
                    {stats.rank.emoji}
                  </span>
                  <span className="truncate">{stats.rank.name}</span>
                </div>
              </div>
              <Tappable
                onClick={toggleVoice}
                title={state.voiceEnabled ? 'Mute question read-aloud' : 'Enable question read-aloud'}
                aria-label={state.voiceEnabled ? 'Mute question read-aloud' : 'Enable question read-aloud'}
                className="p-2 text-[var(--dim)] transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {state.voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </Tappable>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-[var(--muted)]">
              <span className="tabular">Lv {stats.level}</span>
              <span className="tabular">{stats.xp.toLocaleString()} XP</span>
            </div>
            <div
              className="mt-1 h-1.5 bg-white/10"
              role="progressbar"
              aria-label="Progress to the next level"
              aria-valuenow={levelPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full bg-[var(--a)]" style={{ width: `${levelPct}%` }} />
            </div>
            <div className="mt-1.5 text-right text-[10px] font-semibold text-[var(--dim)] tabular">
              {stats.nextRank ? `Next rank at ${stats.nextRank.xp.toLocaleString()} XP` : 'Top rank'}
            </div>

            <div className="mt-3 flex items-center gap-1.5 border-t border-white/[0.07] pt-3 text-xs">
              <Flame className="h-4 w-4 text-orange-400" />
              <span className="text-[var(--muted)]">
                <strong className="text-white tabular">{stats.streak}</strong> day{stats.streak === 1 ? '' : 's'} in a row
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ---------------- Main ---------------- */}
      <div className="relative z-10 flex h-full flex-1 flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="pt-safe flex shrink-0 items-center justify-between border-b border-white/[0.07] bg-black/50 px-4 py-2.5 backdrop-blur-xl select-none md:hidden">
          <Wordmark compact />

          <div className="flex items-center gap-1.5">
            {onMainMenu && (
              <Tappable
                onClick={onMainMenu}
                aria-label="Main menu: Campaign or Training"
                title="Main menu"
                className="grid h-8 w-8 place-items-center border border-white/10 bg-white/[0.04] text-[var(--muted)]"
              >
                <Gamepad2 className="h-4 w-4" />
              </Tappable>
            )}
            <div
              className="font-display flex h-8 items-center gap-1.5 border border-white/10 bg-white/[0.04] px-2.5 text-[13px] font-bold tracking-[0.06em] text-white uppercase"
              title={`Level ${stats.level} — ${stats.rank.name}`}
            >
              <span className="text-xs leading-none" aria-hidden>
                {stats.rank.emoji}
              </span>
              <span className="tabular">Lv {stats.level}</span>
            </div>
            <div
              className="font-display flex h-8 items-center gap-1 border border-orange-400/30 bg-orange-400/10 px-2.5 text-[13px] font-bold text-orange-300"
              title={`${stats.streak}-day streak`}
            >
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <span className="tabular">{stats.streak}</span>
            </div>
          </div>
        </header>

        <main ref={page} className="flex-1 overflow-x-hidden overflow-y-auto">{children}</main>

        {/* Mobile bottom nav */}
        <nav
          className="pb-safe flex shrink-0 items-stretch border-t border-white/[0.07] bg-black/60 backdrop-blur-xl select-none md:hidden"
          aria-label="Training"
        >
          {NAV.filter((n) => !n.under).map((item) => {
            const Icon = item.icon;
            const isActive = barTab === item.id;
            return (
              <Tappable
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-1 flex-col items-center justify-center gap-1 py-2.5 ${
                  isActive ? 'text-[var(--a)]' : 'text-[var(--dim)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="tabActive"
                    className="absolute inset-x-2 top-0 h-[2px] bg-[var(--a)] shadow-[0_0_12px_var(--a-glow)]"
                    transition={SPRING}
                  />
                )}
                <Icon className="h-[19px] w-[19px]" />
                <span className={`ops-tab leading-none ${isActive ? 'text-white' : ''}`}>{item.short}</span>
              </Tappable>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
