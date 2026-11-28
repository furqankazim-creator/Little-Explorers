import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADED_CONTENT, GRADED_ITEMS, gradedQuestion, wordClue, eligibleWords } from '../src/practiceContent.ts';
test('12 topics have distinct bilingual sequence and reasoning questions',()=>{
 assert.equal(GRADED_ITEMS.length,12);
 for(const id of GRADED_ITEMS)for(const lang of ['en','ar']){
  assert.equal(gradedQuestion(id,lang,1),undefined);
  const sequence=gradedQuestion(id,lang,2),reason=gradedQuestion(id,lang,3);
  assert.notEqual(sequence.question,reason.question);
  assert.equal(sequence.answers.length,3);assert.equal(reason.answers.length,4);
  for(const question of [sequence,reason]){assert.equal(new Set(question.answers).size,question.answers.length);assert.ok(question.question.length>8);if(lang==='ar')for(const text of [question.question,...question.answers,wordClue(id,lang)])assert.match(text,/[\u0600-\u06ff]/);}
 }
 assert.equal(gradedQuestion('Unknown','en',3),undefined);
});
test('harder spelling pools require longer words with a safe fallback',()=>{
 const words=['Cat','Apple','Rabbit','Elephant','Strawberry'];const spelling=id=>id.toUpperCase();
 assert.deepEqual(eligibleWords(words,'en',1,spelling),['Cat','Apple']);
 assert.deepEqual(eligibleWords(words,'en',2,spelling),['Apple','Rabbit','Elephant']);
 assert.deepEqual(eligibleWords(words,'en',3,spelling),['Elephant','Strawberry']);
 assert.deepEqual(eligibleWords(['Cat'],'en',3,spelling),['Cat']);
});
test('clues do not write the answer noun or insert answer placeholders',()=>{
 for(const id of GRADED_ITEMS){assert.ok(!wordClue(id,'en').toLowerCase().includes(id.toLowerCase()));for(const field of ['clue','sequence','reasoning'])assert.ok(GRADED_CONTENT[id][field].every(text=>!text.includes('___')));}
});
