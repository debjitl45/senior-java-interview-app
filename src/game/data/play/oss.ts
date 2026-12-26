/** The open-source pull request: five real Java bugs in five imaginary projects. */

export type Grade = 'good' | 'okay' | 'bad';

export interface Pick3 {
  text: string;
  grade: Grade;
  /** Terminal output, or what somebody says about it. */
  reply: string;
}

export interface OssBug {
  id: string;
  project: string;
  tagline: string;
  stars: string;
  issue: { no: number; title: string; author: string; body: string };
  branch: string;
  file: string;
  pkg: string;
  code: string[];
  /** Index of the guilty line. */
  bug: number;
  /** Why that line is guilty. */
  why: string;
  failing: string[];
  fixes: { code: string; grade: Grade; why: string }[];
  after: string[];
  /** Lines of `after` that changed. */
  changed: number[];
  test: string;
  commits: Pick3[];
  review: { line: string; replies: Pick3[] };
  release: string;
}

export const OSS_BUGS: OssBug[] = [
  {
    id: 'oss-cache',
    project: 'chai-boot',
    tagline: 'Opinionated microservices. Very opinionated chai.',
    stars: '18.2k',
    issue: { no: 4127, title: 'Orders above #127 are never matched', author: 'frustrated-in-hosur', body: 'Works for the first 127 orders of the day. After that nothing matches. Our business currently peaks at 127 orders.' },
    branch: 'fix/orders-after-127',
    file: 'OrderMatcher.java',
    pkg: 'io.chaiboot.orders',
    code: [
      'public final class OrderMatcher {',
      '',
      '    /** True when both ids point at the same order. */',
      '    public boolean isSame(Integer left, Integer right) {',
      '        if (left == null || right == null) {',
      '            return false;',
      '        }',
      '        return left == right;',
      '    }',
      '}',
    ],
    bug: 7,
    why: '== on two Integer objects compares references. Java caches boxes from −128 to 127, so small ids look equal by luck.',
    failing: ['OrderMatcherTest.matchesBigIds:21', '  expected: <true> but was: <false>', '  (left=128, right=128)'],
    fixes: [
      { code: 'return left <= 127 ? left == right : true;', grade: 'bad', why: 'You’ve taught the bug to lie. Now order 128 matches every other order.' },
      { code: 'return left.equals(right);', grade: 'good', why: 'Compares the values. Null is already handled above.' },
      { code: 'return left - right == 0;', grade: 'okay', why: 'Subtraction unboxes, so the values are compared. It also reads like a riddle.' },
    ],
    after: [
      'public final class OrderMatcher {',
      '',
      '    /** True when both ids point at the same order. */',
      '    public boolean isSame(Integer left, Integer right) {',
      '        if (left == null || right == null) {',
      '            return false;',
      '        }',
      '        return left.equals(right);',
      '    }',
      '}',
    ],
    changed: [7],
    test: 'matchesIdsOutsideTheIntegerCache()',
    commits: [
      { text: 'fix', grade: 'bad', reply: 'A one-word mystery novel. Future you will hate present you.' },
      { text: 'Compare order ids by value, not reference (#4127)', grade: 'good', reply: 'What changed, why, and which issue. Chef’s kiss.' },
      { text: 'Fix order matcher bug', grade: 'okay', reply: 'Fine. There are forty commits called that already.' },
    ],
    review: {
      line: 'Eight years. This has been here for EIGHT years. nit: could you add 127 and 128 to the test as well?',
      replies: [
        { text: '“It’s just a nit. Can you merge?”', grade: 'bad', reply: 'He merged it. He also sighed. You could hear it in the commit.' },
        { text: '“Both added. Thanks for keeping this project alive.”', grade: 'good', reply: 'Nobody has thanked me since 2019. I need a minute. Merging.' },
        { text: '“Done.”', grade: 'okay', reply: '👍 Merging.' },
      ],
    },
    release: 'Orders above 127 now work. Businesses may grow again.',
  },
  {
    id: 'oss-date',
    project: 'log4jugaad',
    tagline: 'It logs. Don’t ask how.',
    stars: '9.4k',
    issue: { no: 812, title: 'Under load, some logs are from the year 0024', author: 'oncall-at-3am', body: 'Single request: perfect timestamps. Two hundred requests: we are apparently running in the Roman Empire.' },
    branch: 'fix/roman-empire-timestamps',
    file: 'Timestamps.java',
    pkg: 'org.log4jugaad.core',
    code: [
      'public final class Timestamps {',
      '',
      '    private static final String PATTERN = "yyyy-MM-dd HH:mm:ss";',
      '    private static final DateFormat FORMAT = new SimpleDateFormat(PATTERN);',
      '',
      '    /** Called by every request thread. */',
      '    public static String now() {',
      '        return FORMAT.format(new Date());',
      '    }',
      '}',
    ],
    bug: 3,
    why: 'SimpleDateFormat keeps its working state in fields. Shared between threads, they scribble over each other’s dates.',
    failing: ['TimestampsTest.survives200Threads:34', '  expected year: <2026> but was: <0024>', '  3 of 200 threads disagree about the century'],
    fixes: [
      { code: 'static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern(PATTERN);', grade: 'good', why: 'DateTimeFormatter is immutable and thread-safe. Share it with the whole city.' },
      { code: 'public static synchronized String now()', grade: 'okay', why: 'But now every thread queues up like it’s a ration shop.' },
      { code: 'catch (Exception e) { return "recently"; }', grade: 'bad', why: 'Accurate, in a way. Nothing is thrown, though: the dates are simply wrong.' },
    ],
    after: [
      'public final class Timestamps {',
      '',
      '    private static final String PATTERN = "yyyy-MM-dd HH:mm:ss";',
      '    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern(PATTERN);',
      '',
      '    /** Called by every request thread. */',
      '    public static String now() {',
      '        return LocalDateTime.now().format(FORMAT);',
      '    }',
      '}',
    ],
    changed: [3, 7],
    test: 'everyThreadAgreesOnTheYear()',
    commits: [
      { text: 'Use the thread-safe DateTimeFormatter for timestamps (#812)', grade: 'good', reply: 'You can understand it without opening the file. Rare.' },
      { text: 'update Timestamps.java', grade: 'okay', reply: 'True. Git also knew that.' },
      { text: 'final fix FINAL v2 (use this one)', grade: 'bad', reply: 'Everyone who reads this will ask where v1 is.' },
    ],
    review: {
      line: 'Oh no. I wrote that line. On my honeymoon. Can the comment say why it has to be thread-safe?',
      replies: [
        { text: '“Done. Congratulations, by the way.”', grade: 'good', reply: 'She says thank you. She also says close the laptop. Merging.' },
        { text: '“The code is self-documenting.”', grade: 'bad', reply: 'So was the honeymoon. Merging, reluctantly.' },
        { text: '“Added a comment.”', grade: 'okay', reply: 'LGTM. Merging.' },
      ],
    },
    release: 'Logs no longer originate in the Roman Empire.',
  },
  {
    id: 'oss-loop',
    project: 'kafka-esque',
    tagline: 'Messages go in. Nobody knows why they’re on trial.',
    stars: '22.7k',
    issue: { no: 1883, title: 'Session cleaner crashes when it finds something to clean', author: 'gregor-s', body: 'It runs perfectly as long as there is nothing to do. I have worked with people like this.' },
    branch: 'fix/cleaner-that-cleans',
    file: 'SessionCleaner.java',
    pkg: 'dev.kafkaesque.session',
    code: [
      'public class SessionCleaner {',
      '',
      '    private final List<Session> sessions = new ArrayList<>();',
      '',
      '    /** Drops every expired session. */',
      '    public void clean(Instant now) {',
      '        for (Session s : sessions) {',
      '            if (s.isExpired(now)) {',
      '                sessions.remove(s);',
      '            }',
      '        }',
      '    }',
      '}',
    ],
    bug: 8,
    why: 'Removing from a list while a for-each is walking it breaks the iterator: ConcurrentModificationException.',
    failing: ['SessionCleanerTest.dropsExpired:19', '  java.util.ConcurrentModificationException', '    at java.util.ArrayList$Itr.checkForComodification'],
    fixes: [
      { code: 'for (Session s : List.copyOf(sessions))', grade: 'okay', why: 'Walks over a copy, so it’s safe. It copies the whole list every time, too.' },
      { code: 'catch (ConcurrentModificationException e) { /* shh */ }', grade: 'bad', why: 'The crash is quiet now. The sessions are still there. So is the guilt.' },
      { code: 'sessions.removeIf(s -> s.isExpired(now));', grade: 'good', why: 'One line, no iterator to upset, and it says what it does.' },
    ],
    after: [
      'public class SessionCleaner {',
      '',
      '    private final List<Session> sessions = new ArrayList<>();',
      '',
      '    /** Drops every expired session. */',
      '    public void clean(Instant now) {',
      '        sessions.removeIf(s -> s.isExpired(now));',
      '    }',
      '}',
    ],
    changed: [6],
    test: 'dropsExpiredSessionsWithoutDrama()',
    commits: [
      { text: 'asdf', grade: 'bad', reply: 'The home row has spoken.' },
      { text: 'Remove expired sessions with removeIf (#1883)', grade: 'good', reply: 'Short, honest, searchable. Like a good résumé.' },
      { text: 'cleaner changes', grade: 'okay', reply: 'Changes were indeed made.' },
    ],
    review: {
      line: 'You deleted five lines and added one. I’ve never been so attracted to a diff. Is the empty-list case tested?',
      replies: [
        { text: '“It is now. Good call.”', grade: 'good', reply: 'Merging. I’m framing this one.' },
        { text: '“Tested manually.”', grade: 'okay', reply: 'With your hands? …Fine. Merging.' },
        { text: '“Who has an empty list?”', grade: 'bad', reply: 'Everyone, on Sundays. I’ve added it myself. Merging.' },
      ],
    },
    release: 'The cleaner now survives cleaning.',
  },
  {
    id: 'oss-pool',
    project: 'hibernate-nap',
    tagline: 'An ORM that rests when you do.',
    stars: '6.1k',
    issue: { no: 377, title: 'The app falls asleep after exactly ten requests', author: 'pool-party', body: 'Requests 1 to 10 are great. Request 11 waits thirty seconds and gives up. Restarting helps, for ten requests.' },
    branch: 'fix/wake-up-after-ten',
    file: 'UserCounter.java',
    pkg: 'org.hibernatenap.stats',
    code: [
      'public class UserCounter {',
      '',
      '    private static final String SQL = "select count(*) from users";',
      '',
      '    public int count() throws SQLException {',
      '        Connection c = pool.getConnection();',
      '        ResultSet rs = c.prepareStatement(SQL).executeQuery();',
      '        rs.next();',
      '        return rs.getInt(1);',
      '    }',
      '}',
    ],
    bug: 5,
    why: 'The connection is borrowed and never given back. The pool has ten. After ten calls there’s nothing left to lend.',
    failing: ['UserCounterTest.elevenCallsInARow:28', '  SQLTransientConnectionException: pool - Connection is', '  not available, request timed out after 30000ms'],
    fixes: [
      { code: 'try (Connection c = pool.getConnection(); …) { … }', grade: 'good', why: 'Closed on every path, even when the query throws. The pool gets its toy back.' },
      { code: 'pool.setMaximumPoolSize(10_000);', grade: 'bad', why: 'Now it falls asleep after ten thousand requests. And so does the database.' },
      { code: 'c.close();  // just before the return', grade: 'okay', why: 'On a good day. If the query throws, that connection is gone for ever.' },
    ],
    after: [
      'public class UserCounter {',
      '',
      '    private static final String SQL = "select count(*) from users";',
      '',
      '    public int count() throws SQLException {',
      '        try (Connection c = pool.getConnection();',
      '             PreparedStatement ps = c.prepareStatement(SQL);',
      '             ResultSet rs = ps.executeQuery()) {',
      '            rs.next();',
      '            return rs.getInt(1);',
      '        }',
      '    }',
      '}',
    ],
    changed: [5, 6, 7, 10],
    test: 'survivesTheEleventhCall()',
    commits: [
      { text: 'Close connections in UserCounter so the pool can’t run dry (#377)', grade: 'good', reply: 'The why is right there in the title. Beautiful.' },
      { text: 'pls work', grade: 'bad', reply: 'Prayer is not a commit convention.' },
      { text: 'Fix connection issue', grade: 'okay', reply: 'Which one? There have been nine.' },
    ],
    review: {
      line: 'I told people to “just restart it” for three years. Should we check the other counters for the same thing?',
      replies: [
        { text: '“Not my file.”', grade: 'bad', reply: 'Spoken like a true enterprise. Merging this one, at least.' },
        { text: '“Checked. Two more. They’re in the second commit.”', grade: 'good', reply: 'Would you like to be a maintainer? Blink twice. Merging.' },
        { text: '“Probably. Later?”', grade: 'okay', reply: 'I’ve opened an issue. It can live with the other 340. Merging.' },
      ],
    },
    release: 'Stays awake for request eleven, and most of the ones after it.',
  },
  {
    id: 'oss-gst',
    project: 'jackson-dosa',
    tagline: 'Crispy JSON. Now with tax.',
    stars: '13.9k',
    issue: { no: 2048, title: 'GST on ₹100 comes to ₹17.9999999999999993', author: 'ca-with-trust-issues', body: 'My accountant printed the invoice, circled the number, and has not spoken to me since.' },
    branch: 'fix/gst-that-adds-up',
    file: 'GstCalculator.java',
    pkg: 'in.jacksondosa.tax',
    code: [
      'public class GstCalculator {',
      '',
      '    private static final BigDecimal GST = new BigDecimal(0.18);',
      '',
      '    /** Tax on a price, in rupees. */',
      '    public BigDecimal taxOn(BigDecimal price) {',
      '        Objects.requireNonNull(price, "price");',
      '        return price.multiply(GST);',
      '    }',
      '}',
    ],
    bug: 2,
    why: '0.18 can’t be stored exactly as a double, and new BigDecimal(double) keeps every bit of that error.',
    failing: ['GstCalculatorTest.hundredRupees:12', '  expected: <18.00>', '  but was: <17.99999999999999933386618522…>'],
    fixes: [
      { code: 'private static final double GST = 0.18;', grade: 'bad', why: 'Money in a double. Somewhere, an auditor just woke up.' },
      { code: 'price.multiply(GST).setScale(2, HALF_UP);', grade: 'okay', why: 'The invoice looks right now. The rate underneath is still wrong.' },
      { code: 'GST = new BigDecimal("0.18");', grade: 'good', why: 'From a String it’s exactly 0.18. The accountant can speak again.' },
    ],
    after: [
      'public class GstCalculator {',
      '',
      '    private static final BigDecimal GST = new BigDecimal("0.18");',
      '',
      '    /** Tax on a price, in rupees. */',
      '    public BigDecimal taxOn(BigDecimal price) {',
      '        Objects.requireNonNull(price, "price");',
      '        return price.multiply(GST);',
      '    }',
      '}',
    ],
    changed: [2],
    test: 'taxOnHundredRupeesIsEighteen()',
    commits: [
      { text: 'Build the GST rate from a String so it’s exact (#2048)', grade: 'good', reply: 'Even the accountant would approve this message.' },
      { text: 'WIP', grade: 'bad', reply: 'It has been “in progress” since the dawn of git.' },
      { text: 'fix tax', grade: 'okay', reply: 'If only it were that easy.' },
    ],
    review: {
      line: 'Two quote marks. TWO QUOTE MARKS. I lost a weekend to this. Any objection if I put your name in the release notes?',
      replies: [
        { text: '“Please do. It’s Sachin, with one h.”', grade: 'good', reply: 'Noted: Sachhin. Kidding. Merging.' },
        { text: '“Sure.”', grade: 'okay', reply: 'The enthusiasm. Merging.' },
        { text: '“Obviously. It was trivial.”', grade: 'bad', reply: 'So was my weekend, apparently. Merging.' },
      ],
    },
    release: '18% is now 18%. The government has been informed.',
  },
];

