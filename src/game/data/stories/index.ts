import { CHANCE_STORIES } from './chances';
import { DATE_STORIES } from './dates';
import { OUTING_STORIES } from './outings';
import { RECHARGE_STORIES } from './recharge';
import { REFUSAL_STORIES } from './refusals';
import { WEDDING_STORIES } from './weddings';
import type { Story, StoryPool } from './types';

export { FIRST_LINES } from './dates';
export type { Beat, Cast, Moment, Say, Story, StoryPool, Who } from './types';

export const STORIES: Story[] = [...DATE_STORIES, ...OUTING_STORIES, ...WEDDING_STORIES, ...REFUSAL_STORIES, ...RECHARGE_STORIES, ...CHANCE_STORIES];

const BY_ID = new Map(STORIES.map((s) => [s.id, s]));

export const getStory = (id: string): Story | undefined => BY_ID.get(id);
export const storiesIn = (pool: StoryPool): Story[] => STORIES.filter((s) => s.pool === pool);
