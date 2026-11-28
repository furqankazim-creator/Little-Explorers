import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { stripTypeScriptTypes } from 'node:module';
const source=file=>stripTypeScriptTypes(readFileSync(new URL(file,import.meta.url),'utf8')).replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
const {ITEMS}=new Function('require',source('../src/data.ts')+';return {ITEMS};')(()=>1);
const {lesson}=new Function('ITEMS',source('../src/content.ts')+';return {lesson};')(ITEMS);
const {ARABIC_AUDIO}=new Function('require',source('../src/arabicAudio.ts')+';return {ARABIC_AUDIO};')(path=>path);
const metadata=JSON.parse(readFileSync(new URL('../assets/audio/ar/manifest.json',import.meta.url),'utf8'));
test('all 42 Arabic names and stories have nonempty, matching bundled MP3 files',()=>{
  assert.equal(Object.keys(ARABIC_AUDIO).length,84);assert.equal(metadata.entries.length,84);
  for(const item of ITEMS) for(const text of [lesson(item.name,'ar').name,lesson(item.name,'ar').story]) {
    const path=ARABIC_AUDIO[text];assert.ok(path);const bytes=readFileSync(new URL(path,new URL('../src/arabicAudio.ts',import.meta.url)));
    assert.ok(bytes.length>1024);assert.ok(bytes.subarray(0,3).toString()==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224));
    const entry=metadata.entries.find(e=>e.text===text);assert.ok(entry);assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);
  }
});
test('audio playback config does not request a microphone or background playback',()=>{
  const config=JSON.parse(readFileSync(new URL('../app.json',import.meta.url),'utf8'));
  const audio=config.expo.plugins.find(p=>Array.isArray(p)&&p[0]==='expo-audio')[1];
  assert.equal(audio.microphonePermission,false);assert.equal(audio.recordAudioAndroid,false);assert.equal(audio.enableBackgroundPlayback,false);
});
test('all English word labels and twelve short phrases per language have matching bundled audio',()=>{
 const {PHRASES}=new Function(source('../src/curriculum.ts')+';return {PHRASES};')();
 const {VOCABULARY_AUDIO}=new Function('require',source('../src/vocabularyAudio.ts')+';return {VOCABULARY_AUDIO};')(path=>path);
 const manifest=JSON.parse(readFileSync(new URL('../assets/audio/vocabulary/manifest.json',import.meta.url),'utf8'));
 assert.equal(manifest.entries.length,66);
 for(const item of ITEMS)assert.ok(VOCABULARY_AUDIO[`en:${item.name}`]);
 for(const phrase of Object.values(PHRASES))for(const lang of ['en','ar'])assert.ok(VOCABULARY_AUDIO[`${lang}:${phrase.text[lang]}`]);
 for(const entry of manifest.entries){const bytes=readFileSync(new URL('../assets/audio/vocabulary/'+entry.file,import.meta.url));assert.ok(bytes.length>1024);assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);}
});
