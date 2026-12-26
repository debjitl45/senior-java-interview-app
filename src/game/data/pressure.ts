import type { CompanyKind, PressureKind } from '../types';

/**
 * The texture of an interview: what the panel says when they turn the screws,
 * what Sachin thinks, and the phone that lights up at the worst moment.
 */

export const PRESSURE_LINES: Record<Exclude<PressureKind, 'interrupt'>, string[]> = {
  doubt: ['Are you sure?', 'Is that your final answer?', 'Hmm. Want to think about that again?', 'Interesting choice. You’re confident?', 'That’s what you’re going with?'],
  silence: ['…', '*keeps typing. Doesn’t look up.*', '*a long, long pause*'],
  rapid: ['Let’s speed this up. Rapid fire — twenty seconds each.', 'We’re behind schedule. Quick answers, please. Twenty seconds.'],
  scribble: ['*writes something down. Underlines it twice.*', '*makes a note. Doesn’t say what it is.*'],
  praise: ['Not bad. Most candidates miss that one.', 'Okay. That’s actually correct.', 'Good. Moving on.'],
  director: ['Mind if our Director sits in? Just observing. Ignore them.', 'Oh — our Director is joining us. Carry on as if they’re not here.'],
  fomo: ['The last candidate got this in ten seconds.', 'Most people at your level get this one.', 'Your batchmate cleared this round last week, by the way.'],
};

export const INTERRUPTIONS: Record<CompanyKind, string> = {
  product: 'Sorry — prod incident. Give me one minute.',
  bank: 'Excuse me. Compliance is calling. This can’t wait.',
  service: 'Sorry, client escalation from Ohio. Two minutes.',
  startup: 'Hold on — investors on the other line.',
  telecom: 'One sec, a tower just went down in Jaipur.',
  lala: 'Ek minute — haan bhai, GST wala kaam ho gaya?',
};

/** "Praise" that follows a wrong answer isn't praise. */
export const FAKE_PRAISE = ['Hmm. Interesting.', 'Okay. Let’s… move on.'];
export const SCRIBBLE_RIGHT = '*writes something down.* Impossible to tell if it’s good.';

/** A phone lights up mid-question. */
export interface Ping {
  app: string;
  badge: string;
  color: string;
  from: string;
  text: string;
}

export const FOMO_PINGS: Ping[] = [
  { app: 'LinkedIn', badge: 'in', color: '#0a66c2', from: 'Neha Gupta · batchmate', text: 'Thrilled to share that I’ve joined Googly as SDE-2! \u{1F389} 412 reactions' },
  { app: 'WhatsApp', badge: '\u{1F4AC}', color: '#25d366', from: 'College Gang · Aman', text: 'bhai mera Envydia ho gaya \u{1F973} 52 LPA' },
  { app: 'LinkedIn', badge: 'in', color: '#0a66c2', from: 'Rohit · your teammate', text: 'Excited to announce my new role at Basebook! Grateful for the journey.' },
  { app: 'Phone', badge: '\u{1F4DE}', color: '#16a34a', from: 'Mom', text: 'Sharma ji ka beta got a US offer. Call me after your interview.' },
  { app: 'Naukri', badge: 'N', color: '#2563eb', from: 'Naukri', text: 'Your profile appeared in 0 searches this week.' },
  { app: 'LinkedIn', badge: 'in', color: '#0a66c2', from: 'Priya · college senior', text: 'Promoted to Staff Engineer. Humbled. \u{1F64F}' },
  { app: 'WhatsApp', badge: '\u{1F4AC}', color: '#25d366', from: 'Vikram', text: 'bro all the best!! btw Tanvi got an offer from Pear \u{1F62D}' },
];

