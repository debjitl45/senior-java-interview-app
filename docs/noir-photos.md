# Comic photographs

The comic panels use photographs from `public/noir`. They're plain files, copied into `dist` by the build and bundled into the Android app, so the game stays offline.

| Folder | What | Format |
| --- | --- | --- |
| `people/<name>.<shot>.webp` | One person, one expression | 540×630, transparent, eyes at 40% of the height |
| `places/<scene>.webp` | Backdrops, one per `SceneKind` | 16:10 |
| `companies/<company id>.webp` | Each company's building, with the game's own sign on it | 1280×800 |
| `signs/<company id>.webp` | The same sign on its own, for the reception wall | transparent |

## People

Everyone is fictional. The portraits were generated with Z-Image-Turbo (Apache-2.0) from written descriptions that name no real person, then cut out, graded and lit to match. Don't replace them with photos of real people: these characters steal credit, face harassment complaints and turn up on a dating app, and stock-photo licences and personality rights don't cover that.

`src/game/comic/people.ts` lists which shots each group has. An interviewer's file name comes from their name: "Oliver D’Mello" is `oliver-dmello`.

## Buildings and city views

These are real photographs under free licences. Real signs were removed and the parody company's sign was added. Author, licence and source for each one are in `src/game/data/places.ts`, and the game shows them under "Photo credits and disclaimer" on the title screen. The licences require that, so update the entry when you replace a photo.
