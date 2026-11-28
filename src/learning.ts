export type Language = 'en' | 'ar';
export type Skill = 'recognition' | 'spelling' | 'comprehension' | 'listening' | 'creativity' | 'sound' | 'phrase' | 'recall';
export type Goal = 'vocabulary' | 'reading';
export type Stroke = { d: string; color: string; width: number };
export type LearningEvent = {
  id: string; date: string; at: number; item: string; language: Language;
  skill: Skill; correct: boolean; hints: number; attempts: number; level: number;
  source: 'practice' | 'adventure' | 'placement' | 'journey'; taskId?: string; journeyId?: string; reviewOf?: string; variant?: 'word' | 'audio' | 'letters' | 'phrase' | 'recall';
};
export type Artwork = { id: string; at: number; item: string; strokes: Stroke[] };
export type StoryProgress = { storyId: string; language: Language; level: number; runId: string; scene: number; branch: number | null; heard: boolean[]; supported: boolean[]; solved: boolean[]; attempts: number[]; retell: number[]; completed: boolean };
export type Profile = {
  id: string; name: string; age: number; learningStyle?: 'pictures' | 'letters'; avatar: string; language: Language; goal: Goal;
  interactiveStories?: Record<string, StoryProgress>;
  startingLevel: Record<Language, number>; assessed: Record<Language, boolean>;
  events: LearningEvent[]; artworks: Artwork[]; stars: number;
  dailySeconds: Record<string, number>; offlineDays: string[];
  limitMinutes: number; reducedMotion: boolean; rate: number;
};
export type Family = { version: 2; profiles: Profile[]; activeId: string; uiLanguage: Language; sound: boolean; legacyStars: number };
export const STORAGE_KEY = 'little-explorers-family-v2';
export const SKILLS: Skill[] = ['recognition', 'spelling', 'comprehension', 'listening', 'creativity', 'sound', 'phrase', 'recall'];
export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
export function localDate(time = Date.now()) {
  const d = new Date(time);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function createProfile(name: string, age: number, language: Language, goal: Goal, avatar = '🦁'): Profile {
  return { id: uid(), name: name.trim().slice(0, 24), age, learningStyle: age <= 5 ? 'pictures' : 'letters', language, goal, avatar,
    startingLevel: { en: 1, ar: 1 }, assessed: { en: false, ar: false }, events: [], artworks: [], stars: 0,
    dailySeconds: {}, offlineDays: [], limitMinutes: 10, reducedMotion: false, rate: 0.8 };
}
export function emptyFamily(): Family {
  return { version: 2, profiles: [], activeId: '', uiLanguage: 'en', sound: true, legacyStars: 0 };
}
export function skillLevel(profile: Profile, skill: Skill, language = profile.language) {
  const recent = profile.events.filter(e => e.language === language && e.skill === skill && e.source !== 'placement').slice(-6);
  const base = profile.startingLevel[language];
  if (recent.length < 3) return base;
  const independent = recent.filter(e => e.correct && e.hints === 0 && e.attempts === 1).length;
  if (independent >= 5) return Math.min(3, base + 1);
  if (independent <= 1) return Math.max(1, base - 1);
  return base;
}
export function reviewItems(profile: Profile, language: Language, now = Date.now()) {
  const grouped = new Map<string, LearningEvent[]>();
  for (const e of profile.events) {
    if (e.language !== language || !['recognition', 'spelling', 'comprehension', 'sound', 'phrase', 'recall'].includes(e.skill)) continue;
    grouped.set(e.item, [...(grouped.get(e.item) || []), e]);
  }
  return [...grouped.entries()].filter(([, events]) => {
    const last = events[events.length - 1];
    const good = new Set(events.filter(e => e.correct && !e.hints && e.attempts === 1).map(e => e.date)).size;
    const waitDays = !last.correct || last.hints || last.attempts > 1 ? 1 : good >= 3 ? 7 : 3;
    return now - last.at >= waitDays * 86400000;
  }).sort((a, b) => a[1].at(-1)!.at - b[1].at(-1)!.at).map(([item]) => item);
}
export type Task = { difficulty?: number; id: string; item: string; skill: Skill; review: boolean; variant?: 'word' | 'audio' | 'letters' | 'phrase' | 'recall'; journeyId?: string; reviewOf?: string };
export function dailyPlan(profile: Profile, names: string[], date = localDate()): Task[] {
  // Freeze choices from events before today so the plan does not move as a child completes it.
  const history = { ...profile, events: profile.events.filter(e => e.date < date) };
  const due = reviewItems(history, profile.language, new Date(`${date}T12:00:00`).getTime()).filter(n => names.includes(n));
  let hash = 0;
  for (const c of `${date}:${profile.id}:${profile.language}`) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  const level = skillLevel(history, 'spelling');
  const pool = names.filter(n => level > 1 || n.length <= 6);
  const item = pool[hash % pool.length] || names[0];
  const target = due[0] || item;
  const skills: Skill[] = profile.learningStyle ? (profile.learningStyle === 'pictures' ? ['listening','sound','recognition','comprehension'] : ['listening','sound','spelling','comprehension']) : profile.goal === 'reading'
    ? ['listening', 'comprehension', 'spelling', 'recognition']
    : ['listening', 'recognition', 'spelling', 'comprehension'];
  return skills.map((skill, i) => ({ id: `${date}:${profile.language}:${profile.goal}:${skill}:${i === 0 ? item : target}`, item: i === 0 ? item : target, skill, review: i > 0 && due.length > 0 }));
}
export function completedTask(profile: Profile, id: string) {
  return profile.events.some(e => e.taskId === id && e.correct);
}
export function addEvent(profile: Profile, event: LearningEvent): Profile {
  if (profile.events.some(e => e.id === event.id)) return profile;
  const alreadyRewarded = profile.events.some(e => e.correct && e.date === event.date && e.item === event.item && e.skill === event.skill && e.language === event.language && e.source !== 'placement');
  return { ...profile, events: [...profile.events, event].slice(-10000), stars: profile.stars + (event.correct && event.source !== 'placement' && !alreadyRewarded ? 1 : 0) };
}
export function report(profile: Profile, skill: Skill, language: Language, since = Date.now() - 7 * 86400000) {
  const events = profile.events.filter(e => e.skill === skill && e.language === language && e.at >= since && e.source !== 'placement');
  return { total: events.length, independent: events.filter(e => e.correct && e.attempts === 1 && e.hints === 0).length,
    supported: events.filter(e => e.correct && (e.hints > 0 || e.attempts > 1)).length,
    unfinished: events.filter(e => !e.correct).length };
}
// Backups are untrusted input. Validate before replacing any local family records.
export function parseFamily(raw: string): Family {
  if (raw.length > 8000000) throw new Error('backup');
  const f = JSON.parse(raw);
  const obj = (v: any) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const str = (v: any, max = 200) => typeof v === 'string' && v.length <= max;
  const num = (v: any, max = Number.MAX_SAFE_INTEGER) => Number.isFinite(v) && v >= 0 && v <= max;
  const lang = (v: any) => v === 'en' || v === 'ar';
  const day = (v: any) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  if (!obj(f) || f.version !== 2 || !Array.isArray(f.profiles) || f.profiles.length > 8 || !lang(f.uiLanguage) || typeof f.sound !== 'boolean' || !num(f.legacyStars) || !str(f.activeId)) throw new Error('backup');
  const ids = new Set();
  for (const p of f.profiles) {
    if (!obj(p) || !str(p.id) || !p.id || ids.has(p.id) || !str(p.name, 24) || !p.name.trim() || !Number.isInteger(p.age) || p.age < 4 || p.age > 8 || !str(p.avatar, 8) || !lang(p.language) || !['reading', 'vocabulary'].includes(p.goal) || !obj(p.startingLevel) || !obj(p.assessed) || !['en','ar'].every(l => [1,2,3].includes(p.startingLevel[l]) && typeof p.assessed[l] === 'boolean') || !num(p.stars) || ![5,10,15,20].includes(p.limitMinutes) || typeof p.reducedMotion !== 'boolean' || ![0.65,0.8,1].includes(p.rate) || !obj(p.dailySeconds) || !Object.entries(p.dailySeconds).every(([k,v]) => day(k) && num(v, 86400)) || !Array.isArray(p.offlineDays) || !p.offlineDays.every(day) || !Array.isArray(p.events) || p.events.length > 10000 || !Array.isArray(p.artworks) || p.artworks.length > 30) throw new Error('backup');
    if (p.learningStyle !== undefined && !['pictures','letters'].includes(p.learningStyle)) throw new Error('backup');
    if (p.interactiveStories !== undefined) {
      if (!obj(p.interactiveStories) || Object.keys(p.interactiveStories).length > 12) throw new Error('backup');
      const storyIds = ['rabbit-lunch','duck-first-swim','cat-shared-lunch','elephant-garden','lion-small-voice','penguin-picnic'];
      for (const [key,value] of Object.entries(p.interactiveStories)) {
        const r = value as any;
        const flags = (v: any) => Array.isArray(v) && v.length === 3 && v.every((b: any) => typeof b === 'boolean');
        if (!obj(r) || !storyIds.includes(r.storyId) || !lang(r.language) || key !== `${r.storyId}:${r.language}` || ![1,2,3].includes(r.level) || !str(r.runId,150) || !r.runId || !Number.isInteger(r.scene) || r.scene < 0 || r.scene > 3 || ![null,0,1].includes(r.branch) || !flags(r.heard) || !flags(r.supported) || !flags(r.solved) || !Array.isArray(r.attempts) || r.attempts.length !== 3 || !r.attempts.every((n: any)=>Number.isInteger(n)&&num(n,1000)) || !Array.isArray(r.retell) || r.retell.length > 3 || !r.retell.every((n: any)=>[0,1,2].includes(n)) || new Set(r.retell).size!==r.retell.length || typeof r.completed !== 'boolean') throw new Error('backup');
        if (r.solved.some((v: boolean,i: number)=>v && (!r.heard[i] || r.attempts[i] < 1)) || (r.scene>1 && r.branch===null) || r.solved.slice(0,r.scene).some((v: boolean)=>!v) || (r.completed && (r.scene!==3 || !r.solved.every(Boolean) || ![0,1,2].every((v,i)=>r.retell[i]===v)))) throw new Error('backup');
      }
    }
    ids.add(p.id);
    const eventIds = new Set();
    for (const e of p.events) {
      if (!obj(e) || !str(e.id) || eventIds.has(e.id) || !day(e.date) || !num(e.at) || !str(e.item, 60) || !lang(e.language) || !SKILLS.includes(e.skill) || typeof e.correct !== 'boolean' || !num(e.hints, 1000) || !num(e.attempts, 1000) || ![1,2,3].includes(e.level) || !['practice','adventure','placement','journey'].includes(e.source) || (e.taskId !== undefined && !str(e.taskId))) throw new Error('backup');
      if ((e.journeyId !== undefined && !str(e.journeyId,60)) || (e.reviewOf !== undefined && !str(e.reviewOf)) || (e.variant !== undefined && !['word','audio','letters','phrase','recall'].includes(e.variant))) throw new Error('backup');
      eventIds.add(e.id);
    }
    for (const a of p.artworks) {
      if (!obj(a) || !str(a.id) || !num(a.at) || !str(a.item, 60) || !Array.isArray(a.strokes) || a.strokes.length > 500 || !a.strokes.every((s: any) => obj(s) && str(s.d, 30000) && /^[ML\d\s.,e+\-]+$/.test(s.d) && /^#[0-9a-fA-F]{6}$/.test(s.color) && num(s.width, 40))) throw new Error('backup');
    }
  }
  if (f.profiles.length && !ids.has(f.activeId)) throw new Error('backup');
  return f as Family;
}

// Evidence is language-specific. A completed activity is not a claim of mastery.
export function vocabularyEvidence(profile: Profile, language: Language) {
  const events = profile.events.filter(e => e.language === language && e.source !== 'placement' && e.skill !== 'creativity');
  return {
    practised: new Set(events.map(e => e.item)).size,
    recognized: new Set(events.filter(e => ['recognition','sound'].includes(e.skill) && e.correct && e.attempts === 1 && e.hints === 0).map(e => e.item)).size,
  };
}

// Recall is offered only after at least 24 hours, never as a disguised same-session quiz.
export function recallTasks(profile: Profile, language: Language, now = Date.now()): Task[] {
  const words = new Map<string,LearningEvent>();
  for (const e of profile.events) if (e.language === language && e.source !== 'placement' && ['recognition','sound'].includes(e.skill) && e.correct && e.at <= now) {
    if (!words.has(e.item) || words.get(e.item)!.at < e.at) words.set(e.item,e);
  }
  return [...words.entries()].flatMap(([item,study]) => {
    const last = profile.events.filter(e => e.language === language && e.item === item && e.skill === 'recall' && e.at <= now && (e.correct || e.attempts > 0)).sort((a,b)=>b.at-a.at)[0];
    const reference = last && last.at > study.at ? last : study;
    const days = reference.skill === 'recall' && reference.correct && reference.attempts === 1 && !reference.hints ? 3 : 1;
    if (now - reference.at < days * 86400000 || reference.date >= localDate(now)) return [];
    return [{id:`recall:${language}:${item}:${reference.id}`,item,skill:'recall' as Skill,variant:'recall' as const,review:true,reviewOf:study.id}];
  });
}
export function recallReport(profile: Profile, language: Language, now = Date.now()) {
  const evidence = profile.events.filter(e => e.language === language && e.skill === 'recall' && e.source !== 'placement' && e.at <= now && e.at >= now - 7*86400000 && (e.correct || e.attempts > 0) && !!e.reviewOf && profile.events.some(study => study.id === e.reviewOf && study.item === e.item && study.language === language && study.source !== 'placement' && study.correct && ['recognition','sound'].includes(study.skill) && e.at - study.at >= 86400000 && study.date < e.date));
  const latest = new Map<string,LearningEvent>();
  for (const e of evidence) if (!latest.has(e.item) || latest.get(e.item)!.at < e.at) latest.set(e.item,e);
  return { checked:latest.size, remembered:[...latest.values()].filter(e=>e.correct && e.attempts===1 && !e.hints).length, needsPractice:[...latest.values()].filter(e=>!e.correct || e.attempts>1 || e.hints>0).map(e=>e.item), due:recallTasks(profile,language,now).length };
}