/** Sachin's inner monologue. */
export const THOUGHTS = {
  start: ['I straightened my collar. It didn’t help.', 'Deep breath. You’ve done this before. Sort of.'],
  tier: [
    ['Warm-up question. Don’t overthink it, Sachin.', 'Easy one. Which is exactly why it felt like a trap.'],
    ['I knew this. I definitely knew this. Probably.', 'Two years of Java. Show them, Sachin.'],
    ['The questions were getting heavier. So was the silence.', 'Medium. My brain was negotiating with my nerves.'],
    ['The kind of question that ends careers. Or at least interviews.', 'A hard one. I could hear the AC humming.'],
    ['No clock. Somehow that was worse.', 'The boss question. Everything before this was small talk.'],
  ],
  shaky: ['My heart was drumming a tabla solo against my ribs.', 'The AC was on full blast. I was sweating anyway.', 'Focus. The words were starting to swim.'],
  right: ['One more down. Don’t smile. Don’t jinx it.', 'Right answer. For a second, I felt like a senior engineer.', 'Correct. My shoulders came down an inch.'],
  wrong: ['Wrong. I knew it the moment the words left my mouth.', 'There it was — the look. The polite, fatal look.', 'Wrong. Somewhere, my LeetCode streak wept.'],
  timeout: ['Time’s up. My brain had left the building before I did.'],
  doubt: ['“Are you sure?” Three words. Enough to make me doubt my own name.', 'Was I sure? I wasn’t sure of anything anymore.'],
  silence: ['Not a word. Just a pen, writing something down. It felt like a verdict.', 'The silence stretched like a Jira ticket nobody wanted.'],
  fomo: ['Of course. Everyone was getting offers except me.', 'Somewhere, Sharma ji’s son was getting another promotion.'],
  interrupt: ['They took the call. I sat there, smiling at nothing, like an idiot.', 'The clock stopped. My nerves didn’t.'],
  director: ['The door opened. Someone senior walked in and sat in the corner. Nobody introduced them. Nobody had to.'],
  rapid: ['Rapid fire. Of course it was rapid fire.'],
  praise: ['A compliment. In an interview. I didn’t trust it.'],
  scribble: ['What did they write? WHAT DID THEY WRITE?'],
  breathe: ['In for four. Hold for four. Out for four. The room came back into focus.'],
  tunnel: ['The options blurred. Tunnel vision. Breathe, Sachin.'],
  barRaiser: ['A new face. Colder than the last one.'],
};

/** First impressions of the building, by kind of company. */
export const ARRIVAL: Record<CompanyKind, string[]> = {
  product: [
    'Glass, steel and free kombucha. The kind of building that makes you check your shoes.',
    'The revolving door had better reflexes than me. It took two attempts.',
    'A slide between two floors. An actual slide. Grown men were queueing for it.',
    'Every meeting room was named after a dead scientist or a living dessert.',
  ],
  bank: [
    'Marble floors. Security guards who looked like they’d audited God.',
    'The lobby was so quiet that I could hear the interest compounding.',
    'Twelve clocks for twelve cities. By all of them, I was early and underdressed.',
    'A fountain in the lobby. I made a wish. A guard asked me to declare it.',
  ],
  service: [
    'A campus the size of a small town. Three security checks. One visitor badge that didn’t work.',
    'A shuttle bus, a golf cart, and a map that said “You are here”. I wasn’t.',
    'Forty identical buildings. A gardener gave me directions. He’d done this before.',
    'They took a photo of me for the badge. I looked like a man reporting himself missing.',
  ],
  startup: [
    'A co-working floor, a neon sign that said HUSTLE, and a ping-pong table nobody had time for.',
    'The reception was a bean bag. The receptionist was also the CFO.',
    'A whiteboard by the door: “DAYS SINCE LAST PIVOT: 0”.',
    'The doorbell played a gong. Eleven people looked up, hoping that I was funding.',
  ],
  telecom: [
    'A tower full of people who knew exactly why your network drops in the lift.',
    'The largest network in the country, and exactly one bar of signal in the lobby.',
    'A wall of screens with every tower in India on it. One was blinking. Nobody was looking at that one.',
    'I called the front desk to say I’d arrived. “The person you are calling is not reachable.”',
  ],
  lala: [
    'A shop-house in an industrial lane. The board said “Infotech”. The smell said “pharmacy”.',
    'Two scooters, one cow, and a printed A4 sheet on the door: “HR UPSTAIR”.',
    'The staircase had been painted halfway up. The painter had asked for his money.',
    'A garlanded photo of the founder’s father in the lobby. The eyes followed my salary expectations.',
  ],
};

/** HR pressure, one caption per question. */
export const HR_PRESSURE = [
  'My resume, scrolled through slowly. Too slowly.',
  'The “culture fit” round. Nobody knows what that means. Everybody fails it.',
  'A smile from HR is like terms and conditions: nobody reads it.',
  'There was a printed copy of my LinkedIn on the table. With highlights.',
];
