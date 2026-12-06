import { defineSet } from '../author';
import { REST_BASICS } from './basics';
import { REST_DESIGN } from './design';

/** HTTP and REST APIs: from request anatomy up to bulk and streaming endpoints. */
export const REST = defineSet('rest', [...REST_BASICS, ...REST_DESIGN]);
