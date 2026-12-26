import type { CastId } from '../../types';
import type { Story } from './types';

/** What each of them says when she sits down for the first time. */
export const FIRST_LINES: Partial<Record<CastId, string>> = {
  kavya: 'This menu has six fonts. I’m trying very hard not to look at it.',
  isha: 'Sit up straight. Sorry. Occupational habit. Hi!',
  naina: 'I did some research. I think you’re undervalued.',
  tara: 'Relax. I only write jokes about the bad dates.',
  zoya: 'I’ve planned two hundred trips and I still got lost finding this place.',
  aditi: 'Is there cat hair on me? There’s always cat hair on me.',
  leela: 'Let’s sit away from that pillar. Long story. Trust me.',
  sana: 'Full disclosure: I will be judging the chai.',
  divya: 'My model gave tonight a 71% chance. You’re already above average.',
  anjali: 'I kept the bill from my cab. It’s not you, it’s who I am.',
  farah: 'Don’t order the tiramisu. Just trust me on this one.',
  nikita: 'I ran here. Literally. Give me one second.',
};

/* ------------------------------------------------------------------ *
 * A café and a long walk
 * ------------------------------------------------------------------ */

const CAFE: Story[] = [
  {
    id: 'cafe-walk',
    pool: 'date:cafe',
    title: 'One by two',
    place: 'A café by the bookshops · 6:40 PM · light rain',
    beats: [
      { kind: 'panel', scene: 'cafe', say: [{ cap: 'Our usual street. The rain had one job, and it was doing overtime.' }] },
      { kind: 'panel', scene: 'cafe', span: 'half', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You’re on time. Who are you, and what did you do with Sachin?' }] },
      { kind: 'panel', scene: 'cafe', span: 'half', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ from: 'left', text: 'I blocked my calendar. It says “production issue”.' }] },
    ],
    moment: {
      ask: '{her}: “Tell me something about you that isn’t work.”',
      options: [
        {
          text: '“My side project has 94% test coverage.”',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'I said isn’t work, Sachin.' }] },
        },
        {
          text: '“I’ve kept every movie ticket since college. The ink is gone. I still know which is which.”',
          grade: 'good',
          effects: { romance: 2 },
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Okay. That’s the best answer I’ve had all year.' }] },
        },
        {
          text: '“I like music, movies and travelling.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You and 1.4 billion others. Go on, I’ll wait.' }] },
        },
      ],
    },
    end: [
      {
        kind: 'panel',
        scene: 'together',
        ratio: '5 / 4',
        say: [{ cap: 'We walked till the chai stalls shut. My phone had eleven alerts. I found out the next day.', bottom: true }],
      },
    ],
  },
  {
    id: 'cafe-bookshop',
    pool: 'date:cafe',
    title: 'Page one',
    place: 'A side street · 7:15 PM',
    beats: [
      { kind: 'panel', scene: 'cafe', say: [{ cap: 'Two filter coffees, one brownie. She took the corner piece. I let her. Call it love, or cowardice.' }] },
      { kind: 'panel', scene: 'bookshop', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ cap: 'Then a bookshop with no floor left to stand on.' }, { from: 'right', text: 'Pick one for me. No pressure. Full pressure.' }] },
    ],
    moment: {
      ask: 'Six thousand books. One chance.',
      options: [
        {
          text: 'The one with someone’s notes in the margins.',
          grade: 'good',
          effects: { romance: 2 },
          beat: { kind: 'panel', scene: 'bookshop', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Somebody loved this one already. You’re dangerous in a bookshop.' }] },
        },
        {
          text: 'The bestseller next to the till.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'bookshop', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Safe. Like a man who orders a plain dosa.' }] },
        },
        {
          text: 'A thick one about Java. Third edition.',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'bookshop', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'I’ll hold it while you think about what you’ve done.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'bookshop', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'She bought two and made me promise to read one. It is 600 pages. I am on page one.' }] }],
  },
  {
    id: 'cafe-foodstreet',
    pool: 'date:cafe',
    title: 'Medium spicy',
    place: 'The food street · 8:20 PM',
    beats: [
      { kind: 'panel', scene: 'foodstreet', say: [{ cap: 'The café was full. So we walked, and did what this city does best: ate standing up.' }] },
      { kind: 'panel', scene: 'foodstreet', span: 'half', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ from: 'left', text: 'How spicy can it be?' }] },
      { kind: 'panel', scene: 'foodstreet', span: 'half', cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], sfx: { text: 'HAAAH!', x: '52%', y: '20%' }, say: [{ cap: 'It could be very.', bottom: true }] },
    ],
    moment: {
      ask: 'One dosa left. Two of you.',
      options: [
        {
          text: '“Split it. Fifty-fifty, like engineers.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'foodstreet', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You measured it. You actually measured it.' }] },
        },
        {
          text: '“I paid, so technically…”',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'foodstreet', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'Wow. The dosa and I are both leaving.' }] },
        },
        {
          text: '“All yours. I’ll just film you pretending you didn’t want it.”',
          grade: 'good',
          effects: { romance: 2 },
          beat: { kind: 'panel', scene: 'foodstreet', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Delete that. No, wait. Send it to me first.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'city', say: [{ cap: 'She fell asleep in the cab with chutney on her sleeve. I have never been this full, or this happy.', dark: true }] }],
  },
  {
    id: 'cafe-rain',
    pool: 'date:cafe',
    title: 'Zero percent chance',
    place: 'A bus stop by the lake · 9:05 PM · pouring',
    beats: [
      { kind: 'panel', scene: 'cafe', say: [{ cap: 'The weather app said zero percent. The weather app works in sales.' }] },
      {
        kind: 'panel',
        scene: 'busstop',
        rain: true,
        cast: [
          { who: 'me', face: 'worried', side: 'left', size: 0.84 },
          { who: 'her', face: 'smile', side: 'right', size: 0.84 },
        ],
        say: [{ from: 'right', text: 'A laptop bag, two chargers, and no umbrella.' }],
      },
    ],
    moment: {
      ask: 'She’s shivering a little.',
      options: [
        {
          text: '“Take my jacket. It has the company logo on it. I’m sorry.”',
          grade: 'good',
          effects: { romance: 2 },
          beat: { kind: 'panel', scene: 'busstop', rain: true, cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'This is the ugliest romantic thing anyone has ever done.' }] },
        },
        {
          text: '“Could you hold my laptop bag under your coat?”',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'busstop', rain: true, cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'The laptop. You’re worried about the laptop.' }] },
        },
        {
          text: '“The cab is four minutes away.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'busstop', rain: true, cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'It’s been four minutes away for twenty minutes.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'busstop', rain: true, say: [{ cap: 'A bus came. We let it go. And the one after that.', dark: true }] }],
  },
  {
    id: 'cafe-dog',
    pool: 'date:cafe',
    title: 'Plus one',
    place: 'The big park · Sunday morning',
    beats: [
      { kind: 'panel', scene: 'cafe', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ from: 'left', text: 'Two coffees to go, please. We’re walking.' }] },
      { kind: 'panel', scene: 'park', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Don’t look now, but that dog has been following us for ten minutes.' }] },
    ],
    moment: {
      ask: 'The dog sits down on your shoe.',
      options: [
        {
          text: '“I have commitment issues. Also with dogs.”',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'park', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'Interesting thing to say out loud.' }] },
        },
        {
          text: '“Then he’s invited. He needs a name, though.”',
          grade: 'good',
          effects: { romance: 2 },
          beat: { kind: 'panel', scene: 'park', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'NullPointer. Because he came out of nowhere.' }] },
        },
        {
          text: '“Cute. Do you think he’s vaccinated?”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'park', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Very responsible. Slightly killed the moment.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'park', cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: 'He left us for a family with biscuits. We talked about it all the way home, like a break-up.' }] }],
  },
  {
    id: 'cafe-song',
    pool: 'date:cafe',
    title: 'One earphone each',
    place: 'Somewhere to somewhere else · 10:10 PM',
    beats: [
      { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'They’re putting the chairs on the tables. That’s either romantic or a hint.' }] },
      { kind: 'panel', scene: 'together', ratio: '5 / 4', say: [{ cap: 'We walked the long way. One umbrella, one pair of earphones, and exactly one song’s worth of battery.', bottom: true }] },
    ],
    moment: {
      ask: '{her}: “Four percent. Your pick. Make it count.”',
      options: [
        {
          text: 'The tune she was humming on the stairs last week.',
          grade: 'good',
          effects: { romance: 2 },
          beat: { kind: 'panel', scene: 'city', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You remembered that? I didn’t even know I was humming.' }] },
        },
        {
          text: 'Something sad and in Hindi. It’s always something sad and in Hindi.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'city', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Nobody has broken up with you, Sachin. Smile.' }] },
        },
        {
          text: '“There’s this great podcast about Kubernetes.”',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'city', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'And that was the battery. Thank God.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'terrace', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'Forty minutes on foot. The map said twelve. For once I didn’t check the map.' }] }],
  },
];

