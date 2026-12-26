import type { AchievementId, GameState, StatKey } from '../types';
import { ACHIEVEMENT_IDS } from '../data/achievements';
import { getCompany } from '../data/companies';
import { ROUND_LENGTH } from './core';

const MAXABLE: StatKey[] = ['skill', 'charisma', 'reputation', 'network'];

/** What each one asks for, read straight from the season so far. */
const EARNED: Record<AchievementId, (g: GameState) => boolean> = {
  just_married: (g) => g.flags.includes('married'),
  engaged: (g) => g.flags.includes('engaged'),
  called_off: (g) => g.flags.includes('called_off'),
  first_offer: (g) => g.mails.some((m) => m.kind === 'offer'),
  top_tier: (g) => g.mails.some((m) => m.kind === 'offer' && !!m.company && getCompany(m.company).tier === 'S'),
  perfect_ten: (g) => g.history.interviews.some((r) => r.correct === ROUND_LENGTH),
  maxed_out: (g) => MAXABLE.some((k) => g.stats[k] >= 100),
};

/** Adds whatever has just been earned to the season. The same state comes back when that's nothing. */
export const award = (g: GameState): GameState => {
  const have = g.achievements ?? [];
  const won = ACHIEVEMENT_IDS.filter((id) => !have.includes(id) && EARNED[id](g));
  return won.length ? { ...g, achievements: [...have, ...won] } : g;
};

/* ------------------------------------------------------------------ *
 * The shelf survives new games and deleted saves, like the endings.
 * ------------------------------------------------------------------ */

const SHELF_KEY = 'JavaMaster_InterviewRPG_achievements';

export const readShelf = (): AchievementId[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(SHELF_KEY) ?? '[]') as unknown;
    return Array.isArray(raw) ? ACHIEVEMENT_IDS.filter((id) => raw.includes(id)) : [];
  } catch {
    return [];
  }
};

export const addToShelf = (ids: AchievementId[]): void => {
  try {
    localStorage.setItem(SHELF_KEY, JSON.stringify([...new Set([...readShelf(), ...ids])]));
  } catch {
    /* storage unavailable: it still counts for this season */
  }
};
