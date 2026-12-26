import { bad, good, me, okay, place, says } from './shots';
import type { Story } from './types';

/* ------------------------------------------------------------------ *
 * Netflux & chill, at the flat
 * ------------------------------------------------------------------ */

const HOME: Story[] = [
  {
    id: 'home-choosing',
    pool: 'date:home',
    title: 'What do you want to watch?',
    place: 'The flat · 8:30 PM · popcorn ready',
    beats: [place('movienight', 'I had cleaned the flat. That is, I had moved everything into the bedroom and shut the door.'), says('movienight', 'her', 'smile', 'You pick.', 'Two words. The hardest system design question of my life.')],
    moment: {
      ask: '9:15 PM. You’re still scrolling.',
      options: [
        good('“We close our eyes, scroll, and marry whatever we land on.”', says('movienight', 'her', 'smile', 'A Finnish documentary about ice. We’re watching all of it.')),
        okay('Play the same comfort show for the ninth time.', says('movienight', 'her', 'smile', 'I know this one. You say the lines a second before they do.')),
        bad('“There’s a three-hour keynote I’ve been saving.”', says('movienight', 'her', 'disappointed', 'I’ve seen how you look at that cloud provider. I’m not competing.')),
      ],
    },
    end: [{ kind: 'panel', scene: 'movienight', say: [{ cap: 'We chose for fifty minutes and watched for twelve. She was asleep on my arm. I didn’t move till two.', dark: true, bottom: true }] }],
  },
  {
    id: 'home-cooking',
    pool: 'date:home',
    title: 'Chef’s night in',
    place: 'The flat’s kitchen · one working burner',
    beats: [me('noodles', 'smirk', 'I promised her pasta. I had pasta, an onion, and the confidence of a man who had watched one video.'), says('movienight', 'her', 'smile', 'What’s that smell? Is that dinner, or the building?')],
    moment: {
      ask: 'Smoke. Quite a lot of it.',
      options: [
        good('Open the window, open the delivery app, open your arms. “Rollback.”', says('movienight', 'her', 'smile', 'Best rollback I’ve ever seen. Extra cheese on mine.')),
        bad('“It’s supposed to look like that.”', says('movienight', 'her', 'disappointed', 'It’s supposed to be on fire?')),
        okay('Serve the part that isn’t black.', says('movienight', 'her', 'smile', 'All four pieces. You’re too kind.')),
      ],
    },
    end: [me('movienight', 'smile', 'We ate pizza on the floor and gave the pan a proper funeral. Netflux asked if we were still watching. We weren’t.')],
  },
  {
    id: 'home-powercut',
    pool: 'date:home',
    title: 'Power cut',
    place: 'The flat · episode six, the last ten minutes',
    beats: [says('movienight', 'her', 'smile', 'Shh. He’s about to say who did it.'), { kind: 'panel', scene: 'balcony', sfx: { text: 'PHUT', x: '40%', y: '30%' }, say: [{ cap: 'And the whole street went dark. Somewhere, an inverter beeped twice and gave up.' }] }],
    moment: {
      ask: 'No light, no Wi-Fi, no ending.',
      options: [
        good('“Fine. I’ll act out the ending. All six characters.”', says('balcony', 'her', 'smile', 'The butler has your accent. This is better than the real one.')),
        okay('Light every candle you own. Both of them.', says('balcony', 'her', 'smile', 'One of these is a mosquito coil, Sachin.')),
        bad('Spend forty minutes on hold with the electricity board.', says('balcony', 'her', 'disappointed', 'Say hello to them from me.')),
      ],
    },
    end: [place('balcony', 'The power came back at midnight. Neither of us got up to switch the TV on.', true)],
  },
  {
    id: 'home-blanket',
    pool: 'date:home',
    title: 'One blanket',
    place: 'The flat · a horror film, her idea',
    beats: [says('movienight', 'her', 'smile', 'You’re not scared, are you?'), { kind: 'panel', scene: 'movienight', cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], sfx: { text: 'CREAK', x: '58%', y: '30%' }, say: [{ cap: 'I deploy on Fridays. I fear nothing. I had been holding the same piece of popcorn since the opening credits.' }] }],
    moment: {
      ask: 'The ghost is behind the door. So is your nerve.',
      options: [
        good('“I’m terrified. Hold my hand and don’t tell Vikram.”', says('movienight', 'her', 'smile', 'I’ve already texted Vikram. Come here.')),
        okay('Watch the subtitles. Only the subtitles.', says('movienight', 'her', 'smile', '“[Eerie music]”. You flinched at “[Eerie music]”.')),
        bad('“That ghost’s authentication makes no sense.”', says('movienight', 'her', 'disappointed', 'And now it isn’t scary, and it isn’t fun.')),
      ],
    },
    end: [me('movienight', 'smile', 'She walked me to my own kitchen for water. We’ll never speak of it. She has spoken of it to everyone.')],
  },
];

