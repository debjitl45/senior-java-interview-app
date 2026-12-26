import { bad, good, me, okay, place, says } from './shots';
import type { Story } from './types';

/** The ring, the wedding, and the wedding that wasn't. */
export const WEDDING_STORIES: Story[] = [
  {
    id: 'eng-ring',
    pool: 'engagement',
    title: 'She said yes',
    place: 'Her family’s hall · Sunday · 140 people, “only close family”',
    beats: [
      { kind: 'panel', scene: 'engagement', ratio: '16 / 10', say: [{ cap: 'I told my mother at 9 AM. By noon there was a hall, a caterer, and an uncle nobody could place.' }] },
      says('engagement', 'her', 'smile', 'Breathe. You look like you’re about to be code-reviewed.'),
      { kind: 'panel', scene: 'engagement', cast: [{ who: 'me', face: 'worried', side: 'left', sweat: true }], sfx: { text: 'TINK', x: '56%', y: '62%' }, say: [{ cap: 'Then I dropped the ring. It rolled under the sofa, past two aunts and a sleeping child.' }] },
    ],
    moment: {
      ask: '140 people. 90 phones. All of them filming.',
      options: [
        good('Crawl under the sofa and come out on one knee, holding it up.', says('engagement', 'her', 'smile', 'There’s dust on your nose. Yes. Again. Yes.'), 3),
        okay('Let the sleeping child’s brother fetch it, for a fee.', says('engagement', 'her', 'smile', 'He asked for five hundred rupees. You paid in instalments.')),
        bad('“Can we do the ring part offline?”', says('engagement', 'her', 'disappointed', 'I’m going to give you one chance to say something else.')),
      ],
    },
    end: [
      { kind: 'chat', app: 'whatsapp', title: 'Backend Squad 🚀', subtitle: '11 online', scene: 'engagement', lines: [{ who: 'vikram', text: 'MY BOY MERGED TO MAIN 😭💍' }, { who: 'pooja', text: 'Congratulations!! Please apply for wedding leave 3 weeks in advance.' }, { who: 'rohit', text: 'will there be paneer' }] },
      me('engagement', 'smile', 'My finger felt heavier by four grams. Everything else felt lighter.'),
    ],
  },
  {
    id: 'eng-steps',
    pool: 'engagement',
    title: 'Two boxes of sweets',
    place: 'Both families, one living room · 5 PM',
    beats: [
      { kind: 'panel', scene: 'engagement', ratio: '16 / 10', say: [{ cap: 'Two fathers sat on one sofa and discussed the traffic for forty minutes. It was going brilliantly.' }] },
      says('engagement', 'her', 'smile', 'Your mother has shown mine the photo. The bathtub one. They’re best friends now.'),
      { kind: 'panel', scene: 'pheras', ratio: '16 / 10', cast: [], say: [{ cap: 'The priest opened a very old book, did a long calculation, and announced the first free date. It’s soon.', dark: true, bottom: true }] },
    ],
  },
  {
    id: 'wed-big',
    pool: 'wedding:big',
    title: 'Sachin weds {her}',
    place: 'The mandap · 9:12 PM · the auspicious minute',
    beats: [
      { kind: 'panel', scene: 'wedding', ratio: '16 / 10', sfx: { text: 'DHOL DHOL DHOL', x: '30%', y: '20%', rotate: -4 }, say: [{ cap: 'I arrived on a horse. The horse had done forty weddings this season. He was calmer than I was.' }] },
      { kind: 'panel', scene: 'wedding', cast: [{ who: 'vikram', face: 'smile', side: 'right' }], say: [{ from: 'right', text: 'They’ve stolen your shoes. The cousins want ten thousand. I got them down to eight and a story.' }] },
      says('wedding', 'her', 'smile', 'Hi. You’re crying.', 'Then she walked in, and the band, the lights and the four hundred guests went completely quiet. Only for me.'),
    ],
    moment: {
      ask: '{her}, very softly: “Any last words, bachelor?”',
      options: [
        good('“I’ve signed a lot of agreements this year. This is the only one I read twice.”', says('wedding', 'her', 'smile', 'No notice period on this one. You know that, right?'), 3),
        okay('“Is the paneer good? I haven’t eaten since Thursday.”', says('wedding', 'her', 'smile', 'I hid a gulab jamun in my dupatta. Later. If you behave.')),
        bad('“I just need to check one email.”', says('wedding', 'her', 'disappointed', 'Give the phone to Vikram. Now. Before I walk back down.')),
      ],
    },
    end: [
      { kind: 'panel', scene: 'pheras', ratio: '16 / 10', say: [{ cap: 'Seven times around the fire. I counted from one. For once, nobody asked me about off-by-one errors.' }] },
      { kind: 'chat', app: 'whatsapp', title: 'Backend Squad 🚀', subtitle: 'all of them, table 14', scene: 'wedding', lines: [{ who: 'ananya', text: 'I’m not crying. It’s the havan smoke.' }, { who: 'rakesh', text: 'Congratulations Sachin! Beautiful. Quick question about Monday' }, { who: 'meera', text: 'Rakesh. No.' }] },
      { kind: 'panel', scene: 'pheras', ratio: '5 / 4', say: [{ cap: 'Of all the offers I got that year, this is the one I’d have taken without negotiating.', dark: true, bottom: true }] },
    ],
  },
  {
    id: 'wed-court',
    pool: 'wedding:court',
    title: 'Sachin weds {her}',
    place: 'Registrar’s office, first floor · then the temple next door',
    beats: [
      { kind: 'panel', scene: 'reception', say: [{ cap: 'Token number 14. Between a property dispute and a man who had lost his driving licence.' }] },
      says('reception', 'her', 'smile', 'Sign here, here and here. It’s like joining a company, but with better leave.'),
      { kind: 'panel', scene: 'reception', cast: [{ who: 'vikram', face: 'smile', side: 'right' }], sfx: { text: 'THUD', x: '20%', y: '58%' }, say: [{ cap: 'One rubber stamp, and we were married.' }, { from: 'right', text: 'Witness number one! I practised my signature all night!' }] },
    ],
    moment: {
      ask: '{her}: “No band, no horse, nine hundred disappointed relatives. Any regrets?”',
      options: [
        good('“One. I should have done this months ago.”', says('wedding', 'her', 'smile', 'Say that again, slower. I’m telling our grandchildren.'), 3),
        okay('“I did want to ride the horse.”', says('wedding', 'her', 'smile', 'I’ll find you a horse. That’s a vow.')),
        bad('“We saved thirty thousand rupees!”', says('wedding', 'her', 'disappointed', 'That’s your first sentence as a husband. Forever.')),
      ],
    },
    end: [
      { kind: 'panel', scene: 'pheras', ratio: '16 / 10', say: [{ cap: 'The mothers had one condition. So: a small fire, one priest, seven rounds, twenty people who really mattered.' }] },
      { kind: 'panel', scene: 'together', ratio: '5 / 4', say: [{ cap: 'We had lunch at the dosa place across the road. Plain, one by two. The best wedding feast in the city.', bottom: true }] },
    ],
  },
  {
    id: 'off-hall',
    pool: 'calledoff',
    title: 'Cancelled',
    place: 'The hall · the evening it was booked for',
    beats: [
      { kind: 'panel', scene: 'emptymandap', ratio: '16 / 10', say: [{ cap: 'Nobody had told the decorator. So the flowers came anyway.' }] },
      { kind: 'chat', app: 'whatsapp', title: 'Family ❤️ (214)', subtitle: '214 members, nobody typing', scene: 'emptymandap', lines: [{ who: 'Papa', text: 'The function on the 14th stands cancelled. Please do not call.' }, { who: 'Bua ji', text: '?????' }, { who: 'Mom', text: 'This group is only for good morning messages now.' }] },
      says('emptymandap', 'her', 'disappointed', 'I’m not angry any more, Sachin. I wish I were. That would mean there was something left.'),
      { kind: 'panel', scene: 'emptymandap', cast: [{ who: 'me', face: 'worried', side: 'left' }], say: [{ cap: 'She put the ring on a plastic chair, very gently, as if it might wake somebody.' }] },
    ],
    end: [],
  },
  {
    id: 'off-invites',
    pool: 'calledoff',
    title: 'Return to sender',
    place: 'The flat · four hundred printed cards',
    beats: [
      { kind: 'panel', scene: 'home', cast: [{ who: 'me', face: 'cold', side: 'left' }], say: [{ cap: 'Four hundred cards. Gold letters. Our names, with a small bird between them. I read every single one.' }] },
      { kind: 'panel', scene: 'alone', ratio: '5 / 4', say: [{ cap: 'The caterer kept the advance. The band kept the advance. I kept the bird.', dark: true, bottom: true }] },
      place('emptymandap', 'People were kind. That was the hardest part. They lowered their voices, the way you do around the ill.', true),
    ],
  },
];
