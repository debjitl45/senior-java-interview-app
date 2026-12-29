import type { CastId, GameState } from '../../game/types';
import type { Expression, Look } from '../../game/comic/Bust';
import { CAST } from '../../game/data/cast';
import { COMPANY_IDS, getCompany } from '../../game/data/companies';
import { COMPANY_PLACES } from '../../game/data/places';
import { CAST_LOOKS, SACHIN_LOOK, personaLook } from '../../game/comic/people';
import { SEASON_WEEKS, openInvites, openOffers, partnerId, proposalDue, romanceActive, weddingDue } from '../../game/engine';

/** The last picture before the menu: what is waiting in the player's own game. */
export interface UpNext {
  tag: string;
  title: string[];
  line: string;
  /** Under public/noir. */
  photo: string;
  /** Percent across and down that has to stay in view. */
  focus: [number, number];
  /** Who stands in front of it. The poster of the cast needs nobody. */
  who?: { look: Look; expression: Expression; back?: boolean };
}

const face = (id: CastId, expression: Expression) => ({ look: CAST_LOOKS[id], expression });

const NEW_GAME: UpNext = {
  tag: `Up next · a ${SEASON_WEEKS}-week season`,
  title: [`${COMPANY_IDS.length} companies.`, 'One offer letter.'],
  line: 'Sachin, 24, Java developer. He updated his resume at 2 AM. There is no going back.',
  photo: 'loading/f-cast.webp',
  focus: [50, 30],
};

const fromSave = (g: GameState): UpNext => {
  const week = `Up next · week ${Math.min(g.week, SEASON_WEEKS)} of ${SEASON_WEEKS}`;
  if (g.phase === 'intro') return NEW_GAME;
  if (g.phase === 'ending')
    return {
      tag: 'Season over',
      title: ['The city is still', 'hiring.'],
      line: 'New season. Same resume, better font.',
      photo: 'places/city.webp',
      focus: [50, 40],
      who: { look: SACHIN_LOOK, expression: 'smirk' },
    };

  const firm = (id: (typeof COMPANY_IDS)[number]) => ({ photo: `companies/${id}.webp`, focus: COMPANY_PLACES[id].sign });
  if (g.phase === 'interview' && g.interview) {
    const c = getCompany(g.interview.company);
    return { tag: `Up next · ${c.name}`, title: ['The panel', 'is still waiting.'], line: 'You left in the middle of an answer. They wrote that down.', ...firm(c.id), who: { look: personaLook(c.interviewer), expression: 'cold' } };
  }
  if (g.notice) {
    const n = g.notice.weeksLeft;
    return {
      tag: `Up next · ${getCompany(g.notice.company).name}`,
      title: [n > 1 ? `${n} weeks of notice.` : 'Last week of notice.', 'Then freedom.'],
      line: 'Rakesh has suddenly noticed how valuable Sachin is.',
      ...firm(g.notice.company),
      who: face('rakesh', 'worried'),
    };
  }
  const her = romanceActive(g) ? partnerId(g) : null;
  if (her && weddingDue(g))
    return { tag: week, title: ['Two families.', 'One weekend.'], line: `${CAST[her].name} has a list. So does your mother. They don’t match.`, photo: 'places/wedding.webp', focus: [50, 50], who: face(her, 'smile') };
  if (her && proposalDue(g))
    return { tag: week, title: ['One question.', 'No lifelines.'], line: `He has rehearsed it more than any interview. ${CAST[her].name} doesn’t know yet.`, photo: 'places/restaurant.webp', focus: [50, 50], who: face(her, 'smile') };

  const offer = openOffers(g).find((m) => m.company);
  if (offer?.company) {
    const c = getCompany(offer.company);
    return { tag: week, title: [`${c.name}`, 'made an offer.'], line: 'Rakesh doesn’t know. Rakesh always finds out.', ...firm(c.id), who: face('rakesh', 'smirk') };
  }
  const invite = [...openInvites(g)].reverse().find((m) => m.company);
  if (invite?.company) {
    const c = getCompany(invite.company);
    return { tag: week, title: [`${c.name}`, 'wants to meet.'], line: `${c.interviewer.name.replace(/\s*\(.*\)/, '')} doesn’t smile in the first round. Or the second.`, ...firm(c.id), who: { look: personaLook(c.interviewer), expression: 'cold' } };
  }
  if (g.stats.sanity < 30) return { tag: week, title: ['Running on chai', 'and spite.'], line: 'One of them is about to run out.', photo: 'places/bed.webp', focus: [50, 50], who: { look: SACHIN_LOOK, expression: 'panic' } };
  if (g.stats.reputation < 25) return { tag: week, title: ['“Can we have', 'a quick chat?”'], line: 'Pooja from HR has booked the small room.', photo: 'places/cabin.webp', focus: [50, 50], who: face('pooja', 'neutral') };
  if (her) return { tag: week, title: [`${CAST[her].name} is free`, 'this weekend.'], line: 'Is Sachin?', photo: 'places/skyline.webp', focus: [50, 40], who: face(her, 'smile') };
  return { tag: week, title: ['Nothing is on fire.', 'Yet.'], line: 'Rakesh has booked a “quick sync”. Nobody knows what about.', photo: 'places/office-4.webp', focus: [50, 50], who: face('rakesh', 'smirk') };
};

/** Never throws: an old or damaged save must not stop the app from opening. */
export const upNext = (game: GameState | null): UpNext => {
  if (!game) return NEW_GAME;
  try {
    return fromSave(game);
  } catch {
    return NEW_GAME;
  }
};
