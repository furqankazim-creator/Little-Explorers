import test from 'node:test';
import assert from 'node:assert/strict';
import { addEvent, completedTask, createProfile, dailyPlan, emptyFamily, localDate, parseFamily, report, reviewItems, skillLevel } from '../src/learning.ts';
const now = new Date('2026-11-14T12:00:00').getTime();
const names = ['Cat', 'Dog', 'Apple', 'Elephant', 'Watermelon'];
function event(overrides = {}) {
  return { id: `event-${Math.random()}`, at: now, date: localDate(now), item: 'Cat', language: 'en', skill: 'recognition', correct: true, attempts: 1, hints: 0, level: 1, source: 'practice', ...overrides };
}
function family(p) { return { ...emptyFamily(), activeId: p.id, profiles: [p] }; }
test('child records are isolated, with independent language starting levels', () => {
  const a = createProfile('Noor', 5, 'en', 'vocabulary');
  const b = createProfile('ليلى', 6, 'ar', 'reading');
  const updated = addEvent(a, event());
  assert.equal(updated.stars, 1); assert.equal(b.stars, 0);
  assert.equal(report(updated, 'recognition', 'en', 0).independent, 1);
  assert.equal(report(updated, 'recognition', 'ar', 0).total, 0);
});
test('same activity cannot award repeated daily stars, including across source changes', () => {
  let p = createProfile('Noor', 5, 'en', 'vocabulary');
  const e = event(); p = addEvent(p, e); p = addEvent(p, e);
  p = addEvent(p, event({ source: 'adventure' }));
  assert.equal(p.events.length, 2); assert.equal(p.stars, 1);
  p = addEvent(p, event({ language: 'ar' })); assert.equal(p.stars, 2);
});
test('placement and incorrect answers do not award stars', () => {
  let p = createProfile('Noor', 5, 'en', 'vocabulary');
  p = addEvent(p, event({ source: 'placement' })); p = addEvent(p, event({ correct: false }));
  assert.equal(p.stars, 0); assert.equal(report(p, 'recognition', 'en', 0).total, 1);
  p = addEvent(p, event()); assert.equal(p.stars, 1);
});
test('reports distinguish first-try independent, supported and unfinished activities', () => {
  const p = createProfile('Noor', 5, 'en', 'vocabulary');
  p.events = [event(), event({ hints: 1 }), event({ attempts: 2 }), event({ correct: false }), event({ at: now - 8 * 86400000 })];
  assert.deepEqual(report(p, 'recognition', 'en', now - 7 * 86400000), { total: 4, independent: 1, supported: 2, unfinished: 1 });
});
test('difficulty responds to evidence in the same language', () => {
  const p = createProfile('Noor', 5, 'en', 'vocabulary');
  p.events = Array.from({ length: 6 }, () => event());
  assert.equal(skillLevel(p, 'recognition'), 2);
  assert.equal(skillLevel(p, 'recognition', 'ar'), 1);
  p.startingLevel.en = 3; p.events = Array.from({ length: 6 }, () => event({ hints: 1 }));
  assert.equal(skillLevel(p, 'recognition'), 2);
});
test('review intervals distinguish supported from successful independent work', () => {
  const p = createProfile('Noor', 5, 'en', 'vocabulary');
  p.events = [event({ hints: 1, at: now - 2 * 86400000 }), event({ item: 'Dog', at: now - 2 * 86400000 })];
  assert.deepEqual(reviewItems(p, 'en', now), ['Cat']);
  assert.deepEqual(reviewItems(p, 'ar', now), []);
  assert.deepEqual(reviewItems(p, 'en', now + 2 * 86400000), ['Cat', 'Dog']);
});
test('today’s plan stays stable as tasks are completed', () => {
  let p = createProfile('Noor', 5, 'en', 'reading');
  const before = dailyPlan(p, names, localDate(now));
  for (const task of before) p = addEvent(p, event({ source: 'adventure', skill: task.skill, item: task.item, taskId: task.id }));
  assert.deepEqual(dailyPlan(p, names, localDate(now)), before);
  assert.ok(before.every(t => completedTask(p, t.id)));
});
test('daily task identity separates languages, days and changed goals', () => {
  const p = createProfile('Noor', 5, 'en', 'reading');
  const first = dailyPlan(p, names, localDate(now));
  p.language = 'ar'; const arabic = dailyPlan(p, names, localDate(now));
  assert.ok(arabic.every(t => !first.some(f => f.id === t.id)));
  p.language = 'en'; p.goal = 'vocabulary';
  assert.ok(dailyPlan(p, names, localDate(now)).every(t => !first.some(f => f.id === t.id)));
  assert.ok(dailyPlan(p, names, '2026-11-15').every(t => !first.some(f => f.id === t.id)));
});
test('manual backup round-trips progress, session settings and artwork', () => {
  const p = addEvent(createProfile('نور', 5, 'ar', 'reading'), event({ language: 'ar' }));
  p.artworks = [{ id: 'art', at: now, item: 'Apple', strokes: [{ d: 'M 0 0 L 1.5 2.5', color: '#7044DC', width: 6 }] }];
  p.dailySeconds[localDate(now)] = 22.5;
  const f = family(p); assert.deepEqual(parseFamily(JSON.stringify(f)), f);
});
test('malformed and corrupt backups are rejected before restoring', () => {
  const p = createProfile('Noor', 5, 'en', 'vocabulary'); const f = family(p);
  for (const change of [v => v.version = 3, v => v.activeId = 'missing', v => v.profiles.push(v.profiles[0]), v => v.profiles[0].limitMinutes = -1, v => v.profiles[0].startingLevel.ar = 99, v => v.profiles[0].dailySeconds['bad-date'] = 4, v => v.profiles[0].events.push(event({ hints: -1 }))]) {
    const bad = structuredClone(f); change(bad); assert.throws(() => parseFamily(JSON.stringify(bad)));
  }
  assert.throws(() => parseFamily('{bad')); assert.throws(() => parseFamily('x'.repeat(8000001)));
});
test('unsafe SVG path strings cannot enter through restored artwork', () => {
  const p = createProfile('Noor', 5, 'en', 'vocabulary');
  p.artworks = [{ id: 'art', at: now, item: 'Apple', strokes: [{ d: '<script>alert(1)</script>', color: '#7044DC', width: 6 }] }];
  assert.throws(() => parseFamily(JSON.stringify(family(p))));
});
test('longer review intervals require independent practice on distinct days', () => {
  const p = createProfile('Noor', 5, 'en', 'vocabulary');
  const at = now - 4 * 86400000;
  p.events = Array.from({ length: 3 }, () => event({ at, date: localDate(at) }));
  assert.deepEqual(reviewItems(p, 'en', now), ['Cat']);
  p.events = [0,1,2].map(offset => event({ at: at - offset * 86400000, date: localDate(at - offset * 86400000) })).reverse();
  assert.deepEqual(reviewItems(p, 'en', now), []);
});

test('vocabulary evidence separates languages, counts unique recognition and excludes participation-only work', async () => {
  const { vocabularyEvidence } = await import('../src/learning.ts');
  const p = createProfile('Noor', 5, 'en', 'vocabulary');
  p.events = [event(), event(), event({ item: 'Dog', hints: 1 }), event({ item: 'Apple', attempts: 2 }), event({ item: 'Egg', correct: false }), event({ item: 'Rice', skill: 'listening' }), event({ item: 'Corn', skill: 'creativity' }), event({ item: 'Milk', source: 'placement' }), event({ item: 'Lion', language: 'ar' })];
  assert.deepEqual(vocabularyEvidence(p, 'en'), { practised: 5, recognized: 1 });
  assert.deepEqual(vocabularyEvidence(p, 'ar'), { practised: 1, recognized: 1 });
});
