import { o, type Mingle } from './types';

/** Twelve people Sachin meets by standing near the snacks. */
export const NETWORK_MINGLES: Mingle[] = [
  {
    id: 'mg-ganesh', activity: 'network', emoji: '\u{1F933}', title: 'The man with 240K followers', place: 'Java conference · the selfie wall', scene: 'expo',
    open: 'He was photographing his own name badge from three angles. I had nowhere else to stand.',
    guest: { name: 'Ganesh Pai', title: 'LinkedIn influencer · 240K followers' },
    rounds: [
      { line: 'I once cried in a lift. Nine thousand likes.', options: [
        o(3, '\u{1F97A}', '“What happened in the lift?”', 'Nobody has ever asked me that. It was my dog’s birthday. I’d forgotten.'),
        o(2, '\u{1F602}', '“I cried in a lift on Tuesday. Zero likes.”', 'You need a hook, my friend. Always open with the crying.'),
        o(1, '\u{1F937}', '“Agree?”', 'Agree. …Hold on. Did you just comment on me in person?'),
      ] },
      { line: 'Quick selfie! What shall we write under it?', options: [
        o(3, '\u{1F436}', '“Met Ganesh. He misses his dog.”', 'That’s the first honest caption on this wall. I’m posting it.'),
        o(2, '\u{1F644}', '“Two men. One wall. No context.”', 'Mysterious. My audience will hate it. I like it.'),
        o(1, '\u{1F95F}', '“Ten leadership lessons from this samosa.”', 'That’s my Thursday post. Who told you about Thursday?'),
      ] },
      { line: 'I’ll tag you. In one line, what do you do?', options: [
        o(3, '\u{1F3AF}', '“I make slow Java fast.”', 'Five words. My bio is four paragraphs, and I still don’t know what I do.'),
        o(2, '\u{1F319}', '“Backend. Mostly at night.”', 'I’ll add a moon.'),
        o(1, '\u{1F977}', '“Passionate full-stack ninja rockstar.”', 'I know eleven of those. All of them sell insurance now.'),
      ] },
    ],
    end: { hit: 'By midnight, 61,000 people had seen a photo of me chewing. Four of them were recruiters.', miss: 'He tagged the wrong Sachin. The other Sachin has had a wonderful week.' },
    tip: 'Ask about the person behind the post. Everybody else asks about the post.',
  },
  {
    id: 'mg-mehul', activity: 'network', emoji: '\u{1F575}️', title: 'The stealth founder', place: 'Startup mixer · by the paneer tikka', scene: 'expo',
    open: 'He made me sign an NDA before he told me his first name.',
    guest: { name: 'Mehul Trivedi', title: 'Founder · in stealth since 2019' },
    rounds: [
      { line: 'I can’t tell you what we’re building. But it’s big.', options: [
        o(3, '\u{1F50D}', '“Fine. Whose life gets easier when it works?”', 'My mother’s. …Oh no. That’s basically the pitch.'),
        o(2, '\u{1F923}', '“Is it an app for splitting the bill?”', 'It’s NOT an app for splitting the bill. Any more.'),
        o(1, '\u{1F916}', '“Is it AI?”', 'It’s called “.ai”. So, legally, yes.'),
      ] },
      { line: 'I need a co-founder. Salary is zero, but the equity is emotional.', options: [
        o(3, '\u{1F91D}', '“I can’t join you. I can look at your code for an hour, though.”', 'You’d do that? The last five people just walked backwards into the crowd.'),
        o(2, '\u{1F9FE}', '“Does my landlord accept emotional equity?”', 'Mine doesn’t either. We should start a support group.'),
        o(1, '\u{1F3C3}', '“Sorry, I think I left the gas on.”', 'You’re the third gas leak tonight.'),
      ] },
      { line: 'Okay. I trust you. Do you want to see the demo?', options: [
        o(3, '\u{1F440}', '“Always. Show me the part you’re proud of.”', 'It’s a button. But look how it BOUNCES. It took me nine weeks.'),
        o(2, '\u{1F4F1}', '“Does it work offline?”', 'It ONLY works offline. We don’t talk about online.'),
        o(1, '\u{1F4C9}', '“What’s your burn rate?”', 'My mother asks me that every Sunday. In a softer voice.'),
      ] },
    ],
    end: { hit: 'He sent me the repo at 2 AM. One commit message, 400 times: “big changes”.', miss: 'He blinked twice, which I think is how you say goodbye in stealth.' },
    tip: 'Offer something small that you can really do. One honest hour beats “let’s collaborate sometime”.',
  },
  {
    id: 'mg-lalita', activity: 'network', emoji: '\u{1F9E6}', title: 'The swag hunter', place: 'Cloud summit · booth 14', scene: 'expo',
    open: 'Five tote bags on one arm, a T-shirt cannon under the other. She was the calmest person in the hall.',
    guest: { name: 'Lalita Kamat', title: 'Says she’s “just here for the socks”' },
    rounds: [
      { line: 'Booth nine has socks. Good ones. You didn’t hear it from me.', options: [
        o(3, '\u{1F9E6}', '“Cover me. I’m going in for two pairs.”', 'I’ll distract them with a question about pricing. GO.'),
        o(2, '\u{1F4CB}', '“Is there a map of all the swag?”', 'There’s a spreadsheet. It has a pivot table. I don’t play.'),
        o(1, '\u{1F9D0}', '“Aren’t we here for the talks?”', 'Oh, sweetheart. Is this your first one?'),
      ] },
      { line: 'That speaker is wrong about consistent hashing, by the way.', options: [
        o(3, '\u{1F62E}', '“Wait. How do you know? Tell me everything.”', 'I wrote the library he’s quoting. Hold my bags.'),
        o(2, '\u{1F914}', '“The slide did look a bit round.”', 'Ha! The ring joke. You’ll go far.'),
        o(1, '\u{1F485}', '“I’m sure he knows his subject, ma’am.”', 'Mm. Have a fridge magnet, dear.'),
      ] },
      { line: 'I’ve got to run. I’m on stage in four minutes. Keynote.', options: [
        o(3, '\u{1F91D}', '“You’re the KEYNOTE? Your bags are safe with me.”', 'I like you. Second row, left side. I saved you a seat and a hoodie.'),
        o(2, '\u{1F92F}', '“…You’re a principal engineer, aren’t you?”', 'Shh. They stop giving me socks when they find out.'),
        o(1, '\u{1F4C4}', '“KEYNOTE? Here’s my resume! And my cover letter!”', 'It’s a nice resume. I’ll put it in the tote with the others.'),
      ] },
    ],
    end: { hit: 'She opened the keynote with: “A young man downstairs is guarding my socks.” Nine hundred people clapped for me.', miss: 'I went home with seventeen fridge magnets and one question: who was that?' },
    tip: 'Be the same person to everybody at an event. You don’t know who’s holding the tote bags.',
  },
  {
    id: 'mg-harish', activity: 'network', emoji: '\u{1F42E}', title: 'The man who got out', place: 'Alumni meet · near the exit', scene: 'party',
    open: 'Everyone else had a business card. He had a jar of honey.',
    guest: { name: 'Harish Poojary', title: 'Ex-Googly, eleven years · now a farmer' },
    rounds: [
      { line: 'I used to have four hundred direct reports. Now I’ve got thirty goats.', options: [
        o(3, '\u{1F410}', '“Which ones are easier to manage?”', 'The goats also eat the documentation. But they admit it.'),
        o(2, '\u{1F602}', '“Do the goats do stand-up?”', 'Every morning. On the roof of my car.'),
        o(1, '\u{1F4B0}', '“But… what about your stock options?”', 'I have cauliflower options. They vest in November.'),
      ] },
      { line: 'Ask me what I miss.', options: [
        o(3, '\u{1F9D1}‍\u{1F33E}', '“What do you miss, sir?”', 'The people at 6 PM, when the build is finally green. Not the build. The people.'),
        o(2, '\u{1F355}', '“The free lunch?”', 'I grow the lunch now. It’s no longer free. It’s never been more expensive.'),
        o(1, '\u{1F4C8}', '“The performance reviews?”', '(laughs for a very long time) Oh, that’s good. That’s very good.'),
      ] },
      { line: 'You look tired, my friend. Do you sleep?', options: [
        o(3, '\u{1F33F}', '“Not really. How did you know when to stop?”', 'I was on a call during my daughter’s play. She waved at me. I waved back, on mute.'),
        o(2, '\u{1F62A}', '“I have a cron job for it. It keeps failing.”', 'Check the logs. It’s usually the phone.'),
        o(1, '☕', '“Sleep is for people without deadlines.”', 'I had that on a mug once. The goat ate it.'),
      ] },
    ],
    end: { hit: 'He gave me the honey and a phone number with no title under it. “When you need a reference. Or a weekend.”', miss: 'He gave me a cauliflower. I took it home on the metro. People made room.' },
    tip: 'People who’ve left the race give the best directions. Ask them what they’d do differently.',
  },
  {
    id: 'mg-dhingra', activity: 'network', emoji: '\u{1F468}‍\u{1F9B3}', title: 'The uncle who knows a CTO', place: 'A wedding, table 11 · you know nobody', scene: 'party',
    open: 'I’d come for the dal makhani. He’d come for me.',
    guest: { name: 'Om Prakash Dhingra', title: 'Retired · knows everybody' },
    rounds: [
      { line: 'Beta, computer line? Then you can fix my printer.', options: [
        o(3, '\u{1F5A8}️', '“I can try, uncle. Is it plugged in?”', '…Beta. You’ve saved me four thousand rupees and a marriage.'),
        o(2, '\u{1F605}', '“Printers are a different religion, uncle.”', 'HA! That’s what the printer man said! He also ran away.'),
        o(1, '\u{1F913}', '“I do distributed backend systems, actually.”', 'Very good, very good. So you’ll come on Sunday? For the printer?'),
      ] },
      { line: 'My friend’s son is CTO. Very big company. I held him when he was this small.', options: [
        o(3, '\u{1F476}', '“What was he like when he was this small?”', 'He took apart my radio! Wait, I’ll call him. He’ll want to hear that I told you.'),
        o(2, '\u{1F35B}', '“Does he eat at weddings too?”', 'Three plates! Always three! That’s how they made him CTO.'),
        o(1, '\u{1F4E9}', '“Please forward my CV, uncle.”', 'CV-WV later, beta. First take one more gulab jamun.'),
      ] },
      { line: 'And marriage? When? Don’t be shy, tell uncle.', options: [
        o(3, '\u{1F483}', '“When somebody dances with me. Come, uncle, this is our song.”', 'ARRE WAH! Hold my shawl! Pinky, take a VIDEO!'),
        o(2, '\u{1F60C}', '“I’m waiting for the stable release, uncle.”', 'I didn’t understand that, but I liked your face when you said it.'),
        o(1, '\u{1F6AA}', '“I think my mother is calling me.”', 'She’s right there, beta. She’s waving at us.'),
      ] },
    ],
    end: { hit: 'At 11 PM the CTO really did call. “Uncle says that you fixed the printer. Nobody’s ever fixed the printer.”', miss: 'I now have a printer appointment on Sunday, and one on the Sunday after that.' },
    tip: 'Networks aren’t only at conferences. Be kind to the person who asks about the printer.',
  },
  {
    id: 'mg-rocky', activity: 'network', emoji: '\u{1F680}', title: 'The serial visionary', place: 'AI Bharat Expo · hall 2', scene: 'expo',
    open: 'Last year his badge said BLOCKCHAIN. You could still see it under the sticker.',
    guest: { name: 'Rocky Malhotra', title: 'AI visionary · since March' },
    rounds: [
      { line: 'Bro. Agents. AGENTS, bro. You with me?', options: [
        o(3, '\u{1F9E0}', '“I’m with you. What do they do on a Monday morning?”', '…Send my emails? Nobody ever asks about Mondays, bro.'),
        o(2, '\u{1F602}', '“Like insurance agents?”', 'Bro, that’s actually bigger. Write that down. WRITE THAT DOWN.'),
        o(1, '\u{1F4C9}', '“Didn’t you do NFTs last year?”', 'We don’t say those three letters here, bro. The investors are sleeping.'),
      ] },
      { line: 'We’re disrupting the entire chai industry. With AI.', options: [
        o(3, '☕', '“Have you asked a chaiwala what he needs?”', 'He said he needs a stool. …Bro. BRO. Smart stool.'),
        o(2, '\u{1F916}', '“Does the AI know how much ginger?”', 'It hallucinated the ginger, bro. We don’t talk about batch four.'),
        o(1, '\u{1F612}', '“Chai doesn’t need disrupting.”', 'That’s what they said about taxis. And water. And my last three companies.'),
      ] },
      { line: 'I need somebody who can really code. Because I… vibe.', options: [
        o(3, '\u{1F64C}', '“You bring people. I bring tests. Let’s stay in touch.”', 'Respect, bro. You’re the first person who has told me what I’m good at.'),
        o(2, '\u{1F4B8}', '“Do you pay in vibes too?”', 'Sixty percent vibes, forty percent UPI. It’s standard.'),
        o(1, '\u{1F468}‍\u{1F3EB}', '“You should learn to code first.”', 'I did a course, bro. I was the one who SOLD the course.'),
      ] },
    ],
    end: { hit: 'He introduced me to nine people in four minutes. Two of them really could code. I’ve kept both numbers.', miss: 'I’m now “Head of Ginger” in a pitch deck. I found out from the deck.' },
    tip: 'Loud people are often great connectors. Be curious, be clear about what you do, and keep your day job.',
  },
  {
    id: 'mg-saraswathi', activity: 'network', emoji: '\u{1F9D3}', title: 'The COBOL legend', place: 'Banking tech meetup · front row', scene: 'conference',
    open: 'She was knitting through a talk on microservices. At slide forty she said “no”, quietly, and she was right.',
    guest: { name: 'Saraswathi Raman', title: 'COBOL developer · forty-one years' },
    rounds: [
      { line: 'My program has run every night since 1987. What’s the oldest thing you’ve got in production?', options: [
        o(3, '\u{1F62E}', '“Eleven months. How do you keep one alive since 1987?”', 'You write it as if you’ll be the one to read it. And then you are. For thirty-nine years.'),
        o(2, '\u{1F602}', '“A TODO. It says ‘temporary’.”', 'Ha! Mine says “remove after Diwali”. It doesn’t say which Diwali.'),
        o(1, '\u{1F996}', '“COBOL? People still use that?”', 'You’ve used it today, kanna. Twice. That’s how your salary arrived.'),
      ] },
      { line: 'They want to replace me with forty-two microservices.', options: [
        o(3, '\u{1F9F6}', '“Have any of the forty-two talked to you yet?”', 'You’re the first person who has asked. Sit. Do you want a murukku?'),
        o(2, '\u{1F9EE}', '“That’s nearly one a year.”', 'And not one of them can print a cheque.'),
        o(1, '☁️', '“Well, it IS more scalable.”', 'So is a rumour, kanna.'),
      ] },
      { line: 'Would you like to see a real punch card? I keep one in my purse.', options: [
        o(3, '\u{1F932}', '“May I hold it? Which program is it from?”', 'My first. It has a bug in column 72. I’ve never fixed it. We’ve grown old together.'),
        o(2, '\u{1F4BE}', '“Is that the original dark mode?”', 'It’s the original merge conflict. I once dropped four hundred of them on the stairs.'),
        o(1, '\u{1F4F8}', '“Can I put it on Instagram?”', 'What’s its throughput?'),
      ] },
    ],
    end: { hit: 'She knitted me a tiny muffler for my laptop. She also knows the head of technology at four banks. She taught them.', miss: 'She patted my head. I’ve been patted on the head by the entire Indian banking system.' },
    tip: 'Ask the person who kept it running for forty years. They know why it’s like that.',
  },
  {
    id: 'mg-zeenat', activity: 'network', emoji: '\u{1F3A4}', title: 'The DevRel hurricane', place: 'API Days · back of the hall', scene: 'expo',
    open: 'She’d been awake for three days, in three cities, and she was the only person in the hall who was bouncing.',
    guest: { name: 'Zeenat Merchant', title: 'Developer relations · nine flights this month' },
    rounds: [
      { line: 'Hi hi hi! Sticker? Take six! What city is this?', options: [
        o(3, '\u{1F970}', '“Take this chair. And this samosa. When did you last eat?”', '(sits) …I’m going to remember you until I die. Or until Kochi. Kochi is tomorrow.'),
        o(2, '\u{1F5FA}️', '“The one with the traffic.”', 'That’s ALL of them! Oh, you’re good.'),
        o(1, '\u{1F4E6}', '“Do you have the big stickers?”', 'I have a guy. Come back at four. Come alone.'),
      ] },
      { line: 'Be honest. Has anyone EVER read our API docs?', options: [
        o(3, '\u{1F4D6}', '“I have. Page three saved my weekend. Page four ruined it.”', 'PAGE FOUR! I’ve been telling them about page four! Say that again, I’m recording!'),
        o(2, '\u{1F602}', '“I read the code sample. Then I copied it. Then I prayed.”', 'That’s the official onboarding flow!'),
        o(1, '\u{1F916}', '“I just ask the chatbot.”', 'The chatbot learned it from page four, my love. God help us all.'),
      ] },
      { line: 'We need a speaker for next month. The topic can be anything! Even bad!', options: [
        o(3, '\u{1F64B}', '“‘The bug that ate my Diwali.’ Ten minutes. It’s a true story.”', 'BOOKED! You’re on the poster! What’s your name?'),
        o(2, '\u{1F628}', '“I’d faint. But I’d faint at an interesting angle.”', 'Fainting gets VERY good engagement.'),
        o(1, '\u{1F4CA}', '“‘An Introduction to Enterprise Integration.’”', 'Ooh. …Slot 4:45. On the Sunday.'),
      ] },
    ],
    end: { hit: 'My name is on a poster. It’s spelt “Sachine”. I’ve never been so happy.', miss: 'I have forty-one stickers now. My laptop closes with a crunch.' },
    tip: 'Say yes to the ten-minute talk. A small true story beats a big introduction.',
  },
  {
    id: 'mg-atharva', activity: 'network', emoji: '\u{1F9C3}', title: 'The hackathon kid', place: 'Hackathon · hour 31', scene: 'hackathon',
    open: 'He was twenty, he’d won eleven of these, and he was eating dry noodles like a biscuit.',
    guest: { name: 'Atharva Joglekar', title: 'Second-year student · eleven trophies' },
    rounds: [
      { line: 'Sir, are you a mentor? Or did you also get lost?', options: [
        o(3, '\u{1F604}', '“Lost. But I brought real food. Swap?”', 'Sir. This is a PANEER ROLL. You’re the best mentor here.'),
        o(2, '\u{1F9D3}', '“Who are you calling sir? I’m twenty-four.”', 'Oh wow. So you’ve seen the old internet?'),
        o(1, '\u{1F4DA}', '“In my time we wrote pseudocode first.”', 'Was that before or after electricity, sir?'),
      ] },
      { line: 'It works, but I don’t know WHY it works.', options: [
        o(3, '\u{1F50E}', '“Break it on purpose. Then we’ll both know.”', 'WAIT. It was never calling my function. It’s been calling YOURS. Sir?? How??'),
        o(2, '\u{1F92B}', '“Don’t touch it. Don’t even breathe near it.”', 'Ah. So this is what industry experience is.'),
        o(1, '✅', '“Then it’s ready for production.”', 'Is that… is that how you people do it?'),
      ] },
      { line: 'Sir, is a job really like they say? With the Jira?', options: [
        o(3, '\u{1F49B}', '“Some of it. The good part is building with people you like.”', 'That’s what THIS is. …Oh. Oh, that’s nice. Okay. I’ll get a job.'),
        o(2, '\u{1F47B}', '“The Jira is real. It can smell fear.”', '(writing it down) “Jira… smells… fear.”'),
        o(1, '\u{1F6D1}', '“Run.”', 'I don’t have cardio, sir. I have noodles.'),
      ] },
    ],
    end: { hit: 'He won. In the photo he’s pointing at me. He has since told four startups that I’m “the paneer genius”.', miss: 'He called me “uncle” as I left. I’ve booked a facial.' },
    tip: 'Network downwards as well. The kid with the noodles will be hiring in five years.',
  },
  {
    id: 'mg-kunal', activity: 'network', emoji: '\u{1F4AA}', title: 'The gym recruiter', place: 'Iron Temple gym · 6:40 AM', scene: 'gym',
    open: 'I was losing an argument with a small dumbbell when somebody said: “Notice period?”',
    guest: { name: 'Kunal Bajwa', title: 'Tech recruiter · bench presses during calls' },
    rounds: [
      { line: 'Two more reps, bro! What’s your current CTC?', options: [
        o(3, '\u{1F3CB}️', '“Spot me first. Then I’ll tell you what I’m worth.”', 'HA! I’m going to say that to MY boss. Push, bro, PUSH!'),
        o(2, '\u{1F62E}‍\u{1F4A8}', '“Lower… than… this… bar…”', 'Low bar, big upside. I can work with that.'),
        o(1, '\u{1F910}', '“That’s confidential.”', 'Bro, you’re wearing a company T-shirt with your salary band on it.'),
      ] },
      { line: 'What are you training for? The job, I mean.', options: [
        o(3, '\u{1F3AF}', '“Backend, payments, a team that sleeps at night.”', 'Clear goals! Nobody has clear goals! I’ve got two of those on Monday.'),
        o(2, '\u{1F9B5}', '“I skipped DSA day.”', 'Everybody skips DSA day, bro. It shows in the legs.'),
        o(1, '\u{1F937}', '“Anything. I’m very flexible.”', '(looks at my hamstrings) You’re really not.'),
      ] },
      { line: 'Protein shake? I’ve got “chocolate” and “vaguely chocolate”.', options: [
        o(3, '\u{1F964}', '“Vaguely. And give me your card. I’ll call you on a rest day.”', 'Rest day! My language! Here. It’s laminated. It’s sweat-proof.'),
        o(2, '\u{1F922}', '“Does it come in chai?”', 'Bro. BRO. Chai protein. You’ve just changed my whole life.'),
        o(1, '\u{1F62C}', '“I’m good. I had four parathas.”', 'That’s a mass strategy. Risky. I respect it.'),
      ] },
    ],
    end: { hit: 'He called on Monday. “Sachin bro! I’ve found you a role with ZERO on-call. It’s like finding a protein idli.”', miss: 'I couldn’t lift my arms for three days. I typed “Interested” with my nose.' },
    tip: 'Tell a recruiter exactly what you want: the role, the domain and the one thing you won’t accept.',
  },
  {
    id: 'mg-yusuf', activity: 'network', emoji: '\u{1F695}', title: 'The driver with an app', place: 'Cab, back seat · 48 minutes to go 6 km', scene: 'city',
    open: 'I was complaining about our release process. The driver turned the radio down.',
    guest: { name: 'Yusuf Ansari', title: 'Cab driver · two million downloads' },
    rounds: [
      { line: 'You people release once a month? I do it at every red light.', options: [
        o(3, '\u{1F92F}', '“You make apps? Tell me everything. We have forty minutes.”', 'It tells drivers where there’s a clean toilet. Two million downloads. My wife does the reviews.'),
        o(2, '\u{1F602}', '“So Silk Board is your staging environment?”', 'Silk Board is my long-term support version.'),
        o(1, '\u{1F602}', '“Haha. Good one, bhaiya.”', 'It’s a very long signal, sir. Look me up.'),
      ] },
      { line: 'I taught myself. From videos. At the airport queue.', options: [
        o(3, '\u{1F64F}', '“What was the hardest part?”', 'Believing the first ten thousand users weren’t a mistake.'),
        o(2, '\u{1F4F6}', '“On airport wifi? That’s the real achievement.”', 'I had to watch every advert on earth, sir. I can sell you a mattress.'),
        o(1, '\u{1F393}', '“Without a degree?”', 'I’ve got four engineers in this car every day. They ask me for directions.'),
      ] },
      { line: 'One user in Assam says it crashes. Just one. I can’t sleep.', options: [
        o(3, '\u{1F527}', '“Show me the log. I think it’s the time zone.”', '…It IS the time zone. Sir. This ride is free. No, sir. FREE.'),
        o(2, '\u{1F62D}', '“One user out of two million? I’d frame it.”', 'My wife said the same. But I’ve seen his name, sir. It’s Dilip.'),
        o(1, '\u{1F5D1}️', '“Mark it ‘cannot reproduce’.”', '(looks at me in the mirror for the entire flyover)'),
      ] },
    ],
    end: { hit: 'He rated me five stars. His app has a “thanks” page. My name is on it, right under his wife’s and Dilip’s.', miss: 'I got 4.2 stars. Under “feedback” it says: “Knows Java. Doesn’t listen.”' },
    tip: 'The best engineer in the room may not be in the room. Talk to people outside your bubble.',
  },
  {
    id: 'mg-deepa', activity: 'network', emoji: '\u{1F9F5}', title: 'The speaker with the queue', place: 'Java meetup · five minutes after the talk', scene: 'conference',
    open: 'Twenty people wanted to talk to her. All twenty were saying “great talk”.',
    guest: { name: 'Deepa Nair', title: 'Staff engineer · talks about virtual threads' },
    rounds: [
      { line: 'Hi! Sorry, my voice is gone. Did you enjoy it?', options: [
        o(3, '\u{1F9F5}', '“The bit where your threads got stuck? That was my entire April.”', 'YES! Which driver? No, wait, let me guess. It’s always the driver.'),
        o(2, '\u{1F602}', '“I laughed at the joke on slide nine. Alone.”', 'That was YOU? I’ve told that joke in six cities!'),
        o(1, '\u{1F44F}', '“Great talk!”', 'Thank you! You’re number twenty-one. There’s no prize. I checked.'),
      ] },
      { line: 'Can I ask YOU something? Nobody ever lets me ask.', options: [
        o(3, '\u{1F60A}', '“Please. I’ll answer honestly and probably badly.”', 'Why did half the room leave at slide thirty? …There were SAMOSAS? Outside?'),
        o(2, '\u{1F6A8}', '“Is it going to be about the garbage collector?”', 'Now it is!'),
        o(1, '\u{1F4BC}', '“Is it about whether I’m open to work? Because I am.”', 'It was going to be “do you have a throat sweet?”, but noted.'),
      ] },
      { line: 'They’re switching off the lights. Walk with me?', options: [
        o(3, '\u{1F319}', '“Sure. I’ll send you my April. It’s a good story and it has graphs.”', 'Graphs! Send it tonight! I collect other people’s Aprils.'),
        o(2, '\u{1F526}', '“Let me carry the projector. I’ll tell people that I spoke.”', 'Carry the cable as well and I’ll put you on the agenda.'),
        o(1, '\u{1F3C3}', '“Refer-me-please-it’s-job-id-88213-thank-you-bye!”', 'Was that… one word?'),
      ] },
    ],
    end: { hit: 'My April got a reply at 1 AM: “Page six is beautiful and terrible. Come and tell this at the next meetup.”', miss: 'She found a throat sweet. It wasn’t from me. I think about that.' },
    tip: 'Mention one exact thing from the talk. “Great talk” is what the other twenty said.',
  },
];
