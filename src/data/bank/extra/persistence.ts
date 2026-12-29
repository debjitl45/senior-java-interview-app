import { defineSet } from '../author';
import { PERSISTENCE_STORES } from './stores';

/** The stores next to the relational database. */
export const PERSISTENCE_EXTRA = defineSet('persistence', PERSISTENCE_STORES);
