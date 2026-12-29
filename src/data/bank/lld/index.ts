import { defineSet } from '../author';
import { LLD_PATTERNS } from './patterns';
import { LLD_PROBLEMS } from './problems';

/** Low-level design: SOLID, patterns and the machine-coding problems. */
export const LLD = defineSet('lld', [...LLD_PATTERNS, ...LLD_PROBLEMS]);
