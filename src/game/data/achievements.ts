import type { AchievementId } from '../types';

export interface Achievement {
  emoji: string;
  title: string;
  /** What he did. */
  text: string;
  /** Shown while it's still locked. */
  hint: string;
}

export const ACHIEVEMENTS: Record<AchievementId, Achievement> = {
  just_married: { emoji: '\u{1F492}', title: 'Just Married', text: 'Seven rounds, no rollback. {her} and Sachin are husband and wife.', hint: 'Get engaged, then say yes to the date.' },
  engaged: { emoji: '\u{1F48D}', title: 'Two-Phase Commit', text: 'Romance hit 100, and somebody asked the question.', hint: 'Take Romance all the way to 100.' },
  called_off: { emoji: '\u{1F494}', title: 'Return to Sender', text: 'Four hundred printed invitations, and no wedding.', hint: 'Some achievements nobody wants.' },
  first_offer: { emoji: '\u{1F389}', title: 'We’re Pleased to Inform You', text: 'The first offer letter. Mom has forwarded it to eleven groups.', hint: 'Get an offer from any company.' },
  top_tier: { emoji: '\u{1F451}', title: 'S-Tier', text: 'An offer from a company your relatives have heard of.', hint: 'Get an offer from an S-tier company.' },
  perfect_ten: { emoji: '\u{1F3AF}', title: 'Ten Out of Ten', text: 'A perfect technical round. The panel asked YOU for tips.', hint: 'Answer all ten technical questions correctly.' },
  maxed_out: { emoji: '\u{1F4AF}', title: 'Maxed Out', text: 'A stat at 100. People have started to whisper.', hint: 'Bring Skill, Charisma, Reputation or Network to 100.' },
};

export const ACHIEVEMENT_IDS = Object.keys(ACHIEVEMENTS) as AchievementId[];
