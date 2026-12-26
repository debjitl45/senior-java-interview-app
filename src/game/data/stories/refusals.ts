import type { Beat, Story } from './types';

/**
 * She said no, or she's busy. Every one of these opens with the chat, shows the damage, and
 * ends with a meme at Sachin's expense. {no} is what she wrote and {aside} the narrator's view of it.
 */
const chat = (ask: string): Beat => ({
  kind: 'chat',
  app: 'whatsapp',
  title: '{her}',
  subtitle: 'online',
  scene: 'home',
  lines: [
    { who: 'me', text: ask },
    { who: 'her', text: '{no}' },
  ],
});

/** Already out with her this week, and he asked again. */
const AGAIN: Story[] = [
  {
    id: 'again-ratelimit',
    pool: 'no-again',
    title: 'Too many requests',
    place: 'The same week · the same chat',
    beats: [
      chat('Tonight again? I know a place.'),
      {
        kind: 'terminal',
        scene: 'desk',
        cap: 'I asked too soon. There’s a status code for that.',
        lines: [
          { text: '$ curl -X POST /her/date-night', tone: 'cmd' },
          { text: 'HTTP/1.1 429 Too Many Dates', tone: 'err' },
          { text: 'Retry-After: Monday', tone: 'dim' },
          { text: 'X-Reason: she also has a life', tone: 'dim' },
        ],
      },
    ],
  },
  {
    id: 'again-laundry',
    pool: 'no-again',
    title: 'Laundry day',
    place: 'Home · 8:40 PM',
    beats: [
      chat('Twice in one week would be a personal best. Tonight?'),
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'cold', side: 'right' }], say: [{ cap: 'She had a point. I also have laundry. I’ve had it since August.' }] },
      { kind: 'poster', scene: 'bed', cast: [{ who: 'me', face: 'worried', side: 'center' }], word: 'Enthusiasm', text: 'It’s only charming the first time each week.' },
    ],
  },
  {
    id: 'again-news',
    pool: 'no-again',
    title: 'Back so soon',
    place: 'Live, from outside her building’s pin code',
    beats: [
      chat('Hey. Dinner? I know we had dinner. More dinner?'),
      {
        kind: 'news',
        scene: 'city',
        cast: [{ who: 'me', face: 'surprised', side: 'center' }],
        headline: 'Local man asks again',
        sub: '“It had been a whole day,” says man, 24',
        ticker: 'Neighbours describe him as “available”  •  Experts: give it a week  •  Cook informed, dinner for one  •  Mother has called twice',
      },
    ],
  },
];

