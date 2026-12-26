import { CLIMATE, cityOf, type Weather } from '../data/weather';
import { INCIDENTS, type Incident } from '../data/incidents';
import { placeOf } from '../data/places';
import type { CompanyId, GameState } from '../types';
import { monthIndex, stableShuffle, weightedPick, type Rng } from './core';

/** Two grey mornings in a row should be rare, even in July. */
const SAME_AGAIN = 0.3;

/** The sky over a company's city this week. */
export const pickWeather = (company: CompanyId, week: number, last: Weather | undefined, rng: Rng): Weather => {
  const odds = CLIMATE[cityOf(placeOf(company).where)][monthIndex(week)];
  const kinds = Object.keys(odds) as Weather[];
  return weightedPick(kinds, (w) => (odds[w] ?? 0) * (w === last ? SAME_AGAIN : 1), rng) ?? kinds[0];
};

/** What happens to him before the door opens: a different one every time until all of them have happened. */
export const pickIncident = (g: GameState): Incident => stableShuffle(INCIDENTS, `lobby:${g.startedAt}`)[g.history.interviews.length % INCIDENTS.length];
