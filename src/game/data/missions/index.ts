import { DEMO_MINGLES } from '../mingles/demos';
import { NETWORK_MINGLES } from '../mingles/network';
import type { Mingle } from '../mingles/types';
import type { Mission, MissionActivity } from './types';
import { LC_MISSIONS } from './leetcode';
import { WORK_MISSIONS } from './work';

export type { Mingle, MingleActivity, MingleOption, MingleRound, Vibe } from '../mingles/types';
export type { ChoiceOption, Intel, Mission, MissionActivity, MissionStep, PuzzleActivity, Stars } from './types';

/** Something Sachin plays for stars: a puzzle on a clock, or a party with neither. */
export type Playable = Mission | Mingle;

export const MISSIONS: Playable[] = [...LC_MISSIONS, ...WORK_MISSIONS, ...NETWORK_MINGLES, ...DEMO_MINGLES];

const BY_ID: Record<string, Playable> = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));

export const getMission = (id: string): Playable | undefined => BY_ID[id];

export const isMingle = (m: Playable): m is Mingle => 'rounds' in m;

export const MISSION_ACTIVITIES: MissionActivity[] = ['grind', 'impress', 'network', 'present'];

export const isMissionActivity = (id: string): id is MissionActivity => (MISSION_ACTIVITIES as string[]).includes(id);

export const missionsFor = (activity: MissionActivity): Playable[] => MISSIONS.filter((m) => m.activity === activity);
