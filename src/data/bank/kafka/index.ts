import { defineSet } from '../author';
import { KAFKA_BASICS } from './basics';
import { KAFKA_OPERATIONS } from './operations';

/** Kafka and event-driven messaging, from first principles to production tuning. */
export const KAFKA = defineSet('kafka', [...KAFKA_BASICS, ...KAFKA_OPERATIONS]);
