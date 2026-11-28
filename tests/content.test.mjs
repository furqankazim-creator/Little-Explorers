import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
// Evaluate content without native image imports; only bundled image references are stubbed.
function source(file) {
  return stripTypeScriptTypes(readFileSync(new URL(file, import.meta.url), 'utf8')).replace(/^import .*;\s*$/gm, '').replace(/\bexport /g, '');
}
const { ITEMS } = new Function('require', source('../src/data.ts') + '; return {ITEMS};')(() => 1);
const { ARABIC, lesson, spellingTarget, spellingPreview } = new Function('ITEMS', source('../src/content.ts') + '; return {ARABIC,lesson,spellingTarget,spellingPreview};')(ITEMS);
const { translate } = new Function(source('../src/i18n.ts') + '; return {translate};')();
test('all 42 topics have complete English and Arabic lessons', () => {
  assert.equal(ITEMS.length, 42); assert.equal(Object.keys(ARABIC).length, 42);
  for (const item of ITEMS) for (const lang of ['en', 'ar']) {
    const l = lesson(item.name, lang);
    assert.equal(l.id, item.name); assert.ok(l.name && l.story && l.question && l.about);
    assert.equal(l.facts.length, 3); assert.equal(l.answers.length, 3); assert.equal(new Set(l.answers).size, 3);
    assert.ok(spellingTarget(item.name, lang).length > 0);
    if (lang === 'ar') for (const text of [l.name,l.tag,l.about,l.story,l.question,...l.answers,...l.facts.map(f=>f[1])]) assert.match(text, /[\u0600-\u06ff]/);
  }
});
test('Arabic multiword spelling removes spaces and keeps letter order', () => {
  assert.equal(spellingTarget('Zebra', 'ar'), 'حماروحشي');
  assert.equal(spellingTarget('Yogurt', 'ar'), 'لبنزبادي');
  assert.equal(spellingTarget('Apple', 'en'), 'APPLE');
});
test('key user flows have translated labels in both languages', () => {
  for (const key of ['setup','save','adventure','settingsTitle','recognition','spelling','comprehension','backup','sessionLimit','privacy']) {
    assert.ok(translate('en',key)); assert.match(translate('ar',key), /[\u0600-\u06ff]/);
  }
});

test('Arabic word preview restores spaces between words', () => {
  assert.equal(spellingPreview('Zebra', 'ar', 'حماروحشي'), 'حمار وحشي');
  assert.equal(spellingPreview('Zebra', 'ar', 'حماروح'), 'حمار وح');
  assert.equal(spellingPreview('Yogurt', 'ar', 'لبنزبادي'), 'لبن زبادي');
});
