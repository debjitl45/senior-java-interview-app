import type { CastId } from '../types';

/* ------------------------------------------------------------------ *
 * Unhinged — "Designed to be ghosted"
 * The dating app on Sachin's phone. Whether a profile likes him back
 * depends on his charisma and on what his savings let him put in photos.
 * ------------------------------------------------------------------ */

export const APP_NAME = 'Unhinged';
export const APP_TAGLINE = 'Designed to be ghosted.';

/** What catches her eye: good conversation, good weekend plans, or both equally. */
export type Into = 'charm' | 'plans' | 'both';

/** How well an opening line lands. */
export type OpenerGrade = 'best' | 'okay' | 'bad';

export interface DatingProfile {
  id: CastId;
  age: number;
  job: string;
  /** All the app says about where she lives. */
  km: number;
  /** Backdrop colour of her photo. */
  tint: string;
  into: Into;
  /** How impressive Sachin has to look for a 50% chance, 0-100. */
  bar: number;
  prompts: { q: string; a: string }[];
  openers: Record<OpenerGrade, { text: string; reply: string }>;
  /** What happens when she isn't interested. The joke is on Sachin. */
  pass: string;
}

export const INTO_META: Record<Into, { label: string; emoji: string; hint: string }> = {
  charm: { label: 'Great banter', emoji: '\u{1F5E3}️', hint: 'Mostly your charisma' },
  plans: { label: 'Weekend plans', emoji: '\u{1F9F3}', hint: 'Mostly your savings' },
  both: { label: 'The whole package', emoji: '⚖️', hint: 'Charisma and savings' },
};

