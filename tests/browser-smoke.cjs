// Optional browser integration checks. Set PLAYWRIGHT_MODULE to an installed playwright-core module.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { stripTypeScriptTypes } = require('node:module');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const root = path.resolve(__dirname, '..');
const dist = path.resolve(process.env.APP_DIST || path.join(root, 'dist'));
const artifacts = path.resolve(process.env.TEST_ARTIFACTS || path.join(root, 'test-results'));
fs.mkdirSync(artifacts, { recursive: true });
const phone = { width: Number(process.env.TEST_PHONE_WIDTH || 390), height: 844 };
function source(file) { return stripTypeScriptTypes(fs.readFileSync(path.join(root,file),'utf8')).replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,''); }
const {ITEMS} = new Function('require',source('src/data.ts')+';return {ITEMS};')(()=>1);
const {lesson,spellingTarget} = new Function('ITEMS',source('src/content.ts')+';return {lesson,spellingTarget};')(ITEMS);
const {GRADED_ITEMS,gradedQuestion} = new Function(source('src/practiceContent.ts')+';return {GRADED_ITEMS,gradedQuestion};')();
const {PHRASES}=new Function(source('src/curriculum.ts')+';return {PHRASES};')();
async function capture(page, options) {
 const problems = await page.evaluate(async () => {
  const broken = (await Promise.all(Array.from(document.images, async img => {
   if (!img.currentSrc || img.getBoundingClientRect().width === 0) return null;
   try { await img.decode(); return null; } catch { return img.currentSrc; }
  }))).filter(Boolean);
  return { broken, horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth };
 });
 assert.deepEqual(problems, { broken: [], horizontalOverflow: false }, path.basename(options.path));
 await page.screenshot(options);
}
(async () => {
 const learning = await import(pathToFileURL(path.join(root,'src/learning.ts')));
 const server = http.createServer((req,res)=>{if(req.url.split('?')[0]==='/favicon.ico'){res.writeHead(204);return res.end();}
  const file=path.resolve(dist,'.'+decodeURIComponent(req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0]));
  if(!file.startsWith(dist+path.sep)) {res.statusCode=403;return res.end();}
  try {res.setHeader('Content-Type',({'.js':'application/javascript','.html':'text/html','.jpg':'image/jpeg','.ttf':'font/ttf','.mp3':'audio/mpeg'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));} catch {res.statusCode=404;res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:phone});
 await page.addInitScript(()=>{window.__audioElements=[];const pause=HTMLMediaElement.prototype.pause;HTMLMediaElement.prototype.pause=function(){if(this.ended)this.__finished=true;return pause.call(this);};const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!window.__audioElements.includes(this))window.__audioElements.push(this);return play.call(this);};});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 const appUrl=process.env.APP_URL || `http://127.0.0.1:${server.address().port}`;
 page.setDefaultNavigationTimeout(120000);
 const key=learning.STORAGE_KEY;
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const save=async value=>{await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key,value});await page.reload();await page.getByTestId('settings-open').waitFor();};
 const waitSave=()=>page.waitForFunction(k=>!!localStorage.getItem(k),key);
 async function parent() {
  await page.getByTestId('settings-open').click();
  const nums=(await page.getByTestId('gate-challenge').innerText()).match(/\d+/g).map(Number);
  await page.getByTestId('gate-answer').fill('1');await page.getByTestId('gate-unlock').click();
  await page.getByText(/That answer did not match|الإجابة غير صحيحة/).waitFor();
  await page.getByTestId('gate-answer').fill(String(nums[0]+nums[1]));await page.getByTestId('gate-unlock').click();
 }
 try {
  await page.goto(appUrl);
  assert.ok(!(await page.locator('body').innerText()).includes('Offline learning • No ads • English + العربية'));
  await capture(page, {path:path.join(artifacts,'welcome-english.png')});
  await page.getByRole('button',{name:/See the words behind the stars/}).click();await page.getByText(/For children aged 4–7 building vocabulary in both languages/).waitFor();
  await page.getByTestId('setup').click();assert.equal(await page.getByTestId('profile-next').isDisabled(),true);
  await page.getByTestId('nickname').fill('Noor');await page.getByTestId('profile-avatar-Rabbit').click();await page.getByTestId('profile-age-6').click();
  await capture(page, {path:path.join(artifacts,'profile-details.png')});
  await page.getByTestId('profile-next').click();await page.getByTestId('profile-limit-15').click();await page.getByRole('button',{name:'Slow',exact:true}).click();await page.getByRole('button',{name:'Off',exact:true}).click();
  await capture(page, {path:path.join(artifacts,'profile-preferences.png')});
  await page.getByTestId('profile-back').click();assert.equal(await page.getByTestId('nickname').inputValue(),'Noor');
  await page.getByTestId('profile-next').click();
  await page.getByTestId('profile-next').click();await page.getByTestId('profile-preview').waitFor();
  await capture(page, {path:path.join(artifacts,'profile-review.png')});
  await page.getByTestId('profile-save').click();
  assert.ok(!(await page.locator('body').innerText()).includes('Offline learning • No ads • English + العربية'));
  await page.getByTestId('start-check').click();
  for(const [i,id] of ['Cat','Apple','Elephant'].entries()) {await page.getByRole('button',{name:id,exact:true}).click();await page.getByRole('button',{name:i===2?'Done':'Next discovery',exact:true}).click();}
  await waitSave();
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).profiles[0].assessed.en,key);
  let f=await read();assert.equal(f.profiles[0].limitMinutes,15);assert.equal(f.profiles[0].rate,0.65);assert.equal(f.profiles[0].reducedMotion,true);assert.equal(f.profiles[0].avatar,'🐰');assert.equal(f.profiles[0].age,6);assert.equal(f.profiles[0].startingLevel.en,3);assert.equal(f.profiles[0].stars,0);
  const plan=learning.dailyPlan(f.profiles[0],ITEMS.map(i=>i.name));
  await capture(page, {path:path.join(artifacts,'english-today.png')});
  for (let step = 0; step < plan.length; step++) {
   await page.getByTestId(`today-step-${step}`).click();
   await page.getByRole('button',{name:'Back',exact:true}).click();
   await page.getByTestId('today-plan').waitFor();
  }
  assert.equal((await read()).profiles[0].events.filter(e=>e.source==='adventure').length,0);
  await page.getByTestId('adventure-start').click();
  for(const task of plan) {
   const l=lesson(task.item,'en');
   assert.equal(await page.getByRole('button',{name:/Show a hint|أظهر تلميحا/}).count(),0);
   if(task.skill==='listening') await page.getByRole('button',{name:'We read it together',exact:true}).click();
   if(task.skill==='recognition') {
    const correct=page.getByRole('button',{name:l.name,exact:true});
    const labels=await page.getByRole('button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label')).filter(Boolean));
    const wrong=labels.find(n=>ITEMS.some(i=>i.name===n)&&n!==l.name);
    if(wrong) await page.getByRole('button',{name:wrong,exact:true}).click();
    await correct.click();
   }
   if(task.skill==='sound') { await page.getByTestId('sound-play').click();await page.getByTestId(`sound-choice-${task.item}`).click(); }
   if(task.skill==='spelling') {for(const letter of spellingTarget(task.item,'en')) await page.getByRole('button',{name:letter,exact:true,disabled:false}).first().click();await page.getByRole('button',{name:'Check my word',exact:true}).click();}
   if(task.skill==='comprehension') await page.getByRole('button',{name:l.answers[0],exact:true}).click();
   await page.getByTestId('activity-next').click();
  }
  await page.getByText('Adventure complete!',{exact:true}).waitFor();
  f=await read();assert.equal(f.profiles[0].events.filter(e=>e.source==='adventure'&&e.correct).length,4);assert.equal(f.profiles[0].stars,4);
  await page.reload();await page.getByText('Adventure complete!',{exact:true}).waitFor();
  await page.getByRole('tab',{name:/Practise/}).click();await page.getByTestId('practice-menu').waitFor();await capture(page, {path:path.join(artifacts,'practice-english.png')});
  for(const skill of ['sound','recognition','phrase','spelling','comprehension','listening']) {
   await page.getByTestId(`practice-${skill}`).click();await capture(page, {path:path.join(artifacts,`question-${skill}-english.png`)});
   if(skill==='recognition') {await page.setViewportSize({width:1024,height:900});await capture(page, {path:path.join(artifacts,'question-recognition-tablet.png')});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);await page.setViewportSize(phone);}
   await page.getByRole('button',{name:'Back',exact:true}).click();await page.getByTestId('practice-menu').waitFor();
  }
  for(const level of [2,3]) {
   await page.getByTestId(`practice-level-${level}`).click();await page.getByTestId('practice-comprehension').click();
   let found;for(const id of GRADED_ITEMS){const q=gradedQuestion(id,'en',level);if(await page.getByText(q.question,{exact:true}).count()){found=q;break;}}
   assert.ok(found);await capture(page, {path:path.join(artifacts,`level-${level}-story.png`)});await page.getByRole('button',{name:found.answers[0],exact:true}).click();assert.equal((await read()).profiles[0].events.at(-1).level,level);await page.getByRole('button',{name:'Back',exact:true}).click();
  }
  await page.getByTestId('practice-recognition').click();assert.equal(await page.getByTestId('question-word-audio').count(),0);assert.equal(await page.locator('[data-testid^="recognition-choice-"]').count(),4);await capture(page, {path:path.join(artifacts,'level-3-clue.png')});await page.getByRole('button',{name:'Back',exact:true}).click();
  await page.getByTestId('practice-phrase').click();await page.getByTestId('phrase-play').click();await page.waitForFunction(()=>window.__audioElements.at(-1)?.duration>0&&!window.__audioElements.at(-1)?.paused);const phraseSource=await page.evaluate(()=>window.__audioElements.at(-1).src);const phraseId=Object.keys(PHRASES).find(id=>phraseSource.includes(`en-${id.toLowerCase()}-phrase`));assert.ok(phraseId);
  for(const word of PHRASES[phraseId].text.en.replace(/[.!?]/g,'').split(/\s+/))await page.getByRole('button',{name:word,exact:true,disabled:false}).first().click();await page.getByTestId('phrase-check').click();await page.getByTestId('activity-next').waitFor();assert.equal((await read()).profiles[0].events.at(-1).level,3);await page.getByRole('button',{name:'Back',exact:true}).click();
  await page.getByTestId('practice-listening').click();await page.getByRole('button',{name:'We read it together',exact:true}).click();assert.equal(await page.getByTestId('activity-next').count(),0);let listeningQuestion;for(const id of GRADED_ITEMS){const q=gradedQuestion(id,'en',3);if(await page.getByText(q.question,{exact:true}).count()){listeningQuestion=q;break;}}assert.ok(listeningQuestion);await page.getByRole('button',{name:listeningQuestion.answers[0],exact:true}).click();assert.equal((await read()).profiles[0].events.at(-1).hints,1);await page.getByRole('button',{name:'Back',exact:true}).click();
  await page.getByTestId('practice-spelling').click();assert.equal(await page.locator('img').count(),0);await page.getByRole('button',{name:'Back',exact:true}).click();
  await page.getByTestId('practice-level-0').click();
  await page.setViewportSize({width:1024,height:900});await capture(page, {path:path.join(artifacts,'practice-tablet.png')});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);await page.setViewportSize(phone);
  await page.getByTestId('everyday-open').click();
  await page.getByTestId('everyday-place-home').click();
  await page.getByRole('button',{name:'Door',exact:true}).click();
  await page.getByRole('button',{name:'Next word',exact:true}).click();
  await page.getByText('Chair',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Explore the words',exact:true}).click();
  await page.getByText('Please close the door.',{exact:true}).waitFor();
  await capture(page, {path:path.join(artifacts,'everyday-home.png')});
  await page.getByRole('button',{name:/Change place/}).click();
  await page.getByTestId('everyday-place-classroom').click();
  await page.getByRole('button',{name:'العربية',exact:true}).click();
  await page.getByRole('button',{name:'كتب',exact:true}).click();
  await page.getByRole('button',{name:'الكلمة التالية',exact:true}).click();
  await page.getByText('قلم رصاص',{exact:true}).waitFor();
  await capture(page, {path:path.join(artifacts,'everyday-classroom-arabic.png')});
  await page.getByRole('tab',{name:'🎨 Create',exact:false}).click();
  const canvas=await page.getByTestId('drawing-canvas').boundingBox();
  await page.mouse.move(canvas.x+30,canvas.y+40);await page.mouse.down();await page.mouse.move(canvas.x+120,canvas.y+80,{steps:10});await page.mouse.up();
  await page.getByTestId('save-drawing').click();
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).profiles[0].artworks.length===1,key);
  f=await read();assert.ok(f.profiles[0].artworks[0].strokes.length>0);
  await parent();
  assert.equal(await page.getByRole('button',{name:/Parents|للأهل/}).count(),0);
  // Settings time must never consume the child's learning allowance.
  const settingsTimeBefore=(await read()).profiles[0].dailySeconds[learning.localDate()] || 0;
  await page.clock.install();await page.clock.fastForward(60000);
  assert.equal((await read()).profiles[0].dailySeconds[learning.localDate()] || 0,settingsTimeBefore);
  await page.getByTestId('settings-tab-progress').click();
  assert.match(await page.getByTestId('report-summary-total').innerText(),/^9\s/);
  await capture(page, {path:path.join(artifacts,'settings-progress-english.png')});
  await page.getByTestId('settings-tab-learning').click();
  await page.getByRole('switch',{name:'Narration',exact:true}).click();await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).sound===false,key);
  await page.getByRole('switch',{name:'Narration',exact:true}).click();await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).sound===true,key);
  await page.getByRole('switch',{name:'Reduced motion',exact:true}).click();await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).profiles[0].reducedMotion===false,key);
  await page.getByRole('switch',{name:'Reduced motion',exact:true}).click();
  await page.getByRole('button',{name:'العربية',exact:true}).click();await page.getByText('الإعدادات',{exact:true}).waitFor();
  await page.waitForFunction(k=>{const f=JSON.parse(localStorage.getItem(k));return f.uiLanguage==='ar' && f.profiles[0].language==='ar'},key);
  await page.getByRole('button',{name:'English',exact:true}).click();await page.waitForFunction(k=>{const f=JSON.parse(localStorage.getItem(k));return f.uiLanguage==='en' && f.profiles[0].language==='en'},key);
  await capture(page, {path:path.join(artifacts,'settings-learning-english.png')});
  await page.getByTestId('settings-close').click();await page.getByTestId('settings-open').waitFor();await parent();
  await page.getByTestId('settings-tab-data').click();await page.getByRole('button',{name:'Generate backup',exact:true}).click();
  const backup=await page.getByTestId('backup-text').inputValue();assert.equal(JSON.parse(backup).profiles.length,1);
  await page.getByTestId('backup-text').fill('{broken');await page.getByRole('button',{name:'Review restore',exact:true}).click();await page.getByText(/This backup is invalid/).waitFor();
  await page.getByTestId('backup-text').fill(backup);await page.getByRole('button',{name:'Review restore',exact:true}).click();await page.getByRole('button',{name:'Replace local family data',exact:true}).click();
  await page.getByRole('button',{name:'Edit profile',exact:true}).click();
  await page.getByTestId('profile-next').click();await page.getByTestId('profile-limit-20').click();await page.getByTestId('profile-next').click();await page.getByText(/Your child’s progress and drawings will stay with this profile/).waitFor();await page.getByTestId('profile-save').click();
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).profiles[0].limitMinutes===20,key);
  f=await read();assert.equal(f.profiles[0].artworks.length,1);assert.equal(f.profiles[0].events.filter(e=>e.source==='adventure'&&e.correct).length,4);
  await parent();
  await page.getByRole('button',{name:'Add child',exact:true}).click();await page.getByTestId('nickname').fill(' noor ');await page.getByTestId('nickname').blur();await page.getByTestId('name-error').waitFor();assert.equal(await page.getByTestId('profile-next').isDisabled(),true);
  await page.getByTestId('nickname').fill('ليلى');await page.getByTestId('profile-next').click();await page.getByTestId('profile-language-ar').click();await page.getByTestId('profile-goal-reading').click();await page.getByTestId('profile-next').click();await page.getByTestId('profile-save').click();
  await page.getByTestId('adventure-start').waitFor();await capture(page, {path:path.join(artifacts,'arabic-today.png')});
  for (let step = 0; step < 4; step++) { await page.getByTestId(`today-step-${step}`).click();await page.getByRole('button',{name:'رجوع',exact:true}).click();await page.getByTestId('today-plan').waitFor(); }
  await page.getByRole('tab',{name:/تدرب/}).click();await page.getByTestId('practice-menu').waitFor();
  await page.getByTestId('practice-level-3').click();await page.getByTestId('practice-comprehension').click();let arQuestion;for(const id of GRADED_ITEMS){const q=gradedQuestion(id,'ar',3);if(await page.getByText(q.question,{exact:true}).count()){arQuestion=q;break;}}assert.ok(arQuestion);await capture(page, {path:path.join(artifacts,'level-3-arabic-story.png')});await page.getByRole('button',{name:arQuestion.answers[0],exact:true}).click();assert.equal((await read()).profiles.find(p=>p.language==='ar').events.at(-1).level,3);await page.getByRole('button',{name:'رجوع',exact:true}).click();await page.getByTestId('practice-level-0').click();await capture(page, {path:path.join(artifacts,'practice-arabic.png')});await page.getByTestId('practice-sound').click();await capture(page, {path:path.join(artifacts,'question-sound-arabic.png')});await page.getByRole('button',{name:'رجوع',exact:true}).click();await page.getByTestId('practice-recognition').click();await capture(page, {path:path.join(artifacts,'question-recognition-arabic.png')});await page.getByRole('button',{name:'رجوع',exact:true}).click();
  await page.getByRole('tab',{name:/استكشف/}).click();await page.getByTestId('library-search').fill('Lion');
  await page.getByRole('button',{name:'أسد. افتح القصة',exact:true}).click();await page.getByText(lesson('Lion','ar').story,{exact:true}).waitFor();
  await capture(page, {path:path.join(artifacts,'arabic-story.png')});
  await page.getByRole('button',{name:'تدرب على هذه الكلمة',exact:true}).click();
  const arabic=spellingTarget('Lion','ar');
  for(const letter of arabic) await page.getByRole('button',{name:letter,exact:true}).first().click();
  assert.equal(await page.getByTestId('built-word').innerText(),arabic);
  await page.getByRole('button',{name:'تحقق من كلمتي',exact:true}).click();await page.getByTestId('activity-next').waitFor();
  await capture(page, {path:path.join(artifacts,'arabic-spelling.png')});
  await page.getByRole('tab',{name:/اليوم/}).click();await parent();
  await page.getByTestId('settings-tab-progress').click();await capture(page, {path:path.join(artifacts,'arabic-settings.png')});await page.getByRole('button',{name:'English',exact:true}).click();assert.match(await page.getByTestId('report-summary-total').innerText(),/^0\s/);await page.getByRole('button',{name:'العربية',exact:true}).click();
  f=await read();assert.equal(f.profiles.length,2);assert.equal(f.profiles[0].language,'en');assert.equal(f.profiles[1].events.filter(e=>e.language==='ar'&&e.correct).length,2);
  // Reaching or exceeding the daily goal must not block learning or story access.
  const active=f.profiles.find(p=>p.id===f.activeId);active.dailySeconds[learning.localDate()]=active.limitMinutes*60+5;
  await save(f);assert.equal(await page.getByText('حان وقت مغامرة في العالم حولك',{exact:true}).count(),0);
  await page.getByRole('tab',{name:/استكشف/}).click();await page.getByTestId('library-search').fill('Lion');
  await page.getByRole('button',{name:'أسد. افتح القصة',exact:true}).click();await page.getByText(lesson('Lion','ar').story,{exact:true}).waitFor();
  await page.getByRole('button',{name:'× إغلاق',exact:true}).click();await parent();await page.getByText('الإعدادات',{exact:true}).waitFor();
  await page.getByTestId('settings-tab-learning').click();await page.setViewportSize({width:1024,height:900});await capture(page, {path:path.join(artifacts,'tablet-settings.png')});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);
  // Delete only the chosen child, with a cancellation path and the sibling left intact.
  await page.getByTestId('settings-tab-data').click();await page.getByRole('button',{name:'حذف ملف هذا الطفل',exact:true}).click();await page.getByRole('button',{name:'إلغاء',exact:true}).click();assert.equal((await read()).profiles.length,2);
  await page.getByRole('button',{name:'حذف ملف هذا الطفل',exact:true}).click();await page.getByRole('button',{name:'نعم، احذف هذا الملف',exact:true}).click();await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).profiles.length===1,key);
  f=await read();assert.equal(f.profiles[0].name,'Noor');assert.equal(f.activeId,f.profiles[0].id);assert.equal(f.profiles[0].artworks.length,1);
  await page.getByTestId('settings-tab-learning').click();await page.getByRole('button',{name:'Repeat starting check',exact:true}).click();await page.getByTestId('start-check').waitFor();assert.equal((await read()).profiles[0].events.filter(e=>e.source==='adventure'&&e.correct).length,4);
  await parent();const backgroundTime=(await read()).profiles[0].dailySeconds[learning.localDate()] || 0;
  await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'));});
  await page.clock.fastForward(60000);assert.equal((await read()).profiles[0].dailySeconds[learning.localDate()] || 0,backgroundTime);
  await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'visible'});document.dispatchEvent(new Event('visibilitychange'));delete document.visibilityState;});
  await page.getByTestId('settings-open').click();await page.getByTestId('gate-challenge').waitFor();await page.getByRole('button',{name:'Cancel',exact:true}).click();
  const fresh=await browser.newPage({viewport:phone});fresh.on('pageerror',e=>errors.push(String(e)));fresh.on('console',message=>{if(message.type()==='error')errors.push(message.text());});await fresh.goto(appUrl);await fresh.getByTestId('setup').waitFor();await fresh.getByRole('button',{name:'العربية',exact:true}).click();await capture(fresh, {path:path.join(artifacts,'welcome-arabic.png')});await fresh.getByTestId('setup').click();await fresh.getByTestId('nickname').fill('نور');await fresh.getByTestId('profile-next').click();await fresh.getByTestId('profile-next').click();await capture(fresh, {path:path.join(artifacts,'profile-review-arabic.png')});await fresh.setViewportSize({width:1024,height:900});await capture(fresh, {path:path.join(artifacts,'profile-review-tablet.png')});assert.equal(await fresh.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);await fresh.close();
  // Paired words use each word's language for speech, rather than the interface language.
  await page.setViewportSize(phone);await page.getByRole('tab',{name:/Explore|Word library/}).click();await page.getByTestId('library-search').fill('Apple');await page.getByRole('button',{name:'Apple. Open story',exact:true}).click();
  const beforePair=(await read()).profiles[0].events.length;
  await page.evaluate(()=>{window.__speechRequests=[];window.speechSynthesis.speak=utterance=>{window.__speechRequests.push({text:utterance.text,language:utterance.lang});utterance.dispatchEvent(new Event('start'));setTimeout(()=>utterance.dispatchEvent(new Event('end')),0);};});
  await page.evaluate(()=>window.speechSynthesis.getVoices=()=>[]);await page.getByTestId('word-audio-en').click();await page.waitForFunction(()=>(window.__audioElements.at(-1)?.ended||window.__audioElements.at(-1)?.__finished));await page.getByTestId('word-audio-ar').click();await page.waitForFunction(()=>window.__audioElements.some(a=>a.currentTime>0 && !a.paused));await page.waitForFunction(()=>(window.__audioElements.at(-1)?.ended || window.__audioElements.at(-1)?.__finished));
  assert.deepEqual(await page.evaluate(()=>window.__speechRequests),[]);assert.equal((await read()).profiles[0].events.length,beforePair);
  await capture(page, {path:path.join(artifacts,'bilingual-word-pair.png')});
  await page.getByRole('button',{name:'Practise this word',exact:true}).click();
  assert.equal(await page.getByTestId('practice-other-language').count(),0);
  for(const letter of spellingTarget('Apple','en')) await page.getByRole('button',{name:letter,exact:true,disabled:false}).first().click();await page.getByRole('button',{name:'Check my word',exact:true}).click();await page.getByTestId('practice-other-language').click();
  for(const letter of spellingTarget('Apple','ar')) await page.getByRole('button',{name:letter,exact:true,disabled:false}).first().click();await page.getByRole('button',{name:'تحقق من كلمتي',exact:true}).click();
  await page.waitForFunction(({key,beforePair})=>JSON.parse(localStorage.getItem(key)).profiles[0].events.length===beforePair+2,{key,beforePair});
  f=await read();assert.equal(f.profiles[0].language,'en');assert.equal(f.uiLanguage,'en');assert.deepEqual(f.profiles[0].events.slice(-2).map(e=>[e.item,e.language,e.skill,e.correct]),[['Apple','en','spelling',true],['Apple','ar','spelling',true]]);
  await capture(page, {path:path.join(artifacts,'bilingual-practice.png')});
  assert.deepEqual(errors,[]);
  console.log('PASS: Welcome and three-step profile UI; validation; setup preferences; edit preservation; Arabic/English mobile and tablet layouts; English setup and starting check; complete daily adventure; attempt evidence and no hint controls; persistence; drawing save; parent gate; backup validation and restore; Arabic sibling profile; Arabic story and spelling; separate language progress; learning beyond the daily goal without a break page; tablet layout; settings tabs, switches, atomic language changes, report totals, Settings time exclusion, close/relock behavior; safe deletion and reassessment; bilingual word pairs, real bundled English and Arabic word playback without device voices, and same-word practice in both languages; no JavaScript errors.');
 } finally {await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(error=>{console.error(error);process.exitCode=1;});
