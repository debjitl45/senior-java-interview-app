import type { Mission } from './types';

/**
 * "Network": read the contact's profile for clues, then pick each move of the
 * conversation. Generic flattery and early referral asks lose the contact.
 */
export const NETWORK_MISSIONS: Mission[] = [
  {
    id: 'net-meetup-loom',
    activity: 'network',
    codename: 'OPERATION FIRST IMPRESSION',
    title: 'Bengaluru Java meetup: the speaker',
    location: 'Java User Group, Indiranagar · 19:45 IST',
    brief: 'Deepa just finished her talk and there’s a queue to talk to her. You get maybe three minutes. Read her profile, then make them count.',
    level: 'Meetup',
    tags: ['Meetup', 'Virtual threads'],
    seconds: 120,
    intel: [
      {
        label: 'Profile · Deepa Nair',
        lines: [
          'Staff Engineer at Macrosoft, 11 years of Java.',
          'Tonight’s talk: “Virtual threads in production: what pinned us”.',
          'Posts about JFR, Loom and filter coffee.',
          'Pinned post: “If your first message is ‘can you refer me’, the answer is no.”',
        ],
      },
    ],
    steps: [
      {
        kind: 'choice',
        objective: 'Open the conversation',
        prompt: 'You reach the front of the queue. What do you say?',
        options: [
          { text: '“The part about synchronized blocks pinning carrier threads hit home. Our JDBC driver did the same to us.”', correct: true, why: 'Specific and shows you listened. She’ll remember this one.' },
          { text: '“Great talk! Really enjoyed it.”', partial: true, why: 'Polite, but she’s heard it thirty times tonight.' },
          { text: '“Hi ma’am, are there openings at Macrosoft?”', why: 'Straight to her pinned pet peeve.' },
          { text: '“Does Macrosoft pay more than Googly?”', why: 'Wrong person, wrong moment.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Keep it going',
        prompt: 'She smiles: “Oh, which driver?” You have her attention. Next move?',
        options: [
          { text: 'Name the driver, then ask: “How did you find your pinning: JFR’s VirtualThreadPinned event or thread dumps?”', correct: true, why: 'You answer, then ask about her experience. Real curiosity is how a conversation becomes a connection.' },
          { text: '“Do you think virtual threads will replace reactive?”', partial: true, why: 'Fine, but it’s a generic debate; tie it to what she lived through.' },
          { text: '“Could you review my resume? It’s on my phone.”', why: 'Three minutes in, at a meetup, in a queue.' },
          { text: '“Honestly, I think Loom is overhyped.”', why: 'Contrarian for no reason, to the speaker, in public.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Close with a hook',
        prompt: 'The organiser is waving at her. How do you wrap up?',
        options: [
          { text: '“Could I send you a short write-up of how we fixed our pinning? I’d love your take.”', correct: true, why: 'You leave with a reason to follow up, and you’re offering value, not asking for a favour.' },
          { text: '“Can I connect on LinkedIn?”', partial: true, why: 'Fine, but without a reason she won’t remember which face sent the request.' },
          { text: '“Can you refer me for the SDE 2 role?”', why: 'Her pinned post, word for word. Earn it first.' },
          { text: 'Ask for her phone number “for doubts”.', why: 'Overstepping after three minutes.' },
        ],
      },
    ],
    debrief: {
      win: 'She replies to your write-up the next day: “Great post. We should get you to speak at the next meetup.”',
      lose: 'She was polite. She won’t remember your name.',
    },
  },
  {
    id: 'net-recruiter',
    activity: 'network',
    codename: 'OPERATION INMAIL',
    title: 'A recruiter slides into your DMs',
    location: 'LinkedIn · 08:12 IST',
    brief: 'A real recruiter, a real role, and a real chance, if you don’t fumble the reply. She’s got 40 roles open and answers the clearest candidates first.',
    level: 'LinkedIn',
    tags: ['Recruiters', 'Salary talk'],
    seconds: 120,
    intel: [
      {
        label: 'Profile · Pallavi S.',
        lines: [
          'Talent Partner at Envydia, Bengaluru.',
          'Hiring: Backend Engineer (Java, Kafka), 2–5 years, hybrid.',
          'Her message: “Hi Sachin, your Kafka work caught my eye. Open to a quick chat this week?”',
          'Your Kafka work: the order-events pipeline, about 40k events a minute.',
        ],
      },
    ],
    steps: [
      {
        kind: 'choice',
        objective: 'Reply to the message',
        prompt: 'What do you send?',
        options: [
          { text: '“Hi Pallavi, thanks! Yes, happy to chat. 2 years in Java/Spring; I built our Kafka order pipeline (≈40k events/min). Free Thursday after 4?”', correct: true, why: 'Short, specific, with proof and a time. Easy for her to pitch you internally.' },
          { text: '“Yes interested. PFA resume.”', partial: true, why: 'A yes, but it gives her nothing to work with.' },
          { text: '“Hi dear, what’s the CTC? Need 100% hike.”', why: 'Wrong tone, wrong first question.' },
          { text: 'Ignore it. Recruiters are spam.', why: 'This one read your profile and named your work.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Handle the salary question',
        prompt: 'On the call: “What’s your expected CTC?”',
        options: [
          { text: '“From market data for this level I’m looking at 18–22 LPA, flexible for the right team. What’s the band for this role?”', correct: true, why: 'Anchored in data, a range not a demand, and you ask for the band.' },
          { text: '“Whatever is fair.”', partial: true, why: 'Pleasant, but leaves money on the table.' },
          { text: 'Claim your current CTC is double what it is.', why: 'Background verification finds payslips. Offers get pulled.' },
          { text: 'Refuse to answer and change the topic.', why: 'You can deflect politely; refusing outright stalls the process.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Follow up',
        prompt: 'The call went well. What now?',
        options: [
          { text: 'Send a short thank-you with your resume and a one-line Kafka summary, and confirm the next step and timeline.', correct: true, why: 'You make it easy for her to move you forward, and you know what to expect.' },
          { text: 'Wait for her to call back.', partial: true, why: 'She might. A short note makes it likelier.' },
          { text: 'Message her every day for updates.', why: 'Persistence becomes noise.' },
          { text: 'Also apply to five other Envydia roles on the portal.', why: 'Duplicate applications muddle the pipeline she’s running for you.' },
        ],
      },
    ],
    debrief: {
      win: 'Pallavi: “Shared your profile with the hiring manager. Expect a call next week.”',
      lose: 'The conversation fizzled. Her 40 open roles had clearer candidates.',
    },
  },
  {
    id: 'net-alumni',
    activity: 'network',
    codename: 'OPERATION SENIOR BATCH',
    title: 'The alumni senior at Goldmine Sacks',
    location: 'College alumni group · Saturday 11:00 IST',
    brief: 'A senior from your college is a VP at Goldmine Sacks and posted about hiring. He replies on weekends, and only to messages worth replying to.',
    level: 'Alumni',
    tags: ['Alumni', 'Cold message'],
    seconds: 120,
    intel: [
      {
        label: 'Profile · Rahul Verma',
        lines: [
          'VP Engineering, Goldmine Sacks. Same college, 2014 batch.',
          'Recent post: “Hiring engineers who care about low-latency Java.”',
          'Mentors two juniors every quarter. Hates “sir please help”.',
        ],
      },
    ],
    steps: [
      {
        kind: 'choice',
        objective: 'Write the first message',
        prompt: 'What do you send?',
        options: [
          { text: '“Hi Rahul, I’m Sachin, from our college’s 2022 batch, now a Java dev at Infinite Loop. Saw your low-latency post; I’ve been digging into GC tuning. Could I get 15 minutes of advice?”', correct: true, why: 'Shared context, a specific interest, and a small, clear ask.' },
          { text: '“Hi sir, same college. Please guide.”', partial: true, why: 'The connection is there, but there’s nothing for him to respond to.' },
          { text: '“Sir please refer, urgent, notice period 30 days.”', why: 'Exactly what he hates.' },
          { text: 'Send him a two-minute voice note.', why: 'Asks a stranger to do the work of listening.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Use the call well',
        prompt: 'He agrees to a 15-minute call. What do you focus on?',
        options: [
          { text: 'What separates strong candidates in their loop, and what he wishes he’d learned at two years in.', correct: true, why: 'Advice he can give in 15 minutes and you can act on.' },
          { text: 'The salary band for the role.', partial: true, why: 'Fair later; in a first advice call it reads as transactional.' },
          { text: 'Pitch yourself non-stop for 15 minutes.', why: 'He offered advice, not an interview.' },
          { text: 'How to pass the coding round without practising.', why: 'There’s no such trick, and he’ll know you’re looking for one.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Follow through',
        prompt: 'The call ends. What do you do?',
        options: [
          { text: 'Thank him, act on one piece of advice, and message back in two weeks with what you did.', correct: true, why: 'Mentors invest in people who act on advice.' },
          { text: 'Thank him and ask him to keep you in mind.', partial: true, why: 'Polite, but easy to forget.' },
          { text: 'Add him to your WhatsApp “job updates” broadcast list.', why: 'Instant mute.' },
          { text: 'Ask for the referral link straight after hanging up.', why: 'Too fast. Let him offer once he’s seen you follow through.' },
        ],
      },
    ],
    debrief: {
      win: 'Two weeks later: “Impressive follow-through. Send me your resume, I’ll pass it to the team.”',
      lose: 'A polite call, then silence. He mentors two juniors a quarter, and you weren’t one.',
    },
  },
  {
    id: 'net-open-source',
    activity: 'network',
    codename: 'OPERATION FIRST PR',
    title: 'Getting noticed by a maintainer',
    location: 'GitHub · 22:30 IST',
    brief: 'Vivek maintains a popular Spring Boot starter and works at Salesfarce. His README is clear about how he likes to meet people.',
    level: 'Open source',
    tags: ['Open source', 'GitHub'],
    seconds: 120,
    intel: [
      {
        label: 'Profile · Vivek Rao',
        lines: [
          'Maintainer of a Spring Boot starter with 4k stars. Engineer at Salesfarce.',
          'README: “PRs > DMs.”',
          'Open issue #312: “Docs for virtual-thread config are missing” (good first issue).',
        ],
      },
    ],
    steps: [
      {
        kind: 'choice',
        objective: 'Make your entrance',
        prompt: 'How do you get on his radar?',
        options: [
          { text: 'Comment on #312 that you’ll take it, then open a small, focused docs PR.', correct: true, why: 'Exactly what the README asks for, on an issue he labelled for newcomers.' },
          { text: 'DM him asking which issue to pick.', partial: true, why: 'Friendly, but the README says PRs over DMs.' },
          { text: 'Open a PR that reformats the whole codebase.', why: 'Unreviewable, and it conflicts with every open PR.' },
          { text: 'Star the repo and ask for a referral.', why: 'A star isn’t a contribution.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Handle the review',
        prompt: 'He reviews: “Nice. Can you add an example for Spring Boot 3.2+?”',
        options: [
          { text: 'Thank him, add the example and push it to the same PR.', correct: true, why: 'Responsive, and the review history stays in one place.' },
          { text: 'Open a new PR with the change.', partial: true, why: 'Works, but splits the conversation.' },
          { text: 'Argue that the example isn’t needed.', why: 'It’s his project and a reasonable ask.' },
          { text: 'Close the PR and start over.', why: 'Throws away the review.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Build on it',
        prompt: 'It’s merged, and he thanks you in the release notes. What next?',
        options: [
          { text: 'Thank him and offer to take the next issue, #318, for the upcoming release.', correct: true, why: 'One PR is a contribution; a few make you a contributor he’ll vouch for.' },
          { text: 'Like the release post.', partial: true, why: 'Nice, but it doesn’t build anything.' },
          { text: 'Ask him publicly to add you to Salesfarce’s hiring list.', why: 'Puts him on the spot after one docs PR.' },
          { text: 'Ask for maintainer access.', why: 'Trust takes more than one PR.' },
        ],
      },
    ],
    debrief: {
      win: 'Three PRs later, Vivek: “Our team is hiring. Want me to put you forward?”',
      lose: 'Your PR got merged, and that’s where it ended.',
    },
  },
  {
    id: 'net-hackathon-judge',
    activity: 'network',
    codename: 'OPERATION 10X',
    title: 'The hackathon judge is hiring',
    location: 'City hackathon, Whitefield · 17:20 IST',
    brief: 'Your team just demoed. One judge runs payments at Oober and is hiring. He asks every team the same question, and most teams fumble it.',
    level: 'Hackathon',
    tags: ['Hackathon', 'Scale'],
    seconds: 120,
    intel: [
      {
        label: 'Profile · Nikhil Jain',
        lines: [
          'Engineering Manager, Payments Platform at Oober.',
          'Asks every team: “What breaks first at 10× traffic?”',
          'Your app: Spring Boot, one Postgres instance, a leaderboard recalculated on every request.',
        ],
      },
    ],
    steps: [
      {
        kind: 'choice',
        objective: 'Answer the judge',
        prompt: '“What breaks first at 10× traffic?”',
        options: [
          { text: '“The single Postgres primary: the leaderboard query runs on every request. We’d precompute it in Redis and batch the writes.”', correct: true, why: 'You know your bottleneck and have a concrete plan.' },
          { text: '“Probably the database, but we haven’t load-tested.”', partial: true, why: 'Honest, but show that you’ve thought about it.' },
          { text: '“Nothing, it’s on Kubernetes so it scales.”', why: 'Kubernetes scales pods, not your database.' },
          { text: '“We’d rewrite it in Rust.”', why: 'The language isn’t the bottleneck.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Talk after the demo',
        prompt: 'You find him at the snacks table. What do you talk about?',
        options: [
          { text: 'Ask what his payments team is struggling with right now.', correct: true, why: 'People remember those who are curious about their problems.' },
          { text: 'Tell him your team deserved to win.', why: 'Lobbying the judge. No.' },
          { text: 'Ask him for a job directly.', partial: true, why: 'Bold. Better to show interest in the work first.' },
          { text: 'Talk about the free food.', why: 'Rapport is good, but you came for a reason.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Follow up',
        prompt: 'The next morning?',
        options: [
          { text: 'Send the repo link and a short note on how you’d handle 10× properly.', correct: true, why: 'Shows you kept thinking after the demo, which is what hiring managers look for.' },
          { text: 'Connect on LinkedIn without a note.', partial: true, why: 'One of fifty requests from the event.' },
          { text: 'Email your resume to his personal address.', why: 'He gave you nothing personal; use a professional channel.' },
          { text: 'Tag him in a post about losing the hackathon.', why: 'Awkward for everyone.' },
        ],
      },
    ],
    debrief: {
      win: 'Nikhil replies: “Good thinking. Our recruiter will reach out.”',
      lose: 'He judged 30 teams. Yours blurred into the rest.',
    },
  },
  {
    id: 'net-linkedin-post',
    activity: 'network',
    codename: 'OPERATION BEYOND CONGRATS',
    title: 'A principal engineer’s viral post',
    location: 'LinkedIn feed · 21:40 IST',
    brief: 'A principal engineer at Netflux posted a story you can actually relate to. 87 people have commented “Congrats!”. Be the comment she replies to.',
    level: 'LinkedIn',
    tags: ['LinkedIn', 'N+1', 'Personal brand'],
    seconds: 120,
    intel: [
      {
        label: 'Post · Ritu Sharma, Principal Engineer at Netflux',
        lines: [
          '“Our p99 dropped 40% after we removed one N+1 query. Boring fixes win.”',
          'Comments so far: “Congrats!” ×52, “Insightful” ×35.',
          'Your story: an @EntityGraph took your order page from 1.2 s to 300 ms last month.',
        ],
      },
    ],
    steps: [
      {
        kind: 'choice',
        objective: 'Write the comment',
        prompt: 'What do you comment?',
        options: [
          { text: '“Same lesson here: one @EntityGraph took our order page from 1.2 s to 300 ms. Did you catch yours in tracing or the slow-query log?”', correct: true, why: 'Adds a real story and a question she can answer.' },
          { text: '“Great insight! Boring fixes really do win.”', partial: true, why: 'Better than “Congrats”, but still nothing to reply to.' },
          { text: '“Congrats!”', why: 'Comment number 88.' },
          { text: '“Interested,” and tag three friends.', why: 'It isn’t a job post.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Continue the thread',
        prompt: 'She replies: “Tracing! The span had 200 identical SELECTs.” Your move?',
        options: [
          { text: 'Reply briefly with how you now alert on query count per request (Hibernate statistics or datasource-proxy).', correct: true, why: 'A useful addition that keeps the thread going.' },
          { text: 'Reply “Nice!”', partial: true, why: 'Polite, but it ends the conversation.' },
          { text: 'DM her your resume.', why: 'One exchange in. Too soon.' },
          { text: 'Argue that Hibernate is bad and everyone should use JDBC.', why: 'Derails her post into a flame war.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Build your own signal',
        prompt: 'The thread got attention. What now?',
        options: [
          { text: 'Write your own short post about your fix, crediting her post as the nudge.', correct: true, why: 'Builds your profile and gives her credit. She’ll probably reshare it.' },
          { text: 'Repost her post without comment.', partial: true, why: 'Harmless, but adds nothing of yours.' },
          { text: 'Copy her post word for word.', why: 'Plagiarism, in public.' },
          { text: 'Do nothing.', why: 'Momentum fades fast on LinkedIn.' },
        ],
      },
    ],
    debrief: {
      win: 'Ritu reshares your post. Two recruiters view your profile that evening.',
      lose: 'Your comment sank somewhere below the Congrats.',
    },
  },
  {
    id: 'net-ex-lead',
    activity: 'network',
    codename: 'OPERATION OLD FRIENDS',
    title: 'Your first team lead is now a CTO',
    location: 'WhatsApp · 20:15 IST',
    brief: 'Arnav, your first team lead, just became CTO of a seed-stage fintech. You haven’t spoken in eighteen months. Reconnect without making it weird.',
    level: 'Reconnect',
    tags: ['Reconnecting', 'Startups'],
    seconds: 120,
    intel: [
      {
        label: 'Profile · Arnav Kapoor',
        lines: [
          'Your first team lead. Now CTO of a 12-person fintech that just raised a seed round.',
          'Last message between you: 18 months ago.',
          'His recent post: “On-call at a startup is a different sport.”',
          'You: set up GitHub Actions with canary rollouts at work last year.',
        ],
      },
    ],
    steps: [
      {
        kind: 'choice',
        objective: 'Break the silence',
        prompt: 'What do you send?',
        options: [
          { text: 'Congratulate him on the round specifically and ask how the first months as CTO are going.', correct: true, why: 'Warm, personal, and about him.' },
          { text: '“Hey, long time! Any openings?”', partial: true, why: 'Honest, but after 18 months of silence it reads as transactional.' },
          { text: 'Forward a generic festival greeting.', why: 'Forwarded messages don’t reconnect anyone.' },
          { text: 'Ask how much equity he got.', why: 'Too personal for a first message.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Offer something real',
        prompt: 'He replies: “Fun but chaotic. Drowning in flaky deploys and on-call.” What do you say?',
        options: [
          { text: '“I set up GitHub Actions with canary rollouts last year. Happy to share the template if it helps.”', correct: true, why: 'Concrete help tied to his actual pain.' },
          { text: '“That sounds tough.”', partial: true, why: 'Empathetic, but leaves nothing on the table.' },
          { text: 'Pitch yourself as his next CTO.', why: 'He just became CTO.' },
          { text: 'Complain about your current manager.', why: 'Makes you look like a flight risk and a gossip.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Deliver',
        prompt: 'He says “Yes please!” Then what?',
        options: [
          { text: 'Send the template that weekend with a short README, and suggest a chai next week.', correct: true, why: 'You did what you said, quickly. That’s what he’ll remember.' },
          { text: 'Promise to send it “sometime”.', partial: true, why: 'Sometime often means never.' },
          { text: 'Ask him to pay you as a consultant first.', why: 'It was an offer of help between friends.' },
          { text: 'Send it a month later.', why: 'By then he’s solved it himself.' },
        ],
      },
    ],
    debrief: {
      win: 'Over chai, Arnav says: “If you ever want to build something from zero, call me.”',
      lose: 'A friendly exchange, and then back to silence.',
    },
  },
  {
    id: 'net-chai-karthik',
    activity: 'network',
    codename: 'OPERATION CHAI BREAK',
    title: 'Chai with the platform lead',
    location: 'Office pantry · 16:00 IST',
    brief: 'Karthik leads the platform team and runs the Kubernetes migration. Every day at 4 pm he’s at the chai counter. Internal networking counts too.',
    level: 'Inside the office',
    tags: ['Internal', 'Kubernetes'],
    seconds: 120,
    intel: [
      {
        label: 'Profile · Karthik',
        lines: [
          'Platform Team Lead. Driving the move to Kubernetes.',
          'Always at the 4 pm chai break.',
          'Known for: hating surprise production changes.',
          'Rumour: the legacy billing service is the migration’s biggest headache.',
        ],
      },
    ],
    steps: [
      {
        kind: 'choice',
        objective: 'Start the chat',
        prompt: 'You’re both waiting for chai. Opener?',
        options: [
          { text: '“How’s the Kubernetes migration going? Which service is the hardest to move?”', correct: true, why: 'About his work, open-ended, and it invites the real story.' },
          { text: 'Talk about last night’s cricket match.', partial: true, why: 'Good for rapport, but you came to learn something.' },
          { text: 'Complain about the platform team’s ticket SLAs.', why: 'To the person who runs the platform team.' },
          { text: 'Ask him to give you production access.', why: 'A big ask from someone he barely knows.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Find a way to help',
        prompt: '“Billing. It has no health checks, so we can’t roll it safely.” Your move?',
        options: [
          { text: 'Offer to add Actuator readiness and liveness probes to billing as a small first step.', correct: true, why: 'A concrete, low-risk contribution to his biggest headache.' },
          { text: 'Mention that you’ve used Kubernetes before.', partial: true, why: 'Relevant, but an offer beats a claim.' },
          { text: 'Suggest rewriting billing as microservices.', why: 'A two-year project pitched over chai.' },
          { text: 'Say it’s not your team’s problem.', why: 'Closes the door.' },
        ],
      },
      {
        kind: 'choice',
        objective: 'Deliver it his way',
        prompt: 'He likes the idea. How do you deliver?',
        options: [
          { text: 'Raise a small PR with the probes, tag him for review, and ship it in his change window.', correct: true, why: 'Respects his process, and he sees the work first-hand.' },
          { text: 'Mention it in your stand-up.', partial: true, why: 'Visible, but not delivered yet.' },
          { text: 'Deploy it yourself on Friday evening as a surprise.', why: 'His pet peeve is exactly this.' },
          { text: 'Wait for him to create a ticket.', why: 'The point was to take it off his plate.' },
        ],
      },
    ],
    debrief: {
      win: 'Karthik, in the platform channel: “Sachin unblocked billing. Want to pair on the next migration?”',
      lose: 'Pleasant chai. Nothing changed.',
    },
  },
];
