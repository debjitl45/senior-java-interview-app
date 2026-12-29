import { defineSet } from '../author';
import { DEVOPS_BASICS } from './basics';
import { DEVOPS_CLOUD } from './cloud';

/** Everything between a commit and a running pod. */
export const DEVOPS = defineSet('devops', [...DEVOPS_BASICS, ...DEVOPS_CLOUD]);
