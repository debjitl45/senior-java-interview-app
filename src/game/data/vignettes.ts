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
  /** The subject of an email. */
  subject?: string;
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
  { id: 'v-timesheet', scene: 'desk', chat: 'email', subject: 'Timesheets', who: 'pooja', line: 'Gentle reminder: please update your timesheets. This is the fourth gentle reminder.', caption: 'Friday, 6:02 PM. The gentle reminders were getting less gentle.' },
  { id: 'v-learning', scene: 'office', who: 'rohit', line: 'Bro, I told Rakesh the outage was a “team learning”. You’re welcome.', caption: 'Rohit spoke fluent corporate. Mostly to cover his own tracks.' },
  { id: 'v-ac', scene: 'office', who: 'neha', line: 'I’m wearing two sweaters. Rohit’s wearing shorts. We sit next to each other.', caption: 'The thermostat war entered its ninth year.' },
  { id: 'v-room', scene: 'conference', who: 'shreya', line: 'We’ve got this room until 3. There are already people outside, breathing on the glass.', caption: 'Conference room 2. Nobody books it. Everybody defends it.' },
  { id: 'v-reply-all', scene: 'desk', chat: 'email', subject: 'Re: Re: Re: Please remove me', who: 'pooja', line: 'Kindly do not reply all to say “please don’t reply all”.', caption: 'Tuesday. 412 people had asked to be removed from a thread, to the whole thread.' },
  { id: 'v-standup', scene: 'office', who: 'karthik', line: 'No updates from me. (eleven minutes later) …so, in short, no updates.', face: 'talk', caption: 'Stand-up. We’d all been standing for a very long time.' },
  { id: 'v-fridge', scene: 'pantry', who: 'tanvi', line: 'Somebody ate my curd rice. They left the box. They WASHED the box.', face: 'surprised', caption: 'The office had two kinds of thief. This was the polite kind.' },
  { id: 'v-wfh', scene: 'call', who: 'tanmay', line: 'Sorry, that’s not my cat. I don’t know whose cat that is.', face: 'surprised', caption: 'Work from home. The intern’s video was the best part of any call.' },
  { id: 'v-rename', scene: 'desk', who: 'ananya', line: 'Who named this service “temp-new-final”? It’s been running for six years.', caption: 'The oldest thing in our cluster was a joke that nobody had deleted.' },
  { id: 'v-birthday', scene: 'pantry', who: 'pooja', line: 'We’re doing one cake for all the birthdays in this quarter. It says “Happy Q3”.', face: 'smile', caption: 'There were nineteen names on it, in very small icing.' },
  { id: 'v-escalator', scene: 'cabin', who: 'rakesh', line: 'I’m not escalating. I’m only adding my manager in CC, for visibility.', caption: 'Rakesh had many words for it.' },
  { id: 'v-doc', scene: 'desk', chat: 'slack', who: 'sam', line: 'Per my last email, please see my last email.', caption: 'Seattle, 11 PM our time. It was a very short email.' },
  { id: 'v-lift', scene: 'lift', who: 'meera', line: 'Four floors, Sachin. That’s forty seconds. What are you proud of this week?', face: 'smile', caption: 'The lift with the director in it. It’s never been slower.' },
  { id: 'v-intern-ai', scene: 'office', who: 'tanmay', line: 'The AI wrote it, sir. I only pressed Tab. But I pressed it with a lot of thought.', caption: 'Code review with the intern. We were both learning something.' },
  { id: 'v-poll', scene: 'desk', chat: 'whatsapp', who: 'vikram', line: 'Poll for the team lunch: 1) Biryani 2) Biryani but Rohit pays. Voting closes in 2 mins', caption: 'The only vote in the company with a hundred percent turnout.' },
  { id: 'v-badge', scene: 'reception', who: 'vikram', line: 'I forgot my badge, so the guard gave me a “VISITOR” one. I’ve never felt more honest.', caption: 'Monday morning. Some truths come on a lanyard.' },
  { id: 'v-estimate', scene: 'conference', who: 'shreya', line: 'How many days? Don’t think. First number that comes to your head. …Okay. Half of that.', caption: 'Planning poker. The house always wins.' },
  { id: 'v-headphones', scene: 'office', who: 'riya', line: 'Your headphones aren’t plugged into anything, you know. I noticed it in March.', face: 'smirk', caption: 'I’d been listening to nothing for eight months. It was excellent.' },
  { id: 'v-handover', scene: 'office', who: 'rakesh', line: 'So… who handles the payments module after you leave?', caption: 'Notice period. Suddenly, everything Sachin owned was “critical”.', notice: true },
  { id: 'v-treat', scene: 'pantry', who: 'vikram', line: 'You’re really leaving me alone with Rohit? Traitor. Also — treat kab hai?', face: 'disappointed', caption: 'The farewell-treat negotiations began early.', notice: true },
  { id: 'v-kt', scene: 'conference', who: 'karthik', line: 'Knowledge transfer, day four. You’ve been writing the word “magic” on this diagram a lot.', caption: 'It turned out that I’d been the documentation.', notice: true },
  { id: 'v-lastlunch', scene: 'cafeteria', who: 'ananya', line: 'Eat slowly. Next month you’ll be explaining your lunch box to strangers.', face: 'smile', caption: 'Notice period. Even the bad rajma had started to taste like memories.', notice: true },
  { id: 'v-seat', scene: 'office', who: 'rohit', line: 'So, bro… your chair. The good one. Has anyone… spoken for it?', face: 'smirk', caption: 'My replacement hadn’t been hired. The chair already had three applicants.', notice: true },
];
