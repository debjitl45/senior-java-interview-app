import type { CastId } from '../types';
import type { Expression } from '../comic/Bust';
import type { SceneKind } from '../comic/scenes';
import type { ChatApp } from '../comic/Panel';

/** A single comic panel of everyday office life, shown on the hub each week. */
export interface Vignette {
  id: string;
  scene: SceneKind;
  who: CastId;
  line: string;
  caption: string;
  /** Overrides the speaker's usual expression. */
  face?: Expression;
  /** Delivered as a message instead of in person. */
  chat?: ChatApp;
  /** Only shows while Sachin is serving notice. */
  notice?: boolean;
}

export const VIGNETTES: Vignette[] = [
  { id: 'v-sync', scene: 'office', who: 'rakesh', line: 'Quick sync at 6? Won’t take more than an hour.', caption: 'Monday, 5:52 PM. Rakesh never asked a question he wanted answered with a no.' },
  { id: 'v-chai', scene: 'pantry', who: 'vikram', line: 'Chai? The machine finally works. Don’t tell anyone.', caption: 'Tuesday, 4:10 PM. The only meeting everyone attends on time.' },
  { id: 'v-pr', scene: 'desk', chat: 'slack', who: 'rohit', line: 'hey quick one, can u review my PR? its only 3,000 lines \u{1F64F}', caption: 'Wednesday, 9:41 PM. “Quick one.” It was never a quick one.' },
  { id: 'v-small', scene: 'conference', who: 'shreya', line: 'Small change: the client wants it by Friday. This Friday.', caption: 'Sprint planning. The word “small” was doing a lot of work.' },
  { id: 'v-mute', scene: 'call', who: 'sam', line: 'Can you guys hear me? I think I’m on mute… no wait, there.', caption: '10:30 PM IST. Seattle was just finishing lunch.' },
  { id: 'v-fun', scene: 'cabin', who: 'pooja', line: 'Reminder: Fun Friday is mandatory. Attendance will be marked.', face: 'smile', caption: 'HR’s idea of team bonding came with a sign-in sheet.' },
  { id: 'v-test', scene: 'office', who: 'ananya', line: 'Write the test first. Future you will thank present you.', caption: 'Ananya had been right about everything so far. It was annoying.' },
  { id: 'v-main', scene: 'office', who: 'tanmay', line: 'Sir, is it okay if I push directly to main? It’s just one line.', caption: 'The intern asked the question every senior fears.' },
  { id: 'v-layoff', scene: 'home', chat: 'whatsapp', who: 'vikram', line: 'Bro layoff rumours on the 3rd floor. Look busy tomorrow \u{1F440}', caption: 'Thursday, 11:48 PM. The team group never slept.' },
  { id: 'v-uptime', scene: 'terrace', who: 'karthik', line: 'Our platform has 99.9% uptime. The other 0.1% is always your team.', face: 'smirk', caption: 'The platform team had opinions. And dashboards to back them.' },
  { id: 'v-rajma', scene: 'cafeteria', who: 'riya', line: 'Is the rajma good today, or is it a Monday rajma?', caption: 'Lunch, 1:15 PM. Some questions mattered more than others.' },
  { id: 'v-outcomes', scene: 'stage', who: 'meera', line: 'I don’t want status updates. I want outcomes.', caption: 'Town hall. Three words a slide. All of them hurt.' },
  { id: 'v-friday', scene: 'office', who: 'neha', line: 'Found a bug. Also found your other bug. Also, it’s Friday.', face: 'smirk', caption: 'QA had a sixth sense for Friday deploys.' },
  { id: 'v-timesheet', scene: 'desk', chat: 'email', who: 'pooja', line: 'Gentle reminder: please update your timesheets. This is the fourth gentle reminder.', caption: 'Friday, 6:02 PM. The gentle reminders were getting less gentle.' },
  { id: 'v-learning', scene: 'office', who: 'rohit', line: 'Bro, I told Rakesh the outage was a “team learning”. You’re welcome.', caption: 'Rohit spoke fluent corporate. Mostly to cover his own tracks.' },
  { id: 'v-handover', scene: 'office', who: 'rakesh', line: 'So… who handles the payments module after you leave?', caption: 'Notice period. Suddenly, everything Sachin owned was “critical”.', notice: true },
  { id: 'v-treat', scene: 'pantry', who: 'vikram', line: 'You’re really leaving me alone with Rohit? Traitor. Also — treat kab hai?', face: 'disappointed', caption: 'The farewell-treat negotiations began early.', notice: true },
];
