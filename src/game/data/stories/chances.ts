import type { Story } from './types';

/** One short comic for each of the week's low-hanging fruit. The mini-games have their own screens. */
export const CHANCE_STORIES: Story[] = [
  {
    id: 'opp-cert',
    pool: 'opp:o-cert',
    title: 'First come, first served',
    place: 'Your desk · voucher link opens at 11:00:00',
    beats: [
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'frown', side: 'right' }], say: [{ cap: 'Ten vouchers. Four hundred employees. One form, hosted on a prayer.' }] },
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'smile', side: 'right' }], sfx: { text: 'CLICK', x: '18%', y: '40%' }, say: [{ cap: 'Eleven o’clock and one second. Two years of ticket-booking websites had prepared me for this.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'worried', side: 'right' }], say: [{ cap: 'Then forty hours of availability zones. I passed. I now dream in regions.' }] },
    ],
  },
  {
    id: 'opp-viral',
    pool: 'opp:o-viral',
    title: 'Humbled to announce',
    place: 'LinkedIn · 40,112 impressions and climbing',
    beats: [
      {
        kind: 'post',
        scene: 'office',
        text: ['It was 3 AM. Production was down.', 'I was scared.', 'Then I remembered: servers are people too.', 'Here’s what debugging taught me about leadership 👇'],
        likes: 'Meera Bansal and 1,284 others',
        comments: [
          { who: 'rohit', text: 'Wasn’t it your commit that broke it?' },
          { who: 'pooja', text: 'So inspiring! 🙌 Please fill in your timesheet.' },
        ],
      },
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'surprised', side: 'right' }], say: [{ cap: 'Forty thousand people. A stranger in Finland called me a visionary. My mother hasn’t liked it yet.' }] },
    ],
  },
  {
    id: 'opp-gym',
    pool: 'opp:o-gym',
    title: 'Free trial',
    place: 'The gym downstairs · day one of seven',
    beats: [
      { kind: 'panel', scene: 'gym', say: [{ cap: 'The receptionist took one look at my posture and handed me the longer form.' }] },
      { kind: 'panel', scene: 'gym', cast: [{ who: 'me', face: 'worried', side: 'left', sweat: true }], sfx: { text: 'HUFF', x: '56%', y: '34%' }, say: [{ cap: 'That was the warm-up. I asked when the workout ends. He said, “In life?”' }] },
      { kind: 'panel', scene: 'gym', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'Day three. I took the stairs. All of them. Nobody clapped, so I clapped.' }] },
    ],
  },
  {
    id: 'opp-lunch',
    pool: 'opp:o-skip-lunch',
    title: 'Table for the director',
    place: 'Cafeteria · 1:10 PM',
    beats: [
      { kind: 'panel', scene: 'cafeteria', say: [{ cap: 'Meera Bansal takes one open lunch a week. People treat it like a tax inspection.' }] },
      { kind: 'panel', scene: 'cafeteria', cast: [{ who: 'meera', face: 'talk', side: 'right' }], say: [{ from: 'right', text: 'No agenda. If you could change one thing about this place, what would it be?' }] },
    ],
    moment: {
      ask: 'Your rice is getting cold. So is the room.',
      options: [
        {
          text: '“Nothing. Everything’s great.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'cafeteria', cast: [{ who: 'meera', face: 'neutral', side: 'right' }], say: [{ from: 'right', text: 'Everyone says that. Then I read the anonymous survey.' }] },
        },
        {
          text: '“The release takes forty steps. I timed it. Six of them are waiting.”',
          grade: 'good',
          effects: { reputation: 2 },
          beat: { kind: 'panel', scene: 'cafeteria', cast: [{ who: 'meera', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You timed it. Nobody ever times it. Send me that.' }] },
        },
        {
          text: '“How long have you got?”',
          grade: 'bad',
          effects: { reputation: -2 },
          beat: { kind: 'panel', scene: 'cafeteria', cast: [{ who: 'meera', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'Thirty minutes. You’ve now used one of them on that.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'cafeteria', cast: [{ who: 'rohit', face: 'smirk', side: 'right' }], say: [{ from: 'right', text: 'You had lunch with her? What did she say about me? Nothing? Interesting. Interesting.' }] }],
  },
  {
    id: 'opp-bonus',
    pool: 'opp:o-bonus',
    title: 'Happy Diwali',
    place: 'Everyone’s phone · at exactly the same second',
    beats: [
      {
        kind: 'chat',
        app: 'whatsapp',
        title: 'Your Bank',
        subtitle: 'verified',
        scene: 'party',
        lines: [
          { who: 'Your Bank', text: '₹20,000.00 credited to your a/c. Info: DIWALI BONUS.' },
          { who: 'Your Bank', text: 'You are pre-approved for a loan of ₹20,000!' },
        ],
      },
      { kind: 'panel', scene: 'party', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'For one evening nobody said “alignment”. We lit up the lawn and ate till the kaju katli ran out.' }] },
    ],
  },
  {
    id: 'opp-referral',
    pool: 'opp:o-referral',
    title: 'Batch of 2022',
    place: 'WhatsApp · a name you haven’t seen since convocation',
    beats: [
      {
        kind: 'chat',
        app: 'whatsapp',
        title: 'Priya (college)',
        subtitle: 'online',
        scene: 'home',
        lines: [
          { who: 'Priya', text: 'Send your resume. Not the one with the photo.' },
          { who: 'me', text: 'How do you know there’s one with a photo' },
          { who: 'Priya', text: 'Everyone from our batch has one with a photo' },
        ],
      },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'I copied her notes for four years. Now she’s pushing my name up a pile. Some debts you just say thank you for.' }] },
    ],
  },
  {
    id: 'opp-hack-win',
    pool: 'opp:o-hackathon:win',
    title: 'Forty-eight hours',
    place: 'Tech park, hall B · Sunday, 3 AM',
    beats: [
      { kind: 'panel', scene: 'hackathon', say: [{ cap: 'Nine pizzas down. The demo works on one laptop, if nobody breathes near it.' }] },
      { kind: 'panel', scene: 'hackathon', cast: [{ who: 'neha', face: 'surprised', side: 'right' }], say: [{ from: 'right', text: 'Don’t touch anything. Don’t even look at it. It’s passing.' }] },
      { kind: 'panel', scene: 'stage', opts: { label: 'WINNER' }, cast: [{ who: 'me', face: 'surprised', side: 'left' }], sfx: { text: 'DRUMROLL', x: '34%', y: '62%', rotate: -3 }, say: [{ cap: 'They mispronounced our team’s name. It was the most beautiful sound I’d ever heard.' }] },
    ],
  },
  {
    id: 'opp-hack-lose',
    pool: 'opp:o-hackathon:lose',
    title: 'Forty-eight hours',
    place: 'Tech park, hall B · Sunday, 3 AM',
    beats: [
      { kind: 'panel', scene: 'hackathon', say: [{ cap: 'Nine pizzas down. One teammate asleep on a bean bag. The bean bag is also a teammate now.' }] },
      { kind: 'panel', scene: 'hackathon', cast: [{ who: 'vikram', face: 'worried', side: 'right' }], say: [{ from: 'right', text: 'The demo worked till I said “the demo works”.' }] },
      { kind: 'panel', scene: 'stage', opts: { label: 'TODO APP' }, cast: [{ who: 'me', face: 'cold', side: 'left' }], say: [{ cap: 'First prize went to a to-do list. With blockchain. We clapped like adults.' }] },
    ],
  },
  {
    id: 'opp-meditate',
    pool: 'opp:o-meditate',
    title: 'Breathe in',
    place: 'Balcony · ten minutes, allegedly',
    beats: [
      { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'cold', side: 'right' }], say: [{ cap: '“Notice your thoughts,” said the voice. “Let them pass.”' }] },
      { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'surprised', side: 'right' }], say: [{ from: 'right', text: 'The null check! Line 84!' }] },
      { kind: 'panel', scene: 'balcony', say: [{ cap: 'I wrote it down, closed my eyes, and started again. The second time, there was only the traffic. It was enough.', dark: true, bottom: true }] },
    ],
  },
  {
    id: 'opp-toast',
    pool: 'opp:o-toastmasters',
    title: 'Table topics',
    place: 'Training room 2 · two minutes on the clock',
    beats: [
      { kind: 'panel', scene: 'stage', opts: { label: 'TABLE TOPICS' }, say: [{ cap: 'They hand you a slip of paper. You talk for two minutes. There are no slides to hide behind.' }] },
      { kind: 'panel', scene: 'stage', opts: { label: 'TABLE TOPICS' }, cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], say: [{ cap: 'Mine said: “If you were a vegetable.”' }] },
    ],
    moment: {
      ask: 'Forty people look up.',
      options: [
        {
          text: '“An onion. Many layers. Makes people cry during reviews.”',
          grade: 'good',
          effects: { charisma: 1 },
          beat: { kind: 'panel', scene: 'stage', opts: { label: 'TABLE TOPICS' }, cast: [{ who: 'me', face: 'smile', side: 'left' }], sfx: { text: 'HAHAHA', x: '54%', y: '66%' }, say: [{ cap: 'They laughed. On purpose. At the right bit.' }] },
        },
        {
          text: '“Could I… share my screen?”',
          grade: 'bad',
          effects: { charisma: -1 },
          beat: { kind: 'panel', scene: 'stage', opts: { label: 'TABLE TOPICS' }, cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: 'A hundred and eight seconds of silence. I know, because the timer lady told me.' }] },
        },
        {
          text: '“A potato. Goes with everyone.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'stage', opts: { label: 'TABLE TOPICS' }, cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ cap: 'Polite applause. The potato of applause.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'pantry', cast: [{ who: 'pooja', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You said “um” only nineteen times! Last week’s winner had thirty-one.' }] }],
  },
  {
    id: 'opp-meetup',
    pool: 'opp:o-meetup',
    title: 'Lightning talk',
    place: 'Java user group · sixty chairs, forty samosas',
    beats: [
      { kind: 'panel', scene: 'stage', opts: { label: 'VIRTUAL THREADS' }, say: [{ cap: 'Sixty people. Forty samosas. The real concurrency problem was at the back of the room.' }] },
      { kind: 'panel', scene: 'stage', opts: { label: 'QUESTIONS?' }, cast: [{ who: 'me', face: 'talk', side: 'left' }], say: [{ from: 'center', text: 'More of a comment than a question. Why not just use Kotlin?' }] },
    ],
    moment: {
      ask: 'There’s one at every meetup.',
      options: [
        {
          text: '“Skill issue.”',
          grade: 'bad',
          effects: { network: -2 },
          beat: { kind: 'panel', scene: 'stage', opts: { label: 'QUESTIONS?' }, cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: 'He was the organiser. He was also holding the samosas.' }] },
        },
        {
          text: '“Good question. Let’s take it offline.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'stage', opts: { label: 'QUESTIONS?' }, cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ cap: 'Offline: the place where questions go to rest.' }] },
        },
        {
          text: '“I like Kotlin. I also like dosa. I still eat rice every day.”',
          grade: 'good',
          effects: { network: 2 },
          beat: { kind: 'panel', scene: 'stage', opts: { label: 'QUESTIONS?' }, cast: [{ who: 'me', face: 'smile', side: 'left' }], sfx: { text: 'CLAP CLAP', x: '52%', y: '66%' }, say: [{ cap: 'Applause. He wrote it down. He’ll use it at the next meetup.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'pantry', cast: [{ who: 'karthik', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Good talk. I saved you a samosa. Half a samosa. Here’s my card.' }] }],
  },
  {
    id: 'opp-automate',
    pool: 'opp:o-automate',
    title: 'Forty steps',
    place: 'Release night · for the last time',
    beats: [
      { kind: 'panel', scene: 'office', opts: { late: true, seed: 'auto' }, cast: [{ who: 'me', face: 'cold', side: 'right' }], say: [{ cap: 'Step 1: open the sheet. Step 2: tell everyone you’ve opened the sheet. It went on like that.' }] },
      {
        kind: 'terminal',
        scene: 'desk',
        lines: [
          { text: '$ ./release.sh --yes-really', tone: 'cmd' },
          { text: '✔ build      1m 12s', tone: 'ok' },
          { text: '✔ tests      812 passed', tone: 'ok' },
          { text: '✔ deploy     green', tone: 'ok' },
          { text: '✔ step 31    “ping Rakesh” (automated)', tone: 'ok' },
          { text: 'Done in 4m 03s. Previously: one Thursday.', tone: 'dim' },
        ],
      },
      { kind: 'panel', scene: 'office', cast: [{ who: 'rakesh', face: 'surprised', side: 'right' }], say: [{ from: 'right', text: 'It’s done? But we’d booked the war room. I ordered dinner.' }] },
    ],
  },
  {
    id: 'opp-trip',
    pool: 'opp:o-trip',
    title: 'Out of office',
    place: 'Gokarna · twelve hours by bus from the nearest stand-up',
    beats: [
      { kind: 'panel', scene: 'beach', say: [{ cap: 'One bus, five friends, one speaker, and no agreement at all about the playlist.' }] },
      { kind: 'panel', scene: 'beach', cast: [{ who: 'me', face: 'cold', side: 'left' }], say: [{ cap: 'The laptop stayed home. I reached for it twice, like a phantom limb.' }] },
    ],
    moment: {
      ask: 'One bar of signal, if you stand on that rock.',
      options: [
        {
          text: 'Climb the rock. Just to check.',
          grade: 'bad',
          effects: { sanity: -4 },
          beat: { kind: 'panel', scene: 'beach', cast: [{ who: 'me', face: 'worried', side: 'left' }], sfx: { text: 'PING PING PING', x: '40%', y: '30%' }, say: [{ cap: 'Ninety-four messages. Ninety-three were birthday wishes for someone called Suresh.' }] },
        },
        {
          text: 'Give Vikram the phone. Run into the sea.',
          grade: 'good',
          effects: { sanity: 3 },
          beat: { kind: 'panel', scene: 'beach', cast: [{ who: 'vikram', face: 'smile', side: 'right' }], sfx: { text: 'SPLASH', x: '14%', y: '56%' }, say: [{ from: 'right', text: 'HE’S STILL WEARING HIS ID CARD!' }] },
        },
        {
          text: 'Sit. Watch the sun do its job.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'beach', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'It went down right on time. No retro. No notes.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'beach', say: [{ cap: 'On Monday there was sand in my keyboard. I left it there.', dark: true, bottom: true }] }],
  },
  {
    id: 'opp-tiffin',
    pool: 'opp:o-tiffin',
    title: 'Fragile: contains love',
    place: 'PG gate · one parcel, four kilos of tape',
    beats: [
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'surprised', side: 'right' }], say: [{ cap: 'It took me ten minutes and a house key to open. She tapes boxes like they contain evidence.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'Theplas, mango pickle, and a note: “Eat properly. Share with Vikram. Not all of it.”' }] },
    ],
  },
  {
    id: 'opp-arrears',
    pool: 'opp:o-arrears',
    title: 'With regret',
    place: 'Inbox · from Payroll, of all people',
    beats: [
      {
        kind: 'chat',
        app: 'email',
        title: 'Correction to your Q2 salary',
        subtitle: 'Payroll · Infinite Loop',
        scene: 'office',
        lines: [{ who: 'Payroll', text: 'We regret that you were underpaid last quarter. ₹10,000 has been credited. We also regret the delay in regretting this.' }],
      },
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'I printed it out. Payroll, saying sorry. My grandchildren won’t believe me.' }] },
    ],
  },
  {
    id: 'opp-course',
    pool: 'opp:o-course',
    title: 'Ends tonight',
    place: 'A website · offer expires in 03:59',
    beats: [
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'surprised', side: 'right' }], say: [{ cap: 'Was ₹4,999. Now ₹499. The countdown said four minutes. It has said that since 2021.' }] },
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'Lesson one: “Draw a box.” I drew a box. I labelled it “Database”. I felt unstoppable.' }] },
    ],
  },
  {
    id: 'opp-recruiter',
    pool: 'opp:o-recruiter',
    title: 'Quick chat',
    place: 'The fire stairs · speaking softly',
    beats: [
      { kind: 'panel', scene: 'outside', cast: [{ who: 'me', face: 'talk', side: 'left' }], say: [{ from: 'left', text: 'Yes, I can talk freely. No, that’s not my manager behind me. It’s a plant.' }] },
      { kind: 'panel', scene: 'outside', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ cap: '“Fast-paced. Like a family.” I asked about the pay. The line went so quiet I could hear her Excel.' }] },
    ],
  },
  {
    id: 'opp-nap',
    pool: 'opp:o-nap',
    title: 'Floor three',
    place: 'Nap pod 1 of 2 · 2:45 PM',
    beats: [
      { kind: 'panel', scene: 'office', cast: [{ who: 'me', face: 'smirk', side: 'right' }], say: [{ cap: 'They looked like something a dentist would drive on the moon. Nobody had dared.' }] },
      { kind: 'panel', scene: 'bed', say: [{ cap: 'Twenty minutes. I dreamt that a pull request was approved without a single comment.', dark: true }] },
      { kind: 'panel', scene: 'office', cast: [{ who: 'meera', face: 'surprised', side: 'right' }], say: [{ from: 'right', text: 'Oh! Sorry. Is the other one free?' }] },
    ],
  },
];
