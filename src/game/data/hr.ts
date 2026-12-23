import type { HrQuestion } from '../types';

/**
 * The HR round. The wrong answers are the ones people really give: polished, harmless-sounding
 * and hollow. Too many of them and HR vetoes the offer, whatever the technical score.
 * "{co}" is replaced with the company name.
 */
export const HR_QUESTIONS: HrQuestion[] = [
  {
    id: 'hr-intro',
    q: 'Let’s start easy. Tell me about yourself.',
    choices: [
      { id: 'a', verdict: 'okay', text: 'I’m Sachin. B.Tech in 2022, then Infinite Loop as a Java developer, mostly on the payments team.', reply: 'Okay... and? Tell me what you actually built.' },
      { id: 'b', verdict: 'best', text: 'Two years in backend. I cut our API latency by 60% with a cache, and now I want harder problems.', reply: 'Crisp. Past, present, future. I like that.' },
      { id: 'c', verdict: 'bad', text: 'I’m hard-working, a quick learner and a team player, and I’m passionate about new technologies.', reply: 'Everyone who sits in that chair is passionate. What have you built?' },
      { id: 'd', verdict: 'best', requires: { stat: 'charisma', min: 60 }, text: 'Open with 20 seconds about debugging production at 3 AM, and then say why it made you apply here.', reply: 'Okay, that’s the most memorable intro I’ve heard all week.' },
      { id: 'e', verdict: 'bad', text: 'Sure. It really begins in class 8, when my cousin showed me his first computer.', reply: 'We have thirty minutes, Sachin.' },
    ],
  },
  {
    id: 'hr-leave',
    q: 'Why do you want to leave your current company?',
    choices: [
      { id: 'a', verdict: 'bad', text: 'There’s a lot of politics there, and good work doesn’t always get noticed.', reply: 'Hmm. Would you say the same about us in two years?' },
      { id: 'b', verdict: 'okay', text: 'Mostly compensation. My hikes haven’t kept up with the market.', reply: 'Fair. I hope it isn’t the only reason, though.' },
      { id: 'c', verdict: 'best', text: 'I’ve learned what that team can teach me. I want more scale than it can offer.', reply: 'So you’re moving towards something. Good.' },
      { id: 'd', verdict: 'bad', text: 'I’m not really looking. Your recruiter called, and I thought I’d see what’s out there.', reply: 'So even with an offer, you might still be “seeing what’s out there”?' },
    ],
  },
  {
    id: 'hr-5years',
    q: 'Where do you see yourself in five years?',
    choices: [
      { id: 'a', verdict: 'bad', text: 'In a leadership role, managing a team of my own. Perhaps even in your position.', reply: '...I’ve heard that one before. Several times today.' },
      { id: 'b', verdict: 'best', text: 'Owning the design of one critical system, with two juniors who no longer need me.', reply: 'Ambitious and specific. Nice.' },
      { id: 'c', verdict: 'okay', text: 'Hard to say. This industry changes every two years, so I try to stay flexible.', reply: 'Okay. Something worth thinking about.' },
      { id: 'd', verdict: 'bad', text: 'With a master’s or an MBA by then, which should help in whatever role I’m in.', reply: 'So we’d be a two-year pit stop?' },
    ],
  },
  {
    id: 'hr-ctc',
    q: 'What’s your expected CTC?',
    choices: [
      { id: 'a', verdict: 'bad', text: 'I trust the company to be fair. The role matters more to me than the number.', reply: 'Great. We’ll keep it... modest.' },
      { id: 'b', verdict: 'okay', text: 'My current plus 30%. I think that’s the usual number for a switch.', reply: 'Fine. Let’s see what we can do.' },
      { id: 'c', verdict: 'best', text: 'The market range for this role. I’m flexible on how it’s split.', reply: 'You’ve done some reading. We can work with that.' },
      { id: 'd', verdict: 'bad', text: 'I already have a number from another company, and I’d need you to start above it.', reply: 'And will you tell them the same thing about us?' },
      { id: 'e', verdict: 'best', requires: { stat: 'charisma', min: 65 }, text: 'Flip it: “What’s the band for this role? I’m sure we’ll find a number in it.”', reply: 'Ha, smooth. The band is wider than you’d think.' },
    ],
  },
  {
    id: 'hr-weakness',
    q: 'What is your biggest weakness?',
    choices: [
      { id: 'a', verdict: 'bad', text: 'I get too deep into the details. I can’t let something go until it’s right.', reply: 'So, a perfectionist. Everyone says that. Everyone.' },
      { id: 'b', verdict: 'okay', text: 'I get impatient with slow processes, and sometimes it shows in meetings.', reply: 'Okay. We do have a few of those.' },
      { id: 'c', verdict: 'bad', text: 'I used to be weak at public speaking, but I’ve completely overcome that now.', reply: 'Then it isn’t one. What do you still get wrong?' },
      { id: 'd', verdict: 'best', text: 'I say yes too often. I now ask what should be dropped, and I still slip.', reply: '“I still slip.” I believe you.' },
    ],
  },
  {
    id: 'hr-conflict',
    q: 'Tell me about a conflict with a teammate.',
    choices: [
      { id: 'a', verdict: 'best', text: 'We disagreed on a design. We tried both for a day, and his was better.', reply: '“His was better.” People don’t usually tell me that part.' },
      { id: 'b', verdict: 'okay', text: 'I usually put both views in front of my manager, and go with whatever is decided.', reply: 'Hmm. And when your manager isn’t around?' },
      { id: 'c', verdict: 'bad', text: 'A teammate kept missing reviews, so I raised it with our manager, and it was fixed.', reply: 'Did he hear about it from you first?' },
      { id: 'd', verdict: 'bad', text: 'I get along with everyone. I try to make sure that things never reach that stage.', reply: 'Never? Not even once?' },
    ],
  },
  {
    id: 'hr-whyus',
    q: 'Why do you want to join {co}?',
    choices: [
      { id: 'a', verdict: 'okay', text: 'It’s a strong brand, and people say that the learning curve is steep.', reply: 'True. That’s also on our careers page.' },
      { id: 'b', verdict: 'bad', text: 'You’re the market leader, and I want to work with the best minds in the industry.', reply: 'That sentence fits every company in this building.' },
      { id: 'c', verdict: 'best', text: 'Your engineering blog on retries. We made that same mistake last year.', reply: 'You did your homework. Rare!' },
      { id: 'd', verdict: 'bad', text: 'A close friend works here. He says that the work-life balance is the best he’s had.', reply: 'Good for him. And what would you be here for?' },
    ],
  },
  {
    id: 'hr-notice',
    q: 'Your notice period is 90 days, and we need someone in 30. Can you join early?',
    choices: [
      { id: 'a', verdict: 'bad', text: 'Yes, I’ll manage it somehow. Notice periods are always negotiable in the end.', reply: '“Somehow” tends to mean absconding. That shows up in background verification.' },
      { id: 'b', verdict: 'best', text: 'I can ask for a buyout. 45 to 60 days is realistic. I can’t promise 30.', reply: 'Honest and practical. We can plan around that.' },
      { id: 'c', verdict: 'okay', text: 'I’ll speak to my manager and try my best to make it 30.', reply: 'We’ll need something a bit more concrete.' },
      { id: 'd', verdict: 'bad', text: 'My company is strict about it, so I’d have to serve all 90. There’s no way around it.', reply: 'Have you asked them?' },
    ],
  },
  {
    id: 'hr-questions',
    q: 'Do you have any questions for us?',
    choices: [
      { id: 'a', verdict: 'bad', text: 'You’ve covered everything very well, thank you. Nothing from my side.', reply: 'Okay then. That’s... all.' },
      { id: 'b', verdict: 'okay', text: 'What’s the hybrid policy, and how strict is the team about it?', reply: 'Fair question. Three days in office, and yes, they count.' },
      { id: 'c', verdict: 'bad', text: 'How often do promotions happen, and what’s the usual hike?', reply: 'Let’s get you hired first.' },
      { id: 'd', verdict: 'best', text: 'What went wrong for the last person who had this role?', reply: '...That’s a good one. Let me answer it properly.' },
    ],
  },
  {
    id: 'hr-failure',
    q: 'Describe a failure you’re not proud of.',
    choices: [
      { id: 'a', verdict: 'best', text: 'I pushed a config change with no rollback plan. We were down for 20 minutes.', reply: 'Your change, your outage, no excuses. Go on.' },
      { id: 'b', verdict: 'okay', text: 'We missed a deadline once, because the requirements kept changing until the last week.', reply: 'Okay. And what was your part in that?' },
      { id: 'c', verdict: 'bad', text: 'I set very high standards, so even a small delay feels like a failure to me.', reply: 'Hmm. So, no.' },
      { id: 'd', verdict: 'bad', text: 'A release failed because testing was rushed. I’d warned the team about it beforehand.', reply: 'So... not your failure, then?' },
    ],
  },
  {
    id: 'hr-pressure',
    q: 'How do you handle tight deadlines?',
    choices: [
      { id: 'a', verdict: 'okay', text: 'I put in the extra hours. When it really matters, I don’t count them.', reply: 'Is that sustainable, though?' },
      { id: 'b', verdict: 'best', text: 'I ask what can be cut, and I say early what won’t make it.', reply: 'Early. That’s the word I was waiting for.' },
      { id: 'c', verdict: 'bad', text: 'I work best under pressure. I almost need a deadline to get going.', reply: 'So what happens when there isn’t one?' },
      { id: 'd', verdict: 'bad', text: 'I stay calm and positive, and I keep the team motivated until it’s done.', reply: 'That’s a mood. What do you do?' },
    ],
  },
  {
    id: 'hr-others',
    q: 'Are you interviewing anywhere else?',
    choices: [
      { id: 'a', verdict: 'bad', text: 'No, only here. This is the only place that I really want to work.', reply: 'Nobody applies to only one company, Sachin.' },
      { id: 'b', verdict: 'best', text: 'Two others. You’re my first choice, because of the team I met today.', reply: 'Thanks for being open about it.' },
      { id: 'c', verdict: 'bad', text: 'I have three offers, and I’d need an answer from you by Friday.', reply: 'Bold. Very bold.' },
      { id: 'd', verdict: 'okay', text: 'A few. I’d rather not go into which ones, or how far along they are.', reply: 'Fair enough. I’ll guess, then.' },
      { id: 'e', verdict: 'best', requires: { stat: 'charisma', min: 60 }, text: '“I have an offer in hand, and I’d rather be here. Help me make it an easy decision.”', reply: 'Okay, now I want to close you. Let me talk to the team.' },
    ],
  },
  {
    id: 'hr-gap',
    q: 'There’s a six-month gap after your degree. What happened?',
    choices: [
      { id: 'a', verdict: 'best', text: 'I didn’t clear the campus placements. I spent it on Java and one small project.', reply: 'And here you are. Thank you for just saying it.' },
      { id: 'b', verdict: 'okay', text: 'I was preparing for competitive exams, and then I changed my mind.', reply: 'A lot of people were. What changed it?' },
      { id: 'c', verdict: 'bad', text: 'I took a conscious break to find out what I really wanted to do.', reply: 'And did the break find it?' },
      { id: 'd', verdict: 'bad', text: 'The market was very slow that year. Nobody was hiring freshers.', reply: 'Somebody was. We were.' },
    ],
  },
  {
    id: 'hr-rating',
    q: 'Your last rating was “Meets Expectations”. Why wasn’t it higher?',
    choices: [
      { id: 'a', verdict: 'best', text: 'I delivered, but few people outside my team knew. I’ve been working on that.', reply: 'That’s a real reason, and a fixable one.' },
      { id: 'b', verdict: 'okay', text: 'We have a bell curve. Someone always has to be in the middle.', reply: 'True. Why was it you, though?' },
      { id: 'c', verdict: 'bad', text: 'I was surprised too. My manager and I saw the year quite differently.', reply: 'What would he say if I asked him?' },
      { id: 'd', verdict: 'bad', text: '“Meets” is a good rating there. Very few people get anything above it.', reply: 'I used to work there. About a third do.' },
    ],
  },
  {
    id: 'hr-counter',
    q: 'You resign, and your company matches our offer. What do you do?',
    choices: [
      { id: 'a', verdict: 'best', text: 'I’d still leave. A raise that needs a resignation won’t happen twice.', reply: 'I wish more people had worked that out.' },
      { id: 'b', verdict: 'okay', text: 'I’d let you know, and we could take it from there.', reply: 'So I should keep a second candidate warm.' },
      { id: 'c', verdict: 'bad', text: 'It won’t come to that. They never match anything.', reply: 'Four candidates told me that last month.' },
      { id: 'd', verdict: 'bad', text: 'I’d be open with both sides, and go with the better package.', reply: 'At least I know what I’m bidding on.' },
    ],
  },
  {
    id: 'hr-stay',
    q: 'You’re leaving after two years. Why should I believe that you’d stay here longer?',
    choices: [
      { id: 'a', verdict: 'best', text: 'I can’t promise a number. I stay as long as I’m learning.', reply: 'I trust that more than a number.' },
      { id: 'b', verdict: 'okay', text: 'I’m looking for stability now. I’d like to settle down in one place.', reply: 'People say “settle” and then they don’t.' },
      { id: 'c', verdict: 'bad', text: 'Two years is actually long by today’s standards. Most of my batch have moved twice.', reply: 'So you’re the loyal one. Noted.' },
      { id: 'd', verdict: 'bad', text: 'I’m ready to commit. I could give you five years in writing, if that helps.', reply: 'We don’t want it in writing. We want it to be true.' },
    ],
  },
  {
    id: 'hr-manager-call',
    q: 'What would your manager say about you if I called him today?',
    choices: [
      { id: 'a', verdict: 'best', text: 'That I deliver, and that he has to remind me to update Jira.', reply: 'Ha. That sounds like a real manager.' },
      { id: 'b', verdict: 'okay', text: 'That I’m reliable. I haven’t missed a release in two years.', reply: 'Good. What else would he say?' },
      { id: 'c', verdict: 'bad', text: 'Only good things, I’m sure. We’ve always been very close.', reply: 'Nobody’s manager says only good things.' },
      { id: 'd', verdict: 'bad', text: 'It would depend on the day, to be honest. He’s quite political.', reply: 'Then I’ve learned something about both of you.' },
    ],
  },
  {
    id: 'hr-disagree',
    q: 'Your manager makes a decision that you’re sure is wrong. What do you do?',
    choices: [
      { id: 'a', verdict: 'best', text: 'I say so once, with numbers. If he still decides, I help make it work.', reply: 'Disagree, then commit. Good.' },
      { id: 'b', verdict: 'okay', text: 'I’d explain my view, but it’s his decision in the end.', reply: 'And if he’s about to break production?' },
      { id: 'c', verdict: 'bad', text: 'I’d check with the team first, to see if other people feel the same.', reply: 'So he’d be the last one to hear it?' },
      { id: 'd', verdict: 'bad', text: 'I’d keep bringing it up until he saw it. I don’t give up easily.', reply: 'I can imagine that.' },
    ],
  },
  {
    id: 'hr-feedback',
    q: 'Tell me about some feedback that hurt.',
    choices: [
      { id: 'a', verdict: 'best', text: 'That I explain things until people stop listening. I now stop at two minutes.', reply: 'That was eleven seconds. It’s working.' },
      { id: 'b', verdict: 'okay', text: 'That my code was hard to read. I’ve worked on it since then.', reply: 'How would I know that it’s better now?' },
      { id: 'c', verdict: 'bad', text: 'I take all feedback positively, so nothing really hurts me.', reply: 'Then I don’t think you’re listening to it.' },
      { id: 'd', verdict: 'bad', text: 'My manager said that I’m not proactive, which was strange, given my workload.', reply: 'It still hurts a bit, doesn’t it?' },
    ],
  },
  {
    id: 'hr-two-vps',
    q: 'Two VPs each want something by tomorrow. You have time for one. What do you do?',
    choices: [
      { id: 'a', verdict: 'best', text: 'One message to both of them, asking which of the two can wait.', reply: 'Simple. You’d be surprised how few people say that.' },
      { id: 'b', verdict: 'okay', text: 'I’d take it to my manager and let him decide.', reply: 'He’s on a flight. Now what?' },
      { id: 'c', verdict: 'bad', text: 'I’d start with the quicker one, so that at least one of them is happy.', reply: 'And the other one hears about it when?' },
      { id: 'd', verdict: 'bad', text: 'I’d find a way to do both. It’s only one night.', reply: 'It’s never only one night.' },
    ],
  },
  {
    id: 'hr-better-offer',
    q: 'You sign our offer. A better one arrives a week later. What do you do?',
    choices: [
      { id: 'a', verdict: 'best', text: 'I keep my word. If I ever had doubts, you’d hear it before I signed.', reply: 'I’m writing that down, by the way.' },
      { id: 'b', verdict: 'okay', text: 'I’d talk to you about it before I did anything.', reply: 'So we’d be negotiating again.' },
      { id: 'c', verdict: 'bad', text: 'It would depend on how much better it was, to be honest.', reply: 'Honest, yes. And that’s a no from me.' },
      { id: 'd', verdict: 'bad', text: 'It won’t happen. I stop interviewing as soon as I sign.', reply: 'And the ones that are already in the pipeline?' },
    ],
  },
  {
    id: 'hr-reject-me',
    q: 'Give me one good reason not to hire you.',
    choices: [
      { id: 'a', verdict: 'best', text: 'If you need deep Kubernetes from day one, that isn’t me yet.', reply: 'Good to know. We don’t, as it happens.' },
      { id: 'b', verdict: 'okay', text: 'I haven’t worked at your scale before.', reply: 'Nobody has, until they do.' },
      { id: 'c', verdict: 'bad', text: 'I can’t think of one, honestly. I’d be a very strong fit for this.', reply: 'Then I’ll have to find one myself.' },
      { id: 'd', verdict: 'bad', text: 'I care too much about the work. It can be a lot for some people.', reply: 'That’s the perfectionist answer in a new shirt.' },
    ],
  },
  {
    id: 'hr-remote-trust',
    q: 'How would I know that you’re working when I can’t see you?',
    choices: [
      { id: 'a', verdict: 'best', text: 'By what ships. I also post where I’m stuck, every day at five.', reply: 'Where you’re stuck. I like that part.' },
      { id: 'b', verdict: 'okay', text: 'I’m always online during working hours.', reply: 'So is my screensaver.' },
      { id: 'c', verdict: 'bad', text: 'I’m much more productive at home. There are studies about it.', reply: 'I asked about you, not the studies.' },
      { id: 'd', verdict: 'bad', text: 'I’d expect some trust there. I’m not a fresher any more.', reply: 'Trust is what we’re building at the moment.' },
    ],
  },
  {
    id: 'hr-payslip',
    q: 'Your payslip says 9 LPA. You told our recruiter 11. Which one is it?',
    choices: [
      { id: 'a', verdict: 'best', text: 'Nine fixed. Eleven was with the variable, and I should have said so.', reply: 'Thank you. That just saved your offer.' },
      { id: 'b', verdict: 'okay', text: 'The recruiter may have noted the CTC, and not the fixed part.', reply: 'She may have. She also records her calls.' },
      { id: 'c', verdict: 'bad', text: 'Eleven is where I’ll be after this appraisal cycle. It’s almost certain.', reply: 'Then you’re at nine.' },
      { id: 'd', verdict: 'bad', text: 'Does it matter so much? The question is what I’m worth to you.', reply: 'It didn’t, until you asked me that.' },
    ],
  },
  {
    id: 'hr-panel',
    q: 'The technical panel had mixed feedback about you. How do you think it went?',
    choices: [
      { id: 'a', verdict: 'best', text: 'I was slow in the second half, and I guessed one. The rest I’d stand by.', reply: 'That’s almost word for word what they wrote.' },
      { id: 'b', verdict: 'okay', text: 'I think it went fine overall.', reply: 'They used a different word.' },
      { id: 'c', verdict: 'bad', text: 'Some of the questions weren’t very relevant to this role, I felt.', reply: 'They wrote those questions for this role.' },
      { id: 'd', verdict: 'bad', text: 'What did they say? I can explain anything that they marked down.', reply: 'That’s not how this works, I’m afraid.' },
    ],
  },
  {
    id: 'hr-side-work',
    q: 'Do you do any freelance work on the side?',
    choices: [
      { id: 'a', verdict: 'best', text: 'One project last year, with written approval. Nothing at the moment.', reply: 'Written approval. You’re the first one this month.' },
      { id: 'b', verdict: 'okay', text: 'No. I don’t have the time for it.', reply: 'And if you had the time?' },
      { id: 'c', verdict: 'bad', text: 'A little, on weekends. It has never affected my job.', reply: 'Does your employer know?' },
      { id: 'd', verdict: 'bad', text: 'Not really. I mean, doesn’t everyone do a bit these days?', reply: 'Everyone’s employment contract says otherwise.' },
    ],
  },
  {
    id: 'hr-ownership',
    q: 'Tell me about something you fixed that nobody had asked you to fix.',
    kinds: ['product'],
    choices: [
      { id: 'a', verdict: 'best', text: 'I deleted 40 of our 60 alerts. Two of them mattered, and I put those back.', reply: 'You told me about the two. Good.' },
      { id: 'b', verdict: 'okay', text: 'I often help the juniors with their code reviews.', reply: 'That’s kind. I meant something that was broken.' },
      { id: 'c', verdict: 'bad', text: 'I always go beyond my role. It’s simply the way I work.', reply: 'Can you give me one example? Just one.' },
      { id: 'd', verdict: 'bad', text: 'I rebuilt our build pipeline in one weekend. People were surprised on Monday.', reply: 'Surprised. Did you tell anybody first?' },
    ],
  },
  {
    id: 'hr-unpopular',
    q: 'What do most engineers believe that you think is wrong?',
    kinds: ['product'],
    choices: [
      { id: 'a', verdict: 'best', text: 'That more tests mean more safety. We had 4,000, and none covered refunds.', reply: 'That’s an opinion with a scar on it. I like it.' },
      { id: 'b', verdict: 'okay', text: 'That you need microservices for everything.', reply: 'A popular unpopular opinion.' },
      { id: 'c', verdict: 'bad', text: 'I think that there’s some truth in every approach. It depends on the context.', reply: 'It does. I asked what you think, though.' },
      { id: 'd', verdict: 'bad', text: 'That LeetCode matters. It has nothing to do with the real job.', reply: 'You’ve just done ten of those. Let’s see how they went.' },
    ],
  },
  {
    id: 'hr-layoffs',
    q: 'We laid off 8% of the company last quarter. Why would you still join us?',
    kinds: ['product', 'startup'],
    choices: [
      { id: 'a', verdict: 'best', text: 'Because you’ve told me. What’s different for the teams that stayed?', reply: 'A fair question. Let me be just as open about that.' },
      { id: 'b', verdict: 'okay', text: 'Layoffs are happening everywhere now. It’s part of the industry.', reply: 'It is. It didn’t feel like that in the room.' },
      { id: 'c', verdict: 'bad', text: 'I’m confident that my performance would keep me in the other 92%.', reply: 'So were they.' },
      { id: 'd', verdict: 'bad', text: 'I hadn’t heard about that. Is this position safe?', reply: 'I’d hoped that you had read the news.' },
    ],
  },
  {
    id: 'hr-backdate',
    q: 'A senior colleague asks you to backdate an approval. It’s harmless, and he’s in a hurry.',
    kinds: ['bank'],
    choices: [
      { id: 'a', verdict: 'best', text: 'I’d tell him no, tell him that I have to report it, and report it.', reply: 'In that order. Compliance will love you.' },
      { id: 'b', verdict: 'okay', text: 'I’d refuse, and leave it there. What he does next is up to him.', reply: 'And if he asks the next person?' },
      { id: 'c', verdict: 'bad', text: 'I’d ask him to send me the request by email, so that I’m covered.', reply: 'Covered while you do it?' },
      { id: 'd', verdict: 'bad', text: 'If it’s really harmless, I’d help once, and tell him not to ask again.', reply: 'That’s how every one of our training videos begins.' },
    ],
  },
  {
    id: 'hr-audit',
    q: 'An auditor finds a three-year-old gap in your module. You joined last year. What do you say?',
    kinds: ['bank'],
    choices: [
      { id: 'a', verdict: 'best', text: 'That it’s my module now, when it started, and when it’ll be closed.', reply: 'Owner, date, plan. That’s the whole answer.' },
      { id: 'b', verdict: 'okay', text: 'I’d share the history, and bring in the people who built it.', reply: 'Two of them have left.' },
      { id: 'c', verdict: 'bad', text: 'That it’s older than me. The commit log is quite clear about it.', reply: 'The auditor doesn’t work with your commit log.' },
      { id: 'd', verdict: 'bad', text: 'I’d fix it before the next meeting, so that there’s nothing left to discuss.', reply: 'You’d change the evidence during an audit?' },
    ],
  },
  {
    id: 'hr-mistake-money',
    q: 'You notice that your release has overpaid 300 customers by ₹50 each. Nobody else has noticed.',
    kinds: ['bank'],
    choices: [
      { id: 'a', verdict: 'best', text: 'I’d report it within the hour, with the list, and stop the job.', reply: 'Within the hour. Good. We have 24 to tell the regulator.' },
      { id: 'b', verdict: 'okay', text: 'I’d tell my lead at the next stand-up, along with a fix.', reply: 'It’s Friday evening. Stand-up is on Monday.' },
      { id: 'c', verdict: 'bad', text: 'It’s ₹15,000 in total. I’d fix the bug first, and mention it in the notes.', reply: 'It was ₹15,000 when you started typing the notes.' },
      { id: 'd', verdict: 'bad', text: 'I’d reverse the ₹50 entries quietly, so that the balances are right again.', reply: 'You’d debit 300 customers without telling them?' },
    ],
  },
  {
    id: 'hr-bond',
    q: 'There’s a two-year service agreement of ₹2 lakh. Is that a problem for you?',
    kinds: ['service'],
    choices: [
      { id: 'a', verdict: 'best', text: 'What does it cover? I’d like to read the terms before I say yes.', reply: 'Sure. You’re the first one today who’s asked to.' },
      { id: 'b', verdict: 'okay', text: 'I’m not very comfortable with bonds, but I’d consider it.', reply: 'Consider it soon. The offer has a date on it.' },
      { id: 'c', verdict: 'bad', text: 'No problem at all. I’m planning to stay much longer than that anyway.', reply: 'Everybody says that. Don’t you want to read it first?' },
      { id: 'd', verdict: 'bad', text: 'These things aren’t really enforceable, so it doesn’t worry me.', reply: 'Our legal team will enjoy meeting you.' },
    ],
  },
  {
    id: 'hr-relocate',
    q: 'The project is in Chennai, starting on Monday, six days a week. Can you go?',
    kinds: ['service'],
    choices: [
      { id: 'a', verdict: 'best', text: 'Chennai, yes. I’d need a week to move, and why is it six days?', reply: 'It’s six until go-live. I’ll see about the week.' },
      { id: 'b', verdict: 'okay', text: 'I’d prefer Bengaluru, but I’ll go if there’s no other option.', reply: 'There’s always another option. It’s Bhubaneswar.' },
      { id: 'c', verdict: 'bad', text: 'Yes, anywhere, any time. I’m completely flexible.', reply: 'Wonderful. It’s also the night shift.' },
      { id: 'd', verdict: 'bad', text: 'That’s difficult for me at the moment, because of my family situation.', reply: 'Your form says “open to relocate”. In capital letters.' },
    ],
  },
  {
    id: 'hr-bench',
    q: 'You might be on the bench for two months before you get a project. How would you use the time?',
    kinds: ['service'],
    choices: [
      { id: 'a', verdict: 'best', text: 'Shadow a live project, and finish one certificate. I’d plan it in week one.', reply: 'Shadowing. Most people only say “certificate”.' },
      { id: 'b', verdict: 'okay', text: 'I’d do the courses on the learning portal.', reply: 'There are 4,000. Which ones?' },
      { id: 'c', verdict: 'bad', text: 'I’d be glad of the break, honestly. My last project was very hectic.', reply: 'It isn’t a break. We count the days.' },
      { id: 'd', verdict: 'bad', text: 'Could you put it in writing that I won’t be on the bench?', reply: 'I can put it in writing that I laughed.' },
    ],
  },
  {
    id: 'hr-esop',
    q: 'We can’t match your market rate, but we can offer stock. Interested?',
    kinds: ['startup'],
    choices: [
      { id: 'a', verdict: 'best', text: 'Maybe. What’s the strike price, the last valuation and the vesting?', reply: 'Finally, somebody who asks. Let me get the sheet.' },
      { id: 'b', verdict: 'okay', text: 'I’d prefer cash, but I’m open to a mix.', reply: 'So would we, to be honest.' },
      { id: 'c', verdict: 'bad', text: 'Definitely. I believe in the vision, and money isn’t everything.', reply: 'We believe in it too. We also have rent.' },
      { id: 'd', verdict: 'bad', text: 'Stock is only paper until there’s an IPO, so I’d rather not.', reply: 'That paper paid for my flat.' },
    ],
  },
  {
    id: 'hr-family',
    q: 'We’re a family here. Nobody looks at the clock. How do you feel about that?',
    kinds: ['startup', 'lala'],
    choices: [
      { id: 'a', verdict: 'best', text: 'Fine before a launch. If it’s every week, I’d ask what’s broken.', reply: 'Hm. Something may be broken.' },
      { id: 'b', verdict: 'okay', text: 'I don’t mind it, as long as it evens out over the month.', reply: '“Evens out.” I’ll need to look that one up.' },
      { id: 'c', verdict: 'bad', text: 'I love that. I’m usually the last one to leave anyway.', reply: 'Great! What are you doing this Sunday?' },
      { id: 'd', verdict: 'bad', text: 'I work from nine to six. I’m quite strict about that.', reply: 'So is our cleaning staff.' },
    ],
  },
];

const BY_ID: Record<string, HrQuestion> = Object.fromEntries(HR_QUESTIONS.map((q) => [q.id, q]));

export const getHrQuestion = (id: string): HrQuestion | undefined => BY_ID[id];
