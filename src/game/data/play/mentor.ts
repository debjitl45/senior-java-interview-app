import type { Expression } from '../../comic/Bust';
import type { SceneKind } from '../../comic/scenes';

/** An afternoon at Tanmay's desk: things he asks, and code he has written. */

export interface MentorChat {
  id: string;
  scene: SceneKind;
  face: Expression;
  ask: string;
  options: {
    text: string;
    /** good: he learns it. okay: you did it for him. bad: funny, for you. */
    grade: 'good' | 'okay' | 'bad';
    reply: string;
    face: Expression;
  }[];
}

export interface MentorBug {
  id: string;
  ask: string;
  file: string;
  code: string[];
  bug: number;
  why: string;
  /** When Sachin finds it. */
  reply: string;
}

export const MENTOR_CHATS: MentorChat[] = [
  {
    id: 'mt-head',
    scene: 'desk',
    face: 'worried',
    ask: 'Git says I’m in a “detached HEAD” state. Should I see a doctor?',
    options: [
      { text: '“Yes. A neurologist.”', grade: 'bad', face: 'worried', reply: 'I’ve found one. There’s a waiting list till March.' },
      { text: '“You’re standing on a commit with no branch. Make one: git switch -c. Go on, you type.”', grade: 'good', face: 'smile', reply: 'Oh! I was just lost. That’s so much better than beheaded.' },
      { text: '“Move.” Type six commands very fast. “Done.”', grade: 'okay', face: 'surprised', reply: 'Wow. That was… what was that?' },
    ],
  },
  {
    id: 'mt-prod',
    scene: 'office',
    face: 'worried',
    ask: 'I think I’ve deleted the production database.',
    options: [
      { text: '“WHAT? RAKESH!”', grade: 'bad', face: 'worried', reply: 'It was localhost. It was localhost! Rakesh has already told Meera.' },
      { text: '“Give me the laptop.” Check. “It’s your own machine.”', grade: 'okay', face: 'neutral', reply: 'Okay. Okay. Can I sit on the floor for a bit?' },
      { text: '“Breathe. Read me the host name in your terminal, slowly.”', grade: 'good', face: 'smile', reply: 'It says… local… host. LOCALHOST. I’m never not checking that again.' },
    ],
  },
  {
    id: 'mt-works',
    scene: 'desk',
    face: 'surprised',
    ask: 'My code works. I don’t know why. Should I be scared?',
    options: [
      { text: '“Good instinct. Break it on purpose, one line at a time, till you know why.”', grade: 'good', face: 'smile', reply: 'I took out line nine and it died. Line nine is my hero.' },
      { text: '“Ship it. Nobody knows why theirs works either.”', grade: 'okay', face: 'smirk', reply: 'Is that… the whole industry?' },
      { text: '“Delete it. Start again, properly.”', grade: 'bad', face: 'disappointed', reply: 'It was the first thing here that ever worked.' },
    ],
  },
  {
    id: 'mt-review',
    scene: 'office',
    face: 'disappointed',
    ask: 'Rohit left forty-seven comments on my first pull request.',
    options: [
      { text: '“Only forty-seven? He must like you.”', grade: 'bad', face: 'worried', reply: 'He’s typing. It says he’s typing.' },
      { text: '“I’ll have a word with Rohit.”', grade: 'okay', face: 'neutral', reply: 'Please don’t tell him it was me. It has my name on it, but still.' },
      { text: '“Bugs first, style last. I bet the formatter fixes half. Let’s count.”', grade: 'good', face: 'smile', reply: 'Thirty-one are about spaces! I have sixteen comments. I can do sixteen.' },
    ],
  },
  {
    id: 'mt-standup',
    scene: 'pantry',
    face: 'worried',
    ask: 'In stand-up I said “no blockers”. I’ve been blocked for three days.',
    options: [
      { text: '“Tomorrow, say what you’re stuck on and what you tried. People love a specific problem.”', grade: 'good', face: 'smile', reply: '“Stuck on X, tried Y.” That’s it? I’d prepared a resignation letter.' },
      { text: '“Bold. Say it again tomorrow, with eye contact.”', grade: 'bad', face: 'disappointed', reply: 'I practised in the mirror. The mirror didn’t believe me.' },
      { text: '“Fine, I’ll tell them for you.”', grade: 'okay', face: 'neutral', reply: 'Thanks. Could you also do my appraisal?' },
    ],
  },
  {
    id: 'mt-name',
    scene: 'desk',
    face: 'neutral',
    ask: 'Is data2FinalNew a bad name for a variable?',
    options: [
      { text: '“It’s fine. I’d draw the line at data3.”', grade: 'bad', face: 'worried', reply: 'There’s… there is a data3.' },
      { text: '“What’s actually inside it?”', grade: 'good', face: 'smile', reply: 'The unpaid invoices. So I should call it… oh. OH.' },
      { text: 'Rename it for him.', grade: 'okay', face: 'neutral', reply: 'unpaidInvoices. Nice. How do you always just know?' },
    ],
  },
  {
    id: 'mt-copy',
    scene: 'office',
    face: 'surprised',
    ask: 'I copied this from the internet. There’s a comment in it that says “do not use in production”.',
    options: [
      { text: '“Here, copy mine instead.”', grade: 'okay', face: 'neutral', reply: 'Yours has the same comment, bhaiya.' },
      { text: '“Delete the comment.”', grade: 'bad', face: 'surprised', reply: 'That can’t be how it works. Is that how it works?' },
      { text: '“Points for reading the comment. Now explain the code to me, line by line.”', grade: 'good', face: 'smile', reply: 'So this bit opens the file, this bit… never closes it. That’s why they said that!' },
    ],
  },
  {
    id: 'mt-impostor',
    scene: 'pantry',
    face: 'disappointed',
    ask: 'Everyone here knows everything. I googled “what is Maven” this morning.',
    options: [
      { text: '“You really should know that by now.”', grade: 'bad', face: 'disappointed', reply: 'I know. I’ll go and… know it.' },
      { text: '“Open your search history. I’ll open mine.”', grade: 'good', face: 'smile', reply: 'You searched “java reverse a string”. On Monday. You’re a senior! I feel amazing.' },
      { text: '“It gets better.”', grade: 'okay', face: 'neutral', reply: 'When? Is there a date? I can put it in my calendar.' },
    ],
  },
  {
    id: 'mt-stupid',
    scene: 'desk',
    face: 'worried',
    ask: 'Can I ask you a stupid question?',
    options: [
      { text: '“Could you ask Rohit?”', grade: 'bad', face: 'disappointed', reply: 'Rohit said to ask you. So did Neha. So did the chatbot.' },
      { text: '“Quickly. I’ve got a call.”', grade: 'okay', face: 'worried', reply: 'It’s okay, I’ll just… guess.' },
      { text: '“Those are the ones that save us a week. Go.”', grade: 'good', face: 'smile', reply: 'Why do we have two services that send the same email? …Why are you standing up? Where are you going?' },
    ],
  },
];

