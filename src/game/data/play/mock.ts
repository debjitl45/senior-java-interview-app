import type { Topic } from '../../types';

/** What Ananya can grill Sachin on. `lala` and `career` questions are jokes that belong to real rooms. */
export const MOCK_TOPICS: { id: Topic; label: string; emoji: string }[] = [
  { id: 'dsa', label: 'DSA', emoji: '\u{1F9EE}' },
  { id: 'java', label: 'Core Java', emoji: '☕' },
  { id: 'concurrency', label: 'Concurrency', emoji: '\u{1F9F5}' },
  { id: 'design', label: 'System design', emoji: '\u{1F3D7}️' },
  { id: 'db', label: 'Databases', emoji: '\u{1F5C4}️' },
  { id: 'web', label: 'APIs & web', emoji: '\u{1F310}' },
  { id: 'cloud', label: 'Cloud & DevOps', emoji: '☁️' },
  { id: 'finance', label: 'Payments & finance', emoji: '\u{1F4B3}' },
  { id: 'basics', label: 'Programming basics', emoji: '\u{1F524}' },
  { id: 'process', label: 'Agile & process', emoji: '\u{1F4CB}' },
];

export type MockLevel = 'easy' | 'real' | 'brutal';

export const MOCK_LEVELS: { id: MockLevel; label: string; line: string }[] = [
  { id: 'easy', label: 'Go easy on me', line: 'Fine. I’ll even smile. Once.' },
  { id: 'real', label: 'Like the real thing', line: 'Good. I’ll be exactly as nice as they’ll be.' },
  { id: 'brutal', label: 'Destroy me', line: 'Oh, I’ve been waiting for someone to pick that one.' },
];

export const MOCK_LENGTHS = [5, 10] as const;

export const MOCK_LINES = {
  lobby: 'Phones off, laptop shut. Pick what you’re scared of. That’s usually what they ask.',
  nothing: 'You have to pick something, Sachin. “Vibes” is not a topic.',
  start: 'No clock today. Think out loud; I’m more interested in how you get there.',
  /** She stays in character for these, and says so. */
  acts: [
    'I’m a bored panellist now. *checks phone* Go on, I’m listening. I’m not.',
    'New character. I’m your bar raiser. I haven’t blinked since lunch.',
    'I’m Oliver from Googly now. I have a stopwatch and no childhood.',
    'Pretend I’ve just said “interesting” and written nothing down.',
    'I’m a director who walked in for the biscuits. Impress me anyway.',
    'I’m on mute. You don’t know it yet. Keep going.',
  ],
  ask: ['Next one.', 'Okay. This one people get wrong for fun.', 'Slowly. Read all four.', 'I got asked this in 2019. I still dream about it.', 'You’ll like this one. Or you won’t.', 'Deep breath. Go.'],
  right: [
    'Correct. Now say it again without “basically”.',
    'Yes. And you didn’t rush. I noticed.',
    'Right. In the room, stop talking after that sentence.',
    'Good. That’s a hire-level answer. Don’t let it go to your head.',
    'Exactly. Who are you, and where is the Sachin who froze last month?',
  ],
  hinted: ['Right, with a push. In the real one the push costs you a lifeline.', 'There you go. You knew it. You just wanted company.'],
  wrong: [
    'No. But you said it beautifully.',
    'That’s the answer everybody gives. That’s why they ask it.',
    'Nope. Better here, in front of me, than there.',
    'Wrong. Read the explanation out loud. Yes, out loud.',
    'Hmm. No. Write that one on your hand.',
  ],
  hint: ['I can see your brain buffering. It’s not that one. Cross it out.', 'One nudge. That option is only there to hurt you.', 'I’m not supposed to help. So I’ll just look at that option, sadly.'],
  hr: 'Last thing. I’m HR now. See, I’m smiling. That’s how you know it’s dangerous.',
  hrBest: 'That. Say exactly that, and then stop.',
} as const;

export const MOCK_THOUGHTS = {
  ask: [
    'No clock. No panel. Just Ananya’s eyebrow. Somehow that was worse.',
    'I knew this one. I’d known it for two years. It had just left the building.',
    'She tapped her pen once. I aged a year.',
    'I could hear the pantry microwave. It sounded more confident than me.',
    'Think out loud, she’d said. My loud thoughts were mostly “hmm”.',
  ],
  right: ['The eyebrow went down. Warm feeling. Like good chai.', 'I’d said it like I believed it. Maybe I did.', 'One more brick in the wall between me and panic.'],
  wrong: ['Wrong, in a safe room. That’s what the room is for.', 'It stung. Good. Things that sting get remembered.', 'She didn’t laugh. She wrote the page number down for me.'],
} as const;

/** The verdict, by stars. */
export const MOCK_VERDICTS = [
  { stamp: 'Not yet', color: 'text-rose-300', face: 'disappointed', line: 'Honestly? They’d thank you for your time. So let’s not go yet. Same table next week.' },
  { stamp: 'Lean no', color: 'text-amber-300', face: 'frown', line: 'There’s an offer in there somewhere, hiding behind four or five gaps. You’ve got the list now.' },
  { stamp: 'Hire', color: 'text-emerald-300', face: 'smile', line: 'I’d hire you. I’d complain about it to my manager for a week, but I’d hire you.' },
  { stamp: 'Strong hire', color: 'text-emerald-300', face: 'smile', line: 'Okay. That was annoying. You’re ready, and now I have to find a new mentee.' },
] as const;
