import { defineSet } from '../author';
import { SQL_QUERIES } from './queries';
import { SQL_DEPTH } from './depth';

/** Writing SQL on the spot, then rewriting, modelling and tuning it. */
export const SQL = defineSet('sql', [...SQL_QUERIES, ...SQL_DEPTH]);
