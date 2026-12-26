import type { SpendKind } from '../types';

/** What the game says when Sachin tries to spend money he doesn't have. The joke is always on his wallet. */
export const BROKE_LINES: Record<SpendKind, string[]> = {
  date: [
    'No money, no honey.',
    'Only in your dreams, Romeo.',
    'Candlelight dinner? You can’t afford the candle.',
    'Love is blind. The card machine isn’t.',
    'Your wallet just friend-zoned you.',
    'Netflux and chill? Your Netflux is your cousin’s.',
    'You bring the charm. Who’s bringing the money?',
    'Roses are red, your balance is too.',
  ],
  trip: [
    'Only in your dreams.',
    'Best we can do is a beach wallpaper.',
    'Sun, sand and insufficient funds.',
    'The Goa plan stays in the WhatsApp group. As tradition demands.',
    'Your wallet already went on a trip. It never came back.',
    'Pack your bags. Now unpack them.',
    'Your own terrace also has a view. It’s free.',
  ],
  general: [
    'Your bank balance has left the chat.',
    'UPI declined. The whole queue is watching.',
    'Window shopping is free. This isn’t.',
    'Champagne taste, cutting-chai budget.',
    'Error 402: Payment Required.',
  ],
};
