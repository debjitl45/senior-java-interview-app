import { defineSet } from '../author';
import { DB_INCIDENTS } from './db';
import { DEPLOY_INCIDENTS } from './deploy';
import { POD_INCIDENTS } from './pods';
import { APP_INCIDENTS } from './app';
import { GATEWAY_INCIDENTS } from './gateway';
import { RCA_INCIDENTS } from './rca';

/** Production incidents and RCA, tagged by layer: DB, deployment, app, API gateway, pods. */
export const INCIDENTS = defineSet('incidents', [
  ...RCA_INCIDENTS,
  ...DB_INCIDENTS,
  ...DEPLOY_INCIDENTS,
  ...APP_INCIDENTS,
  ...GATEWAY_INCIDENTS,
  ...POD_INCIDENTS,
]);
