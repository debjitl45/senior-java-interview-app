/** What an interview morning looks like, by city and month. The season runs from July to February. */

export type Weather = 'sunny' | 'cloudy' | 'rain' | 'winter' | 'fog';

type City = 'pune' | 'bengaluru' | 'hyderabad' | 'mumbai' | 'delhi' | 'chennai';
type Odds = Partial<Record<Weather, number>>;

/** `where` of a company's building → whose weather it gets. */
const CITIES: [RegExp, City][] = [
  [/mumbai/i, 'mumbai'],
  [/delhi|noida|gurugram/i, 'delhi'],
  [/chennai/i, 'chennai'],
  [/hyderabad/i, 'hyderabad'],
  [/pune/i, 'pune'],
];

export const cityOf = (where: string): City => CITIES.find(([re]) => re.test(where))?.[1] ?? 'bengaluru';

/** One entry a month, July first. The monsoon ends everywhere by October, except in Chennai, where its own one starts. */
export const CLIMATE: Record<City, Odds[]> = {
  pune: [
    { rain: 6, cloudy: 4 },
    { rain: 5, cloudy: 4, sunny: 1 },
    { rain: 3, cloudy: 3, sunny: 3 },
    { sunny: 6, cloudy: 3, rain: 1 },
    { sunny: 5, winter: 4, cloudy: 1 },
    { winter: 6, sunny: 4 },
    { winter: 6, sunny: 4 },
    { sunny: 7, winter: 3 },
  ],
  bengaluru: [
    { cloudy: 5, rain: 3, sunny: 2 },
    { rain: 4, cloudy: 4, sunny: 2 },
    { rain: 4, cloudy: 3, sunny: 3 },
    { rain: 4, cloudy: 3, sunny: 3 },
    { cloudy: 4, sunny: 3, rain: 1, winter: 2 },
    { winter: 6, sunny: 3, cloudy: 1 },
    { winter: 5, sunny: 5 },
    { sunny: 9, winter: 1 },
  ],
  hyderabad: [
    { rain: 5, cloudy: 4, sunny: 1 },
    { rain: 5, cloudy: 3, sunny: 2 },
    { rain: 4, cloudy: 3, sunny: 3 },
    { sunny: 5, cloudy: 3, rain: 2 },
    { sunny: 5, winter: 4, cloudy: 1 },
    { winter: 6, sunny: 4 },
    { winter: 6, sunny: 4 },
    { sunny: 8, winter: 2 },
  ],
  mumbai: [
    { rain: 7, cloudy: 3 },
    { rain: 6, cloudy: 4 },
    { rain: 4, cloudy: 3, sunny: 3 },
    { sunny: 8, cloudy: 2 },
    { sunny: 9, cloudy: 1 },
    { sunny: 7, winter: 3 },
    { sunny: 6, winter: 4 },
    { sunny: 9, cloudy: 1 },
  ],
  delhi: [
    { rain: 4, cloudy: 3, sunny: 3 },
    { rain: 4, cloudy: 4, sunny: 2 },
    { sunny: 5, cloudy: 3, rain: 2 },
    { sunny: 8, cloudy: 2 },
    { winter: 5, sunny: 3, cloudy: 2 },
    { fog: 5, winter: 4, sunny: 1 },
    { fog: 5, winter: 5 },
    { sunny: 6, winter: 4 },
  ],
  chennai: [
    { sunny: 6, cloudy: 3, rain: 1 },
    { sunny: 5, cloudy: 3, rain: 2 },
    { sunny: 4, cloudy: 3, rain: 3 },
    { rain: 5, cloudy: 3, sunny: 2 },
    { rain: 6, cloudy: 3, sunny: 1 },
    { rain: 4, cloudy: 3, sunny: 3 },
    { sunny: 7, cloudy: 3 },
    { sunny: 9, cloudy: 1 },
  ],
};

/** The first line of an interview day, after the name of the place. */
export const WEATHER_LINES: Record<Weather, string[]> = {
  sunny: [
    'Interview day. Not one cloud. The sun had cleared its calendar for this.',
    'Interview day. 9 AM, and the pavement was already hot enough for a dosa.',
    'Interview day. Blue sky, bright glass, and nowhere to hide a sweating forehead.',
    'Interview day. The kind of sunshine that they put on the careers page.',
    'Interview day. The sun was out. So was my ironed shirt. Both were showing off.',
  ],
  cloudy: [
    'Interview day. The sky was the colour of an unsaved document.',
    'Interview day. Grey clouds, no rain. Even the weather was “still evaluating”.',
    'Interview day. Overcast, with a chance of system design.',
    'Interview day. The clouds had come down to the tenth floor to watch.',
    'Interview day. No sun, no rain, no opinion. The sky was a very good HR person.',
  ],
  rain: [
    'Interview day. The monsoon had turned the morning into night.',
    'Interview day. My umbrella turned inside out. I chose not to read anything into it.',
    'Interview day. The rain fell sideways, like a last-minute requirement.',
    'Interview day. Puddles up to the ankle. My left shoe had already failed the screening.',
    'Interview day. It had been drizzling since Tuesday. My resume was in three plastic bags.',
  ],
  winter: [
    'Interview day. A cold wind, a pale sun, and one uncle in a monkey cap, power-walking.',
    'Interview day. The breeze went straight through my good shirt and reviewed my life.',
    'Interview day. Cold enough to see my breath. At least that proved I was still breathing.',
    'Interview day. Fourteen degrees. The security guard had a bonfire, a shawl and no mercy.',
    'Interview day. The winter air smelled of chai and woodsmoke. My hands had stopped typing-ready.',
  ],
  fog: [
    'Interview day. Fog so thick that the building came to me in instalments.',
    'Interview day. Visibility: forty metres. Career visibility: less.',
    'Interview day. The fog had eaten the flyover, the metro and the top nine floors.',
    'Interview day. Every flight was delayed. Sadly, I had come by metro.',
  ],
};
