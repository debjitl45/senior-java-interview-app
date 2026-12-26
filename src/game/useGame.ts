import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Stars } from './data/missions';
import type { OpenerGrade } from './data/dating';
import type { WeddingKind } from './data/progression';
import type { AchievementId, ActivityId, BackgroundId, CastId, CompanyId, GameState, InterviewSession, LifelineUse, PerkId, StatEffects, StoryCue } from './types';
import {
  addToShelf,
  answerHr,
  answerQuestion,
  applyTo,
  award,
  beginSeason,
  BREATHS,
  ROUND_LENGTH,
  beginTech,
  breakUp,
  breathe,
  buyoutNotice,
  chooseMoment,
  choosePerk,
  completeMission,
  createGame,
  decideScenario,
  doActivity,
  endWeek,
  finishInterview,
  finishRecap,
  finishScenario,
  firePressure,
  firstDate,
  leaveReaction,
  marry,
  newSeed,
  nudgeNerves,
  openApp,
  propose,
  readMail,
  respondToOffer,
  seeded,
  sendOpener,
  spendLifeline,
  startInterview,
  swipe,
  takeOpportunity,
  toHrRound,
  unlockApp,
  type ActionResult,
  type OfferResponse,
  type Rng,
} from './engine';

/** Season 2 save slot. Separate from the main app, so a reset never touches study progress. */
export const SAVE_KEY = 'JavaMaster_InterviewRPG_v2';
/** Season 1 saves can't be loaded into the new game; they're cleared on the first new game. */
const LEGACY_KEY = 'JavaMaster_InterviewRPG_v1';

interface SaveFile {
  v: 2;
  savedAt: number;
  game: GameState;
}

const isGame = (g: unknown): g is GameState => {
  const s = g as GameState | null;
  return !!s && s.version === 2 && typeof s.week === 'number' && Array.isArray(s.mails) && !!s.stats;
};

/** Interviews saved before nerves existed resume with a neutral heart rate and no pressure moves. */
const migrate = (g: GameState): GameState => {
  const s = g.interview as (Partial<InterviewSession> & InterviewSession) | null;
  if (!s || typeof s.nerves === 'number') return g;
  return { ...g, interview: { ...s, nerves: 45, peakNerves: 45, script: Array(ROUND_LENGTH).fill(null), fired: [], director: null, breaths: BREATHS } };
};

export const readSave = (): SaveFile | null => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveFile;
    return isGame(parsed?.game) ? { ...parsed, game: migrate(parsed.game) } : null;
  } catch {
    return null;
  }
};

/** Returns the save time, or null when storage is unavailable (private mode, quota). */
const writeSave = (game: GameState): number | null => {
  const savedAt = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 2, savedAt, game } satisfies SaveFile));
    return savedAt;
  } catch {
    return null;
  }
};

const removeKey = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    /* storage unavailable — nothing to clear */
  }
};

/** Cheap summary for the dashboard's call-to-action. */
export const peekSave = (): { week: number; finished: boolean; level: number; savedAt: number } | null => {
  const s = readSave();
  return s ? { week: s.game.week, finished: s.game.phase === 'ending', level: s.game.level, savedAt: s.savedAt } : null;
};

type Step = (g: GameState, rng: Rng) => ActionResult | GameState;