export const PROFILES: DatingProfile[] = [
  {
    id: 'kavya',
    age: 25,
    job: 'UX designer',
    km: 4,
    tint: '#d9b7a4',
    into: 'both',
    bar: 55,
    prompts: [
      { q: 'I’ll fall for you if', a: 'you can guess my coffee order. Hint: it is not “chai, but cold”.' },
      { q: 'My biggest red flag', a: 'I have redesigned a restaurant menu while waiting for the food.' },
    ],
    openers: {
      best: { text: 'Filter coffee, extra strong, and you’d fix the kerning on the cup.', reply: 'Okay. That is alarmingly accurate. Who briefed you?' },
      okay: { text: 'Hey! Nice profile \u{1F642}', reply: 'Thanks! ...was there going to be a second sentence?' },
      bad: { text: 'Is UX the one where you choose the colours?', reply: 'Kavya has left the chat. And possibly the city.' },
    },
    pass: 'Kavya passed. Your third photo is a screenshot of a photo.',
  },
  {
    id: 'isha',
    age: 24,
    job: 'Physiotherapist',
    km: 6,
    tint: '#a9c4b4',
    into: 'charm',
    bar: 45,
    prompts: [
      { q: 'Typical Sunday', a: 'A run in the park at 7, dosa at 8, regretting the second dosa at 9.' },
      { q: 'We’ll get along if', a: 'your posture is worse than your jokes.' },
    ],
    openers: {
      best: { text: 'I sit like a prawn for nine hours a day. Am I a patient or a match?', reply: 'Both. First consultation is free, second dosa is on you.' },
      okay: { text: 'Which dosa place do you go to?', reply: 'The one with the queue. You?' },
      bad: { text: 'My back hurts. Can you check it for free?', reply: 'My clinic opens at 10. This chat just closed.' },
    },
    pass: 'Isha passed. She could see your posture through the phone.',
  },
  {
    id: 'naina',
    age: 27,
    job: 'Investment analyst',
    km: 5,
    tint: '#b9b4cf',
    into: 'plans',
    bar: 77,
    prompts: [
      { q: 'I geek out on', a: 'Compounding. And restaurants with a waiting list.' },
      { q: 'Together we could', a: 'try every tasting menu in the city before it becomes a cloud kitchen.' },
    ],
    openers: {
      best: { text: 'I’m a small-cap: volatile, undervalued, and my mother is very bullish.', reply: 'Ha! Fine. I’ll take a small position and review quarterly.' },
      okay: { text: 'So which stock should I buy?', reply: 'That’s my day job. Ask me something fun.' },
      bad: { text: 'I put everything in a coin called DogeshBhai.', reply: 'Naina has exited this position at a loss.' },
    },
    pass: 'Naina passed. She read your balance sheet and circled “cash”.',
  },
  {
    id: 'tara',
    age: 25,
    job: 'QA by day, stand-up by night',
    km: 2,
    tint: '#e0c087',
    into: 'charm',
    bar: 69,
    prompts: [
      { q: 'The way to win me over', a: 'Make me laugh. I do this semi-professionally, so good luck.' },
      { q: 'A life goal of mine', a: 'one open mic where the mic is actually open.' },
    ],
    openers: {
      best: { text: 'I’m a developer dating a tester. You’ll find everything wrong with me by Tuesday.', reply: 'Tuesday? I’ve already raised four tickets. One is a blocker. It’s the shoes.' },
      okay: { text: 'Tell me a joke!', reply: 'You matched with me. That’s it. That’s the joke.' },
      bad: { text: 'Women can be funny too, good for you.', reply: 'Closed as “won’t fix”.' },
    },
    pass: 'Tara passed, but she’s using your bio in Friday’s set.',
  },
  {
    id: 'zoya',
    age: 26,
    job: 'Travel company, trip planner',
    km: 7,
    tint: '#9fc3cc',
    into: 'plans',
    bar: 67,
    prompts: [
      { q: 'Best travel story', a: 'Missed a train in Hampi, made eleven friends, missed the next one too.' },
      { q: 'Don’t hate me if I', a: 'book the tickets first and tell you later.' },
    ],
    openers: {
      best: { text: 'My Goa plan has been “confirmed” in a WhatsApp group since 2021. Please help.', reply: 'A rescue mission. I accept. Who is the friend who always says “next month pakka”?' },
      okay: { text: 'Mountains or beaches?', reply: 'Mountains. Now you’ve asked what everyone asks \u{1F604}' },
      bad: { text: 'Travel is a waste of money. Google Maps is free.', reply: 'Zoya has rerouted. You are not on the new route.' },
    },
    pass: 'Zoya passed. All your travel photos are from the office offsite.',
  },
  {
    id: 'aditi',
    age: 26,
    job: 'Vet at an animal clinic',
    km: 3,
    tint: '#b7c79a',
    into: 'charm',
    bar: 51,
    prompts: [
      { q: 'The one thing you should know', a: 'I have a three-legged indie called Tripod. He interviews everyone.' },
      { q: 'Green flags I look for', a: 'You say hello to the dog first.' },
    ],
    openers: {
      best: { text: 'Hello to Tripod first. Then, if he approves, hello to you.', reply: 'Tripod says you’ve cleared round one. HR round is on Saturday.' },
      okay: { text: 'Cute dog!', reply: 'He knows. Thank you.' },
      bad: { text: 'Is he allowed on the bed? That’s unhygienic, no?', reply: 'Tripod has blocked you. Aditi agrees with his decision.' },
    },
    pass: 'Aditi passed. Tripod sniffed the phone and walked away.',
  },
  {
    id: 'leela',
    age: 27,
    job: 'Architect',
    km: 8,
    tint: '#cbbba6',
    into: 'both',
    bar: 63,
    prompts: [
      { q: 'Unpopular opinion', a: 'Balconies are for people, not for washing machines.' },
      { q: 'I’m looking for', a: 'someone with a good foundation. Yes, I make that joke weekly.' },
    ],
    openers: {
      best: { text: 'I’m a software architect the way a paper boat is a ship. Teach me a real load-bearing joke?', reply: 'You already support a lot of nonsense. Structurally sound. Go on.' },
      okay: { text: 'Do you design houses?', reply: 'Mostly I redraw staircases. But yes.' },
      bad: { text: 'My uncle did his house himself with no architect. Came out fine.', reply: 'Leela has marked this conversation unsafe for occupation.' },
    },
    pass: 'Leela passed. The photo of your flat violates three building codes.',
  },
  {
    id: 'sana',
    age: 27,
    job: 'Founder, a chai startup',
    km: 3,
    tint: '#d7a2a2',
    into: 'both',
    bar: 74,
    prompts: [
      { q: 'I won’t shut up about', a: 'Unit economics. Also cardamom.' },
      { q: 'My simple pleasures', a: 'An investor saying “let’s circle back” and actually circling back.' },
    ],
    openers: {
      best: { text: 'I run on 5 cups a day. I’m not a match, I’m your entire monthly active user base.', reply: 'Finally, retention. Come tell me what’s wrong with the ginger one.' },
      okay: { text: 'What does your startup do?', reply: 'Chai. It says chai. In the bio.' },
      bad: { text: 'I have a better idea for your startup. You just need to build it.', reply: 'Sana has passed on this round. And the next one.' },
    },
    pass: 'Sana passed. “Love the energy, come back with more traction.”',
  },
  {
    id: 'divya',
    age: 24,
    job: 'Data scientist and Bharatanatyam dancer',
    km: 9,
    tint: '#d3a06f',
    into: 'charm',
    bar: 60,
    prompts: [
      { q: 'I’m weirdly good at', a: 'Remembering birthdays, phone numbers, and exactly what you said in March.' },
      { q: 'Let’s debate', a: 'Whether two left feet can be fixed with enough training data.' },
    ],
    openers: {
      best: { text: 'I have two left feet and a strong prior that this ends badly. Update my beliefs?', reply: 'Small sample size. We’ll need more dates. I mean data.' },
      okay: { text: 'Wow, dancer and data scientist!', reply: 'Yes, there are two of me. One of us sleeps.' },
      bad: { text: 'Send a dance video.', reply: 'Divya has removed an outlier.' },
    },
    pass: 'Divya passed. Her model gave you a 3% chance. You were in the 97.',
  },
  {
    id: 'anjali',
    age: 26,
    job: 'Chartered accountant',
    km: 10,
    tint: '#a8b7c9',
    into: 'plans',
    bar: 58,
    prompts: [
      { q: 'I’m overly competitive about', a: 'Filing my returns before 1 July.' },
      { q: 'Dating me is like', a: 'an audit, but with better snacks.' },
    ],
    openers: {
      best: { text: 'Full disclosure: I still have a rent receipt from 2022 and nobody to share it with.', reply: 'You KEPT it? Stop. I’m blushing. What about the fuel bills?' },
      okay: { text: 'Can you help me save tax?', reply: 'Section 80C. There. Now ask me about me.' },
      bad: { text: 'I just show a fake HRA. Everyone does.', reply: 'Anjali has issued a notice under Section Goodbye.' },
    },
    pass: 'Anjali passed. She found a mismatch between your bio and your savings.',
  },
  {
    id: 'farah',
    age: 25,
    job: 'Pastry chef',
    km: 5,
    tint: '#e2c1c6',
    into: 'both',
    bar: 50,
    prompts: [
      { q: 'You should not go out with me if', a: 'you call every dessert “cake”.' },
      { q: 'My love language is', a: 'Feeding you something and watching your face very closely.' },
    ],
    openers: {
      best: { text: 'I once microwaved a croissant. I’m confessing now so it doesn’t come out later.', reply: 'I had to sit down. Thank you for your honesty. We can work on this.' },
      okay: { text: 'I love cake!', reply: 'It’s a mille-feuille, but okay \u{1F62D}' },
      bad: { text: 'I’m on keto. Sugar is poison.', reply: 'Farah has closed the kitchen.' },
    },
    pass: 'Farah passed. Your “I can cook” photo is Maggi.',
  },
  {
    id: 'nikita',
    age: 25,
    job: 'Product marketer, runs marathons',
    km: 6,
    tint: '#b3a7d1',
    into: 'charm',
    bar: 63,
    prompts: [
      { q: 'I take pride in', a: 'Finishing the city 10K faster than the cab that dropped me.' },
      { q: 'Change my mind about', a: 'People who say “let’s sync”.' },
    ],
    openers: {
      best: { text: 'I only run in production incidents, but my resting panic rate is excellent.', reply: 'That’s basically interval training. You’re in better shape than you think.' },
      okay: { text: 'How many km do you run?', reply: 'Enough to avoid this question \u{1F604}' },
      bad: { text: 'Let’s sync sometime this week?', reply: 'It was in the bio. It was RIGHT there in the bio.' },
    },
    pass: 'Nikita passed. She outran the notification.',
  },
];

