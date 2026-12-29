# Comic photographs

The comic panels use photographs from `public/noir`. They're plain files, copied into `dist` by the build and bundled into the Android app, so the game stays offline.

| Folder | What | Format |
| --- | --- | --- |
| `people/<name>.<shot>.webp` | One person, one expression | 540×630, transparent, eyes at 40% of the height |
| `places/<scene>.webp`, `places/<scene>-<n>.webp` | Backdrops, one or more per `SceneKind` | 1280×800 |
| `companies/<company id>.webp` | Each company's building, with the game's own sign on it | 1280×800 |
| `signs/<company id>.webp` | The same sign on its own, for the reception wall | transparent |
| `loading/<scene id>.webp` | A loading-screen painting, with the people painted out where the front layer covers them | 960×1536 |
| `loading/<scene id>.front.webp` | The people in front, cut out, so they move faster than the city behind them | 960×1536, transparent |
| `boot/icon.webp` | The app icon the loading screen starts with | 768×768 |

## People

Everyone is fictional. The portraits were generated with Z-Image-Turbo (Apache-2.0) from written descriptions that name no real person, then cut out, graded and lit to match. Don't replace them with photos of real people: these characters steal credit, face harassment complaints and turn up on a dating app, and stock-photo licences and personality rights don't cover that.

`src/game/comic/people.ts` lists which shots each group has: ten for Sachin plus his back, eight for colleagues and managers, six for interviewers, four for bar raisers, three for recruiters, and two each for dates (`smile` and `disappointed`) and for the people he meets at events (`cold` and `smile`). An interviewer's file name comes from their name: "Oliver D’Mello" is `oliver-dmello`.

## Rooms

The office interiors, and the people working in them, were generated the same way. They show no real office and nobody real. Busy rooms have several photos, listed by number under `ROOMS` in `src/game/comic/scenes.tsx`, with separate ones for late nights. A story picks one and keeps it.

The places Sachin goes after work (the café, the bus stop, the gym, the beach and so on) are generated too, and so are the people in them. `together`, `skyline` and `alone` show Sachin and his date only from behind, so they fit whoever he is seeing. The same goes for the couple in `pheras`. The comics that use these places are in `src/game/data/stories`.

## Buildings and city views

These are real photographs under free licences. Real signs were removed and the parody company's sign was added. Where no free photo of a company's own office exists, the picture shows a tech park in the same city. The `outside-<n>` streets open office stories, and their captions are in `OUTSIDE` in `src/game/data/places.ts`. Author, licence and source for each one are in `src/game/data/places.ts`, and the game shows them under "Photo credits and disclaimer" on the title screen. The licences require that, so update the entry when you replace a photo.

## Loading screen

The paintings in `loading` are listed with their words in `src/components/intro/scenes.ts`. Each launch deals five: city, work, city, work, city, never the same city twice, and none that was in the last launch. To add one, put its two files in the folder and add its line to the list; `at` says which side a narrow phone keeps and where the people grow from as the camera moves. A picture that is missing or slow is passed over.

They were painted with Z-Image-Turbo. Scenes at real places were painted over a real photograph, so the building or monument is the real one, with the game's own fictional characters in front and real signs left out. Those scenes carry a `credit` in `scenes.ts`, and the credits page lists them. Scenes without one were painted from a description alone.

The last picture is about the player's own game: `src/components/intro/upNext.ts` reads the save and picks what is waiting (an interview, an offer, notice, a proposal). `f-cast` is the one new players get.
