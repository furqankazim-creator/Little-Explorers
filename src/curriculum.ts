import type { Language, Profile, Task } from './learning';
export type Journey = { id: string; icon: string; color: string; tint: string; title: Record<Language,string>; description: Record<Language,string>; words: string[] };
export const JOURNEYS: Journey[] = [
  { id:'animal-friends',icon:'🐾',color:'#684BD1',tint:'#EEE5FF',title:{en:'Animal Friends',ar:'أصدقاء الحيوانات'},description:{en:'Meet four familiar animals, one word at a time.',ar:'تعرف على أربعة حيوانات مألوفة، كلمة بعد كلمة.'},words:['Cat','Dog','Rabbit','Duck'] },
  { id:'breakfast-club',icon:'☀️',color:'#B96013',tint:'#FFF0BD',title:{en:'Breakfast Club',ar:'نادي الإفطار'},description:{en:'Discover the words on your breakfast table.',ar:'اكتشف كلمات مائدة الإفطار.'},words:['Bread','Milk','Egg','Cheese'] },
  { id:'garden-basket',icon:'🌱',color:'#13785D',tint:'#D7F5E7',title:{en:'Garden Basket',ar:'سلة الحديقة'},description:{en:'Pick colourful words from the garden.',ar:'اجمع كلمات ملونة من الحديقة.'},words:['Apple','Carrot','Tomato','Cucumber'] },
];
export type Phrase = { text: Record<Language,string>; gap: Record<Language,string> };
export const PHRASES: Record<string,Phrase> = {
  Cat:{text:{en:'A small cat.',ar:'قطة صغيرة.'},gap:{en:'A small ___.',ar:'___ صغيرة.'}},
  Dog:{text:{en:'A happy dog.',ar:'كلب سعيد.'},gap:{en:'A happy ___.',ar:'___ سعيد.'}},
  Rabbit:{text:{en:'A white rabbit.',ar:'أرنب أبيض.'},gap:{en:'A white ___.',ar:'___ أبيض.'}},
  Duck:{text:{en:'A little duck.',ar:'بطة صغيرة.'},gap:{en:'A little ___.',ar:'___ صغيرة.'}},
  Bread:{text:{en:'Warm bread.',ar:'خبز دافئ.'},gap:{en:'Warm ___.',ar:'___ دافئ.'}},
  Milk:{text:{en:'A cup of milk.',ar:'كوب من الحليب.'},gap:{en:'A cup of ___.',ar:'كوب من ___.'}},
  Egg:{text:{en:'An egg for breakfast.',ar:'بيض للإفطار.'},gap:{en:'An ___ for breakfast.',ar:'___ للإفطار.'}},
  Cheese:{text:{en:'A piece of cheese.',ar:'قطعة من الجبن.'},gap:{en:'A piece of ___.',ar:'قطعة من ___.'}},
  Apple:{text:{en:'A red apple.',ar:'تفاح أحمر.'},gap:{en:'A red ___.',ar:'___ أحمر.'}},
  Carrot:{text:{en:'An orange carrot.',ar:'جزر برتقالي.'},gap:{en:'An orange ___.',ar:'___ برتقالي.'}},
  Tomato:{text:{en:'A red tomato.',ar:'طماطم حمراء.'},gap:{en:'A red ___.',ar:'___ حمراء.'}},
  Cucumber:{text:{en:'A green cucumber.',ar:'خيار أخضر.'},gap:{en:'A green ___.',ar:'___ أخضر.'}},
};
export const PHRASE_ITEMS = Object.keys(PHRASES);
export function learningStyle(profile: Profile) { return profile.learningStyle || (profile.age <= 5 ? 'pictures' : 'letters'); }
export function journeyPlan(journey: Journey, profile: Profile, language: Language): Task[] {
  return journey.words.flatMap(item => {
    const phases: Array<[Task['skill'],NonNullable<Task['variant']>]> = [['listening','word'],['sound','audio']];
    if (learningStyle(profile) === 'letters') phases.push(['spelling','letters']);
    phases.push(['phrase','phrase']);
    return phases.map(([skill,variant]) => ({id:`journey:${journey.id}:${language}:${item}:${variant}`,item,skill,variant,journeyId:journey.id,review:false}));
  });
}
export function journeyProgress(journey: Journey, profile: Profile, language: Language) {
  const tasks=journeyPlan(journey,profile,language);
  const completed=new Set(profile.events.filter(e=>e.correct && e.language===language).map(e=>e.taskId));
  return { total:tasks.length, done:tasks.filter(t=>completed.has(t.id)).length, next:tasks.find(t=>!completed.has(t.id)) };
}