/** The first three commands: the right one and the ones that make better stories. */
export interface CommandStep {
  goal: string;
  right: (b: OssBug) => { cmd: string; out: string[] };
  wrong: { cmd: string; out: string }[];
}

export const COMMANDS: CommandStep[] = [
  {
    goal: 'Get the code on your machine',
    right: (b) => ({ cmd: `git clone git@github.com:${b.project}/${b.project}.git`, out: [`Cloning into '${b.project}'...`, 'Resolving deltas: 100% (48210/48210), done.'] }),
    wrong: [
      { cmd: 'sudo rm -rf /', out: 'Vikram ran this once. He still can’t talk about it. Permission denied, thankfully.' },
      { cmd: 'unzip code_final_NEW(2).zip', out: 'unzip: cannot find file. It’s on someone’s pen drive.' },
      { cmd: 'git clone my-life', out: 'fatal: repository not found. Try “git init”.' },
    ],
  },
  {
    goal: 'Start a branch for the fix',
    right: (b) => ({ cmd: `git switch -c ${b.branch}`, out: [`Switched to a new branch '${b.branch}'`] }),
    wrong: [
      { cmd: 'git push --force origin main', out: 'remote: Permission denied. Somewhere, a maintainer felt a chill and didn’t know why.' },
      { cmd: 'git commit -m "asdf"', out: 'nothing to commit, working tree clean. Unlike your room.' },
      { cmd: 'git blame rohit', out: 'fatal: no such path. Emotionally, though, yes.' },
    ],
  },
  {
    goal: 'Run the tests and see it fail',
    right: (b) => ({ cmd: './mvnw test', out: ['[INFO] Downloading the internet...', '[ERROR] Tests run: 214, Failures: 1', ...b.failing.map((l) => `[ERROR] ${l}`)] }),
    wrong: [
      { cmd: 'npm install', out: 'added 1,482 packages in 41s. This is a Java project.' },
      { cmd: './mvnw install -DskipTests', out: 'BUILD SUCCESS. The bug waves at you from the window.' },
      { cmd: 'works on my machine', out: 'works: command not found' },
    ],
  },
];

