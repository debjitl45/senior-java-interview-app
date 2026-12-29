import type { Authored } from '../author';

/** System design rounds built around products people here use every day. */
export const DESIGN_PRODUCTS: Authored[] = [
  {
    id: 'arch-53',
    title: 'Design Ticket Booking for a Cricket Final',
    difficulty: 'Hard',
    tags: ['System design', 'Concurrency', 'Queues'],
    scenario:
      '60,000 seats go on sale at noon. Three million people press “Book” in the first minute. Last year the site fell over, and 400 seats were sold twice.',
    question: 'Design the booking so that no seat is sold twice and the site stays up.',
    points: [
      'Two separate problems: an enormous crowd, and a small number of rows that must be exactly right.',
      'A waiting room in front: everyone gets a place in the queue, and only as many enter as the booking part can handle.',
      'Seats: hold (with an expiry), then pay, then booked. The hold is one conditional update in one database.',
      'The seat map may be a few seconds old. The hold is where the truth is decided.',
    ],
    answer: `### Numbers
- 3 million in 60 s = 50,000 requests a second. 60,000 seats at 2–3 per order: about 25,000 orders. The database only needs to do **that**, over a few minutes.

### The path
\`\`\`text
CDN (static pages, seat map every 2 s)
 -> waiting room (signed ticket with a number; lets in 500 a second)
 -> booking API -> PostgreSQL: seats of this match
 -> payment -> event -> tickets, mail
\`\`\`
### The hold
\`\`\`sql
UPDATE seat SET held_by = :user, held_until = now() + interval '8 min'
WHERE match_id = :m AND id = ANY(:seats) AND sold_to IS NULL
  AND (held_until IS NULL OR held_until < now());
\`\`\`
- Fewer rows than seats: roll back and show the map again.
- Payment confirmed: \`sold_to = :user\` only where the hold is still mine. Too late and the seat is gone: refund automatically.

### Details that matter
| Problem | Answer |
|---|---|
| Everyone clicks the same block | offer “best available” and spread it over the blocks |
| Bots | limits per account and phone, a check before the queue |
| Payment provider is slow | holds are long enough; take webhooks through a queue |
| A page reload | the queue ticket stays valid |

### What if the hold database fails?
- A standby with synchronous replication for this one small database. Better five minutes closed than sold twice.`,
    pitfalls: [
      'Autoscaling as the answer. It is too slow for a jump within a second, and the seats remain one hot spot.',
      'Counting seats in Redis and in the database without saying which one is right.',
    ],
    followUps: [
      ['How is the queue fair?', 'Everyone who arrives before noon is shuffled at noon. After that, first come, first served. Otherwise the fastest connection always wins.'],
      ['Would you sell from several regions?', 'No. One match, one place that decides. Pages come from the edge, but seats are sold in one region.'],
    ],
    why: 'Loved in India, because everybody has suffered it. The clean cut between crowd and seats is what they hope to hear.',
  },
  {
    id: 'arch-54',
    title: 'Design a Ride-Hailing Service',
    difficulty: 'Expert',
    tags: ['System design', 'Geospatial', 'Real time'],
    scenario:
      '“One million drivers send their position every four seconds. A rider presses Request and expects a car within ten seconds. Draw it.”',
    question: 'Design location tracking, matching and the trip, and say what may be lost and what may not.',
    points: [
      '1 million drivers every 4 s = 250,000 updates a second. Only the latest one counts, so keep it in memory, not in the database.',
      'Divide the map into cells (geohash, S2 or H3). A driver belongs to one cell; a search looks at the cell and its neighbours.',
      'Matching claims the driver atomically and offers the trip with a time limit.',
      'The trip itself is precious: a state machine in a durable database, events for everything after it.',
    ],
    answer: `### Two worlds
| | Positions | Trips |
|---|---|---|
| Volume | 250,000/s | some hundreds/s |
| Loss | harmless, the next one comes in 4 s | not allowed |
| Store | memory, split by city or cell | SQL or a consistent store |
| History | Kafka → object storage | forever |

### Flow of a request
1. Rider → Request → trip \`REQUESTED\`.
2. Matching asks the location service for free drivers in the cell plus ring 1, then ring 2.
3. Rank by **arrival time** on the road, not by straight distance.
4. Claim: \`SET driver:42 trip-9 NX EX 15\`. If it worked, send the offer.
5. Accepted → \`ACCEPTED\`. Refused or 15 s over → next driver.

### Channel to the phones
- A long-lived connection (WebSocket or gRPC stream) through gateway servers. A small table knows which gateway holds which driver.

### Surge
- Demand and supply per cell in a time window from the event stream. The price is fixed in the offer.

### When something fails
- The location service of a cell restarts: empty for 4 seconds, then full again. That is why it may live in memory.
- Matching dies after the claim: the claim expires by itself.
- The rider’s phone is offline: the state is on the server and is loaded again.

### Split by city
- A trip hardly ever crosses cities. Each city is its own unit, and a mistake in one doesn’t stop the others.`,
    pitfalls: [
      'Writing every position into the main database.',
      'Searching by “distance to all drivers”.',
    ],
    followUps: [
      ['Why hexagons (H3)?', 'All neighbours are equally far from the centre, so rings are nearly circles. Squares have corners that are further away.'],
      ['How do you match better than one by one?', 'Collect requests in a cell for two or three seconds and assign them together, so that the total waiting time is smallest.'],
    ],
    why: 'The signature question at Uber, Ola and Rapido, and popular elsewhere. The table of two worlds structures everything.',
  },
  {
    id: 'arch-55',
    title: 'Design a UPI-Style Payment',
    difficulty: 'Expert',
    tags: ['System design', 'Payments', 'Consistency'],
    scenario:
      '“₹500 from my bank to yours, through an app, two banks and a switch in the middle. The app shows a spinner. Money has left my account and hasn’t reached yours. Now what?”',
    question: 'Design the payment app’s side so that money is never lost or moved twice.',
    points: [
      'There is no transaction across several banks. Work with states, idempotent steps and reconciliation.',
      'Every payment has an id created by the app **before** the first attempt. Each repeat uses the same one.',
      'An unanswered request isn’t a failure. It is PENDING, and you ask for the status until it is clear.',
      'Money in transit is settled by rules: debit done but credit failed leads to an automatic reversal.',
    ],
    answer: `### Parties
\`\`\`text
payer's app -> app's bank (PSP) -> switch -> payer's bank   : debit
                                          -> payee's bank   : credit
\`\`\`
### States
\`\`\`text
CREATED -> PENDING -> SUCCESS
                  \\-> FAILED
                  \\-> DEBITED_NOT_CREDITED -> REVERSED
\`\`\`
- Only allowed changes, each with a time and a reason, in an append-only table.

### Rules in the code
1. Save \`CREATED\` **before** you call anybody.
2. Send it with the payment id. Time-out → stay \`PENDING\`, never “failed, please try again”.
3. A checker asks for the status after 5 s, 30 s, 2 min, ... Also accept the callback. **Both may arrive**: the second changes nothing.
4. A daily file from the bank is compared with your table. Each difference becomes a case.

### Numbers
- 5,000 payments a second at the peak. Split by payment id. Bank responses are slow and vary: a separate pool and circuit breaker **per bank**, so one sick bank doesn’t stop all.

### What the user sees
- “Pending: we’ll tell you within ...” is honest. “Failed” while the money is gone makes people pay twice.

### Security
- The PIN is encrypted on the phone for the bank; you never see it. Limits, device binding, fraud check before the debit.`,
    pitfalls: [
      'Retrying with a new id after a time-out: the customer pays twice.',
      'Showing success before the final answer is there.',
    ],
    followUps: [
      ['Exactly once: is that possible?', 'Not for the message. But with one id and a check on the receiving side, the **effect** happens once.'],
      ['Where do you keep the balance?', 'At the bank. The app doesn’t hold a balance; it shows what the bank answers. A wallet is different: there you need your own ledger.'],
    ],
    why: 'PhonePe, Razorpay, Paytm, PayPal and every bank. PENDING as a real state is the word they are waiting for.',
  },
  {
    id: 'arch-56',
    title: 'Design a Flash Sale',
    difficulty: 'Expert',
    tags: ['System design', 'Scale', 'Inventory'],
    scenario:
      '10,000 phones at half price, at midnight. Ten million people have been waiting on the page since 11:55. The rest of the shop must keep working.',
    question: 'Design the sale: the page, the stock, the order, and the protection for everything else.',
    points: [
      'Say no early and cheaply: 9.99 million people will get nothing, so most requests must end at the edge.',
      'The stock counter lives in Redis, taken down atomically. Whoever gets a number may order.',
      'Orders go through a queue, so the database sees a steady stream and not a wave.',
      'Separate the sale from the normal shop: its own servers, pools and limits.',
    ],
    answer: `### Funnel
| Layer | Lets through |
|---|---|
| CDN: page, countdown, “sold out” | 10 M/s stay here |
| Gateway: login, one request per user, bots out | about 200,000/s |
| Redis: \`DECR\` if stock is left | 10,000 in total |
| Queue → order service | 500/s |
| Database, payment | what they can handle |

### The counter
\`\`\`lua
local left = tonumber(redis.call('GET', KEYS[1]) or '0')
if left <= 0 or redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then return -1 end
redis.call('SADD', KEYS[2], ARGV[1])
return redis.call('DECR', KEYS[1])
\`\`\`
- One step: check, one per person, take. No gap in between.
- One key can take about 100,000 operations a second. More? Split the stock into ten keys.

### Redis isn’t the truth
- The database has \`CHECK (stock >= 0)\` as a last line. If Redis loses the counter, set it again from stock minus orders.
- Not paid within 10 minutes: the phone goes back.

### Prepare
- Warm up caches, scale **before** midnight, test with the real load pattern, switch off extras such as recommendations.
- A button to stop the sale.

### Fair to the user
- Answer at once: “You got one, 10 minutes to pay” or “Sold out”. Not a spinner that ends in an error.`,
    pitfalls: [
      '`SELECT stock` then `UPDATE stock`: sells too many.',
      'Letting the sale and normal shopping share one connection pool.',
    ],
    followUps: [
      ['Selling 10,050 instead of 10,000: how bad is it?', 'Ask the business. Fifty extra phones may cost less than a perfect system. For train seats it is impossible.'],
      ['What about a lottery instead?', 'Technically much simpler: collect all entries for ten minutes, then draw. No wave, and bots gain little. Suggesting it shows judgement.'],
    ],
    why: 'Flipkart, Amazon, Meesho. The funnel with numbers beside each step is the complete answer in one picture.',
  },
  {
    id: 'arch-57',
    title: 'Design Live Tracking for Food Delivery',
    difficulty: 'Hard',
    tags: ['System design', 'Real time', 'Events'],
    scenario:
      '“The order is being prepared” has been on the screen for 40 minutes. The food arrived ten minutes ago. Design it better.',
    question: 'Design the order’s status, the moving scooter on the map, and the time estimate.',
    points: [
      'Status changes are few and important: events in Kafka, saved in the order database.',
      'The position is frequent and unimportant: every few seconds, kept only as the latest value.',
      'The app gets both through a push channel, and asks again itself after a break in the connection.',
      'The estimate has three parts: kitchen, rider to the restaurant, road to you. Update it at each event.',
    ],
    answer: `### Who tells whom
\`\`\`text
restaurant tablet, rider app -> order service -> Kafka "order-events"
     -> notifications      -> live service -> WebSocket / SSE -> customer
     -> estimate service   -> analytics
rider position -> location service (memory) -> live service
\`\`\`
### Status without gaps
- Each event has a number per order. The app shows the highest and ignores older ones.
- After reconnecting: one GET for the full state, then changes again. **Never** depend on having seen each push.
- The phone’s network is poor? The rider’s app stores “delivered” and sends it later, with the real time.

### Notice when something hangs
- “Being prepared” for longer than planned is an event as well: a timer per state. After 1.5 × the estimate: ask the restaurant, tell the customer.
- Location says “at the customer for 5 minutes” and the status is “on the way”: ask the rider.

### Numbers
- 200,000 orders at the same time in the evening, a position every 5 s = 40,000/s. Easy in memory. Only send to customers who have the map open.

### Estimate
- Start simple: average per restaurant and hour. Then a model. Better to say “25–35 minutes” than “28”.
- Measure: how often was the food later than promised?`,
    pitfalls: [
      'Polling the database once a second from every phone.',
      'Trusting events to arrive in order.',
    ],
    followUps: [
      ['WebSocket or server-sent events?', 'Only the server talks here, so SSE is enough, simpler, and reconnects by itself. WebSocket if the customer also chats with the rider.'],
      ['What if Kafka is down?', 'Orders are still saved in the database with an outbox. Screens are late, but nothing is lost.'],
    ],
    why: 'Swiggy, Zomato, Blinkit and Zepto, and also used at Amazon. The best candidates speak about the state that hangs.',
  },
  {
    id: 'arch-58',
    title: '“Restaurants Near Me”: Design a Proximity Search',
    difficulty: 'Hard',
    tags: ['System design', 'Geospatial'],
    scenario:
      '20 million places, 50,000 searches a second. `WHERE lat BETWEEN ... AND lng BETWEEN ...` with two indexes takes 800 ms in a big city.',
    question: 'How do you index places by location, and how do you answer the search?',
    points: [
      'Two separate indexes don’t help: each finds a strip around the whole country. You need one index for both dimensions.',
      'Geohash or cells: a place gets a short key, and nearby places share its beginning. Then a normal index or cache works.',
      'Look in the cell and its eight neighbours, or you miss places just across the border.',
      'Then sort by real distance and filter: open now, rating, type.',
    ],
    answer: `### Options
| Index | Idea | Good for |
|---|---|---|
| Geohash | the world as text, longer = smaller | simple, any database |
| Quadtree | split a square when it gets full | very uneven density |
| S2 / H3 | cells on the sphere | big systems |
| R-tree (PostGIS) | boxes in boxes | shapes, “inside this area” |

### Sizes
- 6 geohash characters are about 1.2 × 0.6 km, 5 about 5 × 5 km. Choose by the search radius.
- Fewer than 20 hits? Search with one character less.

### Structure
\`\`\`text
search -> cell keys (9) -> Redis: cell -> place ids  -> details from cache -> sort -> page
write  -> database -> event -> update the two cells concerned
\`\`\`
- 20 million ids with cells: a few GB. That fits in memory on **every** server.
- Places hardly ever move. So replicas and caches with minutes of delay are fine.

### Results
- Not only distance: “4.6 stars, 900 m” beats “2.9 stars, 200 m”. First get candidates by place, then rank them.

### With PostGIS
\`\`\`sql
SELECT id, name FROM place
WHERE ST_DWithin(geog, ST_MakePoint(:lng, :lat)::geography, 2000)
ORDER BY geog <-> ST_MakePoint(:lng, :lat)::geography LIMIT 20;
\`\`\`
- Enough for many companies. Say so before you draw your own system.`,
    pitfalls: [
      'Forgetting the neighbours: the café across the street is missing.',
      'Mixing up latitude and longitude. In GeoJSON and PostGIS longitude comes first.',
    ],
    followUps: [
      ['Fixed cells in Mumbai and in the desert?', 'One is overfull, the other empty. A quadtree or several cell sizes solve it: go finer where there is much.'],
      ['How does it differ from finding drivers?', 'Drivers move constantly, so the index is rewritten all the time and lives only in memory. Places are nearly fixed.'],
    ],
    why: 'Known at Google, Uber, Swiggy and Airbnb. The two-index mistake in the scenario is a gift: explain it first.',
  },
  {
    id: 'arch-59',
    title: 'Design Search Suggestions',
    difficulty: 'Hard',
    tags: ['System design', 'Search', 'Latency'],
    scenario:
      'With each letter typed, ten suggestions within 100 ms. Five billion searches a day. And a new film that came out this morning should appear by noon.',
    question: 'Design the suggestions: data, serving and updating.',
    points: [
      'The popular completions are nearly the same for everybody, so calculate them in advance and look them up by prefix.',
      'A trie with the ten best completions stored at each node: one step per letter, no search below it.',
      'Separate it: an offline job counts and builds, an online part only reads from memory.',
      'The client helps: wait about 100 ms after the last key, cancel old requests, cache.',
    ],
    answer: `### Numbers
- 5 billion searches × about 6 requests while typing = 30 billion a day, 350,000 a second, twice that at the peak. Only memory and caches can do this.

### Building
\`\`\`text
search log -> count per hour (stream) -> weight: newer counts more
           -> remove offensive and private -> build trie, 10 best per node
           -> new version -> load it on servers, switch over
\`\`\`
- Every few hours for the whole thing. A small **trending** list updated each minute is mixed in: that’s how the film gets there by noon.

### Serving
- Split by the first letters. “s” is far more frequent than “x”, so divide by load, not by letter.
- 1–3 letters come almost entirely from the CDN or browser cache.

### Private and safe
- Show only what **many** different people have searched for. Otherwise someone’s name with an illness appears.
- Personal history is mixed in on the device or in a separate step.

### Spelling
- A second lookup with edit distance 1 if there are few hits, only from the fourth letter.`,
    pitfalls: [
      'Sending `LIKE \'pre%\'` to the main database for each key.',
      'An answer to “ja” arriving after the one to “java” and overwriting it. Number the requests.',
    ],
    followUps: [
      ['Why store the ten best at each node?', 'Otherwise you’d have to look at everything below it, and below “a” that is millions. It costs memory and saves time.'],
      ['How do you measure quality?', 'How often a suggestion is chosen, at which position, and how many letters people save.'],
    ],
    why: 'A Google classic because it is about their product. It combines a data structure with a clean offline and online split.',
  },
];