/* ------------------------------------------------------------------ *
 * A film at JVM Cinemas
 * ------------------------------------------------------------------ */

const MOVIE: Story[] = [
  {
    id: 'movie-popcorn',
    pool: 'date:movie',
    title: 'Large or regular',
    place: 'JVM Cinemas · “Write once, watch anywhere”',
    beats: [place('cinema', 'Two tickets: ₹600. One bucket of popcorn: a home loan.'), says('cinema', 'her', 'smile', 'For only ninety rupees more you get the large.', 'She said it exactly the way the counter boy had.')],
    moment: {
      ask: 'One bucket. Two hands. One armrest.',
      options: [
        good('Put the bucket on her side and pretend that you planned it.', says('cinema', 'her', 'smile', 'You let me hold the popcorn. This is getting serious.')),
        okay('Agree on a fair turn-taking protocol.', says('cinema', 'her', 'smile', 'We’re not a load balancer. Just eat.')),
        bad('Finish half of it during the ads.', says('cinema', 'her', 'disappointed', 'The film hasn’t started. The popcorn has ended.')),
      ],
    },
    end: [me('cinema', 'smile', 'I couldn’t tell you what the film was about. Our hands met in the caramel at minute forty.')],
  },
  {
    id: 'movie-spoiler',
    pool: 'date:movie',
    title: 'Row G',
    place: 'JVM Cinemas, screen 4 · first day, first show',
    beats: [{ kind: 'panel', scene: 'cinema', sfx: { text: 'WHISTLE!', x: '52%', y: '24%' }, say: [{ cap: 'The hero hadn’t entered yet. His shoe had. The whole hall was already on its feet.' }] }, { kind: 'panel', scene: 'cinema', cast: [{ who: 'me', face: 'frown', side: 'left' }], say: [{ cap: 'The uncle in row F was explaining the plot. On a phone call. To someone who had seen it.' }] }],
    moment: {
      ask: 'He’s about to reveal the twist.',
      options: [
        good('Start clapping and whistling till nobody can hear him.', says('cinema', 'her', 'smile', 'You whistled! With your fingers! Who ARE you?')),
        bad('Google the ending, to be prepared.', says('cinema', 'her', 'disappointed', 'I can see your screen. Now I know too.')),
        okay('“Uncle. Please.” Very politely.', says('cinema', 'her', 'smile', 'He offered you a samosa. You took the samosa.')),
      ],
    },
    end: [place('cinema', 'The hero jumped from one train to another train, in the air. She gripped my hand. Physics left the hall.', true)],
  },
  {
    id: 'movie-cry',
    pool: 'date:movie',
    title: 'Something in my eye',
    place: 'JVM Cinemas · an animated film, for children',
    beats: [says('cinema', 'her', 'smile', 'It’s about a lost elephant. We’ll be the oldest people here.'), { kind: 'panel', scene: 'cinema', cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: 'Then the elephant found his mother. Twelve children and I handled it very differently.' }] }],
    moment: {
      ask: 'She’s looking at you. The lights are coming on.',
      options: [
        good('“I’m crying. He remembered her smell.”', says('cinema', 'her', 'smile', 'Oh, come here. I started at the river scene.')),
        okay('“It’s the air conditioning.”', says('cinema', 'her', 'smile', 'It’s very emotional air conditioning.')),
        bad('“The rendering was good. Did you see the fur?”', says('cinema', 'her', 'disappointed', 'He found his MOTHER, Sachin.')),
      ],
    },
    end: [me('cinema', 'smile', 'A six-year-old gave me a tissue on the way out. I kept it. It has dinosaurs on it.')],
  },
  {
    id: 'movie-wronghall',
    pool: 'date:movie',
    title: 'Screen 3, not 8',
    place: 'JVM Cinemas · eleven minutes in',
    beats: [me('cinema', 'cold', 'We had booked a romantic comedy. Eleven minutes in, a submarine exploded.'), says('cinema', 'her', 'smile', 'I don’t want to worry you. I think that the man with the eyepatch isn’t the love interest.')],
    moment: {
      ask: 'It’s in Korean. There are no subtitles.',
      options: [
        good('Stay, and whisper the dialogue for both of the admirals.', says('cinema', 'her', 'smile', '“Did you finish the Jira ticket, Captain?” Stop. I can’t breathe.')),
        okay('Sneak out on hands and knees.', says('cinema', 'her', 'smile', 'You said sorry to an empty seat.')),
        bad('Go and argue at the counter for the rest of the film.', says('cinema', 'her', 'disappointed', 'You got forty rupees back. You missed me.')),
      ],
    },
    end: [me('cinema', 'smile', 'To this day neither of us knows what that film was called. It’s our favourite.')],
  },
];