/** The assistant in the terminal. */
export const CLAUDE_SPINNER = ['Percolating', 'Brewing', 'Jugaad-ing', 'Steeping the chai', 'Untangling', 'Finding a charger'];

export const CLAUDE_ASKS: { text: string; grade: Grade; think: string; out: (b: OssBug) => { text: string; tone?: 'ok' | 'dim' | 'claude' }[] }[] = [
  {
    text: 'Write a test that fails without my fix, then run them all',
    grade: 'good',
    think: 'Jugaad-ing',
    out: (b) => [
      { text: `⏺ Update(${b.file.replace('.java', 'Test.java')})`, tone: 'claude' },
      { text: `  ⎿  Added ${b.test}`, tone: 'dim' },
      { text: '⏺ Bash(./mvnw test)', tone: 'claude' },
      { text: '  ⎿  Tests run: 215, Failures: 0', tone: 'ok' },
      { text: '⏺ Done. I took your fix out for a second and the new test went red, so it’s guarding the right thing. Nice find.' },
    ],
  },
  {
    text: 'make it work',
    grade: 'okay',
    think: 'Finding a charger',
    out: (b) => [
      { text: '⏺ Bash(./mvnw test)', tone: 'claude' },
      { text: '  ⎿  Tests run: 214, Failures: 0', tone: 'ok' },
      { text: `⏺ It already works. You fixed it, in ${b.file}. I’d love to take credit, but there’s a git log.` },
    ],
  },
  {
    text: 'Rewrite the whole project in Rust',
    grade: 'bad',
    think: 'Untangling',
    out: (b) => [
      { text: '⏺ I’ve made a plan:', tone: 'claude' },
      { text: '  1. No.', tone: 'dim' },
      { text: `  2. ${b.project} has ${b.stars} stars and one tired maintainer. Let’s send the small fix he asked for.`, tone: 'dim' },
      { text: '⏺ Bash(./mvnw test)', tone: 'claude' },
      { text: '  ⎿  Tests run: 214, Failures: 0', tone: 'ok' },
    ],
  },
];
