import type { Mission, MissionActivity } from './types';
import { LC_MISSIONS } from './leetcode';
import { WORK_MISSIONS } from './work';
import { NETWORK_MISSIONS } from './network';
import { DEMO_MISSIONS } from './demo';

export type { ChoiceOption, Intel, Mission, MissionActivity, MissionStep, Stars } from './types';

export const MISSIONS: Mission[] = [...LC_MISSIONS, ...WORK_MISSIONS, ...NETWORK_MISSIONS, ...DEMO_MISSIONS];

const BY_ID: Record<string, Mission> = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));

export const getMission = (id: string): Mission | undefined => BY_ID[id];

export const MISSION_ACTIVITIES: MissionActivity[] = ['grind', 'impress', 'network', 'present'];

export const isMissionActivity = (id: string): id is MissionActivity => (MISSION_ACTIVITIES as string[]).includes(id);

export const missionsFor = (activity: MissionActivity): Mission[] => MISSIONS.filter((m) => m.activity === activity);
