import type { Track } from './types';

/**
 * Curated study paths. Tracks slice the bank across categories so the
 * library never feels like one undifferentiated wall of questions.
 */
export const TRACKS: Track[] = [
  {
    id: 'ramp-up',
    name: 'The Ramp-Up',
    emoji: '\u{1F680}',
    tagline: 'Everything a 2-4 YOE dev is expected to answer without blinking.',
    accent: 'cyan',
    difficulties: ['Core', 'Solid'],
  },
  {
    id: 'daily-core',
    name: 'Daily Fundamentals',
    emoji: '\u{1F4DA}',
    tagline: 'Collections, streams and the language rules interviewers still check.',
    accent: 'teal',
    categoryIds: ['collections', 'streams'],
  },
  {
    id: 'concurrency-gauntlet',
    name: 'Concurrency Gauntlet',
    emoji: '\u{1F9F5}',
    tagline: 'From start() vs run() to the memory model and Loom. The round that breaks people.',
    accent: 'amber',
    categoryIds: ['concurrency'],
  },
  {
    id: 'spring-mastery',
    name: 'Spring Boot Boss Fight',
    emoji: '\u{1F343}',
    tagline: 'Proxies, transactions and the auto-config magic you have to explain.',
    accent: 'emerald',
    categoryIds: ['spring', 'persistence'],
  },
  {
    id: 'api-messaging',
    name: 'API & Messaging',
    emoji: '🌐',
    tagline: 'HTTP, REST design and Kafka: how services talk, and how that goes wrong.',
    accent: 'blue',
    categoryIds: ['rest', 'kafka'],
  },
  {
    id: 'on-call',
    name: 'On-Call Ready',
    emoji: '🚨',
    tagline: 'Pools exhausted, pods crash-looping, 502s at the gateway. Find the root cause.',
    accent: 'red',
    categoryIds: ['incidents'],
  },
  {
    id: 'design-blitz',
    name: 'System Design Blitz',
    emoji: '\u{1F5FA}️',
    tagline: 'Distributed systems questions asked in the 45-minute round.',
    accent: 'indigo',
    categoryIds: ['architecture'],
  },
  {
    id: 'modern-upgrade',
    name: 'Java 25 Glow-Up',
    emoji: '✨',
    tagline: 'Prove you have not been writing Java 8 for a decade.',
    accent: 'fuchsia',
    categoryIds: ['modern', 'streams'],
  },
  {
    id: 'ship-it-safely',
    name: 'Ship It Safely',
    emoji: '\u{1F6E1}️',
    tagline: 'Testing and security, the two rounds nobody prepares for.',
    accent: 'rose',
    categoryIds: ['testing', 'security'],
  },
  {
    id: 'jvm-deep-dive',
    name: 'Under The Hood',
    emoji: '\u{1F527}',
    tagline: 'GC, JIT and the memory model, all the way down.',
    accent: 'violet',
    categoryIds: ['jvm', 'profiling'],
    includeRarelyAsked: true,
  },
  {
    id: 'final-boss',
    name: 'Final Boss',
    emoji: '\u{1F480}',
    tagline: 'Only Expert and Master questions. Good luck.',
    accent: 'orange',
    difficulties: ['Expert', 'Master'],
    includeRarelyAsked: true,
  },
];