/** The partner is busy this week. */
const NO: Story[] = [
  {
    id: 'no-noodles',
    pool: 'no',
    title: 'Table for one',
    place: 'The kitchen · Friday, 9:20 PM',
    beats: [
      chat('Free on Friday? I found a place with candles.'),
      {
        kind: 'panel',
        scene: 'restaurant',
        span: 'half',
        tag: 'Expectation',
        cast: [
          { who: 'me', face: 'smile', side: 'left', size: 0.72 },
          { who: 'her', face: 'smile', side: 'right', size: 0.72 },
        ],
      },
      { kind: 'panel', scene: 'noodles', span: 'half', tag: 'Reality', cast: [{ who: 'me', face: 'worried', side: 'right', size: 0.78 }] },
      { kind: 'panel', scene: 'noodles', say: [{ cap: 'Tonight’s chef’s special: ready in two minutes. {aside}', dark: true }] },
    ],
  },
  {
    id: 'no-busstop',
    pool: 'no',
    title: 'Service unavailable',
    place: 'Bus stop · 8:05 PM · raining, obviously',
    beats: [
      chat('Dinner tomorrow? I’ll even wear the good shirt.'),
      { kind: 'panel', scene: 'busstop', rain: true, cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: 'I was already wearing the good shirt. The rain liked it.' }] },
      { kind: 'poster', scene: 'alone', word: 'Persistence', text: 'It’s not a no. It’s a 503. Retry after seven days.' },
    ],
  },
  {
    id: 'no-git',
    pool: 'no',
    title: 'Rejected',
    place: 'The desk · after everyone left',
    beats: [
      chat('This Saturday? I have booked nothing and I’m very flexible.'),
      { kind: 'panel', scene: 'office', opts: { late: true, seed: 'no-git' }, cast: [{ who: 'me', face: 'disappointed', side: 'right' }], say: [{ cap: 'I took it like a professional. I opened a terminal.' }] },
      {
        kind: 'terminal',
        scene: 'desk',
        lines: [
          { text: '$ git push origin saturday-night', tone: 'cmd' },
          { text: '! [rejected] saturday-night -> her-calendar', tone: 'err' },
          { text: 'hint: Updates were rejected because her weekend', tone: 'dim' },
          { text: 'hint: contains plans that you do not have locally.', tone: 'dim' },
          { text: '$ git push --force', tone: 'cmd' },
          { text: 'fatal: absolutely not', tone: 'err' },
        ],
      },
    ],
  },
  {
    id: 'no-post',
    pool: 'no',
    title: 'Thought leadership',
    place: 'LinkedIn · posted from the bathroom',
    beats: [
      chat('Coffee this week? My treat. Within reason.'),
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'cold', side: 'left' }], say: [{ cap: '{aside}' }] },
      {
        kind: 'post',
        scene: 'home',
        text: ['I asked my girlfriend out today.', 'She said she’s busy.', 'Here’s what it taught me about B2B sales:', '1. Follow up in seven business days. 2. Always have a backup dinner. 3. Cry on mute.', 'Agree? ♻️'],
        likes: 'Vikram and 214 others find this painful',
        comments: [
          { who: 'vikram', text: 'bro. delete this.' },
          { who: 'rakesh', text: 'Great learning! If you’re free, can you join a quick call?' },
          { who: 'her', text: 'We’ll talk.' },
        ],
      },
    ],
  },
  {
    id: 'no-news',
    pool: 'no',
    title: 'Breaking',
    place: 'Every channel · 9 PM',
    beats: [
      chat('Movie on Sunday? There’s one with subtitles and everything.'),
      {
        kind: 'news',
        scene: 'terrace',
        cast: [{ who: 'me', face: 'panic', side: 'center' }],
        headline: 'Local man’s weekend is “free”',
        sub: 'She’s busy, confirms she',
        ticker: 'Instant noodle sales up 4%  •  Friends “not surprised”  •  Police rule out cousin’s wedding  •  Weather: single, with a chance of drizzle',
      },
      { kind: 'panel', scene: 'tapri', cast: [{ who: 'vikram', face: 'smirk', side: 'right' }], say: [{ from: 'right', text: 'You were on the news, bro. Chai’s on me. Mostly out of pity.' }] },
    ],
  },
  {
    id: 'no-ticket',
    pool: 'no',
    title: 'Blocked',
    place: 'Sprint 34 · personal backlog',
    beats: [
      chat('Lunch on Saturday? I’ve time-boxed it.'),
      {
        kind: 'chat',
        app: 'ticket',
        title: 'Date with {her}',
        subtitle: 'LOVE-404 · BLOCKED',
        scene: 'office',
        lines: [
          { who: 'me', text: 'Blocked by an external dependency: her calendar.' },
          { who: 'rakesh', text: 'Can we time-box the sadness? Stand-up is at ten.' },
          { who: 'neha', text: 'Tested on my side. He is sad on all browsers.' },
        ],
      },
      { kind: 'panel', scene: 'conference', opts: { label: 'RETRO: WHAT WENT WELL?' }, cast: [{ who: 'me', face: 'cold', side: 'right' }], say: [{ cap: 'Moved to next sprint. Like everything else I care about.', bottom: true }] },
    ],
  },
  {
    id: 'no-wildlife',
    pool: 'no',
    title: 'The natural habitat',
    place: 'A documentary · narrated in a whisper',
    beats: [
      chat('Long walk this evening? The AQI is almost legal.'),
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'worried', side: 'right' }], say: [{ cap: 'Here we see the male of the species. He has opened the chat forty-one times.', dark: true }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'surprised', side: 'right' }], sfx: { text: 'PING!', x: '14%', y: '34%' }, say: [{ cap: 'A notification! He straightens his hair. It is his bank.', dark: true }] },
      { kind: 'poster', scene: 'hills', word: 'Patience', text: 'Nature’s way of telling you she’s not going to type.' },
    ],
  },
  {
    id: 'no-comedy',
    pool: 'no',
    title: 'That’s the joke',
    place: 'Open mic · one ticket, bought as two',
    beats: [
      chat('I have two tickets for the comedy show. Tonight?'),
      { kind: 'panel', scene: 'comedy', say: [{ cap: 'I went anyway. I put my bag on the other seat so it would look planned.' }] },
      { kind: 'panel', scene: 'comedy', cast: [{ who: 'me', face: 'cold', side: 'left' }], sfx: { text: 'HAHAHA', x: '60%', y: '62%' }, say: [{ from: 'center', text: 'Sir, is the bag your girlfriend? No? Is it at least seeing someone?' }] },
    ],
  },
];

