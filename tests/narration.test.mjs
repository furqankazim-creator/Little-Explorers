import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseVoice, Narrator } from '../src/narration.ts';
function fixture({ audio = 7, voices = [] } = {}) {
  const clips = [], spoken = [], failures = [], states = []; let completed = 0, voiceQueries = 0;
  const narrator = new Narrator({ getAudio: (_text, lang) => lang === 'ar' ? audio : undefined,
    createClip: source => {
      const clip = { source, playbackRate: 1, shouldCorrectPitch: false, removed: false, paused: false, played: false, callback: null,
        play() { this.played = true; }, pause() { this.paused = true; }, remove() { this.removed = true; },
        addListener(_event, callback) { this.callback = callback; return { remove() {} }; }, emit(status) { this.callback?.({ playing: false, didJustFinish: false, ...status }); },
      }; clips.push(clip); return clip;
    }, speech: { voices: async () => { voiceQueries++; return voices; }, stop: async () => {}, speak: (text, options) => spoken.push({ text, options }) } });
  const request = { language: 'ar', rate: 0.8, onState: (active,text) => states.push([active,text]), onDone: () => completed++, onError: reason => failures.push(reason) };
  return { narrator, request, clips, spoken, failures, states, completed: () => completed, queries: () => voiceQueries };
}
const flush = () => new Promise(resolve => setImmediate(resolve));
test('bundled Arabic plays immediately with no device voice and finishes only once', () => {
  const f = fixture(); f.narrator.speak('تفاح', f.request);
  assert.equal(f.clips[0].source,7); assert.equal(f.clips[0].played,true); assert.equal(f.queries(),0); assert.equal(f.completed(),0);
  f.clips[0].emit({ playing:true }); assert.equal(f.completed(),0);
  f.clips[0].emit({ didJustFinish:true }); f.clips[0].emit({ didJustFinish:true });
  assert.equal(f.completed(),1); assert.equal(f.clips[0].removed,true); assert.deepEqual(f.failures,[]);
});
test('stop cancels audio and stale completion cannot award listening credit', () => {
  const f=fixture(); f.narrator.speak('تفاح',f.request); f.narrator.stop(); f.clips[0].emit({ didJustFinish:true });
  assert.equal(f.clips[0].paused,true); assert.equal(f.clips[0].removed,true); assert.equal(f.completed(),0);
});
test('replaying creates a fresh clip and respects parent playback speed', () => {
  const f=fixture(); f.narrator.speak('تفاح',{...f.request,rate:0.65}); const first=f.clips[0];
  assert.equal(first.playbackRate,0.65/0.8); assert.equal(first.shouldCorrectPitch,true);
  f.narrator.speak('تفاح',f.request); first.emit({ didJustFinish:true }); assert.equal(f.completed(),0);
  f.clips[1].emit({ didJustFinish:true }); assert.equal(f.completed(),1);
});
test('playback failures clear state and never count as completion', () => {
  const f=fixture(); f.narrator.speak('تفاح',f.request); f.clips[0].emit({error:'not supported'});
  assert.deepEqual(f.failures,['audio']); assert.equal(f.completed(),0); assert.deepEqual(f.states.at(-1),[false,'']);
});
test('audio that never starts reports failure instead of remaining stuck', t => {
  t.mock.timers.enable({apis:['setTimeout']}); const f=fixture(); f.narrator.speak('تفاح',f.request); t.mock.timers.tick(8001);
  assert.deepEqual(f.failures,['audio']); assert.equal(f.clips[0].removed,true); assert.equal(f.completed(),0);
});
test('voice selection accepts Arabic regional variants and never selects English for Arabic', () => {
  const voices=[{identifier:'English',language:'en-US'},{identifier:'Egypt',language:'ar_EG'},{identifier:'Saudi',language:'ar-SA'}];
  assert.equal(chooseVoice(voices,'ar').identifier,'Saudi'); assert.equal(chooseVoice(voices.slice(0,2),'ar').identifier,'Egypt'); assert.equal(chooseVoice(voices.slice(0,1),'ar'),undefined);
});
test('unknown Arabic text with no installed Arabic voice is explained, not silently completed', async () => {
  const failures=[], calls=[]; let completed=0;
  const n=new Narrator({getAudio:()=>undefined,createClip:()=>{throw new Error('unexpected')},speech:{voices:async()=>[{identifier:'English',language:'en-US'}],stop:async()=>{},speak:()=>calls.push(1)}});
  n.speak('نص جديد',{language:'ar',rate:0.8,onState:()=>{},onDone:()=>completed++,onError:reason=>failures.push(reason)}); await flush();
  assert.deepEqual(failures,['voice']); assert.deepEqual(calls,[]); assert.equal(completed,0);
});
test('device speech explicitly selects the installed matching voice and requires a start event', async () => {
  const f=fixture({voices:[{identifier:'EnglishVoice',language:'en-GB'}]}); f.narrator.speak('Apple',{...f.request,language:'en'});await flush();
  assert.equal(f.spoken[0].options.voice,'EnglishVoice'); assert.equal(f.spoken[0].options.language,'en-GB');
  f.spoken[0].options.onDone();assert.equal(f.completed(),0);assert.deepEqual(f.failures,['voice']);
});
test('stopping during device voice loading prevents delayed speech', async () => {
  let resolve;const calls=[];const n=new Narrator({getAudio:()=>undefined,createClip:()=>{throw new Error('unexpected')},speech:{voices:()=>new Promise(r=>resolve=r),stop:async()=>{},speak:()=>calls.push(1)}});
  n.speak('Apple',{language:'en',rate:0.8,onState:()=>{},onError:()=>{}});n.stop();resolve([{identifier:'English',language:'en-US'}]);await flush();assert.deepEqual(calls,[]);
});
