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
    place: 'The building gate · one parcel, four kilos of tape',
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
  {
    id: 'opp-guard',
    pool: 'opp:o-guard',
    title: 'Infinite loop',
    place: 'The main gate · 9:20 PM',
    beats: [
      { kind: 'panel', scene: 'reception', say: [{ cap: 'Ramesh had a notebook, a borrowed laptop and a program that had been printing “Hello” since Tuesday.' }] },
      { kind: 'panel', scene: 'reception', cast: [{ who: 'me', face: 'talk', side: 'left' }], say: [{ cap: '“You never told it when to stop,” I said. He looked at the gate, and at the clock. “Nobody told me either, sir.”' }] },
      { kind: 'panel', scene: 'outside', opts: { late: true, seed: 'guard' }, cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'It stopped at ten. He saluted the laptop. Since then I’ve never had to show my badge.' }] },
    ],
  },
  {
    id: 'opp-rainday',
    pool: 'opp:o-rain-holiday',
    title: 'Orange alert',
    place: 'Home · 7:02 AM',
    beats: [
      { kind: 'panel', scene: 'city', say: [{ cap: 'The road outside had become a river. An auto went past, sideways, with great confidence.' }], weather: 'rain' },
      { kind: 'panel', scene: 'bed', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'I read the mail twice, for joy. Then I went back to sleep, for the company.' }] },
      { kind: 'chat', app: 'slack', title: '#general', subtitle: '412 members', scene: 'home', lines: [{ who: 'rakesh', text: 'Everyone safe? Good. Stand-up at 9:30 as usual' }, { who: 'vikram', text: 'sir my wifi is under water' }, { who: 'rakesh', text: 'You are typing this on wifi' }] },
    ],
  },
  {
    id: 'opp-antakshari',
    pool: 'opp:o-antakshari',
    title: 'The letter “th”',
    place: 'Main hall · sudden death',
    beats: [
      { kind: 'panel', scene: 'stage', say: [{ cap: 'Sales had been singing for twenty minutes without breathing. It’s basically their job.' }] },
      { kind: 'panel', scene: 'stage', cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], say: [{ cap: 'Then it came. “Th.” The whole of Backend turned and looked at me.' }] },
      { kind: 'panel', scene: 'party', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'I sang. Badly, loudly, with both arms. Nobody in Sales knew the second verse. NOBODY.' }] },
    ],
  },
  {
    id: 'opp-book',
    pool: 'opp:o-book',
    title: 'Free to a good home',
    place: 'Fourth floor · next to the printers',
    beats: [
      { kind: 'panel', scene: 'bookshop', say: [{ cap: 'Two hundred books. The last date stamped in most of them was “2009”.' }] },
      { kind: 'panel', scene: 'bookshop', cast: [{ who: 'me', face: 'surprised', side: 'left' }], say: [{ cap: 'And there it was. Inside, in blue pen: “Rakesh. 2011. My future.” I bought him a coffee and didn’t say why.' }] },
    ],
  },
  {
    id: 'opp-blood',
    pool: 'opp:o-blood',
    title: 'One unit',
    place: 'Ground floor · chair three',
    beats: [
      { kind: 'panel', scene: 'reception', cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: '“First time?” asked the nurse. I said no, and then I looked at the needle, and then I said yes.' }] },
      { kind: 'panel', scene: 'reception', cast: [{ who: 'rohit', face: 'surprised', side: 'right' }], sfx: { text: 'THUD', x: '14%', y: '60%' }, say: [{ cap: 'Rohit had come for the biscuit. He fainted when somebody ELSE gave blood.' }] },
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ cap: 'I wore the sticker all day. “BE KIND TO ME. I’M DOWN ONE UNIT.” It worked on everyone but Jira.' }] },
    ],
  },
  {
    id: 'opp-cricket',
    pool: 'opp:o-cricket',
    title: 'Two to win',
    place: 'Turf 2 · under the lights',
    beats: [
      { kind: 'panel', scene: 'cricket', say: [{ cap: 'The net was so low that a six was also a wicket. The rules took longer than the match.' }] },
      { kind: 'panel', scene: 'cricket', cast: [{ who: 'me', face: 'surprised', side: 'left' }], sfx: { text: 'THWACK', x: '52%', y: '34%' }, say: [{ cap: 'Last ball. I closed my eyes, swung, and hit Karthik’s car. Four runs. And one repair bill.' }] },
      { kind: 'panel', scene: 'foodstreet', cast: [{ who: 'karthik', face: 'smirk', side: 'right' }], say: [{ cap: 'He paid for the kebabs himself. “Good shot,” he said, looking at the dent. He’s a man of principle.' }] },
    ],
  },
  {
    id: 'opp-monitor',
    pool: 'opp:o-old-monitor',
    title: 'Twenty-seven inches',
    place: 'Basement · it’s every man for himself',
    beats: [
      { kind: 'panel', scene: 'lift', opts: { label: '▼ B1' }, cast: [{ who: 'me', face: 'smirk', side: 'center' }], say: [{ cap: 'The lift was full of people pretending that they weren’t going to the basement.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'I carried it home on the metro like a newborn. A lady offered me her seat. For the monitor.' }] },
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ cap: 'There’s a dead pixel in the middle of line 40. I’ve decided that it’s a breakpoint.' }] },
    ],
  },
  {
    id: 'opp-reunion',
    pool: 'opp:o-reunion',
    title: 'Batch of 2024',
    place: 'Family restaurant · table for ten',
    beats: [
      { kind: 'panel', scene: 'restaurant', say: [{ cap: 'Two years out of college. We’d all said that we hadn’t changed. We were all holding our stomachs in.' }] },
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'me', face: 'surprised', side: 'left' }], say: [{ cap: 'The drone man used to copy my assignments. He slid his card across the biryani. “Now you can copy mine.”' }] },
      { kind: 'panel', scene: 'skyline', say: [{ cap: 'We stood in the car park until 1 AM saying goodbye. Nobody had said that much at the table.' }] },
    ],
  },
  {
    id: 'opp-newyear',
    pool: 'opp:o-newyear',
    title: 'Happy new year',
    place: 'Vikram’s terrace · 11:58 PM',
    beats: [
      { kind: 'panel', scene: 'terrace', cast: [{ who: 'vikram', face: 'smile', side: 'right' }], say: [{ cap: 'Vikram had laminated the permission letter. He showed it to everyone who came up the stairs.' }] },
      { kind: 'panel', scene: 'terrace', cast: [{ who: 'me', face: 'smile', side: 'left' }], sfx: { text: 'BOOM', x: '58%', y: '22%' }, say: [{ cap: '“This year,” said forty people together, and nobody finished the sentence, because the whole sky went BOOM.' }] },
      { kind: 'panel', scene: 'foodstreet', say: [{ cap: 'First meal of the year: Maggi, 2 AM, one plate between five people. My best start in ages.' }] },
    ],
  },
  {
    id: 'opp-kites',
    pool: 'opp:o-kites',
    title: 'Kai po che',
    place: 'Office roof · a very good wind',
    beats: [
      { kind: 'panel', scene: 'terrace', cast: [{ who: 'karthik', face: 'neutral', side: 'right' }], say: [{ cap: 'Karthik had calculated the wind speed. Tanmay had brought glue and a dream.' }], weather: 'sunny' },
      { kind: 'panel', scene: 'terrace', cast: [{ who: 'me', face: 'surprised', side: 'left' }], sfx: { text: 'KAI PO CHE!', x: '44%', y: '26%' }, say: [{ cap: 'My kite went up. It cut Karthik’s. The whole of Platform watched it drift across the highway.' }], weather: 'sunny' },
      { kind: 'panel', scene: 'terrace', cast: [{ who: 'karthik', face: 'frown', side: 'right' }], say: [{ cap: 'There’s an incident report. Root cause: “Sachin.”' }], weather: 'sunny' },
    ],
  },
  {
    id: 'opp-garba',
    pool: 'opp:o-garba',
    title: 'Two steps, clap',
    place: 'Parking lot B · night six',
    beats: [
      { kind: 'panel', scene: 'party', say: [{ cap: 'Somebody’s aunt showed me the steps. “Two, two, clap.” I’m an engineer. I can count to two.' }] },
      { kind: 'panel', scene: 'party', cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], sfx: { text: 'CLAP', x: '60%', y: '36%' }, say: [{ cap: 'I clapped on three. The circle is fast, and it has no reverse gear.' }] },
      { kind: 'panel', scene: 'party', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'By eleven I’d got it. By midnight I was teaching Sales. By morning I couldn’t use the stairs.' }] },
    ],
  },
  {
    id: 'opp-podcast',
    pool: 'opp:o-podcast',
    title: 'Two Pointers',
    place: 'Somebody’s wardrobe · recording',
    beats: [
      { kind: 'panel', scene: 'home', say: [{ cap: 'The studio was a wardrobe. “It’s for the acoustics,” said the host, from between two winter coats.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'talk', side: 'left' }], say: [{ cap: 'I told the 3 AM story. For forty minutes. I did the voices. I did Rakesh TWICE.' }] },
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'surprised', side: 'left' }], say: [{ cap: 'It’s their most popular episode. A hundred and nine plays. Rakesh is thirty-one of them.' }] },
    ],
  },
  {
    id: 'opp-plant',
    pool: 'opp:o-plant',
    title: 'Employee of the month',
    place: 'Your desk · next to the window',
    beats: [
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'I named it Kafka. It doesn’t say much, and I’m never sure that my message has arrived.' }] },
      { kind: 'panel', scene: 'desk', cast: [{ who: 'me', face: 'surprised', side: 'left' }], say: [{ cap: 'On Friday there was a new leaf. I told eleven people. I had a photo ready.' }] },
    ],
  },
  {
    id: 'opp-cat',
    pool: 'opp:o-cat',
    title: 'Rack four',
    place: 'Server room · 18 degrees',
    beats: [
      { kind: 'panel', scene: 'office', opts: { late: true, seed: 'cat' }, say: [{ cap: '“She’s sitting on the payments database,” whispered the man from Facilities. “She looks… senior.”' }] },
      { kind: 'panel', scene: 'pantry', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ cap: 'I offered fish from the canteen. She considered it for a while, like a counter-offer.' }] },
      { kind: 'panel', scene: 'office', cast: [{ who: 'neha', face: 'smile', side: 'right' }], say: [{ cap: 'She lives at reception now. Her badge says “Principal Cat”. Payments has never been faster.' }] },
    ],
  },
  {
    id: 'opp-expense',
    pool: 'opp:o-expense',
    title: 'Status: approved',
    place: 'Your inbox · seven months later',
    beats: [
      { kind: 'chat', app: 'email', title: 'Expense #20771: APPROVED', subtitle: 'finance-noreply', scene: 'desk', lines: [{ who: 'Finance', text: 'Your claim from March (“1 taxi, 1 sad dinner”) has been approved. Please allow 3–5 business days for happiness.' }] },
      { kind: 'panel', scene: 'cafeteria', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'I’d stopped believing. I bought samosas for the whole row, and told them it was from the taxi.' }] },
    ],
  },
  {
    id: 'opp-quiz',
    pool: 'opp:o-quiz',
    title: 'Table four',
    place: 'Quiz night · the tech round',
    beats: [
      { kind: 'panel', scene: 'gig', say: [{ cap: 'Our team was called “Quizteama Aguilera”. It wasn’t my idea, but I defended it.' }] },
      { kind: 'panel', scene: 'gig', cast: [{ who: 'me', face: 'worried', side: 'left', sweat: true }], say: [{ cap: '“What does the J in Jenkins stand for?” The chef looked at me. The historian looked at me. I’ve never felt so useful, or so unsure.' }] },
      { kind: 'panel', scene: 'gig', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'We came second. The prize was a mug and three new friends. The mug leaks.' }] },
    ],
  },
];
