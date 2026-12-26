import type { Story } from './types';

/** A day off. No tasks, no puzzles; at most one small temptation. */
export const RECHARGE_STORIES: Story[] = [
  {
    id: 're-lie-in',
    pool: 'recharge',
    title: 'Low power mode',
    place: 'Bed · Saturday, 11:40 AM',
    beats: [
      { kind: 'panel', scene: 'bed', say: [{ cap: 'The alarm rang six times and then gave up on me, with dignity.' }] },
      { kind: 'panel', scene: 'bed', cast: [{ who: 'me', face: 'cold', side: 'right' }], sfx: { text: 'BZZZT', x: '14%', y: '38%' }, say: [{ cap: 'Then the phone. Rakesh. “Quick call? Five minutes 🙂”' }] },
    ],
    moment: {
      ask: 'The smiley is the scary part.',
      options: [
        {
          text: 'Join. It’s only five minutes.',
          grade: 'bad',
          effects: { sanity: -3, reputation: 1 },
          beat: { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'panic', side: 'right' }], say: [{ cap: 'It was ninety minutes. I attended in a blanket, on mute, like a ghost with a grievance.' }] },
        },
        {
          text: 'Aeroplane mode. Phone in the drawer.',
          grade: 'good',
          effects: { sanity: 2 },
          beat: { kind: 'panel', scene: 'bed', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'It went in with the dead batteries and the warranty cards. It’ll make friends.' }] },
        },
        {
          text: 'Send a thumbs-up. Do nothing.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'bed', cast: [{ who: 'me', face: 'smirk', side: 'right' }], say: [{ cap: '👍 The most powerful word in the corporate language. It means nothing at all.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'bed', say: [{ cap: 'I slept like a server with no traffic.', dark: true, bottom: true }] }],
  },
  {
    id: 're-gym',
    pool: 'recharge',
    title: 'Leg day',
    place: 'The gym downstairs · 6:15 AM',
    beats: [
      { kind: 'panel', scene: 'gym', say: [{ cap: 'Six in the morning. This place is full of people who have never been on call.' }] },
      { kind: 'panel', scene: 'gym', cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: 'The man next to me was lifting what looked like a small scooter.' }] },
    ],
    moment: {
      ask: 'How much goes on the bar?',
      options: [
        {
          text: 'Whatever that guy has.',
          grade: 'bad',
          effects: { energy: -4 },
          beat: { kind: 'panel', scene: 'gym', cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], sfx: { text: 'CLANG', x: '56%', y: '40%' }, say: [{ cap: 'The bar and I turned out to have different goals.' }] },
        },
        {
          text: 'Just the bar. Nobody’s watching.',
          grade: 'good',
          effects: { energy: 3 },
          beat: { kind: 'panel', scene: 'gym', cast: [{ who: 'me', face: 'smile', side: 'left', sweat: true }], say: [{ cap: 'Everyone was watching. They nodded. It felt better than a promotion.' }] },
        },
        {
          text: 'Mostly mirror selfies.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'gym', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ cap: 'Forty photos. In one of them I was nearly holding a dumbbell.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'My arms stopped working at nine. My head had gone quiet at half past six. Fair trade.' }] }],
  },
  {
    id: 're-mom',
    pool: 'recharge',
    title: 'Did you eat?',
    place: 'Balcony · Sunday call with Mom',
    beats: [
      {
        kind: 'chat',
        app: 'whatsapp',
        title: 'Mom ❤️',
        subtitle: 'typing since 7 AM',
        scene: 'balcony',
        lines: [
          { who: 'Mom', text: 'Did you eat?' },
          { who: 'me', text: 'Yes ma' },
          { who: 'Mom', text: 'What did you eat' },
        ],
      },
      { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'worried', side: 'right' }], say: [{ cap: 'I have lied to directors, recruiters and a scrum master. Never successfully to her.' }] },
    ],
    moment: {
      ask: 'You had instant noodles. At 2 AM. Standing.',
      options: [
        {
          text: '“Rice, dal, sabzi, everything.”',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'surprised', side: 'right' }], say: [{ cap: '“Send photo.” Two words. Checkmate.' }] },
        },
        {
          text: '“Can’t talk, ma. In a meeting.”',
          grade: 'bad',
          effects: { sanity: -3 },
          beat: { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'worried', side: 'right' }], say: [{ cap: '“On a Sunday?” she typed. Then: “Okay beta.” The okay hurt the most.' }] },
        },
        {
          text: 'Call her. On video. Confess.',
          grade: 'good',
          effects: { sanity: 2 },
          beat: { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'She showed me the kitchen, the new curtains and the neighbour’s cat. An hour went by like a minute.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'balcony', say: [{ cap: 'Afterwards I noticed my jaw. It had been clenched since March.', dark: true, bottom: true }] }],
  },
  {
    id: 're-cricket',
    pool: 'recharge',
    title: 'Last over',
    place: 'The ground behind the flats · 5:30 PM',
    beats: [
      { kind: 'panel', scene: 'cricket', say: [{ cap: 'Sunday. The laws of cricket apply, except where the boy who owns the bat disagrees.' }] },
      { kind: 'panel', scene: 'cricket', cast: [{ who: 'me', face: 'frown', side: 'left' }], say: [{ cap: 'Last ball. Six to win. The bowler is eleven years old and shows no mercy.' }] },
    ],
    moment: {
      ask: 'He’s running in.',
      options: [
        {
          text: 'Swing like the appraisal is already over.',
          grade: 'good',
          effects: { sanity: 2 },
          beat: { kind: 'panel', scene: 'cricket', cast: [{ who: 'me', face: 'smile', side: 'left' }], sfx: { text: 'CRACK!', x: '54%', y: '26%' }, say: [{ cap: 'It’s still going. Somewhere in Whitefield a windscreen is about to have a bad day.' }] },
        },
        {
          text: 'Take a safe single.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'cricket', cast: [{ who: 'me', face: 'cold', side: 'left' }], say: [{ cap: 'We lost by five. “Uncle played for his average,” said the bowler. Uncle. I’m twenty-four.' }] },
        },
        {
          text: 'Check your phone. It buzzed.',
          grade: 'bad',
          effects: { sanity: -2 },
          beat: { kind: 'panel', scene: 'cricket', cast: [{ who: 'me', face: 'surprised', side: 'left' }], sfx: { text: 'CLATTER', x: '50%', y: '34%' }, say: [{ cap: 'Clean bowled. By a calendar reminder.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'cricket', say: [{ cap: 'We played till we couldn’t see the ball. Then we played two more overs.', dark: true, bottom: true }] }],
  },
  {
    id: 're-tapri',
    pool: 'recharge',
    title: 'Cutting chai',
    place: 'The tapri outside gate 3 · 6 PM',
    beats: [
      { kind: 'panel', scene: 'tapri', say: [{ cap: 'Fifteen rupees a glass. Cheaper than therapy, and the queue is shorter.' }] },
      { kind: 'panel', scene: 'tapri', cast: [{ who: 'vikram', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'New rule. First person to say “sprint”, “deploy” or “Rakesh” pays.' }] },
    ],
    moment: {
      ask: 'Your turn to talk.',
      options: [
        {
          text: '“Do you think that dog has a favourite scooter?”',
          grade: 'good',
          effects: { sanity: 2 },
          beat: { kind: 'panel', scene: 'tapri', cast: [{ who: 'vikram', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'The red one. He moved to the black one in June. It was a whole thing.' }] },
        },
        {
          text: '“After this sprint, I swear I’ll—”',
          grade: 'bad',
          effects: { money: -0.1 },
          beat: { kind: 'panel', scene: 'tapri', cast: [{ who: 'vikram', face: 'smirk', side: 'right' }], say: [{ from: 'right', text: 'Bhaiya! Two more, and a bun maska. He’s paying.' }] },
        },
        {
          text: 'Say nothing. Sip loudly.',
          grade: 'okay',
          beat: { kind: 'panel', scene: 'tapri', cast: [{ who: 'me', face: 'smirk', side: 'left' }], sfx: { text: 'SLURRRP', x: '48%', y: '30%' }, say: [{ cap: 'Legally, a safe answer.' }] },
        },
      ],
    },
    end: [{ kind: 'panel', scene: 'tapri', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'Three glasses each. We solved nothing. I went back lighter by exactly one problem.' }] }],
  },
  {
    id: 're-hills',
    pool: 'recharge',
    title: 'Above the clouds',
    place: 'Nandi Hills · 5:50 AM',
    beats: [
      { kind: 'panel', scene: 'hills', say: [{ cap: 'We left at four to beat the crowd. So did the crowd.' }] },
      { kind: 'panel', scene: 'hills', span: 'half', cast: [{ who: 'neha', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'If anyone opens a laptop, I’m pushing them off.' }] },
      { kind: 'panel', scene: 'hills', span: 'half', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ from: 'left', text: 'I left mine in the car. Locked. With a note.' }] },
      { kind: 'panel', scene: 'hills', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'Then the sun came up, and for four whole minutes nobody took a photo.' }] },
    ],
  },
  {
    id: 're-plant',
    pool: 'recharge',
    title: 'Uptime',
    place: 'Balcony · 7:05 AM',
    beats: [
      { kind: 'panel', scene: 'balcony', say: [{ cap: 'Chai, a cane chair, and a tulsi plant I have kept alive for an entire quarter.' }] },
      { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'Good morning. Ninety-one days without an incident.' }] },
      { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'cold', side: 'right' }], say: [{ cap: 'It doesn’t want an update. It has no blockers. It’s the best one-on-one I’ve had all year.' }] },
    ],
  },
  {
    id: 're-film',
    pool: 'recharge',
    title: 'Same film, tenth time',
    place: 'Home · lights off',
    beats: [
      { kind: 'panel', scene: 'home', say: [{ cap: 'I watched a film I’ve seen nine times. I like knowing how something is going to end.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'worried', side: 'right' }], say: [{ cap: 'I cried at the train scene. I’ve never cried at a train scene. I blame the quarter.' }] },
      { kind: 'panel', scene: 'bed', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'Asleep by ten. Like a legend. Like my father.' }] },
    ],
  },
  {
    id: 're-laundry',
    pool: 'recharge',
    title: 'Delicates',
    place: 'Home · one enormous pile',
    beats: [
      { kind: 'panel', scene: 'home', say: [{ cap: 'The pile had been on the chair since Diwali. I think that the chair had given up.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'surprised', side: 'right' }], say: [{ cap: 'Everything went in at once. Everything came out pink. I’m now a man with a pink phase.' }] },
      { kind: 'panel', scene: 'balcony', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'Eleven pink shirts in the wind. The neighbour’s grandmother gave me a thumbs-up.' }] },
    ],
  },
  {
    id: 're-cook',
    pool: 'recharge',
    title: 'Serves two',
    place: 'Kitchen · mom on speaker',
    beats: [
      { kind: 'chat', app: 'whatsapp', title: 'Mom ❤️', subtitle: 'typing…', scene: 'home', lines: [{ who: 'me', text: 'How much salt' }, { who: 'Mom', text: 'As much as it needs' }, { who: 'me', text: 'How do I know' }, { who: 'Mom', text: 'You’ll know' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'I didn’t know. But I ate it in front of her, on video, and I took seconds.' }] },
      { kind: 'panel', scene: 'bed', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'She said that my dal looked “like dal”. I’ve had appraisals that were less kind.' }] },
    ],
  },
  {
    id: 're-haircut',
    pool: 'recharge',
    title: 'Medium short',
    place: 'Star Gents Parlour · Sunday',
    beats: [
      { kind: 'panel', scene: 'city', say: [{ cap: 'I said: “Just a little off the sides.” He’d already started. He’d started when I came through the door.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'surprised', side: 'right' }], say: [{ cap: 'He also did my eyebrows. I hadn’t asked. I’ve looked slightly surprised since four o’clock.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'Then the free head massage. Eleven minutes. I forgot my employee ID and my surname.' }] },
    ],
  },
  {
    id: 're-park',
    pool: 'recharge',
    title: 'Three laps',
    place: 'The park · 6:30 AM',
    beats: [
      { kind: 'panel', scene: 'park', say: [{ cap: 'Forty uncles were laughing on purpose, at nothing. It’s a club. It has a register.' }], weather: 'sunny' },
      { kind: 'panel', scene: 'park', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'I joined in, as a joke. Then it was real. Then I couldn’t stop, and one of them gave me water.' }], weather: 'sunny' },
      { kind: 'panel', scene: 'tapri', cast: [{ who: 'me', face: 'smirk', side: 'left' }], say: [{ cap: 'They’ve put me down for Wednesday. I’m the youngest member by thirty-one years.' }] },
    ],
  },
  {
    id: 're-gaming',
    pool: 'recharge',
    title: 'One more game',
    place: 'Home · it was only going to be one',
    beats: [
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'smirk', side: 'right' }], say: [{ cap: 'I last played this in second year. My save file was still there. So was my username. I’m not going to share it.' }] },
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'worried', side: 'right' }], say: [{ cap: 'A twelve-year-old called me “beta” over the headset and beat me nine times. He offered me tips. They were good.' }] },
      { kind: 'panel', scene: 'bed', cast: [{ who: 'me', face: 'smile', side: 'right' }], say: [{ cap: 'I stopped at midnight. The hero is resting at a campfire. So am I.' }] },
    ],
  },
  {
    id: 're-train',
    pool: 'recharge',
    title: 'Window seat',
    place: 'A slow train to nowhere much',
    beats: [
      { kind: 'panel', scene: 'hills', say: [{ cap: 'I took the first train out, got a window, and turned my phone face down on my knee.' }] },
      { kind: 'panel', scene: 'hills', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'A stranger gave me half her orange. We didn’t talk. It was the best meeting I’ve had all year.' }] },
      { kind: 'panel', scene: 'hills', say: [{ cap: 'Then I took the same train back. Nobody asked me for an update.' }] },
    ],
  },
  {
    id: 're-queue',
    pool: 'recharge',
    title: 'The dosa pilgrimage',
    place: 'Outside a very small restaurant · 7 AM',
    beats: [
      { kind: 'panel', scene: 'foodstreet', say: [{ cap: 'Fifty people were queueing for eleven tables. There was a man with a list. He had the power of a visa officer.' }] },
      { kind: 'panel', scene: 'restaurant', cast: [{ who: 'me', face: 'smile', side: 'left' }], sfx: { text: 'CRUNCH', x: '54%', y: '36%' }, say: [{ cap: 'Ninety minutes. One dosa. It was so crisp that the next table heard it.' }] },
      { kind: 'panel', scene: 'park', cast: [{ who: 'me', face: 'smile', side: 'left' }], say: [{ cap: 'I sat on a wall in the sun and did nothing, very carefully, until lunch.' }], weather: 'sunny' },
    ],
  },
];