/** A match who isn't ready to meet yet. */
const NO_FIRST: Story[] = [
  {
    id: 'nofirst-sometime',
    pool: 'no-first',
    title: 'Sometime',
    place: 'Unhinged · chat with {her}',
    beats: [
      chat('So… coffee this week? In real life, with faces?'),
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'surprised', side: 'left' }], say: [{ cap: 'I read it nine times, looking for the good news. {aside}' }] },
      { kind: 'poster', scene: 'alone', word: 'Sometime', text: 'noun. A day of the week. Comes after Sunday and before never.' },
    ],
  },
  {
    id: 'nofirst-loading',
    pool: 'no-first',
    title: 'Loading…',
    place: 'Bedroom ceiling · 11:52 PM',
    beats: [
      chat('Would you like to meet on Friday? I’m told I’m taller in person.'),
      {
        kind: 'terminal',
        scene: 'home',
        cap: '{aside}',
        lines: [
          { text: '$ ping her', tone: 'cmd' },
          { text: 'PING her: 56 data bytes', tone: 'dim' },
          { text: 'Request timeout for feelings_seq 0', tone: 'err' },
          { text: 'Request timeout for feelings_seq 1', tone: 'err' },
          { text: '--- 100% hope loss ---', tone: 'dim' },
        ],
      },
      { kind: 'panel', scene: 'noodles', cast: [{ who: 'me', face: 'worried', side: 'right' }], say: [{ cap: 'Dinner for one. The noodles said yes straight away.' }] },
    ],
  },
  {
    id: 'nofirst-lawyer',
    pool: 'no-first',
    title: 'A second opinion',
    place: 'Pantry · Vikram’s consulting hours',
    beats: [
      chat('Free this weekend? There’s a café I’ve been meaning to be nervous in.'),
      { kind: 'panel', scene: 'pantry', cast: [{ who: 'vikram', face: 'smirk', side: 'right' }], say: [{ from: 'right', text: 'Show me the chat. Hmm. Hmm. Bro. You put a full stop after “hi”.' }] },
      {
        kind: 'news',
        scene: 'busstop',
        cast: [{ who: 'me', face: 'cold', side: 'center' }],
        headline: 'Match “busy”, posts 11 stories',
        sub: 'Eyewitness (him) watched all eleven',
        ticker: 'Full stop after “hi” under investigation  •  Vikram appointed special adviser  •  Try again next week, say scientists',
      },
    ],
  },
  {
    id: 'nofirst-expect',
    pool: 'no-first',
    title: 'Two tickets',
    place: 'Outside the café · 7 PM',
    beats: [
      chat('That café with the books, on Saturday? I’ve practised three topics.'),
      {
        kind: 'panel',
        scene: 'cafe',
        span: 'half',
        tag: 'In my head',
        cast: [
          { who: 'me', face: 'smile', side: 'left', size: 0.72 },
          { who: 'her', face: 'smile', side: 'right', size: 0.72 },
        ],
      },
      { kind: 'panel', scene: 'busstop', span: 'half', rain: true, tag: 'In production', cast: [{ who: 'me', face: 'worried', side: 'left', size: 0.78 }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'cold', side: 'right' }], say: [{ cap: 'It worked on my machine. {aside}' }] },
    ],
  },
];

/** Sachin ends it. What he says about it is {line}. */
const BREAKUP: Story[] = [
  {
    id: 'breakup-rain',
    pool: 'breakup',
    title: 'Last commit',
    place: 'The café, one more time · 6 PM',
    beats: [
      { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'You ordered for one. So I guess I know.' }] },
      { kind: 'panel', scene: 'busstop', rain: true, cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: '{line}' }] },
      { kind: 'panel', scene: 'alone', ratio: '5 / 4', say: [{ cap: 'Somewhere, a playlist lost its second owner.', dark: true }] },
    ],
  },
];

export const REFUSAL_STORIES: Story[] = [...AGAIN, ...NO, ...NO_FIRST, ...BREAKUP];
