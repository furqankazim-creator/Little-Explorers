const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=path.resolve(__dirname,'..'),dist=path.resolve(process.env.APP_DIST || path.join(root,'dist'));
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);}
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url.split('?')[0]==='/favicon.ico'){res.writeHead(204);return res.end();}const file=path.resolve(dist,'.'+decodeURIComponent(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]));if(!file.startsWith(dist+path.sep)){res.statusCode=403;return res.end();}try{const bytes=fs.readFileSync(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.jpg':'image/jpeg','.ttf':'font/ttf','.mp3':'audio/mpeg'})[path.extname(file)]||'application/octet-stream');res.end(bytes);}catch{res.statusCode=404;res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{
  window.__audioElements=[];window.__deviceSpeech=[];
  window.speechSynthesis.getVoices=()=>[];
  window.speechSynthesis.speak=u=>{window.__deviceSpeech.push({text:u.text,language:u.lang});};
  const pause=HTMLMediaElement.prototype.pause;HTMLMediaElement.prototype.pause=function(){if(this.ended)this.__finished=true;return pause.call(this);};
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){if(!window.__audioElements.includes(this))window.__audioElements.push(this);return play.call(this);};
 });
 await page.route('**/*',route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());
 const key='little-explorers-family-v2',read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const playing=()=>page.waitForFunction(()=>{const a=window.__audioElements.at(-1);return a && a.currentTime>0.05&&!a.paused&&a.duration>0});
 const ended=()=>page.waitForFunction(()=>(window.__audioElements.at(-1)?.ended || window.__audioElements.at(-1)?.__finished));
 try{
  await page.goto(`http://127.0.0.1:${server.address().port}`);await page.getByTestId('setup').click();await page.getByTestId('nickname').fill('Audio check');await page.getByTestId('profile-next').click();await page.getByTestId('profile-next').click();await page.getByTestId('profile-save').click();
  // Decode every bundled clip: actual MP3 data must contain audible, nonzero samples.
  const audio=files(dist).filter(f=>f.endsWith('.mp3')).map(f=>'/'+path.relative(dist,f).split(path.sep).join('/'));assert.equal(audio.length,150);
  const metrics=await page.evaluate(async urls=>{const ctx=new AudioContext();const result=[];for(let offset=0;offset<urls.length;offset+=4){result.push(...await Promise.all(urls.slice(offset,offset+4).map(async url=>{const response=await fetch(url);if(!response.ok)throw Error(url);const b=await ctx.decodeAudioData(await response.arrayBuffer());const data=b.getChannelData(0);let peak=0;for(let i=0;i<data.length;i+=8)peak=Math.max(peak,Math.abs(data[i]));return {url,duration:b.duration,peak};})));}await ctx.close();return result;},audio);
  assert.ok(metrics.every(m=>m.duration>0.25&&m.duration<120&&m.peak>0.001));
  await page.getByRole('tab',{name:/Explore/}).click();await page.getByTestId('library-search').fill('Apple');await page.getByRole('button',{name:'Apple. Open story',exact:true}).click();
  const before=(await read()).profiles[0].events.length;
  // A failed audio request must show an error and permit a fresh retry.
  await page.route('**/*apple-word*.mp3',route=>route.abort(),{times:1});await page.getByTestId('word-audio-ar').click();await page.getByText('Audio could not play. Check your volume and tap to try again.',{exact:true}).waitFor();
  await page.getByTestId('word-audio-ar').click();await playing();
  assert.match(await page.evaluate(()=>window.__audioElements.at(-1).src),/apple-word/);
  await page.getByTestId('word-audio-ar').click();assert.equal(await page.evaluate(()=>window.__audioElements.at(-1).paused),true);assert.equal((await read()).profiles[0].events.length,before);
  await page.getByTestId('word-audio-ar').click();await playing();await ended();await page.waitForFunction(()=>document.querySelector('[data-testid="word-audio-ar"]').textContent.includes('Hear Arabic'));
  assert.equal((await read()).profiles[0].events.length,before);
  // An English-profile story can be read and narrated in Arabic without changing the profile.
  const arabicStory=JSON.parse(fs.readFileSync(path.join(root,'assets/audio/ar/manifest.json'),'utf8')).entries.find(e=>e.id==='Apple'&&e.kind==='story').text;
  await page.getByTestId('story-language-ar').click();await page.getByText(arabicStory,{exact:true}).waitFor();
  await page.getByRole('button',{name:'🔊 استمع للقصة',exact:true}).click();await playing();assert.match(await page.evaluate(()=>window.__audioElements.at(-1).src),/apple-story/);
  await page.getByTestId('story-language-en').click();assert.equal(await page.evaluate(()=>window.__audioElements.at(-1).paused),true);
  await page.getByTestId('story-language-ar').click();await page.getByRole('button',{name:'🔊 استمع للقصة',exact:true}).click();await playing();await page.evaluate(()=>{const a=window.__audioElements.at(-1);a.currentTime=a.duration-0.15;});await ended();
  assert.equal((await read()).profiles[0].language,'en');assert.equal((await read()).uiLanguage,'en');assert.equal((await read()).profiles[0].events.length,before);
  await page.screenshot({path:path.join(root,'test-results/arabic-story-from-english.png')});
  await page.getByTestId('story-language-en').click();
  await page.getByRole('button',{name:'× Close',exact:true}).click();await page.getByRole('tab',{name:/Practise/}).click();await page.getByTestId('practice-level-1').click();await page.getByTestId('practice-listening').click();await page.getByRole('button',{name:'We read it together',exact:true}).click();await page.getByTestId('practice-other-language').click();
  const count=(await read()).profiles[0].events.length;
  await page.getByRole('button',{name:'🔊 استمع للقصة',exact:true}).click();await playing();assert.match(await page.evaluate(()=>window.__audioElements.at(-1).src),/-story\./);assert.equal((await read()).profiles[0].events.length,count);
  await page.getByRole('button',{name:'■ إيقاف القراءة',exact:true}).click();assert.equal((await read()).profiles[0].events.length,count);
  await page.getByRole('button',{name:'🔊 استمع للقصة',exact:true}).click();await playing();await page.evaluate(()=>{const a=window.__audioElements.at(-1);a.currentTime=a.duration-0.15;});await ended();
  await page.waitForFunction(({key,count})=>JSON.parse(localStorage.getItem(key)).profiles[0].events.length===count+1,{key,count});
  assert.deepEqual((await read()).profiles[0].events.slice(-1).map(e=>[e.language,e.skill,e.correct]),[['ar','listening',true]]);
  assert.deepEqual(await page.evaluate(()=>window.__deviceSpeech),[]);assert.deepEqual(errors,[]);
  console.log(`PASS: ${metrics.length} MP3 files decode with nonzero audio; Arabic word playback, error/retry, stop/replay and story completion work with zero installed voices and no external network requests. Stopped playback does not award credit.`);
 }finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(error=>{console.error(error);process.exitCode=1;});
