import type { Scenario } from '../../types';

/**
 * Love-life scenes for someone Sachin met on the dating app. They need the
 * `seeing_match` flag, which is only on while he is with a match (never with
 * Riya). `match` in the dialogue and {her} in the text become whoever that is.
 */
export const UNHINGED: Scenario[] = [
  {
    id: 'um_bill',
    category: 'romance',
    codename: 'OPERATION: SPLIT THE BILL',
    location: 'Café, Church Street · Saturday, 9:20 PM',
    briefing: 'The food was great. The company was better. Then the waiter places a small leather folder exactly halfway between them.',
    dialogue: [{ who: 'match', line: 'So... how do we do this? I never know if it’s a test.' }],
    prompt: 'Two hands hover over one bill.',
    choices: [
      { id: 'ub-honest', tone: 'Honest', verdict: 'best', text: '“Not a test. Shall we split it? Next time I’m picking somewhere cheaper.”', outcome: '{her} laughs with relief. “Thank God. I’ve been doing maths under the table since the starters.” Next week you eat at a darshini and it’s the best date yet.', lesson: 'Being straight about money early is attractive, and it saves both people from pretending.', effects: { romance: 10, sanity: 3 } },
      { id: 'ub-treat', tone: 'Diplomatic', verdict: 'okay', text: '“This one’s mine. You get dessert next time.”', cost: 3, outcome: '{her} agrees, and is already planning the dessert. A good evening, and a slightly thinner wallet.', lesson: 'Treating someone is lovely when you can afford it. Taking turns keeps it fair.', effects: { romance: 7 } },
      { id: 'ub-calc', tone: 'Strategic', verdict: 'bad', text: '“Let’s be fair about it. You had the extra garlic naan, so yours comes to ₹85 more.”', outcome: '{her} pays the ₹85. In coins. Slowly. While maintaining eye contact.', lesson: 'Fair and petty are different things. Round it off.', effects: { romance: -12 } },
      { id: 'ub-wallet', tone: 'Evasive', verdict: 'bad', text: '“I’d love to treat you, but I think I left my wallet at home. Could you get this one?”', outcome: '“You paid for the parking on UPI,” says {her}. The phone is still in your hand.', lesson: 'A small honest sentence beats a big obvious lie.', effects: { romance: -14, sanity: -3 } },
    ],
    timeout: { outcome: 'The folder sits there for so long that the waiter comes back and asks if everything is okay. Is it?', lesson: 'Awkward money moments get worse with silence.', effects: { romance: -5 } },
    requires: ['seeing_match'],
    excludes: ['engaged'],
    weight: 5,
  },
  {
    id: 'um_pager',
    category: 'romance',
    codename: 'OPERATION: PAGER DUTY',
    location: 'Rooftop restaurant · Friday, 8:45 PM',
    briefing: 'Fairy lights. A decent playlist. {her} is halfway through a very good story. Then the phone starts screaming: payments are failing in production.',
    dialogue: [
      { who: 'match', line: 'Is that... an ambulance?' },
      { who: 'karthik', line: '(incident channel) P1. Payments at 40% errors. Who’s on call? Sachin?' },
    ],
    prompt: 'It is, in fact, his on-call week.',
    choices: [
      { id: 'up-swap', tone: 'Strategic', verdict: 'best', text: 'Tell {her}, acknowledge the page, and ask Ananya for one hour of cover.', outcome: 'Ananya takes it: “Go. You owe me one.” Eight minutes, phone down, back to the story. {her} is impressed that you handled it and came back.', lesson: 'On-call is a team duty. Acknowledge fast, hand over clearly, and swap shifts before the plans, not during them.', effects: { romance: 9, reputation: 3 } },
      { id: 'up-go', tone: 'Honest', verdict: 'okay', text: '“I’m on call, I have to take this. I’m really sorry. Can I make it up to you?” Leave.', outcome: 'Payments recover in 40 minutes. {her} sends a photo of your untouched dessert, then a photo of the empty plate.', lesson: 'Owning a commitment is right. Next time, don’t book the big evening in your on-call week.', effects: { romance: -3, reputation: 6 } },
      { id: 'up-table', tone: 'Passive', verdict: 'bad', text: '“Ten minutes, I promise.” Open the laptop at the table, so that you can at least stay with her.', outcome: 'You are not listening. {her} tests this by saying she once married a goat. You say “nice, nice”.', lesson: 'Half-attention costs you both the incident and the evening.', effects: { romance: -12, reputation: 1 } },
      { id: 'up-mute', tone: 'Evasive', verdict: 'bad', text: '“Just spam.” Silence it. Somebody else always picks up, and she’s in the middle of a story.', outcome: 'Spam escalates to Rakesh, then to Meera. The dinner is lovely. Monday is not.', lesson: 'Ignoring a page doesn’t make it stop. It just picks a louder person.', effects: { romance: 3, reputation: -12 } },
    ],
    timeout: { outcome: 'The phone screams until the whole rooftop is looking. {her} asks for the bill.', lesson: 'Any decision beats a ringing phone.', effects: { romance: -6, reputation: -4 } },
    requires: ['seeing_match'],
    weight: 4,
  },
  {
    id: 'um_exposed',
    category: 'romance',
    codename: 'OPERATION: PROFILE LEAK',
    location: 'Team WhatsApp group · 10:15 AM',
    briefing: 'Vikram’s cousin is on Unhinged. Vikram’s cousin takes screenshots. The whole team is now reading Sachin’s dating profile.',
    dialogue: [
      { who: 'vikram', line: '(in the group) “6 feet, loves trekking” \u{1F602} BRO you took the lift to the first floor' },
      { who: 'rohit', line: '(in the group) “Senior Architect” is my favourite part. Since when?' },
    ],
    prompt: '37 unread messages. All of them about him.',
    choices: [
      { id: 'ux-own', tone: 'Diplomatic', verdict: 'best', text: '“The trek was to the lift.” Then fix the profile, and tell {her} yourself.', outcome: 'The group moves on by lunch. {her} replies: “I met you, Sachin. I know how tall you are.”', lesson: 'Laugh first, then correct the record. Nobody can expose what you’ve already admitted.', effects: { romance: 7, charisma: 2 } },
      { id: 'ux-ignore', tone: 'Passive', verdict: 'okay', text: 'Mute the group and get some work done. By evening they’ll have found someone else.', outcome: 'It dies down. “Senior Architect” becomes your nickname until Diwali.', lesson: 'Not every joke needs an answer, but a wrong job title does need fixing.', effects: { sanity: -2 } },
      { id: 'ux-fight', tone: 'Emotional', verdict: 'bad', text: 'Tell them calmly, and in full, why a private profile shouldn’t be passed around a work group.', outcome: 'You had a point. Nobody read past “betrayal”. There is now a sticker.', lesson: 'Raise a real boundary one to one. In a group, it turns into entertainment.', effects: { reputation: -4, sanity: -4 } },
      { id: 'ux-double', tone: 'Savage', verdict: 'bad', text: 'Stand by it. “Six feet in shoes, and I do design things.” Backing down makes it worse.', outcome: 'Someone brings a measuring tape to stand-up. {her} hears about it from Vikram’s cousin.', lesson: 'Small lies on a profile grow up to be big ones.', effects: { romance: -6, reputation: -2 } },
    ],
    timeout: { outcome: 'Sachin types, deletes, types, deletes. The group can see “typing...”. That becomes the new joke.', lesson: 'Silence is fine. Visible panic is content.', effects: { sanity: -4 } },
    requires: ['seeing_match'],
    // He has deleted the app by then.
    excludes: ['romance_serious'],
    weight: 4,
  },
  {
    id: 'um_friends',
    category: 'romance',
    codename: 'OPERATION: THE PANEL INTERVIEW',
    location: 'Bowling alley · Koramangala',
    briefing: '{her} has invited three friends. They have prepared questions. One of them has a notes app open.',
    dialogue: [
      { who: 'match', line: 'They’re very nice! They just want to ask you a few things.' },
      { who: 'match', line: '(whispers) Tanya has never liked anyone. Good luck.' },
    ],
    prompt: '“So, Sachin. Where do you see yourself in five years?”',
    choices: [
      { id: 'uf-curious', tone: 'Honest', verdict: 'best', text: 'Answer two honestly, then ask them for their most embarrassing {her} story.', outcome: 'Forty minutes of stories follow. Tanya closes the notes app. This has never happened before.', lesson: 'Curiosity beats a rehearsed pitch, with friends and with interviewers.', effects: { romance: 11, charisma: 2 } },
      { id: 'uf-star', tone: 'Strategic', verdict: 'okay', text: 'Give them structured answers, with examples and numbers. They’re clearly keeping notes.', outcome: 'Clear, structured and slightly terrifying. One friend asks if you’re hiring.', lesson: 'Interview skills are useful. Not everywhere is an interview.', effects: { romance: 3 } },
      { id: 'uf-ctc', tone: 'Savage', verdict: 'bad', text: 'Reassure them about money: what you earn now, and what you expect after the next switch.', outcome: '“Expected CTC?” says Tanya, typing. {her} studies the bowling shoes.', lesson: 'Money talk as an opener says you think that’s your best feature.', effects: { romance: -9 } },
      { id: 'uf-phone', tone: 'Passive', verdict: 'bad', text: 'Keep your answers short and let {her} do the talking. Check your phone when it gets awkward.', outcome: 'Verdict in the friends’ group, 11:42 PM: “He’s dating the phone.”', lesson: 'You don’t have to be the funniest person there. Just be there.', effects: { romance: -8 } },
    ],
    timeout: { outcome: 'He says “good question” and never gets to the answer. Tanya writes something down.', lesson: 'A short honest answer is always available.', effects: { romance: -4 } },
    requires: ['seeing_match'],
    excludes: ['engaged'],
    minStats: { romance: 35 },
    weight: 4,
  },
  {
    id: 'um_delete',
    category: 'romance',
    codename: 'OPERATION: DELETE THE APP',
    location: 'Cubbon Park · Sunday evening',
    briefing: 'Same bench, same bhel. {her} turns her phone around. The Unhinged icon is wobbling, with a small cross on its corner.',
    dialogue: [{ who: 'match', line: 'I’m going to delete it. I’d like you to delete yours too. If that’s where we are. Is that where we are?' }],
    prompt: 'His thumb is over the same icon.',
    choices: [
      { id: 'ud-serious', tone: 'Honest', verdict: 'best', text: '“That’s where we are.” Delete it, together.', outcome: 'Two icons vanish. {her} steals the last of the bhel. “One condition. When an offer comes, we read it together.”', lesson: 'Say it plainly. People can plan around a clear answer.', effects: { romance: 20, sanity: 8 }, setFlags: ['romance_serious'] },
      { id: 'ud-time', tone: 'Diplomatic', verdict: 'okay', text: '“I want this. The next few weeks are all interviews. Can we talk properly after that?”', outcome: '{her} nods and keeps her thumb where it is. “Okay. But I’m putting it on the calendar.”', lesson: 'Asking for time is fair if you also say when.', effects: { romance: 3 } },
      { id: 'ud-backup', tone: 'Evasive', verdict: 'bad', text: '“Sure. I’ll log out for now, and keep the account just in case. It’s only sensible.”', outcome: '“In case of what, Sachin?” There is no good answer. You try three.', lesson: 'Keeping a backup plan is great for databases.', effects: { romance: -18 } },
      { id: 'ud-joke', tone: 'Savage', verdict: 'bad', text: '“But my ELO is finally going up.” Keep it light. She knows that you mean yes.', outcome: '{her} laughs for one second and stops for the rest of the evening.', lesson: 'A joke is a good way in. It’s a bad place to hide.', effects: { romance: -15 } },
    ],
    timeout: { outcome: 'The icon stops wobbling on its own. {her} puts the phone away. “Never mind.”', lesson: 'Silence in a serious moment is rarely neutral.', effects: { romance: -10 } },
    requires: ['seeing_match'],
    excludes: ['romance_serious'],
    // Plays as soon as things are good enough: without this talk there's no proposal.
    // If he dodged it, she asks once more when Romance gets to 100.
    forcedWeek: 1,
    minStats: { romance: 55 },
    againAt: { romance: 100 },
  },
];
