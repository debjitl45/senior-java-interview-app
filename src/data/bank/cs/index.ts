import { defineSet } from '../author';
import { CS_ALGORITHMS } from './algorithms';
import { CS_SYSTEMS } from './systems';

/** The ideas behind the coding rounds, told through real systems. The coding practice itself is linked, see ../../dsa. */
export const CS = defineSet('cs', [...CS_ALGORITHMS, ...CS_SYSTEMS]);
