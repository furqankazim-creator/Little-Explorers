import test from 'node:test';
import assert from 'node:assert/strict';
import { createProfile, addEvent, emptyFamily, parseFamily, dailyPlan, localDate, recallTasks, recallReport, vocabularyEvidence } from '../src/learning.ts';
import { JOURNEYS, PHRASES, journeyPlan, journeyProgress, learningStyle } from '../src/curriculum.ts';
const now=new Date('2026-11-18T12:00:00').getTime();
function event(overrides={}){return {id:`event-${Math.random()}`,date:localDate(now),at:now,item:'Cat',language:'en',skill:'sound',correct:true,hints:0,attempts:1,level:1,source:'practice',...overrides};}
function study(p,overrides={}){const e=event({id:'study',date:localDate(now-2*86400000),at:now-2*86400000,...overrides});p.events.push(e);return e;}
test('three journeys contain twelve distinct words with short phrases in both languages',()=>{
 assert.equal(JOURNEYS.length,3);const ids=new Set(JOURNEYS.flatMap(j=>j.words));assert.equal(ids.size,12);
 for(const id of ids){const p=PHRASES[id];assert.ok(p);for(const lang of ['en','ar']){assert.ok(p.text[lang].length<100);assert.match(p.gap[lang],/___/);}assert.match(p.text.ar,/[\u0600-\u06ff]/);}
});
test('picture readiness omits spelling; letter readiness adds it without duplicating completed phases',()=>{
 const p=createProfile('Noor',4,'en','vocabulary');assert.equal(learningStyle(p),'pictures');
 const pictures=journeyPlan(JOURNEYS[0],p,'en');assert.equal(pictures.length,12);assert.ok(!pictures.some(t=>t.skill==='spelling'));
 const task=pictures[0];p.events.push(event({source:'journey',skill:task.skill,taskId:task.id,journeyId:task.journeyId,variant:task.variant}));
 p.learningStyle='letters';const letters=journeyPlan(JOURNEYS[0],p,'en');assert.equal(letters.length,16);assert.equal(journeyProgress(JOURNEYS[0],p,'en').done,1);
 assert.equal(journeyProgress(JOURNEYS[0],p,'ar').done,0);
});
test('journey completion persists and stays separate for each child and language',()=>{
 let p=createProfile('Noor',5,'en','vocabulary');for(const t of journeyPlan(JOURNEYS[0],p,'en'))p=addEvent(p,event({item:t.item,skill:t.skill,taskId:t.id,source:'journey',journeyId:t.journeyId,variant:t.variant}));
 const f={...emptyFamily(),activeId:p.id,profiles:[p]};const restored=parseFamily(JSON.stringify(f)).profiles[0];
 assert.equal(journeyProgress(JOURNEYS[0],restored,'en').done,12);assert.equal(journeyProgress(JOURNEYS[0],restored,'en').next,undefined);
 assert.equal(journeyProgress(JOURNEYS[0],restored,'ar').done,0);assert.equal(journeyProgress(JOURNEYS[0],createProfile('Lina',5,'en','vocabulary'),'en').done,0);
});
test('new daily plans respect the selected readiness; old backups keep their old task order',()=>{
 const p=createProfile('Noor',4,'en','vocabulary');assert.ok(!dailyPlan(p,['Cat','Dog']).some(t=>t.skill==='spelling'));assert.ok(dailyPlan(p,['Cat','Dog']).some(t=>t.skill==='sound'));
 p.learningStyle='letters';assert.ok(dailyPlan(p,['Cat','Dog']).some(t=>t.skill==='spelling'));
 delete p.learningStyle;assert.deepEqual(dailyPlan(p,['Cat','Dog']).map(t=>t.skill),['listening','recognition','spelling','comprehension']);
});
test('memory checks require a prior correct answer, a different day and at least 24 hours',()=>{
 const p=createProfile('Noor',5,'en','vocabulary');study(p,{at:now-3600000,date:localDate(now)});assert.equal(recallTasks(p,'en',now).length,0);
 p.events=[];study(p,{correct:false});assert.equal(recallTasks(p,'en',now).length,0);
 p.events=[];study(p);const tasks=recallTasks(p,'en',now);assert.equal(tasks.length,1);assert.equal(tasks[0].variant,'recall');assert.equal(tasks[0].reviewOf,'study');assert.equal(recallTasks(p,'ar',now).length,0);
});
test('memory reports reject immediate, unlinked and wrong-language checks',()=>{
 const p=createProfile('Noor',5,'en','vocabulary');study(p);
 p.events.push(event({skill:'recall',reviewOf:'study',attempts:1}));assert.equal(recallReport(p,'en',now).remembered,1);
 p.events.push(event({item:'Dog',skill:'recall',reviewOf:'study'}));assert.equal(recallReport(p,'en',now).checked,1);
 assert.equal(recallReport(p,'ar',now).checked,0);
 p.events=[event({id:'study',at:now-1000}),event({skill:'recall',reviewOf:'study'})];assert.equal(recallReport(p,'en',now).checked,0);
});
test('a supported or incorrect delayed check suggests more practice, not remembered mastery',()=>{
 const p=createProfile('Noor',5,'en','vocabulary');study(p);p.events.push(event({skill:'recall',reviewOf:'study',correct:true,attempts:2}));
 const r=recallReport(p,'en',now);assert.equal(r.checked,1);assert.equal(r.remembered,0);assert.deepEqual(r.needsPractice,['Cat']);assert.equal(r.due,0);
 assert.equal(recallTasks(p,'en',now+86400001).length,1);
});
test('independent recall waits three days before another check and cannot inflate same-day counts',()=>{
 const p=createProfile('Noor',5,'en','vocabulary');study(p);p.events.push(event({id:'recall-1',skill:'recall',reviewOf:'study'}));
 assert.equal(recallTasks(p,'en',now+86400001).length,0);assert.equal(recallTasks(p,'en',now+3*86400000+1).length,1);assert.equal(recallReport(p,'en',now).remembered,1);
});
test('audio recognition counts as recognition but phrase/listening participation does not',()=>{
 const p=createProfile('Noor',5,'en','vocabulary');p.events=[event(),event({item:'Dog',skill:'phrase'}),event({item:'Egg',skill:'listening'})];assert.equal(vocabularyEvidence(p,'en').recognized,1);
});
test('old backups remain readable; invalid readiness or recall metadata is rejected',()=>{
 const p=createProfile('Noor',5,'en','vocabulary');delete p.learningStyle;const f={...emptyFamily(),activeId:p.id,profiles:[p]};assert.equal(parseFamily(JSON.stringify(f)).profiles[0].name,'Noor');
 p.learningStyle='bad';assert.throws(()=>parseFamily(JSON.stringify(f)));p.learningStyle='pictures';p.events=[event({skill:'recall',reviewOf:55})];assert.throws(()=>parseFamily(JSON.stringify(f)));
});
test('skipping a memory check without answering does not postpone review or count as recall evidence',()=>{
 const p=createProfile('Noor',5,'en','vocabulary');study(p);p.events.push(event({skill:'recall',correct:false,attempts:0,reviewOf:'study'}));assert.equal(recallTasks(p,'en',now).length,1);assert.equal(recallReport(p,'en',now).checked,0);
});