/* ------------------------------------------------------------------ *
 * Bowling and the arcade
 * ------------------------------------------------------------------ */

const ARCADE: Story[] = [
  {
    id: 'arcade-gutter',
    pool: 'date:arcade',
    title: 'Gutter ball',
    place: 'Bowling alley · lane 7 · rented shoes, size 9, mostly',
    beats: [me('bowling', 'smirk', 'I explained the angle, the spin and the friction. She nodded the whole way through.'), { kind: 'panel', scene: 'bowling', cast: [{ who: 'her', face: 'smile', side: 'right' }], sfx: { text: 'STRIKE!', x: '12%', y: '34%' }, say: [{ from: 'right', text: 'Like that?' }] }],
    moment: {
      ask: 'Your turn. She’s filming.',
      options: [
        good('Bow to the pins, bowl backwards between your legs, accept fate.', says('bowling', 'her', 'smile', 'It hit one! ONE! I’m so proud of you!')),
        okay('Ask for the bumpers. The ones for children.', says('bowling', 'her', 'smile', 'He’s twenty-four, and yes, he’d like the dinosaur ramp too.')),
        bad('“The floor on this lane isn’t level.”', says('bowling', 'her', 'disappointed', 'I’m on the same lane, Sachin.')),
      ],
    },
    end: [me('bowling', 'smile', 'Final score: 141 to 38. She had it printed. It’s on her fridge.')],
  },
  {
    id: 'arcade-claw',
    pool: 'date:arcade',
    title: 'The claw',
    place: 'Game zone, third floor · ₹1,140 in',
    beats: [says('arcade', 'her', 'smile', 'That one. The small ugly duck.'), { kind: 'panel', scene: 'arcade', cast: [{ who: 'me', face: 'frown', side: 'left', sweat: true }], say: [{ cap: 'Nineteen tries. The claw has the grip strength of a verbal commitment.' }] }],
    moment: {
      ask: 'One token left. A child is waiting behind you, judging.',
      options: [
        good('Give the child the token and ask for coaching.', says('arcade', 'her', 'smile', 'She got it in one go. And she gave it to us! I’m keeping her, too.')),
        okay('One more try. This is the one.', says('arcade', 'her', 'smile', 'It wasn’t the one. It’s all right. The duck knows that you tried.')),
        bad('Offer the attendant money for the duck.', says('arcade', 'her', 'disappointed', 'I didn’t want a duck, Sachin. I wanted you to win me a duck.')),
      ],
    },
    end: [me('arcade', 'smile', 'The duck is called Legacy. Nobody dares to move him.')],
  },
  {
    id: 'arcade-dance',
    pool: 'date:arcade',
    title: 'Insert two tokens',
    place: 'Game zone · the dance machine by the entrance',
    beats: [says('arcade', 'her', 'smile', 'Loser buys dinner. Difficulty: expert.'), { kind: 'panel', scene: 'arcade', cast: [{ who: 'me', face: 'panic', side: 'left', sweat: true }], sfx: { text: 'MISS MISS MISS', x: '34%', y: '26%' }, say: [{ cap: 'Left, right, both, neither. My feet were running two different versions.' }] }],
    moment: {
      ask: 'A crowd has gathered. It’s a big crowd.',
      options: [
        good('Forget the arrows. Do the wedding dance. All of it.', says('arcade', 'her', 'smile', 'The bulb! He’s changing the bulb! Everybody, look!')),
        bad('Unplug it. “Must be a network issue.”', says('arcade', 'her', 'disappointed', 'You pulled the plug on a children’s arcade.')),
        okay('Hold the bar and survive.', says('arcade', 'her', 'smile', 'You got a D. The machine added a sad face. It’s never done that before.')),
      ],
    },
    end: [me('foodstreet', 'smile', 'I bought dinner. My calves filed for resignation, with immediate effect.')],
  },
  {
    id: 'arcade-hoops',
    pool: 'date:arcade',
    title: 'Best of three',
    place: 'Game zone · basketball, 30 seconds a round',
    beats: [me('arcade', 'smirk', 'Finally, my game. I had once been third reserve for my hostel’s B team.'), says('arcade', 'her', 'smile', 'Did I not tell you? State level, under-19.', 'She’d already tied her hair up.')],
    moment: {
      ask: 'It’s 62 to 9.',
      options: [
        good('Stop playing. Pass her the balls. Be the best assistant of all time.', says('arcade', 'her', 'smile', 'HIGH SCORE! We did that! Mostly me! But we!')),
        okay('Play on, with honour.', says('arcade', 'her', 'smile', 'Nine is a lovely number. It’s the best single digit.')),
        bad('Stand in front of her hoop.', says('arcade', 'her', 'disappointed', 'That’s a foul in every country.')),
      ],
    },
    end: [place('arcade', 'The machine wanted three letters for the record. She typed U-S-!. It let her.', true)],
  },
];

