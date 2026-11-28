# Verification — 16 November 2026

Version 1.1.0, updated English and Arabic welcome and child-profile experience.

- TypeScript: passed.
- Learning engine: 12 tests passed.
- Bilingual content: 4 tests passed, covering all 42 topics in both languages, comprehension answers, spelling targets and Arabic multiword previews.
- Expo web, iOS and Android bundle exports: passed on final source.
- Browser integration: passed on the final exported build at 390 × 844 and 1024 × 900.

Browser checks covered welcome-page parent guidance; required and duplicate nickname validation; age and avatar selection; forward/back navigation with retained form values; daily allowance, reading speed and reduced-motion preferences; profile review and creation; editing without losing learning history or drawings; English onboarding and starting check; a complete four-activity daily adventure; hints and attempts; persistence after reload; saved SVG drawing; parent-gate rejection and unlock; invalid backup rejection and valid restore; a separate Arabic sibling profile; Arabic story and spelling; language-specific progress; enforced daily allowance and parent access during a break. No page JavaScript errors were observed.

New UI screenshots: `welcome-english.png`, `welcome-arabic.png`, `profile-details.png`, `profile-preferences.png`, `profile-review.png`, `profile-review-arabic.png`, `profile-review-tablet.png`.

Learning screenshots: `english-today.png`, `arabic-story.png`, `arabic-spelling.png`, `arabic-parents.png`, `tablet-parents.png`.

The narration fallback was exercised using shared reading. This does not verify audible English or Arabic pronunciation on a physical device. No signed Android/iOS binary, store submission, educator approval or real-family pilot is included in these results.

The repeated “Offline learning • No ads • English + العربية” label and its Arabic equivalent were removed from the app interface and translation dictionary. Browser checks confirm the English label is absent from the welcome and child home screens.

## Settings and shared visual refresh

The Parents entry is now Settings / الإعدادات. The final build uses a shared forest-green, sage and warm-amber palette, consistent cards and controls, and four protected Settings sections: Profiles, Progress, Learning and Data.

Rechecked successfully: TypeScript, 16 learning/content tests, web/Android/iOS bundle exports and the complete final-build browser journey. The browser checks additionally verified persisted switches, atomic profile/interface language changes, report totals across all activity types, report-language isolation, Settings time exclusion, close/relock behavior, background relocking, deletion cancellation, deleting only the chosen profile, and reassessment without losing practice records. Pages reset to the top when navigation or an activity changes. No page JavaScript errors occurred.

Current Settings previews: `settings-learning-english.png`, `settings-progress-english.png`, `arabic-settings.png`, `tablet-settings.png`. Older screenshots with “parents” in their filenames are historical previews.

## Break page removed

The full-screen daily-time break page has been removed in both languages. The selected time is now a non-blocking daily learning goal; foreground time continues to be recorded after it is reached. TypeScript, learning/content tests, web export and the browser integration checks passed. The regression check restored a child already over the goal, opened a story successfully and entered Settings without a break overlay.

## Confirmed bilingual vocabulary direction

Audience: children aged 4–7 building vocabulary in both English and Arabic. The welcome page now states the purpose explicitly, using the blue/teal/coral identity. New setup targets ages 4–7 while older age-eight profiles remain compatible.

17 learning/content tests and the final web browser journey passed. The added checks verified that Apple and تفاح request en-US and ar-SA speech respectively, listening to those names does not add recognition evidence, and completing the same spelling activity in English and Arabic produces separate records without changing the default profile or interface language. The speech assertions use a browser speech stub and do not establish audible pronunciation quality.

New previews: `welcome-english.png`, `bilingual-word-pair.png`, `bilingual-practice.png`. The home page counts distinct first-try recognition answers separately by language; the counts do not claim mastery.

## Arabic audio repair

Arabic speech previously depended on an installed Arabic device/browser voice. The app now bundles 42 Arabic word clips and 42 Arabic story clips, played through Expo Audio. Story text was sent to the generation provider only after explicit user approval. Provider metadata and file hashes are in `assets/audio/ar/manifest.json`.

Final checks passed: TypeScript; 28 learning/content/narration/asset tests; web, Android and iOS bundle exports; full browser integration; and the dedicated real-audio regression. The browser decoded all 84 MP3 files to nonzero samples and played words and stories with zero installed voices and external network requests blocked. Error/retry, stop/replay, playback-rate preferences, cancellation and completion credit were checked. A stopped or failed clip does not count as completed listening.

The earlier speech-routing stub alone did not establish Arabic playback. These checks exercise real MP3 decoding and HTML media playback. Physical-device output and native Arabic pronunciation review remain unverified. Microphone and background-playback permissions are disabled.

## Web development style error repaired

The pasted error was React Native Web rejecting the native `direction` property in three shared styles (root, overlay and switch). Those styles now select web `writingDirection` or native Yoga `direction` by platform.