const BY_ID = new Map(PROFILES.map((p) => [p.id, p]));

export const getProfile = (id: string): DatingProfile | undefined => BY_ID.get(id as CastId);

/* ------------------------------------------------------------------ *
 * Lines the game uses around the app
 * ------------------------------------------------------------------ */

/** How Sachin's own profile reads, from his charisma (lowest first). */
export const BIO_BY_CHARM: [number, string][] = [
  [0, 'Bio: “Ask me anything.” Nobody has.'],
  [35, 'Bio: one decent joke, three commas too many.'],
  [50, 'Bio: genuinely funny. Vikram helped.'],
  [70, 'Bio: people screenshot it, in a good way.'],
];

/** What his savings put in the photos, by ₹ thousands (lowest first). */
export const PHOTOS_BY_MONEY: [number, string][] = [
  [-1e6, 'Photos: terrace, tube light, someone’s elbow.'],
  [15, 'Photos: one trek, one wedding, same shirt.'],
  [40, 'Photos: a café with plants. You look employed.'],
  [80, 'Photos: Goa, a rooftop and good lighting.'],
];

/** Weekly recap when a match runs out of patience before the first date. */
export const EXPIRED_LINES = [
  '{her} unmatched you. Two weeks, and not even a coffee.',
  '{her} got tired of “let’s plan something”. Match expired.',
  '{her}’s chat is now a museum exhibit. Match expired.',
];
export const EXPIRED_BROKE_LINES = [
  '{her} unmatched you. Love couldn’t wait for payday.',
  '{her} asked “so, coffee?” Your bank balance answered. Match expired.',
];

