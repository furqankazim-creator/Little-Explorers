# Little Explorers · المستكشفون الصغار

An English–Arabic React Native + Expo vocabulary app for children aged 4–7, with a local family workspace and guided daily practice. Version 1.1.0.

## Run

```sh
npm install
npm start
```

Use a compatible Expo Go app, Android emulator, or iOS simulator. `npm run web` opens the browser preview.

## Included

- Clear purpose: everyday English and Arabic vocabulary for ages 4–7. Paired names and separate pronunciation buttons connect both languages to the same picture.
- Story windows include English/Arabic choices for the story, description, facts and narration. Switching stops current playback; word practice uses the selected story language without changing the profile language.
- After completing an activity, practise the same word in the other language. The activity changes language without changing the profile default; progress remains separate.
- Distinct first-try word-recognition counts for English and Arabic. Listening to a word pair does not automatically count as recognizing it.
- A protected Settings area organized into Profiles, Progress, Learning and Data, with working switches, language changes applied together to the profile and interface, and explicit restore/deletion review. Closing Settings returns to learning; backgrounding relocks it.
- Listen-and-choose challenges play a word before enabling picture choices. Picture-first children practise phrases through listening and images; words-and-letters mode adds spelling.
- Delayed memory checks become available after at least 24 hours on a different day, using emoji rather than the original illustrations. Reports distinguish supported answers from independent first attempts.
- Shared blue, teal, coral and warm-white colors across navigation, learning, profiles, drawing and Settings (`src/theme.ts`).
- Illustrated welcome page with expandable parent guidance and a three-step child setup: details, learning preferences and review.
- Illustrated avatar selection, nickname validation, duplicate-name feedback, live profile preview, and setup controls for daily time, narration speed and reduced motion. Profile edits retain learning history and drawings.
- Simple Today page: a greeting, one daily activity card with a short instruction, progress, Start/Continue and a compact four-step preview. Profile details and learning reports live in Settings; themes and discovery content have dedicated tabs.
- English and Modern Standard Arabic interfaces, explicit right-to-left Arabic layouts, and language-specific narration. Arabic names and stories, all English word names, and 12 short phrases in each language use bundled MP3 audio. Device speech handles other text.
- All 42 illustrated discoveries in both languages: names, descriptions, facts, short stories, and story comprehension questions.
- Up to eight child profiles, with nickname, age, avatar, language, and learning goal. Each child has separate progress, drawings, settings, and time allowance.
- Optional three-question starting check per language, a gentle-start option, and parent level overrides. This is a starting suggestion, not an educational diagnosis.
- Four-part daily adventures, with stable task identities, saved completion, and a family activity away from the screen.
- Recognition, spelling, comprehension and listening practice. Arabic spelling supports joined word previews and letter tiles ordered from right to left, including multiword names.
- Three difficulty levels. Recent independent answers adjust recognition choice count, spelling distractors, and comprehension choices. Review scheduling uses prior practice evidence.
- Progress reports for the last seven days, separately for English and Arabic. Reports distinguish first-try answers without help, supported completions, and unfinished or skipped activities.
- Settings gate, sibling switching, daily foreground learning goal (5/10/15/20 minutes), narration speed and reduced-motion preferences.
- SVG drawing, eight pen colors, eraser, undo, clear and a saved portfolio (latest 30 drawings per child).
- Manual JSON backup and reviewed restore, schema validation, profile deletion, save-error feedback, and preservation of old app star totals.
- No account, advertising, analytics SDK or voice recording. An optional local backend can synchronize the family workspace when explicitly enabled. Native learning content, artwork and fonts are bundled. Bundled words, phrases and Arabic stories do not require installed voices. Other device speech depends on the device’s voices/service.

## Learning records

`src/learning.ts` contains the profile schema, reporting, review scheduling, daily plan and backup validation. Activity records include language, item, skill, difficulty, attempts, a support marker, result and source. The legacy `hints` field is retained for saved-data compatibility and supported shared reading. Learning activities no longer offer hint buttons or reveal answers before completion. Opening a story does not count as successful listening; narration must finish, or a grown-up can explicitly mark a shared reading as supported listening.

Stars reward participation and are separate from learning evidence. Repeating the same item and skill in the same language on the same day does not repeatedly award stars. Each profile retains its latest 10,000 activity records.

A daily plan uses the child's language, goal and previous-day history. Supported/unfinished work becomes due after one day; an independent success after three days; independent work across at least three separate days after seven days. These initial rules require educator and pilot validation.

Active time is counted in the foreground, including exploration and drawing. Parent settings, background time, the parent gate and profile forms do not count. The daily goal is per child and persists across app restarts. Reaching it does not block activities or open a break page; active time continues to be recorded. Parent access relocks after backgrounding. This in-app parent gate is not an authentication system or an operating-system device restriction.

## Checks

Requires Node 22.13+ for built-in TypeScript stripping in tests.

```sh
npm run typecheck
npm test
npm run export:web
npx expo export --platform all --output-dir /tmp/little-explorers-platform-check
```