/* ------------------------------------------------------------------ *
 * An evening at the mall
 * ------------------------------------------------------------------ */

const MALL: Story[] = [
  {
    id: 'mall-trial',
    pool: 'date:mall',
    title: 'The husband chair',
    place: 'The mall, second floor · outside the trial rooms',
    beats: [place('mall', 'There’s a sofa outside every trial room. Men have grown old on that sofa.'), says('mall', 'her', 'smile', 'The blue one or the green one?', 'She held up two dresses. Both of them were blue.')],
    moment: {
      ask: 'This isn’t a question. It’s an assessment.',
      options: [
        good('“The one you put on first. You smiled at the mirror before you looked at the price.”', says('mall', 'her', 'smile', 'You noticed that? Fine. This one. And you’re coming shopping always.')),
        okay('“Both are nice.”', says('mall', 'her', 'smile', 'The sofa taught you that one, didn’t it?')),
        bad('“How are they different?”', says('mall', 'her', 'disappointed', 'One of them is GREEN, Sachin.')),
      ],
    },
    end: [me('mall', 'smile', 'An uncle on the sofa gave me a slow nod. I had passed something.')],
  },
  {
    id: 'mall-escalator',
    pool: 'date:mall',
    title: 'Only for socks',
    place: 'The mall · 5:00 PM, a quick visit',
    beats: [me('mall', 'smile', 'We’d come for one pair of socks. I had set a timer. I was so young.'), says('mall', 'her', 'smile', 'A lamp! We need a lamp. Do we need a lamp? Hold this.')],
    moment: {
      ask: 'Four bags. Seven o’clock. Still no socks.',
      options: [
        good('“New rule: we each buy one useless thing for the other. Ten minutes. Go.”', says('mall', 'her', 'smile', 'You bought me a tiny hammer. I’ve never felt so understood.')),
        okay('Carry the bags. Develop shoulders.', says('mall', 'her', 'smile', 'You look like a very tired Christmas tree.')),
        bad('Read out the running total at every shop.', says('mall', 'her', 'disappointed', 'Thank you, Payroll.')),
      ],
    },
    end: [me('mall', 'cold', 'We came home with a lamp, a hammer and a cactus. My feet were cold. We’d forgotten the socks.')],
  },
  {
    id: 'mall-suit',
    pool: 'date:mall',
    title: 'Fits like a promotion',
    place: 'The mall · menswear, under very honest lighting',
    beats: [says('mall', 'her', 'smile', 'You’ve worn that interview shirt to eleven interviews. It has given its life. Try this.'), me('mall', 'surprised', 'A jacket. I walked out of the trial room and a stranger asked me which way the food court was. “Sir,” he’d said.')],
    moment: {
      ask: 'The price tag has a comma in it.',
      options: [
        good('“I’ll save up for it. But take a photo, so I know what I’m saving for.”', says('mall', 'her', 'smile', 'Done. It’s my wallpaper. Now go and earn it.')),
        okay('Wear it for twenty minutes, then give it back.', says('mall', 'her', 'smile', 'You waved at yourself in every window.')),
        bad('“For this money I could get a second monitor.”', says('mall', 'her', 'disappointed', 'The monitor can take you to dinner, then.')),
      ],
    },
    end: [me('mall', 'smile', 'She’d hidden a tie in my bag. The note said: “Version 2.0. No breaking changes.”')],
  },
  {
    id: 'mall-foodcourt',
    pool: 'date:mall',
    title: 'Token number 86',
    place: 'The food court · Sunday, the whole city present',
    beats: [place('mall', 'One free table. We saw it at the same time as a family of nine.'), { kind: 'panel', scene: 'mall', cast: [{ who: 'her', face: 'smile', side: 'right' }], sfx: { text: 'ZOOM', x: '14%', y: '46%' }, say: [{ from: 'right', text: 'GO, GO, GO! Put your bag on it!' }] }],
    moment: {
      ask: 'You both arrive. The grandmother is looking at you.',
      options: [
        good('Pull out a chair for the grandmother and share the table.', says('mall', 'her', 'smile', 'She fed you with her own hands. I think you’ve been adopted.')),
        okay('Give up the table. Eat standing, by the bin.', says('mall', 'her', 'smile', 'The view of the bin is lovely at sunset.')),
        bad('“We had the lock first.”', says('mall', 'her', 'disappointed', 'You said “lock”. To a grandmother.')),
      ],
    },
    end: [me('mall', 'smile', 'Eleven people, one table, five cuisines. Somebody’s nephew also does Java. He’s sorry about it too.')],
  },
];