/* ------------------------------------------------------------------ *
 * Rooftop dinner
 * ------------------------------------------------------------------ */

const ROOFTOP: Story[] = [
  {
    id: 'roof-candle',
    pool: 'date:rooftop',
    title: 'Fourteenth floor',
    place: 'A rooftop, fourteen floors up · 8:30 PM',
    beats: [
      { kind: 'panel', scene: 'restaurant', say: [{ cap: 'Fourteenth floor. The candle probably cost more than my lunch.' }] },
      { kind: 'panel', scene: 'restaurant', span: 'half', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You always read the right side of the menu first.' }] },
      { kind: 'panel', scene: 'restaurant', span: 'half', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ from: 'left', text: 'It’s where the plot twists are.' }] },
    ],
    moment: {
      ask: '{her}: “If a job takes you to another city… what happens to this?”',
      options: [
        {
          text: '“Depends on the package.”',
          grade: 'bad',
          effects: { romance: -3 },
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'And there it is.' }] },
        },
        {
          text: '“People do long distance. We’d work it out.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You can’t even work out the Wi-Fi at my place.' }] },
        },
        {
          text: '“Then it isn’t a good enough job. I’ll keep looking.”',
          grade: 'good',
          effects: { romance: 3 },
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Good answer. Don’t tell HR you gave it.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'skyline', ratio: '5 / 4', say: [{ cap: 'For two hours the city carried on without us. It managed.', dark: true }] }],
  },
  {
    id: 'roof-gig',
    pool: 'date:rooftop',
    title: 'Live at nine',
    place: 'A rooftop, then a basement · 9:40 PM',
    beats: [
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Finish that. There’s a band downstairs and I know the drummer’s ex.' }] },
      { kind: 'panel', scene: 'gig', say: [{ cap: 'The bass moved into my ribs and started paying rent.' }], sfx: { text: 'DHOOM', x: '58%', y: '30%' } },
    ],
    moment: {
      ask: 'She’s already in the crowd, waving you over.',
      options: [
        {
          text: 'Dance. Badly. With confidence.',
          grade: 'good',
          effects: { romance: 3 },
          beat: {
            kind: 'panel',
            scene: 'gig',
            cast: [
              { who: 'me', face: 'smile', side: 'left', size: 0.84 },
              { who: 'her', face: 'smile', side: 'right', size: 0.84 },
            ],
            say: [{ from: 'right', text: 'What is that? Is that a dance? I love it.' }],
          },
        },
        {
          text: 'Offer to look after the bags.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'gig', cast: [{ who: 'me', face: 'cold', side: 'left' }], say: [{ cap: 'Two handbags, one helmet, zero regrets. Some regrets.' }] },
        },
        {
          text: '“Isn’t it a bit loud? There’s a decibel app I can run.”',
          grade: 'bad',
          effects: { romance: -3 },
          beat: { kind: 'panel', scene: 'gig', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'You are twenty-four. How are you sixty?' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'gig', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'I can’t hear out of the left ear and there is video evidence. Ten out of ten.' }] }],
  },
  {
    id: 'roof-comedy',
    pool: 'date:rooftop',
    title: 'Front row',
    place: 'Dinner and an open mic · 9:15 PM',
    beats: [
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ from: 'left', text: 'I got us front-row seats. For the comedy show.' }] },
      { kind: 'panel', scene: 'comedy', say: [{ cap: 'Rule one of a comedy club: never sit in the front row.' }, { from: 'center', text: 'You, sir! Nice shirt. What do you do?' }] },
    ],
    moment: {
      ask: 'A spotlight. Eighty people. One microphone.',
      options: [
        {
          text: '“I’d rather not say.”',
          grade: 'bad',
          effects: { romance: -3 },
          beat: { kind: 'panel', scene: 'comedy', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ cap: 'The whole room groaned. So did she.' }] },
        },
        {
          text: '“Java. It’s like this date: long set-up, but it works.”',
          grade: 'good',
          effects: { romance: 3 },
          beat: { kind: 'panel', scene: 'comedy', cast: [{ who: 'her', face: 'smile', side: 'right' }], sfx: { text: 'HAHAHA', x: '10%', y: '46%' }, say: [{ from: 'right', text: 'I’m telling everyone you said that.' }] },
        },
        {
          text: '“IT.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'comedy', cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ from: 'center', text: 'Of course. Sir, blink twice if you’re on notice period.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'comedy', cast: [{ who: 'me', face: 'cold', side: 'left' }], say: [{ cap: 'He used me as material for ten more minutes. She laughed at all of it. Worth every rupee.' }] }],
  },
  {
    id: 'roof-rain',
    pool: 'date:rooftop',
    title: 'No reservation',
    place: 'A rooftop · 8:50 PM · the sky opens',
    beats: [
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ from: 'left', text: 'I checked the forecast. Twice. Perfect evening.' }] },
      { kind: 'panel', scene: 'restaurant', rain: true, cast: [{ who: 'me', face: 'surprised', side: 'left' }], sfx: { text: 'KRAKOOM', x: '50%', y: '16%' }, say: [{ cap: 'The rain came without a reservation and took every table.', bottom: true }] },
    ],
    moment: {
      ask: 'The paneer is swimming. Everyone is running inside.',
      options: [
        {
          text: 'Save the kulfi. Two spoons, one umbrella.',
          grade: 'good',
          effects: { romance: 3 },
          beat: { kind: 'panel', scene: 'restaurant', rain: true, cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You saved dessert. Not the phone. Not the wallet. Dessert.' }] },
        },
        {
          text: 'Ask the manager for a refund first.',
          grade: 'bad',
          effects: { romance: -3 },
          beat: { kind: 'panel', scene: 'restaurant', rain: true, cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'I’m standing in the rain, Sachin.' }] },
        },
        {
          text: 'Run inside with everybody else.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'lift', opts: { label: '▼ 3' }, cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Your hair looks like a git diff.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'busstop', rain: true, say: [{ cap: 'We ate kulfi at a bus stop, soaked, at ₹5,000 a plate. I’d pay it again.', dark: true }] }],
  },
  {
    id: 'roof-mom',
    pool: 'date:rooftop',
    title: 'Unknown number',
    place: 'Table six · 9:05 PM',
    beats: [
      { kind: 'panel', scene: 'restaurant', say: [{ cap: 'Everything was going well. That should have worried me.' }] },
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], sfx: { text: 'BZZZT', x: '16%', y: '40%' }, say: [{ from: 'right', text: 'It’s my mother. She wants to say hi. On video.' }] },
    ],
    moment: {
      ask: 'The phone is already turning towards you.',
      options: [
        {
          text: 'Smile, fold your hands, ask aunty about her knee.',
          grade: 'good',
          effects: { romance: 3 },
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You remembered the knee. She’s telling the whole family.' }] },
        },
        {
          text: 'Wave from a safe distance.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'me', face: 'worried', side: 'left', sweat: true }], say: [{ cap: '“He looks thin,” said the phone. It wasn’t wrong.' }] },
        },
        {
          text: 'Drop your fork. Stay under the table.',
          grade: 'bad',
          effects: { romance: -3 },
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'She can see your shoes, Sachin.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'terrace', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'I have faced directors, bar raisers and a payroll outage. None of them asked what I had for lunch.' }] }],
  },
];

/* ------------------------------------------------------------------ *
 * First dates
 * ------------------------------------------------------------------ */

const FIRST: Story[] = [
  {
    id: 'first-cafe-early',
    pool: 'first:cafe',
    title: 'Hello, World',
    place: 'A corner café · twenty minutes early',
    beats: [
      { kind: 'panel', scene: 'cafe', cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: 'I was twenty minutes early. I walked past the door four times so it wouldn’t show.' }] },
      { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: '{first}' }] },
    ],
    moment: {
      ask: '{her}: “Okay. Worst thing about you. Go.”',
      options: [
        {
          text: '“I’m a perfectionist.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'That’s an interview answer. Try again in ten minutes.' }] },
        },
        {
          text: '“I’ve walked past this café four times tonight.”',
          grade: 'good',
          effects: { romance: 3 },
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'I know. I was at the window. I counted five.' }] },
        },
        {
          text: '“My ex had a list.”',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'Let’s… order.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'park', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'She laughed with her whole face. I forgot my order, my pin, and where I’d parked.' }] }],
  },
  {
    id: 'first-cafe-walk',
    pool: 'first:cafe',
    title: 'Version 1.0',
    place: 'A corner table · 6:30 PM',
    beats: [
      { kind: 'panel', scene: 'cafe', say: [{ cap: 'I’d prepared three topics and two jokes. I’d tested them on Vikram. He asked for a refund.' }] },
      { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: '{first}' }] },
    ],
    moment: {
      ask: 'A silence. The polite kind. It’s your turn.',
      options: [
        {
          text: 'Ask what the best part of her week was. Then actually listen.',
          grade: 'good',
          effects: { romance: 3 },
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Nobody ever asks that. Okay, so on Tuesday…' }] },
        },
        {
          text: 'Explain garbage collection using the sugar packets.',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'Am I the packet being collected?' }] },
        },
        {
          text: 'Prepared joke number two.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'cafe', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'You practised that. It’s fine. It’s sweet.' }] },
        },
      ],
    },
    end: [
      {
        kind: 'panel',
        scene: 'together',
        ratio: '5 / 4',
        say: [{ cap: 'One coffee became three, and three became a walk. Nobody said “let’s circle back”.', bottom: true }],
      },
    ],
  },
  {
    id: 'first-roof-shirt',
    pool: 'first:rooftop',
    title: 'The good shirt',
    place: 'A rooftop you can almost afford · 8:00 PM',
    beats: [
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'me', face: 'worried', side: 'left', sweat: true }], say: [{ cap: 'I’d ironed the front of the shirt. The back was between me and the chair.' }] },
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: '{first}' }] },
    ],
    moment: {
      ask: '{her}: “Is that… your interview shirt?”',
      options: [
        {
          text: '“It’s the only one I own that has ever had good news in it.”',
          grade: 'good',
          effects: { romance: 3 },
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Then let’s not ruin its record.' }] },
        },
        {
          text: '“It’s dry-clean only. Please be careful with the gravy.”',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'I’ll… keep the gravy over here, then.' }] },
        },
        {
          text: '“…Yes.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Honest. So, where do you see us in five years?' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'skyline', ratio: '5 / 4', say: [{ from: 'right', text: 'I’d do this again. You’re picking the place. I’m picking the shirt.' }] }],
  },
  {
    id: 'first-roof-menu',
    pool: 'first:rooftop',
    title: 'Chef’s special',
    place: 'Table for two, by the railing · 8:15 PM',
    beats: [
      { kind: 'panel', scene: 'restaurant', say: [{ cap: 'I couldn’t pronounce half the menu. I ordered by price, like my ancestors.' }] },
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: '{first}' }] },
    ],
    moment: {
      ask: 'The bill lands exactly between you.',
      options: [
        {
          text: 'Open a spreadsheet.',
          grade: 'bad',
          effects: { romance: -2 },
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'disappointed', side: 'right' }], say: [{ from: 'right', text: 'You added a column for bread.' }] },
        },
        {
          text: '“I’ve got this one. You get the next one.”',
          grade: 'good',
          effects: { romance: 3 },
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'her', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'The next one. Smooth, Sachin. Very smooth.' }] },
        },
        {
          text: 'Pay fast, before you can see the total.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'restaurant', cast: [{ who: 'me', face: 'panic', side: 'left' }], say: [{ cap: 'I saw the total.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'lift', opts: { label: '▼ 14' }, cast: [{ who: 'me', face: 'smile', side: 'center' }], say: [{ cap: 'Fourteen floors down. I smiled at the doors the whole way, like an idiot, like a winner.' }] }],
  },
];

export const DATE_STORIES: Story[] = [...CAFE, ...ROOFTOP, ...FIRST];
