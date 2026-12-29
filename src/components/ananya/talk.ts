/** What Ananya says when you, and not Sachin, sit across the table. */

export const LINES = {
  lobby: 'I’m Ananya. I’ve been doing this to Sachin for a year. Phone off, laptop shut. Who are we preparing for?',
  company: 'Good choice. Then today I’m that panel. I won’t be nice about it.',
  nothing: 'You have to pick something. “Vibes” is not a topic.',
  start: 'Sit. A few quick ones first, to wake your brain up.',
  opener: 'Let’s begin the way they all begin. Out loud, please. I’m not a mind reader.',
  toTalk: 'Enough multiple choice. Real panels don’t give you four options. Talk to me.',
  talk: ['Next situation. Take a breath, then talk.', 'This one comes up a lot. Start with the answer, then the why.', 'Imagine I’ve just walked in and know nothing.', 'Think out loud. I’m listening for the order you say things in.', 'Two minutes. I won’t interrupt. Much.'],
  nudge: ['Fine. Start with this, and carry on from there.', 'One nudge. It costs you that point.'],
  hinted: ['Right, with a push. In the real one, nobody pushes.', 'There you go. You knew it. You just wanted company.'],
  tooShort: (s: number) => `${s} second${s === 1 ? '' : 's'}. In a real room that’s a pause, not an answer. Tick what you really said.`,
  tooLong: (m: number) => `${m} minutes. They’d have stopped you at two. Answer first, detail second. Now tick what you said.`,
  check: ['Good length. Now be honest: tick only what you said out loud.', 'Okay. Here’s what I was listening for. No cheating, I was there.'],
  strong: ['That’s the answer. So now I make it harder.', 'Good. You said it in the right order too. And then they ask you this.', 'Nice. I nearly wrote that down. Follow-up.'],
  half: ['The bones are there. They’ll push on the rest. Like this.', 'Half of it. A panel would now lean forward. So will I.', 'Decent. You left them a gap, and this is what they do with a gap.'],
  weak: ['That one goes on the list. Better in front of me than them. Follow-up anyway.', 'You circled it and never landed. It happens. One more push.', 'Hmm. We’ll read that one tonight. What about this?'],
  pushYes: ['There it is.', 'See? You do know it.', 'Good. Say it with that face in the real one.'],
  pushNo: ['Now you know it. That’s what this room is for.', 'Then it’s good that I asked and not they.', 'Write it down. By hand.'],
  hr: 'Last thing. I’m HR now. See, I’m smiling. That’s how you know it’s dangerous. Which one would you say?',
} as const;

/** The verdict, by stars. Same stamps as in the campaign. */
export const CLOSING = [
  'Honestly? They’d thank you for your time. So we’re not going there yet. Same table, next week.',
  'There’s an offer in there somewhere, hiding behind a few gaps. You’ve got the list now.',
  'I’d hire you. I’d complain about it to my manager for a week, but I’d hire you.',
  'Okay. That was annoying. You’re ready. Go and book the real one.',
] as const;