/* ------------------------------------------------------------------ *
 * The same places, for the very first time
 * ------------------------------------------------------------------ */

const FIRST: Story[] = [
  {
    id: 'first-movie-ads',
    pool: 'first:movie',
    title: 'Coming attractions',
    place: 'JVM Cinemas · two seats, one shared armrest',
    beats: [says('cinema', 'her', 'smile', '{first}'), { kind: 'panel', scene: 'cinema', cast: [{ who: 'me', face: 'worried', side: 'left', sweat: true }], say: [{ cap: 'A film is a brave first date. You pay to sit in the dark and not talk to the person you came to talk to.' }] }],
    moment: {
      ask: 'The ads are on. This is all the talking time you’ve got.',
      options: [
        good('“Quick, before the film. What’s the last thing that made you laugh out loud?”', says('cinema', 'her', 'smile', 'You. Outside. Trying to push the door that said PULL.'), 3),
        okay('“So… do you watch films?”', says('cinema', 'her', 'smile', 'I’ve heard of them.')),
        bad('Check if the seat reclines. For the whole ad break.', says('cinema', 'her', 'disappointed', 'It does. We’ve established that it does.')),
      ],
    },
    end: [me('cinema', 'smile', 'We stayed till the last name in the credits. Neither of us wanted to be the one to stand up.')],
  },
  {
    id: 'first-arcade-duel',
    pool: 'first:arcade',
    title: 'Player two has joined',
    place: 'Bowling alley · 7:00 PM · loud, luckily',
    beats: [me('bowling', 'worried', 'I’d picked a place where nobody can hear a silence.'), says('bowling', 'her', 'smile', '{first}')],
    moment: {
      ask: '{her}: “Let’s make it interesting. A strike buys one honest question.”',
      options: [
        good('Miss on purpose, so she can ask first.', says('bowling', 'her', 'smile', 'You are a terrible actor. All right. Why are you still single?'), 3),
        okay('Play to win.', says('bowling', 'her', 'smile', 'Six strikes, and all you asked was my favourite colour.')),
        bad('“What’s your current CTC?”', says('bowling', 'her', 'disappointed', 'I’d like my shoes back, please.')),
      ],
    },
    end: [me('bowling', 'smile', 'By the tenth frame we’d stopped counting. She knew about the hostel, the haircut and the goat.')],
  },
  {
    id: 'first-mall-gift',
    pool: 'first:mall',
    title: 'Window shopping',
    place: 'The mall · by the fountain that has never worked',
    beats: [says('mall', 'her', 'smile', '{first}'), me('mall', 'smirk', 'Free air conditioning, bright lights, eleven exits. If it went badly, one of us could simply vanish.')],
    moment: {
      ask: 'She has to buy a gift for a cousin she can’t stand.',
      options: [
        good('“A drum kit. For the cousin’s child.”', says('mall', 'her', 'smile', 'That’s evil. That’s so evil. Where have you been all this time?'), 3),
        okay('“A mug is always safe.”', says('mall', 'her', 'smile', 'She has thirty mugs. They’re all from people like us.')),
        bad('“Just transfer the money. It’s more efficient.”', says('mall', 'her', 'disappointed', 'I’ll remember that on my birthday.')),
      ],
    },
    end: [me('mall', 'smile', 'We never did find the exits.')],
  },
];

export const OUTING_STORIES: Story[] = [...HOME, ...MOVIE, ...ARCADE, ...MALL, ...FIRST];