export const MENTOR_BUGS: MentorBug[] = [
  {
    id: 'mb-semicolon',
    ask: 'It deactivates everybody. Even the CEO. Especially the CEO.',
    file: 'UserCleanup.java',
    code: ['void cleanUp(List<User> users) {', '    for (User user : users) {', '        if (user.isInactive());', '        {', '            user.deactivate();', '        }', '    }', '}'],
    bug: 2,
    why: 'The semicolon ends the if right there. The block below runs for everyone, every time.',
    reply: 'One semicolon. I fired the CEO with one semicolon.',
  },
  {
    id: 'mb-assign',
    ask: 'Every payment is approved. The customers have been very kind about it.',
    file: 'PaymentCheck.java',
    code: ['boolean canShip(Order order) {', '    boolean paid = order.isPaid();', '    if (paid = true) {', '        return true;', '    }', '    log.warn("Not paid: {}", order.id());', '    return false;', '}'],
    bug: 2,
    why: 'A single = assigns. It sets paid to true and then checks it. Just write if (paid).',
    reply: 'So it wasn’t checking. It was telling. Like my father.',
  },
  {
    id: 'mb-bound',
    ask: 'It prints all the names, and then it explodes. Out of joy, I think.',
    file: 'NamePrinter.java',
    code: ['void print(String[] names) {', '    int count = 0;', '    for (int i = 0; i <= names.length; i++) {', '        System.out.println(names[i]);', '        count++;', '    }', '    System.out.println(count + " names");', '}'],
    bug: 2,
    why: 'Indexes run from 0 to length − 1. With <= the last turn asks for a name that isn’t there.',
    reply: 'So “less than or equal to” was one “equal to” too many. Maths betrayed me.',
  },
  {
    id: 'mb-string',
    ask: 'The admin page won’t let the admin in. I’ve checked the spelling eleven times.',
    file: 'AdminGate.java',
    code: ['boolean canEnter(HttpServletRequest req) {', '    String role = req.getHeader("X-Role");', '    if (role == null) {', '        return false;', '    }', '    return role == "admin";', '}'],
    bug: 5,
    why: '== asks whether it’s the same String object, and the header’s never is. Compare text with "admin".equals(role).',
    reply: 'Same letters, different person. Like the two Sachins in payroll.',
  },
  {
    id: 'mb-catch',
    ask: 'There are no errors in the logs. There’s also no data in the table. Suspicious?',
    file: 'InvoiceImport.java',
    code: ['int importAll(List<Invoice> invoices) {', '    int saved = 0;', '    for (Invoice invoice : invoices) {', '        try {', '            repository.save(invoice);', '            saved++;', '        } catch (Exception ignored) { }', '    }', '    return saved;', '}'],
    bug: 6,
    why: 'Every failure is caught and thrown in the bin. Log it, or let it through, so somebody finds out.',
    reply: 'It was screaming the whole time. I’d just asked it to scream quietly.',
  },
  {
    id: 'mb-divide',
    ask: 'The average rating of our app is exactly 4. Every day. Neha says that’s “statistically adorable”.',
    file: 'Ratings.java',
    code: ['double average(int[] ratings) {', '    if (ratings.length == 0) {', '        return 0;', '    }', '    int total = Arrays.stream(ratings).sum();', '    return total / ratings.length;', '}'],
    bug: 5,
    why: 'int divided by int is an int: the decimals are gone before it becomes a double. Cast one side first.',
    reply: 'So we were a 4.7 all along! I’m telling marketing. No. You tell marketing.',
  },
];

export const MENTOR_LINES = {
  arrive: 'Tanmay. Intern. Three weeks in, eleven tabs open, all of them the same error.',
  hello: 'Bhaiya! Do you have five minutes? Or, like, an afternoon?',
  miss: ['That one’s fine, I think? I was proud of that one.', 'Neha looked at that line too. She said it was the only good one.', 'Not that. Please say it’s not that.'],
  found: 'THERE. Oh no. Oh no, it’s so small.',
  /** By stars. */
  ends: [
    { face: 'disappointed' as Expression, line: 'Thanks, bhaiya. I think I’ll… ask the chatbot next time. No offence.', cap: 'He smiled when he said it. That was the worst part.' },
    { face: 'neutral' as Expression, line: 'It works! I mean, you made it work. I watched. I took notes. I can’t read them.', cap: 'He was unstuck. For how long was another matter.' },
    { face: 'smile' as Expression, line: 'I fixed the next one on my own. I didn’t even open the internet!', cap: 'He closed eight tabs. I’ve never been so proud of a number.' },
    { face: 'smile' as Expression, line: 'I’ve made a channel: #ask-sachin-bhaiya. It has forty members. Don’t be angry.', cap: 'Two years ago, somebody did this for me. She still pretends she didn’t.' },
  ],
};