export const useGame = (onNote: (text: string, tone?: ActionResult['tone']) => void) => {
  const [initial] = useState(readSave);
  const [game, setGame] = useState<GameState | null>(initial?.game ?? null);
  const [savedAt, setSavedAt] = useState<number | null>(initial?.savedAt ?? null);
  /** The comic on screen, if any. Not saved: its result already is. */
  const [story, setStory] = useState<StoryCue | null>(null);
  /** Achievements that haven't been announced yet, oldest first. */
  const [unlocked, setUnlocked] = useState<AchievementId[]>([]);

  // Actions read the latest state through a ref so quick successive clicks never use a stale copy.
  const gameRef = useRef(game);
  const noteRef = useRef(onNote);
  useEffect(() => {
    noteRef.current = onNote;
  });

  // Autosave every change. Skipping the object we just loaded keeps "last saved" honest.
  useEffect(() => {
    if (!game || game === initial?.game) return;
    const at = writeSave(game);
    if (at) setSavedAt(at);
  }, [game, initial]);

  const commit = useCallback((next: GameState | null) => {
    gameRef.current = next;
    setGame(next);
  }, []);

  /** Runs one engine step with fresh randomness and shows its comic, or else its note as a toast. */
  const run = useCallback(
    (step: Step): ActionResult | null => {
      const g = gameRef.current;
      if (!g) return null;
      const out = step(g, seeded(newSeed()));
      const done: ActionResult = 'version' in out ? { g: out } : out;
      const res: ActionResult = { ...done, g: award(done.g) };
      if (res.g !== g) commit(res.g);
      if (res.g !== done.g) {
        const had = done.g.achievements ?? [];
        const won = (res.g.achievements ?? []).filter((id) => !had.includes(id));
        addToShelf(won);
        setUnlocked((q) => [...q, ...won]);
      }
      if (res.story) setStory(res.story);
      else if (res.note) noteRef.current(res.note, res.tone);
      return res;
    },
    [commit],
  );

  const saveNow = useCallback((): boolean => {
    const g = gameRef.current;
    if (!g) return false;
    const at = writeSave(g);
    if (at) setSavedAt(at);
    return at !== null;
  }, []);

  const newGame = useCallback(() => {
    removeKey(LEGACY_KEY);
    commit(createGame(seeded(newSeed())));
  }, [commit]);

  const deleteSave = useCallback(() => {
    removeKey(SAVE_KEY);
    removeKey(LEGACY_KEY);
    commit(null);
    setSavedAt(null);
  }, [commit]);

  const actions = useMemo(
    () => ({
      chooseBackground: (bg: BackgroundId) => run((g, rng) => beginSeason(g, bg, rng)),
      readMail: (id: string) => run((g) => readMail(g, id)),
      doActivity: (id: ActivityId, planId?: string) => run((g, rng) => doActivity(g, id, rng, planId)),
      unlockApp: () => run((g) => unlockApp(g)),
      openApp: () => run((g, rng) => openApp(g, rng)),
      swipe: (id: CastId, like: boolean) => run((g, rng) => swipe(g, id, like, rng)),
      sendOpener: (id: CastId, grade: OpenerGrade) => run((g) => sendOpener(g, id, grade)),
      firstDate: (id: CastId, planId?: string) => run((g, rng) => firstDate(g, id, rng, planId)),
      breakUp: () => run((g, rng) => breakUp(g, rng)),
      propose: () => run((g, rng) => propose(g, rng)),
      marry: (kind: WeddingKind) => run((g, rng) => marry(g, kind, rng)),
      takeOpportunity: (id: string, stars?: Stars, played?: string[]) => run((g, rng) => takeOpportunity(g, id, rng, stars, played)),
      /** Returns what the choice did to the stats. */
      chooseMoment: (storyId: string, option: number): StatEffects => {
        let applied: StatEffects = {};
        run((g) => {
          const res = chooseMoment(g, storyId, option);
          applied = res.applied;
          return res;
        });
        return applied;
      },
      completeMission: (missionId: string, stars: Stars) => run((g, rng) => completeMission(g, missionId, stars, rng)),
      applyTo: (id: CompanyId) => run((g) => applyTo(g, id)),
      pickPerk: (perk: PerkId) => run((g, rng) => choosePerk(g, perk, rng)),
      startInterview: (mailId: string) => run((g, rng) => startInterview(g, mailId, rng)),
      beginTech: () => run((g) => beginTech(g)),
      spendLifeline: (use: LifelineUse) => run((g) => spendLifeline(g, use)),
      answer: (index: number, choice: number | null, confident = false) => run((g) => answerQuestion(g, index, choice, confident)),
      firePressure: (index: number) => run((g) => firePressure(g, index)),
      breathe: () => run((g) => breathe(g)),
      nudgeNerves: (delta: number) => run((g) => nudgeNerves(g, delta)),
      toHr: () => run((g) => toHrRound(g)),
      answerHr: (index: number, choiceId: string) => run((g) => answerHr(g, index, choiceId)),
      finishInterview: () => run((g, rng) => finishInterview(g, rng)),
      leaveReaction: () => run((g) => leaveReaction(g)),
      respondOffer: (mailId: string, action: OfferResponse) => run((g, rng) => respondToOffer(g, mailId, action, rng)),
      buyout: () => run((g) => buyoutNotice(g)),
      endWeek: () => run((g, rng) => endWeek(g, rng)),
      decide: (scenarioId: string, choiceId: string | null) => run((g, rng) => decideScenario(g, scenarioId, choiceId, rng)),
      finishScenario: () => run((g, rng) => finishScenario(g, rng)),
      finishRecap: () => run((g) => finishRecap(g)),
    }),
    [run],
  );

  const closeStory = useCallback(() => setStory(null), []);
  const closeUnlocked = useCallback(() => setUnlocked((q) => q.slice(1)), []);

  return { game, savedAt, saveNow, newGame, deleteSave, actions, story, closeStory, unlocked: unlocked[0] ?? null, closeUnlocked };
};

export type GameActions = ReturnType<typeof useGame>['actions'];
