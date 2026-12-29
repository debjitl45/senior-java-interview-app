import type { PhotoCredit } from '../../game/data/places';

/** The three sorts of picture a launch deals from. */
export type SceneSort = 'park' | 'landmark' | 'work';

export interface LoadingScene {
  /** File name in public/noir/loading: `<id>.webp`, and `<id>.front.webp` for the people in front. */
  id: string;
  sort: SceneSort;
  /** Where it is. Work scenes happen in any city. */
  place?: string;
  city?: 'Bengaluru' | 'Pune' | 'Hyderabad' | 'Gurugram' | 'Chennai';
  /** Slammed in, one line at a time. */
  title: string[];
  /** Sachin's narration under it. */
  line: string;
  /**
   * Framing, in percent. x: the part a narrow phone keeps. y: where the people grow from as the camera
   * pushes in; near the top for the tall ones, so a head or a raised hand never leaves the picture.
   */
  at?: [number, number];
  /** What moves in front of the picture. */
  air?: 'rain' | 'haze' | 'alarm' | 'glow';
  /** A mail or chat that drops in from the top. */
  ping?: { from: string; text: string; at: string };
  /** The real photo it was painted over. */
  credit?: PhotoCredit;
}

/** All but one of the photos are CC BY-SA 4.0, on Wikimedia Commons. */
const by = (author: string, file: string): PhotoCredit => ({
  author,
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
  source: `https://commons.wikimedia.org/wiki/File:${file}`,
});