/** Weekly recap when the relationship runs on empty. */
export const GHOST_LINES = [
  '{her} has stopped replying. Two blue ticks, zero blue skies. It’s over.',
  '{her}: “You’re great, I just need someone who shows up.” It’s over.',
  'You’ve been ghosted. {her}’s last seen is now just “last”.',
];

/** "Are you free this week?" She is not. */
export const NO_LINES = [
  '“Can’t, cousin’s wedding.” It’s the fourth cousin this month.',
  '“Release tonight, sorry!” You, of all people, can’t argue with that.',
  '“Raincheck? I’m already in pyjamas.” It is 6 PM.',
  '“I have a thing.” What thing? “A thing.”',
  '“omg just saw this” It was read at 9:14. It is now 11:52.',
  '“This week is packed.” Her calendar has a meeting with herself.',
];
/** Asked again after a date in the same week. */
export const NO_AGAIN_LINES = [
  '“We just met, Sachin. I also have laundry.”',
  '“Twice in one week? Let me miss you first.”',
  '“Tonight I have a date with my bed.”',
];
/** A match who isn't ready to meet yet. */
export const NO_FIRST_LINES = [
  '“This week is mad!” She has posted eleven stories from a café.',
  '“Haha yes, sometime!” Sometime is not a day.',
  '“Let me check my calendar.” The calendar said no.',
  '“Can we chat a bit more first?” Fair, honestly.',
];

/** Sachin ends it. */
export const BREAKUP_LINES = [
  '“It’s not you, it’s my notice period.” {her} took it better than the line deserved.',
  'You and {her} are over. The shared playlist is now a custody case.',
  'You told {her} in person, like an adult. It still felt awful.',
];

/**
 * The love-life card while there is no love life. Retrying often enough is the
 * Easter egg: the last answer installs the app.
 */
export const NOT_FOUND_LINES = [
  { code: '404 Not Found', text: 'No relationship found for user “sachin”.' },
  { code: '404 Not Found', text: 'Still nothing. Did you expect a different result?' },
  { code: '408 Request Timeout', text: 'She’s typing... She stopped typing.' },
  { code: '429 Too Many Requests', text: 'Desperation limit reached. Have some water.' },
  { code: '503 Service Unavailable', text: 'Cupid is down for maintenance. Vikram has been paged.' },
];

/** A week without a date. */
/** The weeks after a wedding that didn't happen. */
export const HEARTBREAK_LINES = [
  'The caterer called to ask about the headcount. You said zero, and then you sat down for a while.',
  'Your mother has stopped asking. That’s worse.',
  'A gift arrived. A pressure cooker, with both your names on it.',
  'You opened her chat to say good night. Then you remembered.',
];

/** A married week. */
export const MARRIED_LINES = [
  'You and {her} argued about curtains, and then forgot about them.',
  '{her} finished your sentence and your dessert.',
  'Dinner at home. {her} cooked, and you deployed the dishes.',
  'You and {her} fell asleep ten minutes into a film you both picked.',
  'Your mother called. She asked for {her}.',
];

export const MISSED_LINES = ['No date with {her} this week', '{her} ate the dessert alone this week', '“Busy week?” asks {her}. Again'];
export const MISSED_BROKE_LINES = ['Couldn’t afford a coffee with {her} this week', '{her} suggested dinner. Your UPI app laughed'];
