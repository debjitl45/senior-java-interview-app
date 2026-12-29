import type { Authored } from '../author';

/** The manager, culture and HR rounds, answered with your own stories. */
export const BEHAVIORAL_ROUNDS: Authored[] = [
  {
    id: 'beh-1',
    title: '“Tell Me About Yourself” in 90 Seconds',
    difficulty: 'Core',
    tags: ['Introduction', 'Communication'],
    scenario:
      'First minute of the round. You start with your schooling, reach your second project after four minutes, and the interviewer is reading your CV instead of listening.',
    question: 'How do you introduce yourself so that the interviewer asks what you want to be asked?',
    points: [
      'Three parts, 90 seconds: now, before, next.',
      'Now: your role, the system and one number (“a payment service, 4 million transactions a day”).',
      'Before: one or two results that matter for **this** job.',
      'Next: why this role. End with a hook they will want to open.',
    ],
    answer: `### A frame you can fill in
1. **Now**: “I’m a backend engineer at X, six years with Java. I own the settlement service: 4 million payments a day.”
2. **Before**: “Last year I moved it from a nightly batch to Kafka. Reports that took six hours now take ten minutes.”
3. **Next**: “I want to work on systems with harder consistency problems, and your ledger team does exactly that.”

- The hook is “nightly batch to Kafka”. Nine out of ten will ask about it, and you have prepared it.

### Adjust it
| Round | Stress |
|---|---|
| Technical | the system, scale, one hard problem |
| Manager | ownership, team, results |
| HR | motivation, stability, plans |

### Practise
- Record it on your phone. Over two minutes: cut. Learn the **points**, not the sentences, or it sounds like a poem.

### Leave out
- School marks (after your first job), family, every technology you have touched, and complaints about your employer.`,
    pitfalls: [
      'Reading your CV aloud in order.',
      '“I” for nothing and “we” for everything: they cannot tell what you did.',
    ],
    followUps: [
      ['What if they only say “walk me through your CV”?', 'The same three parts, with one sentence per job and one result each. Slow down at the job that fits this role.'],
      ['How do you explain a career gap?', 'Briefly and truthfully, one sentence, then what you did to stay current and why you are ready now.'],
    ],
    why: 'It opens every round and is the only question you can prepare completely. It also decides what comes next.',
  },
  {
    id: 'beh-2',
    title: 'Explain Your Project So a Stranger Gets It',
    difficulty: 'Core',
    tags: ['Communication', 'Architecture'],
    scenario:
      '“So, what does your system do?” You say: “It’s a microservice-based, cloud-native platform with Kafka.” The interviewer asks again: “But what does it do?”',
    question: 'How do you present your own project, and what must you be ready for?',
    points: [
      'Start with the user and the problem, then the size, then the parts, then **your** part.',
      'Draw five boxes at most and follow one request through them.',
      'Prepare three deep topics: a hard decision, a failure, and what you would do differently.',
      'Know your numbers: requests per second, data size, latency, team size, how often you deploy.',
    ],
    answer: `### Four steps, three minutes
1. **What for**: “Shops use it to get paid out every evening.”
2. **How big**: “12,000 shops, 40 requests a second, 300 at the peak, 2 TB in PostgreSQL.”
3. **How it works**: one request from start to end.
4. **What I did**: “I designed the retry and the reconciliation part.”

### Questions that always come
| They ask | Have ready |
|---|---|
| Why Kafka and not a REST call? | the real reason, and its price |
| What happens if X is down? | for each arrow in your drawing |
| What was the hardest bug? | a story with cause and fix |
| What would you change? | one honest weakness |
| How do you test it? | levels, and what you don’t test |

### Be honest about the limits
- “That part belonged to another team. I know it from the outside: ...” is a good answer. Guessing at someone else’s design gets found out within two questions.

### Keep secrets
- No client names, no real volumes if they are confidential, no screenshots. Round the numbers and say that you did.`,
    pitfalls: [
      'Listing technologies instead of explaining a flow.',
      'Claiming the whole system. They will ask for details until something breaks.',
    ],
    followUps: [
      ['What if your project is boring?', 'Few are, once you look at one problem closely. “A CRUD app where two users overwrote each other’s work, and how we solved it” is a fine story.'],
      ['How much detail is right?', 'Give the short version, then ask “shall I go deeper into the retry part?”. Let them steer.'],
    ],
    why: 'Panels believe your project more than your theory. Most rejections “for lack of depth” happen right here.',
  },
  {
    id: 'beh-3',
    title: 'A Conflict With a Colleague',
    difficulty: 'Core',
    tags: ['STAR', 'Teamwork'],
    scenario:
      '“Tell me about a disagreement with someone in your team.” You answer: “I get along with everybody.” The interviewer writes something down.',
    question: 'How do you structure a conflict story, and what are they really checking?',
    points: [
      'They check whether you can disagree about work, stay respectful and reach a decision. “Never had one” sounds like you avoid them.',
      'Use STAR: Situation, Task, Action, Result. Spend most of the time on Action: what **you** said and did.',
      'Describe the other side fairly, with their good reason.',
      'End with the result, and what you do differently since then.',
    ],
    answer: `### A good shape
- **Situation**: “A colleague wanted to share one database between our services. I wanted an API. We had two weeks.”
- **Task**: “We had to agree without losing those two weeks.”
- **Action**: “I asked what worried him. It was the delay of an extra call. So I measured it: 4 ms. I wrote both options on one page with their costs, and we took it to the team together. He was right that the first report needed bulk access, so we added an export for that.”
- **Result**: “The API went live on time. We still use that page format for decisions.”

### Why it works
- It is about work, not personality. You **asked before arguing**. You changed your view on one point. There is a number.

### Prepare a small set
| Story | Also answers |
|---|---|
| Conflict | influence, communication |
| Failure | learning, ownership |
| Tight deadline | priorities, pressure |
| Something you improved | initiative |
| Helping someone grow | leadership |

- Five good stories cover about thirty questions.`,
    pitfalls: [
      'Making the other person the villain.',
      'A story in which your manager solves it.',
    ],
    followUps: [
      ['And if you had been overruled?', '“I said once more what risk I saw, then I helped to make the decision work.” Then what happened, honestly.'],
      ['What if the conflict was with your manager?', 'The same: facts, in private, early. Show that you can disagree upwards without drama.'],
    ],
    why: 'Every company asks a version of it. The structure lets your judgement show.',
  },
  {
    id: 'beh-4',
    title: 'The Time You Broke Something',
    difficulty: 'Core',
    tags: ['STAR', 'Ownership'],
    scenario:
      '“Tell me about a failure.” You think of the Friday when your script deleted 3,000 customer addresses. And you wonder whether to say it.',
    question: 'Which failure do you choose, and how do you tell it?',
    points: [
      'A real one, that was your doing, with a real effect, that you repaired and learned from.',
      'Say “I”, not “mistakes were made”. Say it early, without excuses.',
      'Most of the time goes to what you did next: told people, limited the damage, fixed it, prevented it.',
      'Finish with the change that still exists today.',
    ],
    answer: `### The addresses, told well
1. “I ran a clean-up script on production with a wrong condition. It deleted 3,000 addresses.”
2. “After two minutes I saw the count, stopped it and **told my lead at once**.”
3. “We restored them from the backup in 90 minutes. I called support so they knew what to tell customers.”
4. “Since then our scripts run as a dry run first and print the number of rows, and a second person approves. I built that the next week. It has stopped two mistakes, one of them mine.”

### Pick the right one
| Good | Bad |
|---|---|
| clear cause, repaired, a lasting change | “I work too hard” |
| shows courage to report it | blames the tester |
| some time ago | careless with security last month |

### What they listen for
- Do you hide problems or report them? Does the system get better, or only your intentions? “I’m more careful now” is not a measure. A dry run is.`,
    pitfalls: [
      'A failure that is really a compliment.',
      'Ending with the disaster and not with the change.',
    ],
    followUps: [
      ['What would your manager say about it?', 'Something true and concrete, such as “that I called within two minutes”. Don’t invent praise.'],
      ['Did anyone get into trouble?', 'Talk about the process, not about guilt. It shows you know what a blameless review is.'],
    ],
    why: 'They hire people who will break things. They want those who say so early.',
  },
  {
    id: 'beh-5',
    title: 'Disagree and Commit',
    difficulty: 'Solid',
    tags: ['STAR', 'Leadership'],
    scenario:
      'Your manager wants the release on Thursday. You think it needs another week of testing. You lose the discussion.',
    question: 'What do you do before and after the decision, and how do you tell this in an interview?',
    points: [
      'Before: say it clearly and once, with facts and an alternative, not with a feeling.',
      'Ask what lies behind the date. There may be something you don’t know.',
      'After: support the decision fully, and reduce the risk you saw.',
      'Never “I told you so”. Only safety, law and honesty are reasons not to go along.',
    ],
    answer: `### Before the decision
- “We haven’t tested refunds under load. If they fail, about 200 customers a day are affected. We could go on Thursday **without refunds**, or on Tuesday with everything. Which hurts less?”
- That gives a choice and a price, not a “no”.

### After it
1. Say it in front of the team: “We’re going on Thursday. This is what we need.”
2. Work on the risk: a feature flag for refunds, an alarm, somebody on call, a tested way back.
3. Watch it yourself on Thursday evening.

### The end of the story
- It went well: “I was too careful, and I learned to ask about the business side first.”
- It went badly: “We switched refunds off with the flag within four minutes, as prepared. Afterwards we agreed on a load test before each release.”
- Both are good. What counts is that you worked for the decision.

### Amazon’s version
- The principle is called “Have Backbone; Disagree and Commit”. They check **both** halves: that you speak up, and that you then commit.`,
    pitfalls: [
      'Working half-heartedly to be proved right.',
      'Agreeing in the meeting and complaining in the kitchen.',
    ],
    followUps: [
      ['When would you not commit?', 'If it is illegal, dangerous or would deceive customers. Then I say so openly and take it higher.'],
      ['How do you handle a junior who disagrees with you?', 'Ask them to explain it, take it seriously, decide, and give the reason. Sometimes they are right.'],
    ],
    why: 'It separates those who only obey, those who only argue, and those you can build a team with.',
  },
  {
    id: 'beh-6',
    title: 'The Deadline Can’t Be Met',
    difficulty: 'Solid',
    tags: ['Planning', 'Communication'],
    scenario:
      'It’s Wednesday. The feature is due on Friday. You have just found that the partner’s API works differently from its documentation. It will take six more days.',
    question: 'What do you do, and in which order?',
    points: [
      'Say it today. A delay reported early is information; reported on Friday, it is a failure.',
      'Come with options, not only the problem: smaller scope, later date, help, or a manual workaround.',
      'Let the person who knows the business choose. You bring the cost of each option.',
      'Afterwards, ask why it was found so late.',
    ],
    answer: `### The message
- “The partner’s API can’t cancel single items. The full feature is six days away, not two.”
- “Option 1: Friday without partial cancel. Support does those by hand, about 10 a day.”
- “Option 2: everything next Thursday.”
- “Option 3: Friday with everything if Ravi helps, and reports move by a week.”
- “I suggest option 1. Can you decide by 4 PM?”

That is the problem, the options, a recommendation, and **when** you need an answer. Five lines.

### What not to give up
- Tests on the money path, and the way back. Cutting those makes the delay invisible, not smaller.

### More people?
- Adding people late usually slows things down: they need explanations from the ones who are busy. It helps only with a separate piece of work.

### Next time
- Try the risky part **first**: one real call to the partner in the first week.
- Give estimates as a range, with the assumption in the same sentence.

### For the interview
- Choose a story in which you **said it early** and something was left out on purpose. Heroic nights are a weaker story than a good decision.`,
    pitfalls: [
      'Hoping to catch up over the weekend and telling nobody.',
      'Cutting tests quietly.',
    ],
    followUps: [
      ['What if the date really can’t move?', 'Then the scope must. Ask what is the smallest version that is useful on that day.'],
      ['How do you estimate something unknown?', 'Take a day to try the uncertain part, then estimate. Until then give a wide range and say why.'],
    ],
    why: 'A daily situation. They want someone who makes bad news small by delivering it early.',
  },
  {
    id: 'beh-7',
    title: '“Why Do You Want to Leave?”',
    difficulty: 'Core',
    tags: ['HR', 'Motivation'],
    scenario:
      'The honest answers are: no raise in two years, a manager who shouts, and a project on Java 8 that nobody loves.',
    question: 'How do you answer truthfully without harming yourself?',
    points: [
      'Speak about where you are going, not what you are running from.',
      'Give one neutral reason and one positive one, both true.',
      'Never speak badly of people. They will imagine you talking about them.',
      'Connect it to this company with something specific.',
    ],
    answer: `### From raw to useful
| What you feel | What you can say |
|---|---|
| Java 8, nobody cares | “I’ve taken the system as far as it will go. I want to work with a current stack and more scale.” |
| No raise | “I’ve grown into a senior role; I’m looking for one that matches it.” |
| Manager | say nothing. “I’m looking for a team with strong code reviews” is enough |
| Layoffs | “My team was closed.” That is not a flaw |

### “Why us?”
- One fact that isn’t on the front page: a talk by the team, their engineering blog, the product you use yourself.
- And what **you** would bring to it.

### Many short jobs
- Say it before they do, once and calmly: “Two of the four were contracts. I’m looking for a place for the next three to five years.”

### What HR is checking
1. Will you leave again in six months?
2. Are you difficult?
3. Do salary and notice period fit?`,
    pitfalls: [
      'Beginning with money. It is allowed, but not as the first reason.',
      '“I just need a change”: it says nothing.',
    ],
    followUps: [
      ['Where do you see yourself in five years?', 'A direction, not a title: “Someone who designs and owns a large system and helps others grow.” Then link it to this role.'],
      ['Do you have other offers?', 'Tell the truth, without names if you like: “I’m in the final round elsewhere and will know next week. You are my first choice because ...” Only if it is.'],
    ],
    why: 'HR rounds do reject people, mostly here. A calm, true, forward-looking answer is enough.',
  },
  {
    id: 'beh-8',
    title: 'Salary, Notice Period and the Counter-Offer',
    difficulty: 'Core',
    tags: ['HR', 'Negotiation'],
    scenario:
      'HR calls: “What’s your current CTC, what do you expect, and can you join in 15 days?” Your notice period is 90 days. Your manager has just promised a raise if you stay.',
    question: 'How do you handle these questions well?',
    points: [
      'Give a range based on the market and the role, not only a percentage on top of today’s salary.',
      'Look at the whole offer: fixed pay, bonus, shares and when they vest, insurance, location.',
      'Be exact and honest about the notice period, and say what can be shortened (buy-out, leave, early handover).',
      'Decide about a counter-offer **before** it comes. The reasons for leaving are usually still there.',
    ],
    answer: `### Sentences that work
- “For this role in Bangalore I’ve seen 38 to 45 lakh. Depending on the shares, I’m looking at the upper half. What range have you planned?”
- “My notice is 90 days. Others got it down to 60 with a good handover. I’ll ask, but I’ll plan with 90.”

### Reading an offer
| Part | Ask |
|---|---|
| Fixed | what arrives each month? |
| Variable | how much was really paid last year? |
| Shares | listed or not? vesting? what happens if I leave? |
| Joining bonus | to be paid back until when? |

- Compare first-year cash and yearly cash after that. A large joining bonus hides a small salary.

### Honesty
- They check: payslips, Form 16, references. A wrong number can cost you the offer, even after you have resigned.

### Politeness counts
- Several offers are normal. Accepting one and then not appearing closes that door for years. If you change your mind, call at once.`,
    pitfalls: [
      'Naming a number before you know the role and the range.',
      'Resigning before you have the written offer.',
    ],
    followUps: [
      ['Should I accept the counter-offer?', 'Ask why it needed a resignation. If money was the only reason, perhaps. If it was growth, trust or work, nothing has changed.'],
      ['They won’t raise the fixed pay. What else is there?', 'Joining bonus, shares, level, review after six months, remote days, learning budget. Ask for one or two, not all.'],
    ],
    why: 'Nobody teaches it, and it decides more money than any algorithm question.',
  },
  {
    id: 'beh-9',
    title: 'A Decision With Half the Information',
    difficulty: 'Hard',
    tags: ['STAR', 'Ambiguity'],
    scenario:
      '“Tell me about a time when nobody could tell you what the right answer was.” At Google and Amazon this follows sooner or later.',
    question: 'What does a strong story about uncertainty contain?',
    points: [
      'The question that mattered most, and what you **didn’t** know.',
      'The cheapest way you found to learn more: a small experiment, a call, a look at the data.',
      'Why you decided at that moment and didn’t wait. Can the decision be reversed? Then decide fast.',
      'What you did to be able to change it later, and what came out.',
    ],
    answer: `### An example
- **Unclear**: “Customers wanted 'faster search'. Nobody knew whether that meant quicker or better results.”
- **Learning**: “In two days I watched ten recorded sessions and read the logs. 30% of the searches found nothing, mostly spelling. Speed was fine.”
- **Decision**: “I proposed fixing spelling first, for one category, behind a flag. We could switch it off at any time, so I didn’t wait for a perfect study.”
- **Result**: “Empty results fell from 30% to 12%. Then we did the rest. The new search engine that had been planned wasn’t needed.”

### One-way and two-way doors
| Two-way: decide quickly | One-way: take your time |
|---|---|
| a flag, a library, a layout | public API, data format, deleting data, a contract |

### Phrases that show it
- “What would have to be true for this to be wrong?”
- “I’ll decide on Thursday with what we know by then.”

### If it went wrong
- Also a good story, if you noticed early **because you had planned to look**.`,
    pitfalls: [
      'A story in which you simply did what you were told.',
      '“I collected all the data”: then it wasn’t uncertain.',
    ],
    followUps: [
      ['How do you know you have enough information?', 'When more of it would no longer change what I do, or when waiting costs more than a mistake.'],
      ['How do you take the team along?', 'I write down the assumption, the decision and what would make us change it. Then nobody feels tricked later.'],
    ],
    why: 'Senior work is mostly this. That is why it is asked for higher levels almost every time.',
  },
  {
    id: 'beh-10',
    title: 'Customer Obsession, Without the Slogan',
    difficulty: 'Solid',
    tags: ['STAR', 'Amazon'],
    scenario:
      'Bar raiser at an Amazon-style loop: “Tell me about a time you went beyond what the customer asked for.” You are a backend developer. You have never met a customer.',
    question: 'How do you answer Leadership Principle questions when you work far from customers?',
    points: [
      'Your customers are whoever uses your work: end users, support staff, the team that calls your API.',
      'Show how you **learned** about their problem yourself, not that somebody gave you a ticket.',
      'Use a number before and after.',
      'Prepare two stories per principle, each usable for several, and expect three or four follow-up questions.',
    ],
    answer: `### A backend story
- “Support forwarded the same complaint each week: 'refund not received'. The refunds were fine. The customers only couldn’t see the status.”
- “I sat with support for an afternoon and counted: 60 of 200 calls a day.”
- “Nobody had asked for it, but I added the bank’s reference number and the expected date to the API and the SMS: three days of work.”
- “Calls fell from 60 to 15 a day. After that, support came to us with ideas **before** we built things.”

### They dig deeper
- “Why three days and not two?” “What did you leave out?” “Who disagreed?” “What would you do today?”
- They want **your** share. Use “I”, and know the details, or choose another story.

### Principles backend people meet most
| Principle | Story to have |
|---|---|
| Ownership | fixed something that wasn’t yours |
| Dive Deep | found a cause that others had missed |
| Bias for Action | decided without waiting |
| Deliver Results | finished in spite of a real obstacle |
| Insist on Highest Standards | refused something “good enough” |
| Earn Trust | told someone bad news about yourself |`,
    pitfalls: [
      'Reciting the principle’s name in each sentence.',
      'Using the same story in every round. The interviewers compare notes.',
    ],
    followUps: [
      ['How long should a story be?', 'Two to three minutes, then stop. The questions afterwards are the real interview.'],
      ['What does the bar raiser do?', 'An experienced interviewer from another team who checks that you raise the average. They have a strong voice in the decision.'],
    ],
    why: 'At Amazon these questions take up about half of the loop. Good coders are rejected because of them.',
  },
  {
    id: 'beh-11',
    title: 'Feedback That Hurt',
    difficulty: 'Solid',
    tags: ['STAR', 'Growth'],
    scenario:
      '“What is the hardest feedback you’ve ever received?” You remember it exactly: your lead said that juniors were afraid of your code reviews.',
    question: 'How do you turn uncomfortable feedback into a strong answer?',
    points: [
      'Choose something true that says something about you, not a detail.',
      'Say how it felt, in one sentence. Then what you did to understand it.',
      'Show a change others could see, and how you checked that it worked.',
      'Avoid false weaknesses such as “I’m too much of a perfectionist”.',
    ],
    answer: `### The reviews, told well
1. “My lead said that two juniors held their pull requests back because of my comments. I was hurt; I thought I was being thorough.”
2. “I read my last twenty reviews. Most comments were orders, and half were about style.”
3. “I moved style into a formatter. I write questions now ('what happens if this is null?'), mark what is optional, and say what is good. For difficult things I talk to the person.”
4. “After two months their pull requests came earlier and were smaller. One of them told me that she now asks for my review.”

### The pattern
| Step | Sentence |
|---|---|
| Heard | the feedback in their words |
| Checked | I looked for examples myself |
| Changed | one or two concrete habits |
| Asked again | how I know it got better |

### The other direction
- “How do you give difficult feedback?” In private, soon, about one situation: what I saw, what effect it had, a question. Not “you are always late”, but “the last two handovers came after 8 PM, and Priya had to stay. What happened?”`,
    pitfalls: [
      'Defending yourself while you tell the story.',
      'Feedback without a change.',
    ],
    followUps: [
      ['What are you working on now?', 'Something real and small, with what you are doing about it: “I say yes too quickly. I now ask for a day before I promise a date.”'],
      ['What if you disagreed with the feedback?', 'Say which part you checked and accepted, and which you discussed again with examples. That is fine if you can show that you listened first.'],
    ],
    why: 'Google calls it Googleyness, others culture fit. They are asking whether people will enjoy working with you.',
  },
  {
    id: 'beh-12',
    title: '“I Don’t Know” Is Allowed',
    difficulty: 'Core',
    tags: ['Communication', 'Interview skills'],
    scenario:
      '“How does ZGC keep pauses under a millisecond?” You have never used ZGC. Three seconds of silence. Your heart is louder than the fan.',
    question: 'What do you do when you don’t know the answer?',
    points: [
      'Say so quickly and calmly, then say what you do know about it.',
      'Think aloud from first principles, and mark guesses as guesses.',
      'If you are only stuck, repeat the question, ask for an example or start with a small case.',
      'Never invent. One made-up fact makes them doubt the ten true ones.',
    ],
    answer: `### Three sentences
1. “I haven’t used ZGC.”
2. “I know that G1 stops the application while it moves objects. So for tiny pauses, ZGC would have to move them **while the application runs**.”
3. “Then a thread could hold an old address, so there must be a check when a reference is read. Is that the direction?”

- That is nearly the right answer, from someone who didn’t know it. And the interviewer now has something to help you with.

### Stuck on a problem?
| Do | Say |
|---|---|
| repeat it in your own words | “So I need the longest run without a gap?” |
| take a tiny example | “With three elements it would be...” |
| the simple solution first | “Brute force is n². Let me start there.” |
| ask for a check | “Does this assumption hold?” |

### Hints are part of the round
- A hint isn’t a lost point. Ignoring one is. Take it, and say what it changes.

### Afterwards
- Look it up the same evening. In the next round someone may ask again, and mentioning it in the thank-you mail also works.`,
    pitfalls: [
      'Talking for three minutes around the question.',
      'Silence. Nobody can give points for thoughts they can’t hear.',
    ],
    followUps: [
      ['And if several questions in a row go badly?', 'Take a breath and a sip of water. Each question is scored separately, and they often go on until you don’t know, on purpose.'],
      ['May I ask for time?', 'Yes. “Give me thirty seconds to think” sounds more senior than starting at once in the wrong direction.'],
    ],
    why: 'They will find your limit; that is their job. How you behave there is part of the result.',
  },
  {
    id: 'beh-13',
    title: '“Do You Have Any Questions for Us?”',
    difficulty: 'Core',
    tags: ['Interview skills', 'Communication'],
    scenario:
      'Five minutes left. You say “No, everything is clear, thank you.” The interviewer closes the laptop, a little disappointed.',
    question: 'Which questions help you decide, and leave a good impression?',
    points: [
      'Ask what you need to know to choose this job. Real interest is the best impression.',
      'Ask each person what only they can answer: engineers about daily work, managers about goals, HR about conditions.',
      'Ask for examples, not opinions: “What was the last incident like?” says more than “how is the culture?”.',
      'Prepare five, use two or three.',
    ],
    answer: `### For engineers
- “What happened on your last on-call shift?”
- “How does a change get from your laptop to production, and how long does that take?”
- “Which part of the system does nobody want to touch?”

### For the manager
- “What should the person in this role have achieved after six months?”
- “Why is the position open?”
- “How do you decide between features and technical work? What was the last example?”

### For HR
- “What are the next steps, and by when will I hear from you?”
- Office days, on-call pay, notice period, review dates.

### Listen to how they answer
| You hear | It may mean |
|---|---|
| laughter, then a story | an honest team |
| “we’re like a family” | ask about working hours |
| two people give different answers about the goal | unclear direction |

### The strongest last question
- “Is there anything in my answers you’d like me to explain better?” Sometimes you can still repair something.`,
    pitfalls: [
      'Asking what the first page of the website says.',
      'Asking about leave and remote work first in a technical round. HR is the right place.',
    ],
    followUps: [
      ['What if the time is over?', 'Ask one short question, or ask whether you may send two by mail. Both show interest without holding them up.'],
      ['May I take notes?', 'Yes. Written questions show preparation, and noting the answers shows respect.'],
    ],
    why: 'You are choosing too. And the last five minutes are what they remember when they fill in the form.',
  },
  {
    id: 'beh-14',
    title: '“How Do You Use AI Tools at Work?”',
    difficulty: 'Solid',
    tags: ['AI', 'Engineering practice'],
    scenario:
      '2026, second round: “Do you use coding assistants? Show me how you’d let one write this function, and tell me when you wouldn’t.”',
    question: 'What does a sensible answer sound like?',
    points: [
      'Yes, as a fast helper whose work I check like a colleague’s pull request. I’m responsible for what I commit.',
      'Good for: tests, boilerplate, understanding unknown code, first drafts, finding a cause.',
      'Careful with: money, security, concurrency, unfamiliar libraries (methods that don’t exist), and anything confidential.',
      'Check with tests, by reading every line, and by asking for its assumptions.',
    ],
    answer: `### How I work with it
1. I write down what I want: inputs, limits, edge cases, how errors behave.
2. I let it write **tests first**, and read them. They show whether it understood me.
3. I let it write the code in small steps.
4. I read everything. If I can’t explain a line, it doesn’t go in.

### A real example to have ready
- "It suggested \`parallelStream\` for calls to a partner. The tests were green. But all of them share one thread pool, so under load it would have slowed the whole service. I used a bounded executor instead."
- A story in which you **found a mistake** convinces more than enthusiasm.

### Rules at work
- Only tools the company allows. No customer data, no keys, no code under an agreement with a client.
- Mind licences when larger pieces are taken over.

### In the interview itself
- Ask whether it is allowed. Some rounds want it, others end if you use it secretly.`,
    pitfalls: [
      '“I never use it” as proof of skill, or “it writes everything” as proof of speed.',
      'Pasting a production log with customer data into a public chat.',
    ],
    followUps: [
      ['Does it make you faster?', 'At writing, clearly. Understanding, deciding and checking still take their time, so I measure finished work, not lines.'],
      ['What about juniors who learn with it?', 'Let them first explain the solution in their own words. Reviews become more important, not less.'],
    ],
    why: 'A new standard question. They look for judgement, because everyone has the same tools.',
  },
];