export const LOADING_SCENES: LoadingScene[] = [
  /* IT parks, one picture each */
  { id: 'p-itpl', sort: 'park', city: 'Bengaluru', place: 'Whitefield, Bengaluru', title: ['Everyone here', 'is serving notice.'], line: 'Nobody has told their manager.', credit: by('PageImp', 'ITPL-Whitefield-Bangalore1.jpg') },
  { id: 'p-orr', sort: 'park', city: 'Bengaluru', place: 'Outer Ring Road, Bengaluru', title: ['Eleven kilometres.', 'Two hours.'], line: 'Half the stand-up joined from an auto.', air: 'rain', credit: by('Abhi071195', 'Embassy_Tech_Village.jpg') },
  { id: 'p-hinje', sort: 'park', city: 'Pune', place: 'Hinjewadi, Pune', at: [72, 10], title: ['The rain won’t stop.', 'Neither will the sprint.'], line: 'The bus is eleven minutes away. It has been since six.', air: 'rain', credit: by('HokuroN', 'Tech_Mahindra,_Hinjewadi_Pune_campus.jpg') },
  { id: 'p-kharadi', sort: 'park', city: 'Pune', place: 'Kharadi, Pune', title: ['New lanyard.', 'Thirty percent hike.'], line: 'Same bugs. Better cafeteria.', credit: by('BhushanWikipedian', 'Cluster_A_,_EON_FREE_ZONE.jpg') },
  { id: 'p-cyber', sort: 'park', city: 'Hyderabad', place: 'HITEC City, Hyderabad', at: [52, 20], title: ['Every lit window', 'is a deadline.'], line: 'The real architecture happens at the tea stall.', air: 'haze', credit: by('iMahesh', 'Cyber_Towers_in_HITEC_city.jpg') },
  { id: 'p-gachi', sort: 'park', city: 'Hyderabad', place: 'Financial District, Hyderabad', at: [24, 30], title: ['Fourteenth floor.', 'The panel is ready.'], line: 'They’ve read his resume. That’s the problem.', credit: by('iMahesh', 'Waverock_buildings_in_Financial_district_(1).jpg') },
  { id: 'p-metro', sort: 'park', city: 'Gurugram', place: 'Cyber City, Gurugram', title: ['Package in lakhs.', 'Air quality in hundreds.'], line: 'Both numbers go on the group chat.', air: 'haze', credit: by('Slyronit', 'DLF_Cyber_City_with_Rapid_Metro,_Gurgaon.jpg') },
  { id: 'p-gateway', sort: 'park', city: 'Gurugram', place: 'NH-48, Gurugram', at: [58, 8], title: ['The recruiter says', '“up to” forty.'], line: 'Up to is doing a lot of work.', credit: by('Himesh23', 'DLF_BUILDING_GURUGRAM.jpg') },
  { id: 'p-tidel', sort: 'park', city: 'Chennai', place: 'Guindy, Chennai', title: ['Thirty-nine outside.', 'Eighteen at his desk.'], line: 'The hoodie is for the desk.', credit: { author: 'A.arvind.arasu', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Olympia_tech_park.jpg' } },
  { id: 'p-siruseri', sort: 'park', city: 'Chennai', place: 'Siruseri, Chennai', at: [6, 92], title: ['Prod was green.', 'So was the pitch.'], line: 'Six and out. The laptop bag is the wicket.', credit: by('Naveen.kumar.kotta', 'TCS_SIPCOT_Building.jpg') },

  /* Landmarks, malls and cafés, one picture each */
  { id: 'k-vidhana', sort: 'landmark', city: 'Bengaluru', place: 'Vidhana Soudha, Bengaluru', title: ['Even this needed', 'fewer approvals.'], line: 'His leave request was still pending.', credit: by('Gpkp', 'Vidhana_Soudha_in_night_1.jpg') },
  { id: 'k-church', sort: 'landmark', city: 'Bengaluru', place: 'Church Street, Bengaluru', at: [62, 14], title: ['Every table', 'is a startup.'], line: 'One of them has revenue.', air: 'rain' },
  { id: 'k-shaniwar', sort: 'landmark', city: 'Pune', place: 'Shaniwar Wada, Pune', title: ['Built in 1732.', 'Still in production.'], line: 'One major incident. No rollback.', credit: by('Shivashanky', 'Shaniwar_Wada_Main_Entrance.jpg') },
  { id: 'k-irani', sort: 'landmark', city: 'Pune', place: 'An Irani café in Camp, Pune', at: [42, 40], title: ['Bun maska. Chai.', 'Resignation, draft nine.'], line: 'The first eight were honest.', air: 'glow' },
  { id: 'k-charminar', sort: 'landmark', city: 'Hyderabad', place: 'Charminar, Hyderabad', at: [62, 14], title: ['Four pillars.', 'Zero downtime since 1591.'], line: 'Nobody asked it for a post-mortem.', air: 'glow', credit: by('Oleg Yunakov', 'Charminar_-_01.jpg') },
  { id: 'k-golconda', sort: 'landmark', city: 'Hyderabad', place: 'Golconda Fort, Hyderabad', title: ['Clap at the gate.', 'They hear it at the top.'], line: 'Still the best latency in the city.' },
  { id: 'k-bridge', sort: 'landmark', city: 'Hyderabad', place: 'Durgam Cheruvu, Hyderabad', title: ['Held up by cables.', 'So is the office network.'], line: 'She came for the view. He came for the hotspot.', credit: by('iMahesh', 'Aerial_view_of_Durgam_cheruvu_cable_bridge.jpg') },
  { id: 'k-hub', sort: 'landmark', city: 'Gurugram', place: 'Cyber Hub, Gurugram', at: [70, 92], title: ['Happy hour is at six.', 'So is the escalation.'], line: 'Somebody always brings the laptop.', air: 'glow', credit: by('Slyronit', 'DLF_Cyber_Hub,_Gurgaon.jpg') },
  { id: 'k-mall', sort: 'landmark', city: 'Gurugram', place: 'A mall in Gurugram', at: [48, 3], title: ['She said', '“no laptop today.”'], line: 'He heard “keep it on silent.”' },
  { id: 'k-marina', sort: 'landmark', city: 'Chennai', place: 'Marina Beach, Chennai', at: [62, 3], title: ['No network.', 'Finally.'], line: 'Then one bar came back.', credit: by('Kartshutterarts', 'Chennai_Lighthouse_During_Monsoon.jpg') },
  { id: 'k-central', sort: 'landmark', city: 'Chennai', place: 'Chennai Central', at: [34, 92], title: ['Going home for Pongal.', 'So is the laptop.'], line: '“One minute, I’m boarding.” She has been boarding since six.', air: 'rain', credit: by('Starstuffseyyon', 'Madras_Central_at_dawn.jpg') },

  /* The good, the bad and the chaos */
  { id: 'l-warroom', sort: 'work', place: 'War room · 3:07 AM', title: ['Six engineers.', 'One null.'], line: 'Someone said “simple fix”. We don’t talk to him now.', air: 'alarm' },
  { id: 'l-vcall', sort: 'work', place: 'Video call · minute 47', at: [64, 5], title: ['“You’re on mute.”'], line: 'It was the best thing he said all year.' },
  { id: 'l-sixpm', sort: 'work', place: 'The office · 5:59 PM', at: [62, 4], title: ['Bag packed.', 'Laptop open.'], line: 'It is never quick.', ping: { from: 'Rakesh', text: 'Quick one before you leave 🙂', at: '5:59 PM' } },
  { id: 'l-friday', sort: 'work', place: 'Friday · 5:58 PM', at: [60, 3], title: ['One small deploy.', 'What could go wrong?'], line: 'Everybody knows this is how it starts.' },
  { id: 'l-prod', sort: 'work', place: 'Production · 6:04 PM', at: [50, 14], title: ['It worked', 'on his machine.'], line: 'It was the last thing that did.', air: 'alarm', ping: { from: 'PagerDuh', text: '214 alerts. Acknowledge?', at: 'now' } },
  { id: 'l-api', sort: 'work', place: 'Backend · 1:20 AM', at: [50, 4], title: ['200 OK.', 'Nothing is okay.'], line: 'The error was in the body. It always is.' },
  { id: 'l-frontend', sort: 'work', place: 'Frontend · sprint 34', at: [46, 3], title: ['Two pixels left.', 'No. The other left.'], line: 'It is centred on every phone except the client’s.' },
  { id: 'l-meeting', sort: 'work', place: 'Conference room · hour two', at: [60, 3], title: ['This could have been', 'an email.'], line: 'The email could have been nothing.', air: 'rain' },
  { id: 'l-offer', sort: 'work', place: 'A rooftop · 6:10 AM', at: [46, 4], title: ['One mail', 'changes everything.'], line: 'It starts with “Congratulations”. He read it nine times.', air: 'glow' },
  { id: 'l-win', sort: 'work', place: 'Release night · 11:42 PM', at: [50, 60], title: ['Sometimes', 'it just works.'], line: 'Nobody touch anything.' },
  { id: 'l-wedding', sort: 'work', place: 'His own wedding · 9 PM', at: [62, 8], title: ['He promised her forever.', 'He promised them 99.9%.'], line: 'Guess who called first.', air: 'glow' },
  { id: 'l-cab', sort: 'work', place: 'Office cab · 1:55 AM', at: [50, 14], title: ['Home by two.', 'Stand-up at ten.'], line: 'The driver knows his sprint goals.', air: 'rain' },
];

export const LOADING_CREDITS: { what: string; credit: PhotoCredit }[] = LOADING_SCENES.filter((s) => s.credit).map((s) => ({ what: `${s.place} (loading screen)`, credit: s.credit! }));

/** What the progress bar claims to be doing. */
export const LOADING_LINES = [
  'Warming up the JVM',
  'Downloading 1,204 dependencies',
  'Asking Rakesh for approval',
  'Moving the stand-up by five minutes',
  'Waiting for the garbage collector',
  'Resolving merge conflicts, emotionally',
  'Clearing the cache. And the browser history',
  'Exporting resume_final_v7_FINAL.pdf',
  'Refilling the chai',
  'Rebasing life choices',
  'Checking if anybody replied to all',
  'Turning it off and on again',
];

export const SCENES_PER_LAUNCH = 5;

const shuffled = <T,>(list: readonly T[], rng: () => number): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * A new set for every launch: at least one of each sort, no city twice, and nothing the player
 * saw recently while there are pictures left that they haven't. `recent` is oldest first.
 */
export const dealScenes = (recent: readonly string[], rng: () => number = Math.random, count = SCENES_PER_LAUNCH): LoadingScene[] => {
  const age = (s: LoadingScene) => recent.lastIndexOf(s.id);
  // Unseen first, then the ones seen longest ago; the shuffle decides between equals.
  const deck = shuffled(LOADING_SCENES, rng).sort((a, b) => age(a) - age(b));
  const hand: LoadingScene[] = [];
  const take = (ok: (s: LoadingScene) => boolean) => {
    const s = deck.find((x) => !hand.includes(x) && ok(x) && !(x.city && hand.some((h) => h.city === x.city)));
    if (s) hand.push(s);
  };
  const sorts = shuffled<SceneSort>(['park', 'landmark'], rng);
  // Two of one sort of place, one of the other, the rest at work.
  const plan: SceneSort[] = [sorts[0], 'work', sorts[1], 'work', sorts[0]];
  for (let i = 0; i < count; i++) take((s) => s.sort === plan[i % plan.length]);
  return hand;
};

const RECENT_KEY = 'JavaMaster_LoadingSeen_v1';

export const readRecent = (): string[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as unknown;
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

/** Remembers what was shown, oldest first, each picture once. */
export const noteShown = (ids: string[]): void => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([...readRecent().filter((id) => !ids.includes(id)), ...ids]));
  } catch {
    /* storage unavailable: the next launch may repeat a picture */
  }
};
