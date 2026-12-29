import { defineSet } from '../author';
import { CORE_LANGUAGE } from './language';
import { CORE_PRACTICE } from './practice';

/** Core Java and OOP: the first twenty minutes of nearly every Java interview in India. */
export const CORE = defineSet('core', [...CORE_LANGUAGE, ...CORE_PRACTICE]);