TypeScript and the production web export passed. The full browser integration journey also passed against a live Expo development server, with console errors captured in addition to page exceptions. Both English and Arabic screens, Settings, switch behavior and real bundled Arabic playback were exercised with no browser console errors or page exceptions. The static development export alone requires Metro's development connections, so live Metro was used for the final check.

## 18 November 2026: journeys, recall and colour

TypeScript and all 42 unit/backend/content/narration/asset tests passed. The dedicated journey browser checks passed against a live Expo development server, with no page exceptions or browser console errors. Both full English and Arabic Animal Friends paths were completed with actual bundled audio and zero installed speech voices. Checks covered locked steps, target-free listening prompts, picture phrase choices, persisted language-specific progress, no same-day recall eligibility, delayed emoji checks, supported versus independent recall reporting, and readiness changes adding spelling without losing completed work. Phone (390 × 844) and tablet (1024 × 900) screenshots were reviewed.

The real-audio browser test decoded all 150 MP3 clips with nonzero samples, and passed Arabic retry, stop/replay and story-completion checks with external requests blocked. Native device pronunciation, physical-device output, educator review and family pilot results remain unverified.

New previews: `journeys-mobile.png`, `journeys-tablet.png`, `listening-challenge.png`, `arabic-phrase.png`, `journey-completed.png`, `memory-check.png`, `recall-report.png`. Earlier sections document historical builds; current goals remain non-blocking, and no answer-revealing hint controls are present.

Final source exported successfully for web, iOS and Android using separate platform commands. The complete existing browser regression also passed on the final web export, including Settings, drawings, profiles, stories, backup/restore and bilingual pronunciation. The preview server now answers browser favicon requests with HTTP 204 so missing favicons do not create false console failures.

The final exported web build also passed the complete journey regression with zero console errors. All 24 picture-first Animal Friends steps (12 per language), recall reporting, readiness upgrade, and phone/tablet layouts passed.

## Level-based Practise content

TypeScript, web export and all 45 unit/backend/content/narration tests passed. The full browser regression passed with manual level selection, English sequence/reasoning questions, four-choice descriptive recognition without a noun/audio answer, phrase ordering from bundled audio, advanced spelling without an image, listening follow-up questions and supported-reading markers, Arabic reasoning, report totals and saved event difficulty. Real-audio regression also passed for all 150 clips. Harder story content covers 12 topics in both languages; educator/native-speaker review remains outstanding. Screenshots: `level-2-story.png`, `level-3-story.png`, `level-3-clue.png`, `level-3-arabic-story.png`.

## 19 November 2026: six interactive bilingual stories

Final checks passed: TypeScript; all 50 unit/backend/content/narration tests; web, Android and iOS exports; the complete existing app browser regression; all six interactive stories in English and Arabic; and real MP3 decoding for all 342 clips.

The story browser playthrough completed both ending branches for all six stories, checked 2/3/4 answer choices at the three levels, used real English/Arabic scene and question audio with zero installed voices and external requests blocked, verified language changes stop narration, tested incomplete-question and branch gates, wrong-answer retry and attempt counts, supported reading, retelling in the wrong order and retry, persistence after reload, separate language completion, explicit replay, and access from Practise. Phone/tablet layouts were checked and no browser console errors or page exceptions occurred. The test preview server supports byte ranges so long MP3 playback can be sought reliably.

Previews: `interactive-library.png`, `interactive-english-scene.png`, `interactive-arabic-choice.png`, `interactive-arabic-retell.png`, `interactive-completed.png`, `interactive-tablet.png`.

The six stories have 24 narrated scene variants across both endings, in two languages, and 144 localized question prompts; all 192 resulting audio clips have provenance and hashes in `assets/audio/interactive/manifest.json`. Physical-device output, educator review and native-speaker content/pronunciation review remain unverified. No signed store binary or educational-effectiveness claim is included.

## Interactive story section removed

The six-story banner, cards, reader and associated narration were removed from Explore and Practise at the user’s request. Word stories, English/Arabic narration and graded practice remain. TypeScript, web export, all 45 current tests and the full bilingual browser regression passed. Older saved interactive progress remains backup-compatible; earlier sections describe historical builds.

## 28 November 2026 — phone and release review

- TypeScript and all 46 automated tests passed. Backend coverage includes bilingual catalog and health responses, profile and activity persistence, artwork storage, same-origin backup access and malformed URL handling. A browser check against the real local backend verified save and restore review, persistence to disk and feedback after a failed request.
- Chromium smoke tests passed at 320 × 844 and 390 × 844, with tablet checks at 1024 × 900. The captured states had no document-level horizontal overflow or visible image decode errors. Coverage includes onboarding, daily activities, the bilingual library, practice, home and classroom activities, drawing, and protected Settings. All 61 lesson image files decoded.
- Browser audio tests decoded 150 MP3 clips and exercised Arabic playback, retry and completion without installed voices.
- Expo exports succeeded for web, Android and iOS. The generated 1024 × 1024 app icon is configured in Expo, with a 512 × 512 Play listing asset.
- Physical Android and iPhone testing, production signing, and both store submissions remain pending. EAS is signed in and this workspace has no linked EAS project.
