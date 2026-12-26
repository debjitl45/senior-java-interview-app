import { o, type Mingle } from './types';

/** Ten things Sachin shows to the office on a Friday, and what goes wrong with them. */
export const DEMO_MINGLES: Mingle[] = [
  {
    id: 'dd-meter', activity: 'present', emoji: '\u{1F4B8}', title: 'The meeting cost meter', place: 'Demo Friday · main hall', scene: 'stage',
    open: 'I’d built a little counter. It adds up everybody’s hourly rate and shows what the meeting costs. Live. On the big screen.',
    rounds: [
      { who: 'rakesh', line: 'Why is it already at eleven thousand? We’ve only said good afternoon.', options: [
        o(3, '\u{1F4C8}', '“That good afternoon was excellent value, sir.”', 'It was a warm one. I’d rehearsed it. …Twelve thousand now.'),
        o(2, '⏱️', 'Talk faster. Point at the meter. Talk even faster.', 'I understood nothing, and I’ve never respected a demo more.'),
        o(1, '\u{1F440}', '“Most of it is you, sir.”', 'I see. It’s… very accurate. Turn the font down.'),
      ] },
      { who: 'rohit', line: 'What happens if I just ask a pointless question?', options: [
        o(3, '\u{1F514}', 'Press the button. It goes KA-CHING, and Rohit’s name lights up.', 'Four hundred rupees?! For THAT? Do it again! Do Pooja!'),
        o(2, '\u{1F604}', '“You’re the reason I built it, bro.”', 'I’m a stakeholder? I’m a STAKEHOLDER!'),
        o(1, '\u{1F610}', '“Please hold all questions until the end.”', 'So how much does waiting cost?'),
      ] },
      { who: 'meera', line: 'Can it run in my nine o’clock tomorrow? They don’t need to know.', options: [
        o(3, '\u{1F575}️', '“I’ll make it a very small dot in the corner. Only you’ll know what it means.”', 'You’re dangerous. I like that in an engineer.'),
        o(2, '\u{1F4C5}', '“It’s already in your calendar invite, ma’am.”', 'Of course it is. …Is it running NOW?'),
        o(1, '\u{1F62C}', '“It has only been tested on interns.”', 'That’s most of my nine o’clock.'),
      ] },
    ],
    end: { hit: 'On Monday, three meetings had become emails. Someone left a thank-you laddoo on my keyboard.', miss: 'The demo cost ₹41,300. I know, because it was on the big screen.' },
    tip: 'Show people their own problem on the big screen. You’ll never have to explain why it matters.',
  },
  {
    id: 'dd-poha', activity: 'present', emoji: '\u{1F35A}', title: 'The canteen oracle', place: 'Demo Friday · canteen', scene: 'cafeteria',
    open: 'A model that predicts tomorrow’s breakfast. I trained it on two years of canteen photos. It was very confident.',
    rounds: [
      { who: 'vikram', line: 'Ask it about Monday! I need to plan my weekend!', options: [
        o(3, '\u{1F52E}', 'Close your eyes. Hum. Then turn the screen round: “POHA.”', 'IT KNOWS! IT KNOWS! Somebody tell my mother!'),
        o(2, '\u{1F4CA}', '“Poha. Ninety-one percent. The other nine percent is also poha.”', 'So you’re saying there’s a chance.'),
        o(1, '\u{1F9EE}', 'Explain gradient descent first.', 'Bro. The poha. Just say the poha.'),
      ] },
      { who: 'pooja', line: 'It says that Thursday is “sadness”. What’s sadness?', options: [
        o(3, '\u{1F957}', '“That’s how I labelled the lauki, Pooja. I was hungry.”', '(looks at Thursday’s menu) …It’s lauki. It’s really lauki.'),
        o(2, '\u{1F41B}', '“That’s not a bug. Have you eaten on a Thursday?”', 'Fair. I’ll add a wellness session on Thursdays.'),
        o(1, '\u{1F507}', 'Switch off the projector.', 'It’s still on your laptop, Sachin. It’s reflected in your glasses.'),
      ] },
      { who: 'ananya', line: 'What did it cost to train?', options: [
        o(3, '\u{1F958}', '“Two plates of poha and one friendship with the cook.”', 'That’s the best budget slide I’ve seen this year.'),
        o(2, '\u{1F4BB}', '“One laptop. It smells of onions now.”', 'I thought that was Rohit.'),
        o(1, '\u{1F92B}', '“Finance hasn’t asked. Could we keep it that way?”', 'I wrote it down. In pencil.'),
      ] },
    ],
    end: { hit: 'The cook came out from the kitchen to look at it. He nodded once. On Monday he made upma, just to beat it.', miss: 'It predicted applause. It was 9% right.' },
    tip: 'Demo something everybody in the room cares about. Breakfast beats throughput.',
  },
  {
    id: 'dd-voice', activity: 'present', emoji: '\u{1F5E3}️', title: 'Deploy by voice', place: 'Demo Friday · main hall', scene: 'stage',
    open: '“Hey Dabba, deploy to staging.” That was the whole idea. I hadn’t thought about the other forty voices in the hall.',
    rounds: [
      { who: 'rohit', line: 'HEY DABBA, ORDER BIRYANI!', options: [
        o(3, '\u{1F357}', '“It… worked. Eleven plates. Whose card was that?”', 'MINE?! WHY DOES IT HAVE MY CARD? …Okay, but was it chicken?'),
        o(2, '\u{1F6E1}️', '“And that’s our section on security.”', 'I’m a security researcher now. Put it on my profile.'),
        o(1, '\u{1F621}', '“Rohit. Please leave the room.”', 'Hey Dabba, make Sachin happy.'),
      ] },
      { who: 'ananya', line: 'What does it do when somebody sneezes?', options: [
        o(3, '\u{1F927}', '“Rolls back. It’s the safest feature we have.”', 'That’s better than our real rollback. I’m serious. Send me that.'),
        o(2, '\u{1F64F}', '“It says ‘God bless you’ and opens a ticket.”', 'The ticket has more detail than most of mine.'),
        o(1, '\u{1F630}', '“Nobody sneeze. NOBODY. SNEEZE.”', '(forty people suddenly need to sneeze)'),
      ] },
      { who: 'meera', line: 'It has understood my accent. My own phone doesn’t.', options: [
        o(3, '\u{1F3B6}', '“It learned from recordings of our stand-up, ma’am. All the accents.”', 'So somebody was listening in stand-up after all!'),
        o(2, '\u{1F602}', '“It calls you ‘Mirror Ban Sal’. It’s a start.”', 'That’s what the airport calls me. I’ll take it.'),
        o(1, '\u{1F4DC}', 'Show the word-error-rate table.', 'It was so nice a moment ago.'),
      ] },
    ],
    end: { hit: 'The biryani arrived during the applause. It has never been clear which one people were clapping for.', miss: 'Somebody said “cancel”. The demo cancelled itself. So did the biryani.' },
    tip: 'When a live demo goes sideways, laugh first and explain second. The room is on your side.',
  },
  {
    id: 'dd-monolith', activity: 'present', emoji: '\u{1F56F}️', title: 'A farewell to the monolith', place: 'Demo Friday · lights off', scene: 'conference',
    open: 'After nine years, we were shutting down the old server. I’d brought a garland, a candle and a slide that said “2017–2026”.',
    rounds: [
      { who: 'rakesh', line: 'I wrote the first line of it, you know. I was thin.', options: [
        o(3, '\u{1F56F}️', '“Would you like to say a few words, sir?”', '(clears his throat) It was slow. It was heavy. But it always came back up. …Like me.'),
        o(2, '\u{1F602}', '“The first line is a TODO, sir.”', 'I was going to get to it! I was going to get to it.'),
        o(1, '\u{1F527}', '“That line caused 212 incidents.”', 'Two hundred and eleven. One was the plumber.'),
      ] },
      { who: 'vikram', line: 'Can I put something in the coffin?', options: [
        o(3, '\u{1F4DF}', '“The on-call phone. Put it in. Slowly.”', '(places it) Goodbye, old friend. May you never ring agai– IT’S RINGING.'),
        o(2, '\u{1F339}', '“One flower and one stack trace per person, please.”', 'I brought the long one. From Diwali.'),
        o(1, '\u{1F5C4}️', '“It’s a cardboard box. It’s for e-waste.”', 'Let me have this, bro.'),
      ] },
      { who: 'ananya', line: 'Before you press it: did anyone check who still calls it?', options: [
        o(3, '\u{1F4DE}', '“Everyone moved in March. I called each of them. Twice.”', 'Then press it, Sachin. You’ve earned the button.'),
        o(2, '\u{1F64F}', '“Yesterday. And this morning. And in the lift.”', 'Three times. The number of a man who’s been hurt before.'),
        o(1, '\u{1F62C}', '“We’ll find out in a second.”', '(puts her hand over the button, very gently)'),
      ] },
    ],
    end: { hit: 'I pressed it. Silence. Somebody sniffed. It was Rakesh. We all signed the garland.', miss: 'I pressed it. In the finance office, a man stood up and shouted.' },
    tip: 'Mark the endings. A two-minute goodbye to old code makes people proud of the new one.',
  },
  {
    id: 'dd-loadtest', activity: 'present', emoji: '\u{1F4F1}', title: 'Break my app', place: 'Demo Friday · canteen', scene: 'cafeteria',
    open: '“Everybody take out your phones,” I said. “Your job for the next two minutes is to break my app.” I’ve never seen forty people so motivated.',
    rounds: [
      { who: 'rohit', line: 'I’ve entered my name as “DROP TABLE USERS”. Hehe.', options: [
        o(3, '\u{1F3C6}', '“Everyone, say hello to Mr. Drop Table Users. He’s on the leaderboard.”', 'I’m third! I’m THIRD! Mom, I’m famous!'),
        o(2, '\u{1F607}', '“Prepared statements, bro. Try harder.”', 'I respect it. I hate it, but I respect it.'),
        o(1, '\u{1F631}', 'Run to the database.', 'He’s RUNNING! It’s working! I haven’t even pressed submit!'),
      ] },
      { who: 'neha', line: 'What are the little ducks at the bottom for?', options: [
        o(3, '\u{1F986}', '“One duck per server. When you all tap together, more ducks come.”', 'EVERYBODY TAP! I want ducks! …Oh my God, there are NINE ducks.'),
        o(2, '\u{1F62C}', '“That’s Kubernetes. I made it prettier.”', 'Can all of Kubernetes be ducks? I’d attend that training.'),
        o(1, '\u{1F4DA}', '“Horizontal pod autoscaling, based on custom metrics.”', 'I miss the ducks already.'),
      ] },
      { who: 'rakesh', line: 'I’ve been tapping. Mine says “Please slow down, Rakesh”.', options: [
        o(3, '\u{1F602}', '“That’s the rate limiter, sir. It has met you.”', '(laughs until Pooja brings him water) Put it on my desk. In a frame.'),
        o(2, '\u{1F947}', '“Four hundred taps, sir. You’re winning.”', 'I’m WINNING? At something with an app? Call my son.'),
        o(1, '\u{1F64F}', '“Sorry, sir. I’ll remove your limit.”', '(one minute later, no ducks)'),
      ] },
    ],
    end: { hit: 'It didn’t fall over. People went back to their desks quacking. It’s in the runbook now: “add ducks”.', miss: 'It fell over at minute one. Everybody cheered. It’s the most popular outage we’ve had.' },
    tip: 'Let the audience touch it. Nobody forgets a demo they’ve tried to break.',
  },
  {
    id: 'dd-chatbot', activity: 'present', emoji: '\u{1F916}', title: 'Ask HR-Bot anything', place: 'Demo Friday · main hall', scene: 'stage',
    open: 'I’d fed it every HR policy since 2009. Pooja had asked me for “something friendly”. It was very friendly. It was also honest.',
    rounds: [
      { who: 'pooja', line: 'Ask it how many casual leaves people have. Something simple!', options: [
        o(3, '\u{1F61C}', '“It says twelve. And that nobody has ever been turned down for a Friday. And… Pooja, it wants to know how YOU are.”', 'Nobody’s asked me that since orientation. My own orientation.'),
        o(2, '\u{1F4C4}', '“Twelve. Page 84. It has read page 84, Pooja. Somebody has read page 84.”', 'I WROTE page 84! Read it out! Read all of it!'),
        o(1, '\u{1F92A}', '“It says: ‘In theory, twelve.’”', 'Turn it off. Turn it off, Sachin. Turn it off.'),
      ] },
      { who: 'vikram', line: 'HR-Bot! Is “bed rotting” a valid reason for sick leave?', options: [
        o(3, '\u{1F6CF}️', 'Read out the answer: “Yes, if you rot responsibly.”', 'I’m getting that on a T-shirt. I’m getting that on a PILLOW.'),
        o(2, '\u{1F468}‍⚖️', '“It wants a photo of the bed.”', 'Fair. Which angle?'),
        o(1, '\u{1F6AB}', '“Please ask serious questions.”', 'That WAS my serious question.'),
      ] },
      { who: 'rakesh', line: 'What does it say about managers who call at 10 PM?', options: [
        o(3, '\u{1F319}', '“It has a poem, sir. Shall I?”', '(after verse two) …I didn’t know that it rhymed with “spleen”. I’ll call at nine.'),
        o(2, '\u{1F61A}', '“It says: ‘Who’s asking?’”', 'My lawyer. My lawyer’s asking.'),
        o(1, '\u{1F635}', '“It has written your name, sir. Just your name.”', '(sits down slowly)'),
      ] },
    ],
    end: { hit: 'It has more users than payroll. Someone asked it to be a referee at their wedding.', miss: 'HR-Bot is on a performance plan. It wrote the plan itself. It’s fair.' },
    tip: 'Test your demo with the rudest question you can think of. The audience will find it in a minute.',
  },
  {
    id: 'dd-parking', activity: 'present', emoji: '\u{1F6F5}', title: 'Find my scooter', place: 'Demo Friday · basement P2', scene: 'outside',
    open: 'Two hundred grey scooters, one basement. My app rings your own scooter’s horn. I’d tested it with one scooter.',
    rounds: [
      { who: 'neha', line: 'Mine! Do mine! I’ve been looking for it since Tuesday!', options: [
        o(3, '\u{1F4EF}', 'Press it. Somewhere far away: “peep”.', 'THAT’S HER! I’d know that little voice anywhere! Peep AGAIN!'),
        o(2, '\u{1F5FA}️', '“It’s in P4. We don’t have a P4.”', 'I KNEW there was a P4.'),
        o(1, '\u{1F4D0}', 'Explain how Bluetooth triangulation works.', 'Beautiful. Where’s my scooter?'),
      ] },
      { who: 'rohit', line: 'What does “ring all” do?', options: [
        o(3, '\u{1F3BA}', '“Rohit, no. …Rohit, YES.”', '(two hundred scooters play ‘Happy Birthday’, badly) I’M CRYING, IT’S BEAUTIFUL!'),
        o(2, '\u{1F648}', '“It isn’t in the MVP. It’s in my nightmares.”', 'You can’t show me a button and then have feelings about it.'),
        o(1, '\u{1F512}', '“It’s admin only.”', 'What’s the admin password? Is it admin? …It’s ADMIN!'),
      ] },
      { who: 'karthik', line: 'What does it do to the battery?', options: [
        o(3, '\u{1F50B}', '“One peep is three seconds of headlight. I counted.”', 'You counted. Finally, somebody who counts.'),
        o(2, '\u{1F6F5}', '“You could peep for eleven days. Please don’t.”', 'Rohit will. Plan for Rohit.'),
        o(1, '\u{1F62C}', '“What battery?”', '(in the distance, very slowly: “pe… e… e…”)'),
      ] },
    ],
    end: { hit: 'Security has asked for it officially. The guard uses “ring all” at 6 PM. It’s how we know that it’s 6 PM.', miss: 'We found every scooter except mine.' },
    tip: 'A small thing that really works, shown where it’s used, beats a big thing on slides.',
  },
  {
    id: 'dd-excuse', activity: 'present', emoji: '\u{1F3B2}', title: 'The stand-up generator', place: 'Demo Friday · main hall', scene: 'stage',
    open: 'It writes your stand-up from your commits. If you’ve got no commits, it gets… creative.',
    rounds: [
      { who: 'vikram', line: 'Do me! Do me! I’ve had a… research week.', options: [
        o(3, '\u{1F3AD}', 'Read it out: “Yesterday Vikram looked at the code. The code looked back.”', 'It KNOWS me! That’s the most accurate stand-up I’ve ever given!'),
        o(2, '\u{1F575}️', '“It says ‘blocked by himself’.”', 'I’ve been trying to raise that ticket for years.'),
        o(1, '\u{1F62C}', '“It says you’ve got zero commits.”', 'In front of everybody, bro. In front of the PROJECTOR.'),
      ] },
      { who: 'ananya', line: 'It says that I reviewed forty pull requests. That’s… just true.', options: [
        o(3, '\u{1F3C5}', '“Then it’s going to do this.” Press the key: confetti, and a very small trumpet.', '(tries not to smile, fails) Nobody’s ever trumpeted my reviews.'),
        o(2, '\u{1F92F}', '“FORTY? Are you all right?”', 'Thirty-eight of them were Rohit’s variable names.'),
        o(1, '➡️', '“Okay. Next!”', 'Ah. Even the robot moves on.'),
      ] },
      { who: 'rakesh', line: 'Can it do mine? What have I done this week?', options: [
        o(3, '☂️', '“‘Rakesh stood between the client and the team. Nobody noticed. That was the job.’”', '(silence) …Who wrote that? The computer? Could it… print that?'),
        o(2, '\u{1F4DE}', '“‘Rakesh was on a call about calls.’”', 'There were three. The third one was about the second.'),
        o(1, '\u{1F937}', '“It just keeps loading, sir.”', 'Yes. That’s how it felt from inside, too.'),
      ] },
    ],
    end: { hit: 'Rakesh’s stand-up is on his wall now. Under it, somebody has drawn a small umbrella.', miss: 'Next stand-up, eleven people said the same sentence. The generator has a cache.' },
    tip: 'Use a demo to notice somebody. People remember who made them look good.',
  },
  {
    id: 'dd-darkmode', activity: 'present', emoji: '\u{1F576}️', title: 'Dark mode', place: 'Demo Friday · main hall, lights on', scene: 'conference',
    open: 'I’d spent a month on dark mode. I pressed the switch. The projector went black, and I couldn’t tell whether it was working.',
    rounds: [
      { who: 'rohit', line: 'Is it on? Is this it? Are we IN the dark mode?', options: [
        o(3, '\u{1F526}', 'Turn off the hall lights too. “NOW we’re in the dark mode.”', 'WOOOOO! (forty phone torches come on) Bro, it’s a CONCERT!'),
        o(2, '\u{1F9D8}', '“Look with your heart, Rohit.”', 'My heart says there’s a login button. Top right.'),
        o(1, '\u{1F50C}', '“It worked on my laptop.”', 'We could all move to your laptop.'),
      ] },
      { who: 'pooja', line: 'I like it! But where has the salary page gone?', options: [
        o(3, '\u{1F47B}', '“Still there. Black on black. I call it privacy.”', 'Do that to the bonus page. Do it before Monday.'),
        o(2, '\u{1F4B8}', '“It’s dark, but it was always a bit dark, Pooja.”', '(laughs, then looks round to see who has heard)'),
        o(1, '\u{1F41B}', '“…I forgot the salary page.”', 'So did payroll once. It was a long weekend.'),
      ] },
      { who: 'meera', line: 'How many people asked for this?', options: [
        o(3, '\u{1F31A}', '“Six hundred. And the one who asked nicely works nights in support.”', 'Then stand up, whoever you are. That was built for YOU.'),
        o(2, '\u{1F987}', '“Me. Nine times. From different accounts.”', 'That’s honest. That’s alarming, but honest.'),
        o(1, '\u{1F4C8}', '“It’s an industry trend, ma’am.”', 'So were shoulder pads.'),
      ] },
    ],
    end: { hit: 'The night-shift support team sent a photo. Six people, one dark screen, twelve thumbs.', miss: 'Someone switched the lights on. Everybody groaned like vampires. I’ve chosen to call that success.' },
    tip: 'Say who it’s for, by name if you can. One real person beats a trend.',
  },
  {
    id: 'dd-museum', activity: 'present', emoji: '\u{1F5BC}️', title: 'The museum of bad code', place: 'Demo Friday · corridor', scene: 'office',
    open: 'I printed the ten worst functions in our codebase, framed them and hung them in the corridor. The first five are mine.',
    rounds: [
      { who: 'ananya', line: 'This one has a variable called “data2Final_REAL”.', options: [
        o(3, '\u{1F3A8}', '“Early Sachin. His blue period. He was very tired.”', '(hand on chin) You can feel the deadline. I like how it ignores the null.'),
        o(2, '\u{1F923}', '“There’s a sequel: data2Final_REAL_v3.”', 'The critics preferred the first one.'),
        o(1, '\u{1F62D}', 'Stand in front of it.', 'I can read it through your shirt.'),
      ] },
      { who: 'rohit', line: 'Hey! Number seven is mine! …Is it an honour?', options: [
        o(3, '\u{1F942}', '“You’re hanging next to the CTO, bro. That’s his.”', 'I’m a peer of the CTO! In BADNESS! Take a photo! Get the frame in!'),
        o(2, '\u{1F396}️', '“Four hundred lines. One method. It’s the largest piece in the show.”', 'It’s an installation.'),
        o(1, '\u{1F92B}', '“I was told that you’d left on leave.”', 'You waited until I was on LEAVE?'),
      ] },
      { who: 'meera', line: 'And where’s mine? I wrote code here for six years.', options: [
        o(3, '\u{1F451}', '“Behind the curtain, ma’am. It’s our masterpiece.” Pull the cord.', '(reads it) A sleep(9000) with the comment “sorry”. OH, I remember that night! Who wants the story?'),
        o(2, '\u{1F605}', '“We… couldn’t find any bad ones, ma’am.”', 'Smooth. False, but smooth. Look in the billing module.'),
        o(1, '\u{1F648}', '“HR asked me not to.”', 'I didn’t. (Pooja, from the back)'),
      ] },
    ],
    end: { hit: 'The museum is permanent now. There’s a waiting list. People fix their code by saying: “This one’s for the corridor.”', miss: 'Somebody has stolen number four. We think that it was the author.' },
    tip: 'Laugh at your own mistakes first. It gives everybody else permission to learn from theirs.',
  },
];