Optional browser integration test: provide an installed `playwright-core` module and Chrome executable, after exporting the current web build. No browser testing dependency is added to the app.

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core CHROME_PATH=/usr/bin/google-chrome npm run test:browser
```

The browser test also checks Settings tabs, switches, language persistence, report totals, time exclusion, close/relock behavior, safe profile deletion and reassessment. The browser test serves `dist` temporarily on localhost and writes screenshots to `test-results/`. It checks the welcome screens, three-step setup, validation, preference saving, editing without losing progress, English onboarding and placement, an entire daily adventure, attempt tracking and absence of hint buttons, reload persistence, drawing, parent gates, backup validation and restore, an Arabic sibling, Arabic stories and spelling, non-blocking daily goals and tablet layout. Its browser storage is isolated from your normal preview.

## Verified in this workspace

- TypeScript check passed.
- 45 learning, curriculum, graded-content, backend, bilingual-content, narration and audio-asset tests passed.
- Web, Android and iOS JavaScript/Hermes bundle exports passed.
- The final exported web app passed the complete browser integration journey at phone and tablet sizes, with no page JavaScript errors.
- Screenshots are in `test-results/`. Native binaries and physical-device audio have not been tested.

## Release status

Implementation and automated preview verification are provided here. This is not a signed store release or proof of educational effectiveness. Read [CLIENT_BRIEF.md](CLIENT_BRIEF.md) for the pitch, demo flow, pilot and release work.

Physical Android/iOS device checks, downloaded Arabic/English voice checks, native speaker/early-years educator content review, store assets, privacy review for the target market, signing and store submission remain release tasks. Arabic stories are authored adaptations, not word-for-word translations; the comprehension question in each language follows that language's story. Arabic audio is synthetic narration generated from the fixed lesson content, not human studio narration. Provider and file hashes are recorded in `assets/audio/ar/manifest.json`.

Manual backups contain nicknames, learning history and drawings, and are not encrypted by the app. Keep them somewhere trusted. Restore replaces local family data only after explicit review and confirmation. Backups larger than 8 MB are rejected; large drawing portfolios may exceed that limit or device storage limits. Automatic cloud backup and cross-device synchronization are not implemented.

New profiles focus on ages 4–7; existing age-eight profiles remain editable and backup-compatible. Word pronunciation uses each word’s language independently of the interface language; Arabic clips play through Expo Audio. Pronunciation quality still needs physical-device and language-educator review.

Arabic playback regression: `PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core npm run test:audio-browser`. This decodes all 150 clips to nonzero audio samples and tests actual word/story playback, error/retry, stop/replay and completion with zero installed voices and external requests blocked. Only the local preview server supplies files. No microphone or background-playback permissions are enabled.

Optional development-time regeneration uses `scripts/audio-manifest.cjs` and `scripts/generate-arabic-audio.py` with `edge-tts`. Story generation requires explicit authorization to send fixed story text to the provider; the application never sends lesson text to this generation service at runtime.

Development style regression: run the browser checks against a live Expo server with `APP_URL=http://localhost:8081 PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core npm run test:browser`. The checks capture browser console errors as well as page exceptions. Shared view layout styles use `writingDirection` on web and `direction` on native, preserving explicit Arabic row order without React Native Web development warnings.


Vocabulary audio provenance is in `assets/audio/vocabulary/manifest.json`; generation scripts are `scripts/vocabulary-audio-manifest.cjs` and `scripts/generate-vocabulary-audio.py`. These clips are synthetic narration of short fixed words and phrases. Existing Arabic word/story provenance remains in its original manifest. No child data is sent by the app for narration.

The current app has four tabs: Today, Explore, Practise and Create. Journeys have been removed to simplify navigation. Existing learning records and backups remain compatible.

Practise uses an illustrated welcome panel and responsive game-card grid, with short bilingual instructions and whole-card tap targets. Spelling follows the child’s readiness setting; the memory card appears only when a review is due.

Practice questions use a distinct prompt panel, larger numbered picture choices, compact audio controls, colour feedback and quieter skip controls. Story questions use full-width answer rows; spelling uses coloured letter tiles. English and Arabic share the same question structure with language-specific text direction.

Practise offers For me (existing adaptive difficulty) and three manual levels. Starter uses short spelling words and two picture choices. Explorer adds descriptive word clues, longer spelling words, phrase gaps without a picture, and story-sequence questions. Thinker adds four-choice reasoning, spelling long words from audio with six extra tiles, and phrase-word ordering with distractors. Higher-level Story Time requires a follow-up answer; shared reading remains marked as supported. New sequence and reasoning questions cover 12 topics in each language (48 authored questions in total). Phrase narration uses the existing bundled clips. Selected game difficulty is recorded with each event; the selector applies to the current session, while saved history remains compatible.

The six-story interactive section was removed from Explore and Practise at the user’s request. Existing word stories, Arabic narration and level-based practice remain available. Previously saved interactive-story data is accepted when restoring old backups.


## Native store release

The EAS `production` profile is configured for signed store builds and increments the build number remotely. Link the client-owned Expo project before signing. The current Android package and iOS bundle identifier are both `com.littleexplorers.learn`.

```sh
eas build --platform all --profile production
```

Native releases save family data on the device. The optional Node server stores one family and binds to loopback by default. Keep it in a private local environment. The web app served by Node can use same-origin backup and restore.

Before submitting, test the signed builds on an Android phone and an iPhone, including Arabic layouts, narration and saved progress. The app icon is configured and the 512 × 512 Play listing icon is in `assets/google-play-icon.png`. Complete the store screenshots, privacy policy URL, children's audience and privacy declarations, and the listings in the client's store accounts. Check the generated Android target API and iOS build image against the current upload requirements. Use a Play test track and TestFlight to verify the signed builds, then submit for review and release through the stores.
