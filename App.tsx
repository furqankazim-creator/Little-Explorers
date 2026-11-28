import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Image, Modal, Platform, PanResponder, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { ARABIC_AUDIO } from './src/arabicAudio';
import { VOCABULARY_AUDIO } from './src/vocabularyAudio';
import { Narrator } from './src/narration';
import Svg, { Path } from 'react-native-svg';
import { ITEMS, images } from './src/data';
import { CATEGORY_NAMES, FAMILY_PRACTICE, lesson, spellingTarget, spellingPreview } from './src/content';
import { type Family, type Goal, type Language, type LearningEvent, type Profile, type Skill, type Stroke, type Task, SKILLS, STORAGE_KEY, addEvent, completedTask, createProfile, dailyPlan, emptyFamily, localDate, parseFamily, report, reviewItems, skillLevel, uid, vocabularyEvidence, recallTasks, recallReport } from './src/learning';
import { translate, type Key } from './src/i18n';
import { COLORS as C, CATEGORY_TONES, PLAY_COLORS } from './src/theme';
import { PHRASES, PHRASE_ITEMS, learningStyle } from './src/curriculum';
import { EVERYDAY_LABELS, EVERYDAY_SITUATIONS, EVERYDAY_WORDS } from './src/everydayWords';
import { GRADED_ITEMS, gradedQuestion, wordClue, eligibleWords } from './src/practiceContent';


// Web maps writingDirection to CSS direction; native Yoga uses direction for views.
const ltrLayout = Platform.OS === 'web' ? { writingDirection: 'ltr' as const } : { direction: 'ltr' as const };

function hasLocalBackend() {
  return Platform.OS === 'web' && typeof window !== 'undefined'
    && (window as Window & { __LITTLE_EXPLORERS_BACKEND__?: boolean }).__LITTLE_EXPLORERS_BACKEND__ === true;
}

const ICONS: Record<Skill, string> = { recognition: '🧩', spelling: '🔤', comprehension: '💭', listening: '📖', creativity: '🎨', sound: '🎧', phrase: '💬', recall: '🧠' };
const NAMES = ITEMS.map(i => i.name);
const shuffled = <T,>(values: T[]): T[] => {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const Context = createContext({ language: 'en' as Language, reduced: false, t: (key: Key) => translate('en', key), say: (_text: string, _done?: () => void, _language?: Language) => {}, stop: () => {}, speaking: false, spoken: '' });
const useUI = () => useContext(Context);
function Txt({ children, style, ...props }: any) {
  const { language } = useUI();
  const family = StyleSheet.flatten(style)?.fontFamily || '';
  return <Text {...props} style={[s.text, language === 'ar' && s.arabic, style, language === 'ar' && { fontFamily: undefined, writingDirection: 'rtl', letterSpacing: 0, fontWeight: family.includes('700') ? '700' : family.includes('600') ? '600' : '400' }]}>{children}</Text>;
}
function Row({ children, style }: any) {
  const { language } = useUI();
  return <View style={[s.row, language === 'ar' && { flexDirection: 'row-reverse' }, style]}>{children}</View>;
}
function Button({ label, onPress, secondary = false, disabled = false, style, textStyle, testID }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; style?: any; textStyle?: any; testID?: string }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [s.button, secondary && s.secondary, pressed && { opacity: 0.8 }, disabled && { opacity: 0.5 }, style]}><Txt style={[s.buttonText, secondary && { color: C.ink }, textStyle]}>{label}</Txt></Pressable>;
}
function Card({ children, style }: any) {
  const { width } = useWindowDimensions();
  return <View style={[s.card, style, width < 360 && s.narrowCard]}>{children}</View>;
}
function Heading({ title, note }: { title: string; note?: string }) { return <View style={s.section}><Txt style={s.heading}>{title}</Txt>{note && <Txt style={s.muted}>{note}</Txt>}</View>; }
function Art({ id, size = 90, style }: { id: string; size?: number; style?: any }) {
  const { language } = useUI();
  return <Image accessibilityLabel={lesson(id, language).name} source={images[id.toLowerCase()]} resizeMode="contain" style={[{ width: size, height: size, borderRadius: 20, backgroundColor: '#fff' }, style]} />;
}
function Choice({ selected, label, onPress, testID }: { selected: boolean; label: string; onPress: () => void; testID?: string }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={[s.choice, selected && s.chosen]}><Txt style={[s.choiceText, selected && { color: '#fff' }]}>{label}</Txt></Pressable>;
}
function SettingToggle({ label, value, onChange }: { label: string; value: boolean; onChange: () => void }) {
  return <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} onPress={onChange} style={[s.toggle, value && s.toggleOn]}><View style={[s.toggleThumb, value && { alignSelf: 'flex-end' }]} /></Pressable>;
}
function Input(props: React.ComponentProps<typeof TextInput>) {
  const { language } = useUI();
  return <TextInput placeholderTextColor={C.muted} {...props} style={[s.input, language === 'ar' && { textAlign: 'right', writingDirection: 'rtl' }, props.style]} />;
}
function ActivityLanguage({ language, children }: { language: Language; children: React.ReactNode }) {
  const ui = useUI();
  return <Context.Provider value={{ ...ui, language, t: key => translate(language, key), say: (text, done, requestedLanguage) => ui.say(text, done, requestedLanguage || language) }}>{children}</Context.Provider>;
}
function WordPair({ id, compact = false, onHeard }: { id: string; compact?: boolean; onHeard?:(language:Language)=>void }) {
  const { t, say, speaking, spoken, stop } = useUI();
  return <Row style={[s.wordPair, compact && { marginVertical: 4, gap: 8 }]}>{(['en','ar'] as const).map(l => <View key={l} style={[s.wordSide, compact && { padding: 8, gap: 3, borderRadius: 14 }, l === 'ar' && { backgroundColor: '#E8F7F4' }]}><Text style={[s.wordLanguage, compact && { fontSize: 10, lineHeight: 14 }, { writingDirection: l === 'ar' ? 'rtl' : 'ltr' }]}>{l === 'ar' ? 'العربية' : 'English'}</Text><Text style={[s.pairWord, compact && { fontSize: 17, lineHeight: 22 }, { writingDirection: l === 'ar' ? 'rtl' : 'ltr', fontFamily: l === 'ar' ? undefined : 'Poppins_700Bold' }]}>{lesson(id, l).name}</Text><Button testID={`word-audio-${l}`} secondary label={speaking && spoken === lesson(id, l).name ? `■ ${t('stop')}` : `🔊 ${t(l === 'en' ? 'listenEnglish' : 'listenArabic')}`} onPress={() => speaking && spoken === lesson(id, l).name ? stop() : say(lesson(id, l).name, ()=>onHeard?.(l), l)} style={[{ paddingHorizontal: 6 }, compact && s.compactAudioBtn]} textStyle={compact ? s.compactBtnText : undefined} /></View>)}</Row>;
}
function splitStorySentences(story: string): string[] {
  return (story.match(/[^.!?؟]+[.!?؟]+/g) || [story]).map(part => part.trim());
}
function StoryBox({ story, rate = 0.8, onListenDone }: { story: string; rate?: number; onListenDone?: () => void }) {
  const { language, t, say, stop, speaking, spoken } = useUI();
  const sentences = React.useMemo(() => splitStorySentences(story), [story]);
  const [activeSentence, setActiveSentence] = useState(0);
  const [readingRun, setReadingRun] = useState(0);
  const isSpeakingStory = speaking && spoken === story;
  useEffect(() => { setActiveSentence(0); setReadingRun(0); }, [story]);
  useEffect(() => {
    if (!readingRun && !isSpeakingStory) return;
    setActiveSentence(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    let elapsed = 0;
    const speedFactor = 0.8 / Math.max(0.5, rate);
    const charMs = language === 'ar' ? 110 : 52;
    sentences.forEach((sentence, idx) => {
      if (idx > 0) {
        timers.push(setTimeout(() => setActiveSentence(idx), elapsed));
      }
      elapsed += Math.max(1600, Math.round(sentence.length * charMs * speedFactor));
    });
    return () => { timers.forEach(clearTimeout); };
  }, [readingRun, isSpeakingStory, sentences, rate, language]);
  return <View style={s.storyCard}>
    <Row style={s.storyHeader}>
      <Row style={{ gap: 6, flexShrink: 1 }}>
        <Txt style={s.storyHeading}>📖 {t('story')}</Txt>
        <View style={s.sentencePill}><Txt style={s.sentencePillText}>{activeSentence + 1} / {sentences.length}</Txt></View>
      </Row>
      <Button
        secondary
        label={isSpeakingStory ? `■ ${t('stop')}` : `🔊 ${t('hearStory')}`}
        onPress={() => {
          if (isSpeakingStory) {
            setReadingRun(0);
            stop();
          } else {
            setActiveSentence(0);
            setReadingRun(r => r + 1);
            say(story, onListenDone);
          }
        }}
        style={s.compactBtn}
        textStyle={s.compactBtnText}
      />
    </Row>
    <Txt style={s.story}>
      {sentences.map((sentence, idx) => (
        <React.Fragment key={idx}>
          <Text
            testID={activeSentence === idx ? 'story-sentence-active' : `story-sentence-${idx}`}
            onPress={() => setActiveSentence(idx)}
            style={[
              activeSentence === idx && s.storyHighlight,
              language === 'ar' && activeSentence === idx && { fontFamily: undefined, fontWeight: '700' },
            ]}
          >
            {sentence}
          </Text>
          {idx < sentences.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Txt>
    <Row style={s.sentenceDots}>
      {sentences.map((_, idx) => (
        <Pressable key={idx} onPress={() => setActiveSentence(idx)} style={[s.sentenceDot, activeSentence === idx && s.sentenceDotActive]} />
      ))}
    </Row>
  </View>;
}
function Paint({ strokes }: { strokes: Stroke[] }) {
  return <Svg width="100%" height="100%" viewBox="0 0 500 330" preserveAspectRatio="xMidYMid meet">{strokes.map((p, i) => <Path key={i} d={p.d} stroke={p.color} strokeWidth={p.width} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</Svg>;
}
export default function App() { return <SafeAreaProvider><Explorer /></SafeAreaProvider>; }

function Explorer() {
  const [fonts] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold });
  const [family, setFamily] = useState<Family>(emptyFamily);
  const { width } = useWindowDimensions();
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [practiceDifficulty, setPracticeDifficulty] = useState(0);
  const [tab, setTab] = useState<'home' | 'explore' | 'play' | 'draw' | 'settings'>('home');
  const [gate, setGate] = useState(false);
  const [editor, setEditor] = useState<Profile | 'new' | null>(null);
  const [task, setTask] = useState<(Task & { source: 'practice' | 'adventure'; language: Language }) | null>(null);
  const [round, setRound] = useState(0);
  const [libraryCategory, setLibraryCategory] = useState('all');
  const [detail, setDetail] = useState<string | null>(null);
  const [placement, setPlacement] = useState(false);
  const [toast, setToast] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [spoken, setSpoken] = useState('');
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [today, setToday] = useState(localDate());
  const profile = family.profiles.find(p => p.id === family.activeId);
  const language = family.uiLanguage;
  const t = (key: Key) => translate(language, key);
  const narrator = useRef<Narrator | null>(null);
  if (!narrator.current) narrator.current = new Narrator({
    getAudio: (text, lang) => VOCABULARY_AUDIO[`${lang}:${text}`] ?? (lang === 'ar' ? ARABIC_AUDIO[text] : undefined),
    createClip: source => createAudioPlayer(source, { updateInterval: 100 }),
    speech: { voices: Speech.getAvailableVoicesAsync, stop: Speech.stop, speak: Speech.speak },
  });
  const writeQueue = useRef(Promise.resolve());
  const latest = useRef(family); latest.current = family;
  const scroll = useRef<React.ElementRef<typeof ScrollView>>(null);
  const childOpen = loaded && !!profile && tab !== 'settings' && !gate && !editor && appActive;
  const plan = profile ? dailyPlan(profile, NAMES, today) : [];
  const nextTask = profile ? plan.find(p => !completedTask(profile, p.id)) : undefined;
  const adventureItem = nextTask?.item || plan[0]?.item;
  const adventureCategory = ITEMS.find(item => item.name === adventureItem)?.cat;
  const familyPractice = adventureCategory ? FAMILY_PRACTICE[adventureCategory] : undefined;
  const completedSteps = profile ? plan.filter(step => completedTask(profile, step.id)).length : 0;

  function stop() { narrator.current?.stop(); setSpeaking(false); setSpoken(''); }
  function notify(message: string) { setToast(message); }
  function say(text: string, done?: () => void, speechLanguage: Language = language) {
    if (!family.sound) { stop(); notify(t('narrationOff')); return; }
    narrator.current?.speak(text, {
      language: speechLanguage, rate: profile?.rate || 0.8,
      onState: (active, currentText) => { setSpeaking(active); setSpoken(currentText); },
      onDone: done,
      onError: reason => notify(t(reason === 'audio' ? 'audioError' : 'voiceMissing')),
    });
  }
  function persist(value: Family) {
    writeQueue.current = writeQueue.current.catch(() => {}).then(async () => {
      try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value)); setSaveError(false); }
      catch { setSaveError(true); }
      if (hasLocalBackend()) {
        try {
          await fetch('/api/family', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ family: value }),
          });
        } catch {}
      }
    });
  }
  async function load() {
    setLoadError(false);
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      let initialFamily: Family | null = null;
      if (raw) initialFamily = parseFamily(raw);
      else {
        const previous = await AsyncStorage.multiGet(['stars', 'sound']);
        initialFamily = { ...emptyFamily(), legacyStars: Math.max(0, Number(previous[0][1]) || 0), sound: previous[1][1] !== 'false' };
      }
      if (hasLocalBackend()) {
        try {
          const response = await fetch('/api/family');
          if (response.ok) {
            const payload = await response.json();
            if (payload && payload.initialized && payload.family && !initialFamily.profiles.length) {
              initialFamily = parseFamily(JSON.stringify(payload.family));
            }
          }
        } catch {}
      }
      setFamily(initialFamily);
      setLoaded(true);
    } catch { setLoadError(true); }
  }
  useEffect(() => { void load(); return () => { narrator.current?.stop(); }; }, []);
  useEffect(() => { void setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false, shouldPlayInBackground: false, interruptionMode: 'doNotMix' }).catch(() => {}); }, []);
  useEffect(() => { if (loaded) persist(family); }, [family, loaded]);
  useEffect(() => { setToast(''); }, [language]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 4500); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => {
    const handleActive = (active: boolean) => { setAppActive(active); if (!active) { stop(); if (latest.current.profiles.length) { setGate(false); setEditor(null); setTab(value => value === 'settings' ? 'home' : value); } } };
    const sub = AppState.addEventListener('change', state => handleActive(state === 'active'));
    // Expo Web also needs visibility handling when a browser tab is hidden.
    const visibility = () => { const active = typeof document === 'undefined' || document.visibilityState === 'visible'; handleActive(active); };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', visibility);
    return () => { sub.remove(); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', visibility); };
  }, []);
  useEffect(() => {
    if (!childOpen || !profile) return;
    let last = Date.now();
    const id = profile.id;
    const tick = () => {
      const now = Date.now(); const day = localDate(now); setToday(day);
      const seconds = Math.max(0, Math.min(5, (now - last) / 1000)); last = now;
      setFamily(f => ({ ...f, profiles: f.profiles.map(p => p.id === id ? { ...p, dailySeconds: { ...p.dailySeconds, [day]: Math.min(86400, (p.dailySeconds[day] || 0) + seconds) } } : p) }));
    };
    const timer = setInterval(tick, 5000);
    return () => { clearInterval(timer); tick(); };
  }, [childOpen, profile?.id]);
  useEffect(() => { const timer = setInterval(() => setToday(localDate()), 15000); return () => clearInterval(timer); }, []);
  useEffect(() => { if (!appActive) stop(); }, [appActive]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => scroll.current?.scrollTo({ y: 0, animated: false }));
    return () => cancelAnimationFrame(frame);
  }, [tab, profile?.id, round, placement, editor]);
  function update(id: string, transform: (p: Profile) => Profile) {
    setFamily(f => ({ ...f, profiles: f.profiles.map(p => p.id === id ? transform(p) : p) }));
  }
  function record(id: string, event: LearningEvent) { update(id, p => addEvent(p, event)); }
  function navigate(next: typeof tab) { stop(); setTask(null); setDetail(null); setPlacement(false); setTab(next); scroll.current?.scrollTo({ y: 0, animated: false }); }
  function startTask(next: Task, source: 'practice' | 'adventure', activityLanguage: Language = profile?.language || language) { stop(); setRound(r => r + 1); setTask({ ...next, source, language: activityLanguage }); setTab('play'); }
  function practice(skill: Skill, item?: string, activityLanguage: Language = profile?.language || language) {
    if (!profile) return;
    if(skill==='recall') { const recall=recallTasks(profile,activityLanguage).find(t=>NAMES.includes(t.item)); if(recall) startTask(recall,'practice',activityLanguage); return; }
    const due = reviewItems(profile, activityLanguage).filter(n => NAMES.includes(n));
    const level = practiceDifficulty || skillLevel(profile, skill, activityLanguage);
    const graded = level > 1 && ['recognition','comprehension','listening'].includes(skill);
    const pool = skill === 'spelling' ? eligibleWords(NAMES, activityLanguage, level, spellingTarget) : skill === 'phrase' ? PHRASE_ITEMS : graded ? GRADED_ITEMS : NAMES;
    const recentItem = profile.events.filter(e => e.language === activityLanguage && e.skill === skill).at(-1)?.item;
    const candidates = pool.filter(id => id !== recentItem);
    const chosen = item || due.find(id => pool.includes(id) && id !== recentItem) || (candidates.length ? candidates : pool)[Math.floor(Math.random() * (candidates.length || pool.length))];
    startTask({ id: uid(), skill, item: chosen, review: due.includes(chosen), difficulty: level }, 'practice', activityLanguage);
  }
  function openSettings() { stop(); setGate(true); }
  function switchProfile(p: Profile) { setPracticeDifficulty(0); stop(); setTask(null); setDetail(null); setPlacement(false); setFamily(f => ({ ...f, activeId: p.id, uiLanguage: p.language })); }
  function otherLanguage() { if(!task||!profile)return;const lang=task.language==='en'?'ar':'en';practice(task.skill,task.item,lang); }
  const ui = { language, reduced: profile?.reducedMotion || false, t, say, stop, speaking, spoken };
  if (!loaded || !fonts) return <SafeAreaView style={[s.root, s.center]}><Text style={{ color: C.ink, padding: 24 }}>{loadError ? t('loadError') : 'Little Explorers · المستكشفون الصغار'}</Text>{loadError && <Pressable onPress={load}><Text>{t('loadRetry')}</Text></Pressable>}</SafeAreaView>;
  return <Context.Provider value={ui}><SafeAreaView style={s.root} edges={['top', 'left', 'right']}><StatusBar style="dark" />
    <View style={[s.header, width < 360 && s.narrowGutter]}>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <View style={{ flexShrink: 1 }}><Txt style={s.logo}>{t('brand')} <Text style={{ color: C.orange }}>✦</Text></Txt><Txt style={s.tagline}>{t('tagline')}</Txt></View>
        <Row style={{ flexWrap: 'wrap' }}>
          {!profile && <Choice label={language === 'en' ? 'العربية' : 'English'} selected={false} onPress={() => setFamily(f => ({ ...f, uiLanguage: language === 'en' ? 'ar' : 'en' }))} />}
          {profile && !editor && tab !== 'settings' && <View style={s.badge}><Txt>⭐ {profile.stars}</Txt></View>}
          {profile && !editor && <Button secondary label={tab === 'settings' ? `× ${t('close')}` : `⚙ ${t('settingsTitle')}`} onPress={() => tab === 'settings' ? navigate('home') : openSettings()} testID={tab === 'settings' ? 'settings-close' : 'settings-open'} />}
        </Row>
      </Row>
    </View>
    {saveError && <View style={s.error}><Txt>{t('storageError')}</Txt><Button secondary label={t('retry')} onPress={() => persist(latest.current)} /></View>}
    <ScrollView ref={scroll} contentContainerStyle={[s.content, width < 360 && s.narrowGutter]} keyboardShouldPersistTaps="handled">
      {!profile && !editor && <WelcomeScreen onStart={() => { setEditor('new'); scroll.current?.scrollTo({ y: 0, animated: false }); }} />}
      {editor && <ProfileEditor onStepChange={() => scroll.current?.scrollTo({ y: 0, animated: false })} existingProfiles={family.profiles} key={editor === 'new' ? 'new' : editor.id} initial={editor === 'new' ? undefined : editor} onCancel={() => setEditor(null)} onSave={p => {
        stop(); setTask(null); setPlacement(false);
        setFamily(f => ({ ...f, activeId: p.id, uiLanguage: p.language, profiles: f.profiles.some(x => x.id === p.id) ? f.profiles.map(x => x.id === p.id ? p : x) : [...f.profiles, p] }));
        setEditor(null); setTab('home'); scroll.current?.scrollTo({ y: 0, animated: false });
      }} />}
      {profile && !editor && tab === 'home' && <View testID="today-page" style={{ gap: 16 }}>
        <ChildProfileCard profile={profile} />
        {placement ? <StartingCheck key={`${profile.id}:${language}`} profile={profile} onRecord={e => record(profile.id, e)} onDone={level => { update(profile.id, p => ({ ...p, assessed: { ...p.assessed, [language]: true }, startingLevel: { ...p.startingLevel, [language]: level } })); setPlacement(false); notify(t('checkDone')); }} onCancel={() => { stop(); setPlacement(false); }} /> : adventureItem && <>
          <Card style={s.adventureHero}>
            <Txt style={s.eyebrow}>{t('adventure')}</Txt>
            <View style={s.adventureScene}>
              <View style={s.adventureHalo} />
              <Art id={adventureItem} size={140} style={s.adventureArt} />
              <Row style={s.adventureWords}>
                <Text accessibilityLanguage="en" style={s.adventureWord}>{lesson(adventureItem, 'en').name}</Text>
                <Text accessibilityLanguage="ar" style={[s.adventureWord, s.adventureArabic]}>{lesson(adventureItem, 'ar').name}</Text>
              </Row>
            </View>
            <Txt style={[s.heroTitle, { textAlign: 'center' }]}>{nextTask ? t(nextTask.skill === 'listening' ? 'listen' : nextTask.skill) : t('complete')}</Txt>
            <Txt style={[s.body, { textAlign: 'center', marginTop: 4 }]}>{nextTask ? t(nextTask.skill === 'sound' ? 'soundInstruction' : nextTask.skill === 'recognition' ? 'choosePicture' : nextTask.skill === 'spelling' ? 'spellInstruction' : nextTask.skill === 'comprehension' ? 'todayStory' : 'todayListen') : t('todayDone')}</Txt>
            <Row style={s.adventureProgress}>{plan.map(step => <View key={step.id} style={[s.adventureSegment, completedTask(profile, step.id) && s.adventureSegmentDone]} />)}</Row>
            <Txt style={[s.muted, { textAlign: 'center' }]}>{completedSteps} / {plan.length} {t('steps')}</Txt>
            {nextTask ? <Button label={`✦ ${t(completedSteps ? 'continue' : 'start')}`} onPress={() => startTask(nextTask, 'adventure')} testID="adventure-start" /> : <Button label={`🧩 ${t('play')}`} onPress={() => navigate('play')} />}
          </Card>
          {!nextTask && familyPractice && <Card style={s.familyPractice}>
            <Txt style={s.heading}>{familyPractice[language].title}</Txt>
            <Txt style={s.body}>{familyPractice[language].instruction}</Txt>
            <View style={s.familyPhrases}>
              <Text accessibilityLanguage="en" style={s.adventureWord}>{familyPractice.en.phrase}</Text>
              <Text accessibilityLanguage="ar" style={[s.adventureWord, s.adventureArabic]}>{familyPractice.ar.phrase}</Text>
            </View>
          </Card>}
          <View testID="today-plan" style={{ gap: 8 }}>
            <Txt style={s.heading}>{t('todayPlan')}</Txt>
            <Row style={{ flexWrap: 'wrap', gap: 8, alignItems: 'stretch' }}>{plan.map((task, index) => {
              const done = completedTask(profile, task.id);
              const current = task.id === nextTask?.id;
              return <Pressable key={task.id} testID={`today-step-${index}`} accessibilityRole="button" accessibilityLabel={`${index + 1}. ${t(task.skill === 'listening' ? 'listen' : task.skill)}`} onPress={() => startTask(task, 'adventure')} style={({ pressed }) => ({ flexBasis: '46%', flexGrow: 1, padding: 12, borderRadius: 18, borderWidth: 1, borderColor: done ? '#AED6BC' : current ? C.primary : C.border, backgroundColor: done ? '#E5F5E8' : current ? C.pale : C.white, opacity: pressed ? 0.7 : 1 })}>
                <Row style={{ justifyContent: 'space-between' }}><Txt style={{ fontSize: 21 }}>{done ? '✓' : ICONS[task.skill]}</Txt><Txt style={{ color: C.primary }}>›</Txt></Row>
                <Txt style={{ fontSize: 12, marginTop: 4 }}>{index + 1}. {t(task.skill === 'listening' ? 'listen' : task.skill)}</Txt>
              </Pressable>;
            })}</Row>
          </View>
          {!profile.assessed[language] && <Button secondary label={t('startCheck')} onPress={() => setPlacement(true)} testID="start-check" />}
          {recallTasks(profile, language).find(task => NAMES.includes(task.item)) && <Button secondary testID="recall-start" label={`🧠 ${t('recallStart')}`} onPress={() => { const due = recallTasks(profile, language).find(task => NAMES.includes(task.item)); if (due) startTask(due, 'practice', language); }} />}
        </>}
      </View>}
      {profile && !editor && tab === 'explore' && <Library initialCategory={libraryCategory} onOpen={setDetail} />}
      {profile && !editor && tab === 'play' && (task ? <ActivityLanguage language={task.language}><Exercise onOtherLanguage={otherLanguage} key={`${profile.id}:${language}:${round}`} profile={profile} task={task} onRecord={e => record(profile.id, e)} onBack={() => navigate(task.source === 'adventure' ? 'home' : 'play')} onNext={() => {
        if (task.source === 'adventure') {
          const current = latest.current.profiles.find(p => p.id === profile.id) || profile;
          const next = dailyPlan(current, NAMES, today).find(p => !completedTask(current, p.id));
          if (next && next.id !== task.id) startTask(next, 'adventure'); else navigate('home');
        } else if(task.skill==='recall') { const current=latest.current.profiles.find(p=>p.id===profile.id)||profile;const next=recallTasks(current,task.language).find(t=>NAMES.includes(t.item));if(next)startTask(next,'practice',task.language);else navigate('home'); } else practice(task.skill, undefined, task.language);
      }} /></ActivityLanguage> : <PracticeMenu profile={profile} difficulty={practiceDifficulty} onDifficulty={setPracticeDifficulty} onStart={skill => practice(skill)} onRecall={(task, lang) => startTask(task, 'practice', lang)} onViewChange={() => scroll.current?.scrollTo({ y: 0, animated: false })} />)}
      {profile && !editor && tab === 'draw' && <DrawingStudio key={profile.id} profile={profile} onOpenStory={setDetail} onPractise={id => practice('spelling', id)} onDeleteArt={artId => update(profile.id, p => ({ ...p, artworks: p.artworks.filter(a => a.id !== artId) }))} onSave={(item, strokes) => {
        const at = Date.now(); update(profile.id, p => addEvent({ ...p, artworks: [...p.artworks, { id: uid(), at, item, strokes }].slice(-30) }, { id: uid(), date: localDate(at), at, item, language, skill: 'creativity', correct: true, hints: 0, attempts: 1, level: 1, source: 'practice' })); notify(t('savedArt'));
      }} />}
      {profile && !editor && tab === 'settings' && <SettingsSpace family={family} profile={profile} onSwitch={switchProfile} onEdit={() => { setEditor(profile); scroll.current?.scrollTo({ y: 0, animated: false }); }} onAdd={() => { setEditor('new'); scroll.current?.scrollTo({ y: 0, animated: false }); }} onUpdate={fn => update(profile.id, fn)} onFamily={setFamily} onReassess={() => { navigate('home'); update(profile.id, p => ({ ...p, assessed: { ...p.assessed, [language]: false } })); }} onRestore={value => { stop(); setTask(null); setDetail(null); setPlacement(false); setFamily(value); setTab('settings'); }} />}
    </ScrollView>
    {profile && !editor && tab !== 'settings' && <SafeAreaView edges={['bottom']} style={s.navSafe}><Row style={s.nav}>{(['home','explore','play','draw'] as const).map((name, i) => <Pressable key={name} accessibilityRole="tab" accessibilityState={{ selected: tab === name }} onPress={() => navigate(name)} style={[s.navItem, tab === name && s.navItemActive]}><Txt style={{ fontSize: 23 }}>{['🏡','🔎','🧩','🎨'][i]}</Txt><Txt style={[s.navLabel, tab === name && { color: C.primary }]}>{t(name)}</Txt></Pressable>)}</Row></SafeAreaView>}
    <Modal visible={!!detail} transparent animationType="none" onRequestClose={() => { stop(); setDetail(null); }}><View style={s.overlay}><View style={s.sheet}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.sheetContent}>{detail && <Story id={detail} rate={profile?.rate || 0.8} onClose={() => { stop(); setDetail(null); }} onPractise={storyLanguage => { const id = detail; stop(); setDetail(null); practice('spelling', id, storyLanguage); }} />}</ScrollView></View></View></Modal>
    <Modal visible={gate} transparent animationType="none" onRequestClose={() => setGate(false)}><View style={s.overlay}><View style={s.gateSheet}><SettingsGate key={String(gate)} onCancel={() => setGate(false)} onUnlock={() => { setGate(false); navigate('settings'); }} /></View></View></Modal>
    {!!toast && <Pressable onPress={() => setToast('')} accessibilityRole="alert" style={s.toast}><Txt style={{ color: '#fff', textAlign: 'center' }}>{toast}</Txt></Pressable>}
  </SafeAreaView></Context.Provider>;
}

function PhrasePair({ id }: { id: string }) {
  const {t,say,speaking,spoken,stop}=useUI(); const phrase=PHRASES[id];
  if(!phrase) return null;
  return <View style={s.phrasePair}><Txt style={s.eyebrow}>{t('phrasePair')}</Txt>{(['en','ar'] as const).map(lang=><View key={lang} style={s.phraseLine}><Text style={[s.phraseText,{writingDirection:lang==='ar'?'rtl':'ltr',fontFamily:lang==='ar'?undefined:'Poppins_600SemiBold'}]}>{phrase.text[lang]}</Text><Button secondary label={speaking&&spoken===phrase.text[lang]?`■ ${t('stop')}`:`🔊 ${lang==='ar'?'العربية':'English'}`} onPress={()=>speaking&&spoken===phrase.text[lang]?stop():say(phrase.text[lang],undefined,lang)} style={s.compactBtn} /></View>)}</View>;
}
function PracticeMenu({ profile, difficulty, onDifficulty, onStart, onRecall, onViewChange }: { profile: Profile; difficulty: number; onDifficulty: (value: number) => void; onStart: (skill: Skill) => void; onRecall: (task: Task, language: Language) => void; onViewChange: () => void }) {
  const { t, language, stop } = useUI();
  const { width } = useWindowDimensions();
  const [everydayOpen, setEverydayOpen] = useState(false);
  const labels = EVERYDAY_LABELS[language];
  function showEveryday(open: boolean) { stop(); setEverydayOpen(open); onViewChange(); }
  if (everydayOpen) return <EverydayPractice key={profile.id} onBack={() => showEveryday(false)} onViewChange={onViewChange} />;
  const games: ({ skill: Skill; art: string; note: Key } | { skill: 'everyday' })[] = [
    { skill: 'sound', art: 'Dog', note: 'practiceSoundNote' },
    { skill: 'recognition', art: 'Apple', note: 'practicePictureNote' },
    { skill: 'phrase', art: 'Cat', note: 'practicePhraseNote' },
    ...(learningStyle(profile) === 'letters' ? [{ skill: 'spelling' as Skill, art: 'Rabbit', note: 'practiceLettersNote' as Key }] : []),
    { skill: 'comprehension', art: 'Elephant', note: 'practiceQuestionNote' },
    { skill: 'listening', art: 'Lion', note: 'practiceStoryNote' },
    { skill: 'everyday' },
  ];
  return <View testID="practice-menu" style={{ gap: 18 }}>
    <View style={s.practiceHero}><Row style={{ gap: 10, alignItems: 'center' }}><View style={{ flex: 1 }}>
      <Txt style={s.eyebrow}>{language === 'ar' ? 'العربية' : 'English'} · {t('play')}</Txt>
      <Txt style={s.practiceHeroTitle}>{t('playHeading')}</Txt><Txt style={s.body}>{t('playIntro')}</Txt>
    </View><Art id="Lion" size={90} style={{ borderRadius: 28 }} /></Row></View>
    <View style={{ gap: 8 }}><Txt style={s.heading}>{t('practiceLevelTitle')}</Txt><Row style={{ flexWrap: 'wrap', gap: 8 }}>{[0,1,2,3].map(value => <Choice key={value} testID={`practice-level-${value}`} selected={difficulty === value} label={t((['practiceAuto','practiceEasy','practiceGrowing','practiceChallenge'] as const)[value])} onPress={() => onDifficulty(value)} />)}</Row><Txt style={s.muted}>{t((['practiceAutoNote','practiceEasyNote','practiceGrowingNote','practiceChallengeNote'] as const)[difficulty])}</Txt></View>
    <Row style={{ flexWrap: 'wrap', gap: 12, alignItems: 'stretch' }}>{games.map((game, index) => {
      const tone = PLAY_COLORS[index % PLAY_COLORS.length];
      const { skill } = game;
      const title = game.skill === 'everyday' ? labels.title : t(game.skill === 'listening' ? 'listen' : game.skill);
      const note = game.skill === 'everyday' ? labels.note : t(game.note);
      return <Pressable key={skill} testID={skill === 'everyday' ? 'everyday-open' : `practice-${skill}`} accessibilityRole="button" accessibilityLabel={`${title}. ${note}`} onPress={() => skill === 'everyday' ? showEveryday(true) : onStart(skill)} style={({ pressed }) => [s.practiceGame, { flexBasis: width >= 700 ? '30%' : '46%', flexGrow: skill === 'everyday' ? 0 : 1, backgroundColor: tone.tint, borderColor: tone.color + '55', opacity: pressed ? 0.75 : 1 }]}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}><View style={[s.practiceGameIcon, { backgroundColor: '#FFFFFFCC' }]}><Txt style={{ fontSize: 22 }}>{skill === 'everyday' ? '🏠' : ICONS[skill]}</Txt></View><Txt style={{ color: tone.color, fontSize: 12 }}>{skill === 'everyday' ? labels.levelRange : `${t('practiceLevel')} ${difficulty || skillLevel(profile, skill, language)}`}</Txt></Row>
        {game.skill === 'everyday' ? <Image source={require('./assets/images/home-classroom.jpg')} style={s.everydayTileArt} /> : <Art id={game.art} size={82} style={{ alignSelf: 'center', marginVertical: 10, borderRadius: 24 }} />}
        <Txt style={s.practiceGameTitle}>{title}</Txt>
        <Txt style={s.practiceGameNote}>{note}</Txt>
        <Row style={[s.practiceGameAction, { backgroundColor: tone.color }]}><Txt style={s.practiceGameActionText}>{t('playGame')}</Txt><Txt style={s.practiceGameActionText}>{language === 'ar' ? '←' : '→'}</Txt></Row>
      </Pressable>;
    })}</Row>
    {recallTasks(profile, language).some(task => NAMES.includes(task.item)) && <RecallCard profile={profile} onStart={onRecall} />}
  </View>;
}
const EVERYDAY_SCENES = {
  home: require('./assets/images/everyday/home-scene.jpg'),
  classroom: require('./assets/images/everyday/classroom-scene.jpg'),
};
type EverydayGroup = keyof typeof EVERYDAY_SCENES;
function EverydayPractice({ onBack, onViewChange }: { onBack: () => void; onViewChange: () => void }) {
  const { language: defaultLanguage, stop } = useUI();
  const [language, setLanguage] = useState(defaultLanguage);
  const [group, setGroup] = useState<EverydayGroup>();
  const [browsing, setBrowsing] = useState(false);
  const [level, setLevel] = useState(0);
  const [index, setIndex] = useState(0);
  const labels = EVERYDAY_LABELS[language];
  const words = EVERYDAY_WORDS[group || 'home'];
  const situations = EVERYDAY_SITUATIONS[group || 'home'];
  const total = level === 3 ? situations.length : words.length;
  function selectLevel(value: number) {
    stop();
    setLevel(value);
    setIndex(0);
  }
  function choosePlace(value?: EverydayGroup) {
    selectLevel(0);
    setBrowsing(false);
    setGroup(value);
    onViewChange();
  }
  function next() {
    stop();
    if (index + 1 < total) setIndex(index + 1);
    else selectLevel((level + 1) % labels.levels.length);
  }
  const roundKey = `${group}:${level}:${index}:${language}`;
  return <ActivityLanguage language={language}><View testID="everyday-screen" style={{ gap: 16 }}>
    <Row style={s.everydayToolbar}>
      <Button secondary label={`${language === 'ar' ? '→' : '←'} ${group ? labels.reset : labels.close}`} onPress={group ? () => choosePlace() : onBack} style={s.everydayCompactButton} />
      <Row style={s.everydayLanguage}>{(['en', 'ar'] as const).map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: value === language }} onPress={() => { stop(); setLanguage(value); }} style={[s.everydayLangOption, value === language && s.everydayLangActive]}>
        <Text style={s.everydayLangText}>{value === 'en' ? 'English' : 'العربية'}</Text>
      </Pressable>)}</Row>
    </Row>
    {!group ? <>
      <Heading title={labels.title} note={labels.note} />
      <Row style={s.everydayPlaces}>{(['home', 'classroom'] as const).map(place => <Pressable key={place} testID={`everyday-place-${place}`} accessibilityRole="button" accessibilityLabel={labels[place]} onPress={() => choosePlace(place)} style={({ pressed }) => [s.everydayPlace, pressed && { opacity: 0.8 }]}>
        <Image source={EVERYDAY_SCENES[place]} style={s.everydayPlaceArt} />
        <View style={s.everydayPlaceCopy}><Txt style={s.heading}>{labels[place]}</Txt><Txt style={s.body}>{labels[place === 'home' ? 'homeDetail' : 'classroomDetail']}</Txt>
          <Txt style={s.everydayPlaceAction}>{labels.play} {language === 'ar' ? '←' : '→'}</Txt>
        </View>
      </Pressable>)}</Row>
    </> : <>
      <View style={s.everydayTopic}><Row style={{ alignItems: 'center', gap: 14 }}>
        <Image source={EVERYDAY_SCENES[group]} style={s.everydayTopicArt} />
        <View style={{ flex: 1 }}><Txt style={s.practiceHeroTitle}>{labels[group]}</Txt><Txt style={s.body}>{labels[group === 'home' ? 'homeDetail' : 'classroomDetail']}</Txt></View>
      </Row><Button secondary label={browsing ? labels.play : labels.browse} onPress={() => { stop(); setBrowsing(value => !value); onViewChange(); }} style={s.everydayCompactButton} /></View>
      {browsing ? <EverydayWordGuide key={group} words={words} /> : <>
        <View style={s.everydayLevelPanel}>
          <Txt style={s.label}>{labels.levelPicker}</Txt>
          <Row style={s.everydayLevelGrid}>{labels.levels.map((label, value) => <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: level === value }} onPress={() => { if (value !== level) selectLevel(value); }} style={[s.everydayLevelOption, value === level && s.everydayLevelActive]}>
            <Txt style={[s.everydayLevelNumber, value === level && s.everydayOnDark]}>{value + 1}</Txt><Txt style={[s.everydayLevelName, value === level && s.everydayOnDark]}>{label}</Txt>
          </Pressable>)}</Row>
          <Row style={s.adventureProgress}>{Array.from({ length: total }, (_, step) => <View key={step} style={[s.adventureSegment, step < index && s.adventureSegmentDone, step === index && { backgroundColor: '#9D89E0' }]} />)}</Row>
          <Txt style={s.muted}>{index + 1} / {total}</Txt>
        </View>
        <View style={s.everydayExercise}>{level === 3
          ? <EverydaySituationRound key={roundKey} situation={situations[index][language]} onNext={next} last={index + 1 === total} />
          : <EverydayRound key={roundKey} index={index} level={level} words={words} onNext={next} />}
        </View>
      </>}
    </>}
  </View></ActivityLanguage>;
}
function EverydayWordGuide({ words }: { words: typeof EVERYDAY_WORDS.home }) {
  const { language, say, stop, spoken, speaking, t } = useUI();
  const labels = EVERYDAY_LABELS[language];
  return <Row style={s.everydayPlaces}>{words.map(word => {
    const entry = word[language];
    const playing = speaking && spoken === entry.sentence;
    return <View key={word.en.name} style={s.everydayGuideCard}>
      <Image source={word.image} style={s.everydayGuideArt} />
      <View style={s.everydayPlaceCopy}><Txt style={s.heading}>{entry.name}</Txt><Txt style={s.body}>{entry.clue}</Txt>
        <Text accessibilityLanguage="en" style={s.adventureWord}>{word.en.sentence}.</Text>
        <Text accessibilityLanguage="ar" style={[s.adventureWord, s.adventureArabic]}>{word.ar.sentence}.</Text>
        <Button secondary label={playing ? t('stop') : `🔊 ${labels.hear}`} onPress={() => playing ? stop() : say(entry.sentence)} style={s.everydayCompactButton} />
      </View>
    </View>;
  })}</Row>;
}
function EverydaySituationRound({ situation, onNext, last }: { situation: (typeof EVERYDAY_SITUATIONS.home)[number]['en']; onNext: () => void; last: boolean }) {
  const { language, say, stop, speaking, spoken, t } = useUI();
  const labels = EVERYDAY_LABELS[language];
  const [options] = useState(() => shuffled(situation.responses));
  const [answer, setAnswer] = useState<string>();
  const done = answer === situation.responses[0];
  const playing = speaking && spoken === situation.scene;
  return <View style={{ gap: 12 }}>
    <Txt style={s.eyebrow}>{labels.instructions[3]}</Txt>
    <View style={s.everydayPrompt}><Txt style={s.heading}>{situation.scene}</Txt>
      <Button secondary label={playing ? t('stop') : `🔊 ${labels.hear}`} onPress={() => playing ? stop() : say(situation.scene)} style={s.everydayCompactButton} />
    </View>
    {options.map(option => <Choice key={option} label={option} selected={option === answer} onPress={() => { if (!done) setAnswer(option); }} />)}
    {answer && <View style={s.everydayFeedback}><Txt accessibilityRole="alert" style={s.body}>{done ? situation.explanation : labels.retry}</Txt></View>}
    {done && <Button label={last ? labels.restart : labels.next} onPress={onNext} />}
  </View>;
}
function EverydayRound({ index, level, words, onNext }: { index: number; level: number; words: typeof EVERYDAY_WORDS.home; onNext: () => void }) {
  const { language, say, stop, speaking, spoken, t } = useUI();
  const labels = EVERYDAY_LABELS[language];
  const word = words[index];
  const entry = word[language];
  const prompt = [entry.name, entry.clue, entry.sentence][level];
  const [choices] = useState(() => shuffled([word, ...shuffled(words.filter(option => option !== word)).slice(0, level === 0 ? 1 : 3)]));
  const [tiles] = useState(() => {
    const tokens = entry.sentence.split(' ');
    const order = shuffled(tokens.map((_, i) => i));
    return (order.map(i => tokens[i]).join(' ') === entry.sentence ? [...order.slice(1), order[0]] : order).map(i => tokens[i]);
  });
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<'correct' | 'retry'>();
  const done = result === 'correct';
  const last = index === words.length - 1;
  const built = selected.map(i => tiles[i]).join(' ');
  return <View style={{ gap: 10 }}>
    <Txt style={s.body}>{labels.instructions[level]}</Txt>
    <View style={s.everydayPrompt}>{level === 2 ? <Image source={word.image} accessibilityLabel={entry.name} style={s.everydayPromptArt} /> : <Txt style={s.everydayWordPrompt}>{prompt}</Txt>}
      {level === 2 && <Txt style={s.body}>{entry.clue}</Txt>}
      <Button secondary label={speaking && spoken === prompt ? t('stop') : `🔊 ${labels.hear}`} onPress={() => speaking && spoken === prompt ? stop() : say(prompt)} style={s.everydayCompactButton} />
    </View>
    {level < 2 ? <Row style={s.wrap}>{choices.map((option, i) => <Pressable key={option.en.name} testID={`everyday-picture-${i}`} accessibilityRole="button" accessibilityLabel={option[language].name} disabled={done} onPress={() => setResult(option === word ? 'correct' : 'retry')} style={({ pressed }) => [s.everydayPicture, pressed && { opacity: 0.8 }, done && option === word && s.everydayPictureCorrect]}>
      <Image source={option.image} style={s.everydayAnswerArt} />
      {done && option === word && <Txt style={s.everydayCorrectMark}>✓ {labels.correctAnswer}</Txt>}
    </Pressable>)}</Row> : <>
      <Txt testID="everyday-built" style={s.body}>{built || '…'}</Txt>
      <Row style={s.wrap}>{tiles.map((tile, i) => <Button key={i} secondary testID={`everyday-tile-${i}`} label={tile} disabled={done || selected.includes(i)} onPress={() => { setResult(undefined); setSelected(current => [...current, i]); }} />)}</Row>
      <Row style={s.wrap}>
        <Button secondary label={t('undo')} disabled={done || !selected.length} onPress={() => { setResult(undefined); setSelected(current => current.slice(0, -1)); }} />
        <Button label={t('practiceCheckSentence')} disabled={done || selected.length !== tiles.length} onPress={() => setResult(built === entry.sentence ? 'correct' : 'retry')} />
      </Row>
    </>}
    {result && <Txt accessibilityRole="alert" style={s.body}>{done ? `✓ ${labels.correct}` : labels.retry}</Txt>}
    {done && <>
      <Text accessibilityLanguage="en" style={s.adventureWord}>{word.en.sentence}.</Text>
      <Text accessibilityLanguage="ar" style={[s.adventureWord, s.adventureArabic]}>{word.ar.sentence}.</Text>
      <Button label={!last ? labels.next : labels.levelUp} onPress={onNext} />
    </>}
  </View>;
}
function RecallCard({profile,onStart}:{profile:Profile;onStart:(task:Task,language:Language)=>void}) {
  const {t,language}=useUI();const due=recallTasks(profile,language).filter(task=>NAMES.includes(task.item));
  return <Card style={s.memoryCard}><Row style={{alignItems:'flex-start'}}><Txt style={s.bigIcon}>🧠</Txt><View style={{flex:1}}><Txt style={s.heading}>{t(due.length?'recallHeading':'recallEmpty')}</Txt><Txt style={s.muted}>{due.length?`${due.length} ${t('recallReady')}`:t('recallEmptyBody')}</Txt></View></Row>{due[0]&&<Button testID="recall-start" label={t('recallStart')} onPress={()=>onStart(due[0],language)} />}</Card>;
}
function MemoryReport({profile,language}:{profile:Profile;language:Language}) {
  const {t}=useUI();const result=recallReport(profile,language),evidence=vocabularyEvidence(profile,language);
  return <View style={s.memoryReport}><Heading title={`🧠 ${t('recallHeading')}`} note={t('recallReportNote')} /><Row style={s.wrap}>{([[evidence.recognized,'wordsRecognized'],[result.checked,'recallChecked'],[result.remembered,'recallEvidence'],[result.due,'recallReady']] as const).map(([value,key])=><View key={key} style={s.memoryStat}><Txt testID={`memory-${key}`} style={s.statNumber}>{value}</Txt><Txt style={s.muted}>{t(key)}</Txt></View>)}</Row>
    <Txt style={s.label}>{t('recallNext')}</Txt><Txt style={s.body}>{result.needsPractice.length?`${t('recallNeedsPractice')}: ${result.needsPractice.map(id=>lesson(id,language).name).join(' · ')}`:result.due?`${result.due} ${t('recallReady')}`:t(result.checked?'keepGoing':'recallNoEvidence')}</Txt>
  </View>;
}

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const { t, language } = useUI();
  const { width } = useWindowDimensions();
  const [showDetails, setShowDetails] = useState(false);
  return <View testID="welcome-page" style={{ gap: 20 }}>
    <View style={[s.welcomePanel, width >= 700 && { flexDirection: language === 'ar' ? 'row-reverse' : 'row', alignItems: 'center' }]}>
      <View style={[s.welcomeScene, width >= 700 && { width: '44%' }]}>
        <View style={s.sceneSun} /><View style={s.sceneHill} />
        <View style={s.sceneSpark}><Txt style={{ color: '#B47920', fontSize: 26 }}>✦</Txt></View>
        <View style={s.sceneLion}><Art id="Lion" size={155} style={{ borderRadius: 70 }} /></View>
        <View style={s.sceneRabbit}><Art id="Rabbit" size={80} style={{ borderRadius: 30 }} /></View>
        <View style={s.sceneApple}><Art id="Apple" size={58} /></View>
        <View style={s.sceneLabel}><Txt style={s.sceneLabelText}>✧ {t('curiosityStarts')}</Txt></View>
      </View>
      <View style={s.welcomeCopy}>
        <Txt style={s.welcomeEyebrow}>{t('welcomeEyebrow')}</Txt>
        <Txt accessibilityRole="header" style={s.welcomeTitle}>{t('welcomeTitle')}</Txt>
        <Txt style={s.welcomeDescription}>{t('welcomeDescription')}</Txt>
        <Button testID="setup" label={`${t('meetExplorer')} ${language === 'ar' ? '←' : '→'}`} onPress={onStart} style={s.welcomeCTA} />
        <Txt style={[s.muted, { textAlign: 'center' }]}>{t('setupTime')}</Txt>
      </View>
    </View>
    <View><Txt style={s.heading}>{t('littleStepsTitle')}</Txt><Txt style={s.muted}>{t('littleStepsBody')}</Txt></View>
    <Row style={[s.wrap, { alignItems: 'stretch', marginVertical: 0 }]}>{([
      ['📖', 'welcomeStories', 'welcomeStoriesBody', '#EEE7FB'],
      ['🧩', 'welcomePractice', 'welcomePracticeBody', '#E8F1DD'],
      ['🎨', 'welcomeCreate', 'welcomeCreateBody', '#FDEBD9'],
    ] as const).map(([icon, title, body, color]) => <View key={title} style={s.welcomeFeature}><View style={[s.featureIcon, { backgroundColor: color }]}><Txt style={{ fontSize: 24 }}>{icon}</Txt></View><Txt style={s.featureTitle}>{t(title)}</Txt><Txt style={s.muted}>{t(body)}</Txt></View>)}</Row>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: showDetails }} onPress={() => setShowDetails(v => !v)} style={s.parentWelcome}><Row style={{ alignItems: 'flex-start' }}><Txt style={{ fontSize: 25 }}>♡</Txt><View style={{ flex: 1 }}><Txt style={s.heading}>{t('madeForFamilies')}</Txt><Txt style={s.muted}>{t('madeForFamiliesBody')}</Txt></View><Txt>{showDetails ? '−' : '+'}</Txt></Row>{showDetails && <View style={s.welcomeDetails}><Txt style={s.body}>{t('welcomeParentDetail')}</Txt></View>}</Pressable>
  </View>;
}
function ProfilePreview({ name, age, avatar, language: learningLanguage, goal, minutes, learningMode }: { name: string; age: number; avatar: string; language: Language; goal: Goal; minutes: number; learningMode?:'pictures'|'letters' }) {
  const { t } = useUI();
  return <View testID="profile-preview" style={s.profilePreview}>
    <View style={s.previewAvatar}><Txt style={{ fontSize: 43, lineHeight: 58 }}>{avatar}</Txt></View>
    <Txt style={s.previewGreeting}>{translate(learningLanguage, 'hello')}, {name || t('yourExplorer')}!</Txt>
    <Row style={[s.wrap, { justifyContent: 'center' }]}><View style={s.detailPill}><Txt style={s.detailPillText}>{age} {t('yearsOld')}</Txt></View><View style={s.detailPill}><Txt style={s.detailPillText}>{learningLanguage === 'ar' ? 'العربية' : 'English'}</Txt></View></Row>
    <View style={s.previewDivider} /><Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}><Txt style={s.muted}>{t('goal')}</Txt><Txt style={s.choiceText}>{t(goal)}</Txt></Row><Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 8 }}><Txt style={s.muted}>{t('dailyRoutine')}</Txt><Txt style={s.choiceText}>{minutes} {t('minutes')}</Txt></Row>{learningMode&&<View style={s.detailPill}><Txt style={s.detailPillText}>{t(learningMode==='pictures'?'pictureMode':'letterMode')}</Txt></View>}
  </View>;
}
function ProfileEditor({ initial, existingProfiles, onStepChange, onSave, onCancel }: { initial?: Profile; existingProfiles: Profile[]; onStepChange: () => void; onSave: (p: Profile) => void; onCancel: () => void }) {
  const { t, language } = useUI();
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initial?.name || '');
  const [age, setAge] = useState(initial?.age || 5);
  const [lang, setLang] = useState<Language>(initial?.language || language);
  const [style,setStyle] = useState<'pictures'|'letters'>(initial?learningStyle(initial):'pictures');
  const [goal, setGoal] = useState<Goal>(initial?.goal || 'vocabulary');
  const [avatar, setAvatar] = useState(initial?.avatar || '🦁');
  const [minutes, setMinutes] = useState(initial?.limitMinutes || 10);
  const [rate, setRate] = useState(initial?.rate || 0.8);
  const [reducedMotion, setReducedMotion] = useState(initial?.reducedMotion || false);
  const [touched, setTouched] = useState(false);
  const normalized = name.trim().normalize('NFKC').toLocaleLowerCase();
  const duplicate = existingProfiles.some(p => p.id !== initial?.id && p.name.trim().normalize('NFKC').toLocaleLowerCase() === normalized);
  const validName = !!normalized && !duplicate;
  function move(next: number) { setStep(next); requestAnimationFrame(onStepChange); }
  function save() {
    setTouched(true); if (!validName) { move(0); return; }
    const p = initial ? { ...initial, name: name.trim(), age, language: lang, goal, avatar } : createProfile(name, age, lang, goal, avatar);
    onSave({ ...p, learningStyle:style, limitMinutes: minutes, rate, reducedMotion });
  }
  const stepKeys = ['aboutExplorer','learningPreferences','readyToExplore'] as const;
  return <View testID="profile-editor" style={{ gap: 18 }}>
    <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}><Txt style={s.welcomeEyebrow}>{t(initial ? 'edit' : 'setup')}</Txt><Button secondary label={t('cancel')} onPress={onCancel} /></Row>
    <Row style={{ alignItems: 'flex-start', gap: 7 }}>{stepKeys.map((key, i) => <View key={key} style={{ flex: 1, gap: 7 }}><View style={[s.onboardingTrack, i <= step && { backgroundColor: C.primary }]} /><Txt style={[s.stepLabel, language === 'ar' && { fontSize: 12, lineHeight: 20 }, i === step && { color: C.primary }]}>{i + 1}. {t(key)}</Txt></View>)}</Row>
    <View><Txt accessibilityRole="header" style={s.onboardingTitle}>{t(step === 0 ? 'profileTitle' : step === 1 ? 'preferencesTitle' : 'reviewProfileTitle')}</Txt><Txt style={s.body}>{t(step === 0 ? 'profileSubtitle' : step === 1 ? 'preferencesSubtitle' : 'reviewProfileSubtitle')}</Txt></View>
    <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 }}>
      {width < 700 && step === 2 && <View style={{ width: '100%' }}><Txt style={[s.welcomeEyebrow, { marginBottom: 10 }]}>{t('explorerPreview')}</Txt><ProfilePreview name={name.trim()} age={age} avatar={avatar} language={lang} goal={goal} minutes={minutes} learningMode={style} /></View>}
      <View style={{ flex: 1, minWidth: Math.min(width - 76, 320) }}>
        {step === 0 && <Card>
          <Txt style={s.label}>{t('nickname')}</Txt><Txt style={s.muted}>{t('nicknameHelp')}</Txt><Input testID="nickname" accessibilityLabel={t('nickname')} placeholder={t('nicknamePlaceholder')} value={name} onChangeText={setName} onBlur={() => setTouched(true)} maxLength={24} autoCapitalize="words" returnKeyType="next" onSubmitEditing={() => { setTouched(true); if (validName) move(1); }} />
          {touched && !validName && <Txt testID="name-error" accessibilityRole="alert" style={s.errorText}>{t(duplicate ? 'duplicateNickname' : 'nicknameRequired')}</Txt>}
          <Txt style={s.label}>{t('age')}</Txt><Row style={s.wrap}>{[4,5,6,7,...(initial?.age === 8 ? [8] : [])].map(n => <Choice testID={`profile-age-${n}`} key={n} selected={age === n} label={String(n)} onPress={() => { setAge(n); if(!initial)setStyle(n<=5?'pictures':'letters'); }} />)}</Row><Txt style={s.muted}>{t('ageHelp')}</Txt>
          <Txt style={s.label}>{t('avatar')}</Txt><Row style={[s.wrap, { justifyContent: 'space-between' }]}>{[['🦁','Lion'],['🐰','Rabbit'],['🐧','Penguin'],['🦒','Giraffe']].map(([a,id]) => <Pressable testID={`profile-avatar-${id}`} key={id} accessibilityRole="button" accessibilityLabel={lesson(id, language).name} accessibilityState={{ selected: avatar === a }} onPress={() => setAvatar(a)} style={[s.avatarChoice, avatar === a && s.avatarSelected]}><Art id={id} size={48} style={{ backgroundColor: 'transparent' }} /><Txt style={[s.avatarLabel, avatar === a && { color: C.primary }]}>{lesson(id, language).name}</Txt>{avatar === a && <View style={s.avatarTick}><Txt style={{ color: '#fff', fontSize: 10, lineHeight: 16 }}>✓</Txt></View>}</Pressable>)}</Row>
        </Card>}
        {step === 1 && <Card>
          <Txt style={s.label}>{t('language')}</Txt><Txt style={s.muted}>{t('languageHelp')}</Txt><Row style={s.wrap}>{(['en','ar'] as const).map(l => <Choice testID={`profile-language-${l}`} key={l} selected={lang === l} label={l === 'ar' ? 'العربية' : 'English'} onPress={() => setLang(l)} />)}</Row>
          <Txt style={s.label}>{t('learningStyle')}</Txt><Txt style={s.muted}>{t('learningStyleHelp')}</Txt><Row style={s.wrap}>{(['pictures','letters'] as const).map(mode=><Choice key={mode} testID={`profile-style-${mode}`} selected={style===mode} label={t(mode==='pictures'?'picturesStyle':'lettersStyle')} onPress={()=>setStyle(mode)} />)}</Row>
          <Txt style={s.label}>{t('goal')}</Txt>{(['vocabulary','reading'] as const).map(g => <Pressable key={g} testID={`profile-goal-${g}`} accessibilityRole="button" accessibilityState={{ selected: goal === g }} onPress={() => setGoal(g)} style={[s.goalOption, goal === g && s.goalSelected]}><Row style={{ alignItems: 'flex-start' }}><Txt style={{ fontSize: 23 }}>{g === 'vocabulary' ? '🌱' : '📚'}</Txt><View style={{ flex: 1 }}><Txt style={s.heading}>{t(g)}</Txt><Txt style={s.muted}>{t(g === 'vocabulary' ? 'vocabularyDetail' : 'readingDetail')}</Txt></View><Txt style={{ color: C.primary }}>{goal === g ? '●' : '○'}</Txt></Row></Pressable>)}
          <Txt style={s.label}>{t('dailyRoutine')}</Txt><Txt style={s.muted}>{t('routineHelp')}</Txt><Row style={s.wrap}>{[5,10,15,20].map(n => <Choice testID={`profile-limit-${n}`} key={n} selected={minutes === n} label={`${n} ${t('minutes')}`} onPress={() => setMinutes(n)} />)}</Row>
          <Txt style={s.label}>{t('speed')}</Txt><Row style={s.wrap}>{([0.65,0.8,1] as const).map((n,i) => <Choice key={n} selected={rate === n} label={t(['slow','normal','fast'][i] as Key)} onPress={() => setRate(n)} />)}</Row>
          <Row style={[s.wrap, { justifyContent: 'space-between' }]}><View style={{ flex: 1 }}><Txt style={s.label}>{t('motion')}</Txt><Txt style={s.muted}>{t('motionHelp')}</Txt></View><Choice selected={reducedMotion} label={t(reducedMotion ? 'on' : 'off')} onPress={() => setReducedMotion(v => !v)} /></Row>
        </Card>}
        {step === 2 && <Card style={{ backgroundColor: '#F2F5FF' }}>
          <Txt style={s.heading}>{t('firstAdventure')}</Txt><Txt style={s.body}>{t('firstAdventureBody')}</Txt>
          {(['listening','sound',style==='letters'?'spelling':'recognition','comprehension'] as Skill[]).map((skill,i) => <Row key={skill} style={{ paddingVertical: 12, borderBottomWidth: i < 3 ? 1 : 0, borderColor: '#DCE3F5' }}><View style={s.miniStep}><Txt style={{ color: C.green }}>{i + 1}</Txt></View><Txt style={{ flex: 1 }}>{ICONS[skill as Skill]} {t(skill as Skill)}</Txt></Row>)}
          <Txt style={[s.muted, { marginTop: 16 }]}>{t('changeLater')}</Txt>
          {initial && <View style={s.preservedNote}><Txt style={s.muted}>✓ {t('progressPreserved')}</Txt></View>}
        </Card>}
      </View>
      {width >= 700 && <View style={{ width: width >= 700 ? 280 : '100%' }}><Txt style={[s.welcomeEyebrow, { marginBottom: 10 }]}>{t('explorerPreview')}</Txt><ProfilePreview name={name.trim()} age={age} avatar={avatar} language={lang} goal={goal} minutes={minutes} learningMode={style} /></View>}
    </Row>
    <View style={s.editorActions}><Row style={{ alignItems: 'stretch' }}>{step > 0 && <Button testID="profile-back" secondary label={t('back')} onPress={() => move(step - 1)} style={{ flex: 1 }} />}{step < 2 ? <Button testID="profile-next" label={`${t('continueSetup')} ${language === 'ar' ? '←' : '→'}`} disabled={step === 0 && !validName} onPress={() => move(step + 1)} style={{ flex: 2 }} /> : <Button testID="profile-save" label={t(initial ? 'save' : 'createExplorer')} onPress={save} style={{ flex: 2 }} />}</Row></View>
  </View>;
}
function ChildProfileCard({ profile }: { profile: Profile }) {
  const { t } = useUI();
  return <Row style={{ gap: 12, alignItems: 'center' }}><View style={s.passportAvatar}><Txt style={{ fontSize: 34, lineHeight: 48 }}>{profile.avatar}</Txt></View><Txt style={[s.profileName, { flex: 1 }]}>{t('hello')}, {profile.name}!</Txt></Row>;
}
function SettingsGate({ onUnlock, onCancel }: { onUnlock: () => void; onCancel: () => void }) {
  const { t } = useUI();
  const [numbers] = useState(() => [12 + Math.floor(Math.random() * 9), 11 + Math.floor(Math.random() * 9)]);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);
  function submit() {
    const normalized = answer.replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776));
    if (normalized.trim() && Number(normalized) === numbers[0] + numbers[1]) onUnlock(); else setWrong(true);
  }
  return <><Heading title={t('gate')} note={t('gateBody')} /><Text testID="gate-challenge" style={[s.heroTitle, { textAlign: 'center', padding: 12 }]}>{numbers[0]} + {numbers[1]} = ?</Text><Input testID="gate-answer" accessibilityLabel={t('gateHint')} placeholder={t('gateHint')} keyboardType="number-pad" value={answer} onChangeText={setAnswer} onSubmitEditing={submit} maxLength={3} />{wrong && <Txt accessibilityRole="alert" style={s.errorText}>{t('wrongGate')}</Txt>}<Button testID="gate-unlock" label={t('unlock')} onPress={submit} /><Button secondary label={t('cancel')} onPress={onCancel} /></>;
}
function StartingCheck({ profile, onRecord, onDone, onCancel }: { profile: Profile; onRecord: (e: LearningEvent) => void; onDone: (level: number) => void; onCancel: () => void }) {
  const { t, language, say, stop } = useUI();
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const targets = ['Cat', 'Apple', 'Elephant'];
  const target = targets[step];
  const options = React.useMemo(() => shuffled([target, ...shuffled(NAMES.filter(n => n !== target)).slice(0, 2)]), [step]);
  function choose(id: string) {
    if (picked) return;
    stop(); setPicked(id);
    const correct = id === target;
    if (correct) setScore(v => v + 1);
    const at = Date.now();
    onRecord({ id: uid(), date: localDate(at), at, item: target, language, skill: 'recognition', correct, hints: 0, attempts: 1, level: profile.startingLevel[language], source: 'placement' });
  }
  return <Card><Heading title={`${t('placement')} · ${step + 1}/3`} note={t('choosePicture')} /><Txt style={[s.heroTitle, { textAlign: 'center' }]}>{lesson(target, language).name}</Txt><Button secondary label={`🔊 ${t('hearWord')}`} onPress={() => say(lesson(target, language).name)} /><Row style={{ justifyContent: 'center', flexWrap: 'wrap' }}>{options.map(id => <Pressable key={id} accessibilityRole="button" accessibilityLabel={lesson(id, language).name} disabled={!!picked} onPress={() => choose(id)} style={[s.pictureOption, picked === id && { borderColor: C.primary }]}><Art id={id} size={76} /></Pressable>)}</Row>{picked && <><Txt style={s.feedback}>{picked === target ? t('correct') : t('supported')}</Txt><Button label={t(step === 2 ? 'done' : 'next')} onPress={() => { stop(); if (step === 2) onDone(score === 3 ? 3 : score >= 2 ? 2 : 1); else { setStep(v => v + 1); setPicked(null); } }} /></>}<Button secondary label={t('cancel')} onPress={onCancel} /></Card>;
}
function OfflineCard({ activity, done, onDone }: { activity: string[]; done: boolean; onDone: () => void }) {
  const { t } = useUI();
  return <Card style={s.offlineCard}><Txt style={s.eyebrow}>🌿 {t('offline')} · {t('grownup')}</Txt><Heading title={activity[0]} note={activity[1]} /><Txt style={s.muted}>{activity[2]}</Txt><Button secondary label={done ? `✓ ${t('offlineSaved')}` : t('offlineDone')} disabled={done} onPress={onDone} /></Card>;
}
function CategoryCards({ onSelect }: { onSelect: (cat: string) => void }) {
  const { language } = useUI();
  return <Row style={[s.wrap, { alignItems: 'stretch' }]}>{(['animals','fruits','veggies','foods'] as const).map((cat, i) => <Pressable key={cat} accessibilityRole="button" onPress={() => onSelect(cat)} style={[s.category, { backgroundColor: CATEGORY_TONES[cat] }]}><Art id={['Lion','Apple','Carrot','Bread'][i]} size={62} /><Txt style={s.heading}>{CATEGORY_NAMES[language][cat]}</Txt><Txt style={s.muted}>{ITEMS.filter(it => it.cat === cat).length} ✦</Txt></Pressable>)}</Row>;
}
function Library({ initialCategory, onOpen }: { initialCategory: string; onOpen: (id: string) => void }) {
  const { t, language } = useUI();
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState('');
  const { width } = useWindowDimensions();
  const filtered = ITEMS.filter(i => (category === 'all' || i.cat === category) && (i.name.toLowerCase().includes(query.trim().toLowerCase()) || lesson(i.name, 'ar').name.includes(query.trim())));
  return <><Heading title={t('explore')} /><Input testID="library-search" accessibilityLabel={t('search')} placeholder={t('search')} value={query} onChangeText={setQuery} /><Row style={s.wrap}>{Object.entries(CATEGORY_NAMES[language]).map(([id, label]) => <Choice key={id} selected={category === id} label={label} onPress={() => setCategory(id)} />)}</Row><Row style={[s.wrap, { alignItems: 'stretch' }]}>{filtered.map(i => { const l = lesson(i.name, language); return <Pressable key={i.name} accessibilityRole="button" accessibilityLabel={`${l.name}. ${t('openStory')}`} onPress={() => onOpen(i.name)} style={[s.libraryCard, { width: width >= 700 ? '31.5%' : '47.5%' }]}><View style={{ width: '100%', backgroundColor: CATEGORY_TONES[i.cat], borderRadius: 17, padding: 8 }}><Art id={i.name} size={110} style={{ width: '100%', height: 120 }} /></View><Txt style={[s.heading, { textAlign: 'center' }]}>{l.name}</Txt><Text style={[s.libraryTranslation, { writingDirection: language === 'en' ? 'rtl' : 'ltr', fontFamily: language === 'en' ? undefined : 'Poppins_500Medium' }]}>{lesson(i.name, language === 'en' ? 'ar' : 'en').name}</Text><Txt style={[s.muted, { textAlign: 'center' }]}>{l.tag}</Txt><Txt style={s.link}>📖 {t('openStory')}</Txt></Pressable>; })}</Row>{!filtered.length && <Txt>{t('noResults')}</Txt>}</>;
}
function Story({ id, rate = 0.8, onClose, onPractise }: { id: string; rate?: number; onClose: () => void; onPractise: (language: Language) => void }) {
  const ui = useUI();
  const [language, setLanguage] = useState<Language>(ui.language);
  function chooseLanguage(next: Language) { if (next !== language) { ui.stop(); setLanguage(next); } }
  return <ActivityLanguage language={language}><View testID="story-language-picker"><Row style={{ gap: 8, marginBottom: 10 }}>
    <Choice testID="story-language-en" label="English" selected={language === 'en'} onPress={() => chooseLanguage('en')} />
    <Choice testID="story-language-ar" label="العربية" selected={language === 'ar'} onPress={() => chooseLanguage('ar')} />
  </Row></View><StoryContent key={`${id}:${language}`} id={id} rate={rate} onClose={onClose} onPractise={() => onPractise(language)} /></ActivityLanguage>;
}
function StoryContent({ id, rate, onClose, onPractise }: { id: string; rate: number; onClose: () => void; onPractise: () => void }) {
  const { language, t } = useUI();
  const l = lesson(id, language);
  return <View style={s.storyModalBody}>
    <Row style={s.storyModalHeader}>
      <View style={s.storyTagBadge}><Txt style={s.storyTagText}>✨ {l.tag}</Txt></View>
      <Button secondary label={`× ${t('close')}`} onPress={onClose} style={s.compactBtn} textStyle={s.compactBtnText} />
    </Row>
    <View style={[s.storyHeroCard, { backgroundColor: CATEGORY_TONES[l.cat] || '#FFF0D8' }]}>
      <Row style={{ alignItems: 'center', gap: 10 }}>
        <Art id={id} size={62} style={s.storyHeroArt} />
        <View style={{ flex: 1 }}>
          <Txt style={s.storyAbout}>{l.about}</Txt>
        </View>
      </Row>
      <WordPair id={id} compact />
    </View>
    <StoryBox story={l.story} rate={rate} />
    <View style={s.factsBox}>
      <Txt style={s.factsTitle}>✦ {t('facts')}</Txt>
      <View style={s.factsList}>
        {l.facts.map(([icon, text]) => (
          <Row key={text} style={s.factChip}>
            <Txt style={{ fontSize: 13, lineHeight: 17 }}>{icon}</Txt>
            <Txt style={s.factText}>{text}</Txt>
          </Row>
        ))}
      </View>
    </View>
    <Button label={t('practiseThis')} onPress={onPractise} style={{ minHeight: 38, paddingVertical: 6, marginVertical: 0 }} textStyle={{ fontSize: 13, lineHeight: 19 }} />
  </View>;
}
function Exercise({ profile, task, onRecord, onBack, onNext, onOtherLanguage }: { profile: Profile; task: Task & { source: 'practice' | 'adventure' }; onRecord: (e: LearningEvent) => void; onBack: () => void; onNext: () => void; onOtherLanguage: () => void }) {
  const { language, t, say, stop, speaking, spoken } = useUI();
  const l = lesson(task.item, language);
  const target = spellingTarget(task.item, language);
  const level = task.difficulty || skillLevel(profile, task.skill, language);
  const graded = task.source === 'practice' && level > 1;
  const readingQuestion = (graded ? gradedQuestion(task.item, language, level) : undefined) || l;
  const clue = graded ? wordClue(task.item, language) : undefined;
  const listeningCheck = graded && task.skill === 'listening';
  const [phraseWords, setPhraseWords] = useState<number[]>([]);
  const [letters, setLetters] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [hints, setHints] = useState(0);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [selected, setSelected] = useState('');
  const [heard,setHeard]=useState(false);
  const phrase=PHRASES[task.item];
  const [showStory, setShowStory] = useState(task.skill === 'comprehension');
  const options = React.useMemo(() => {
    const peers=ITEMS.filter(i=>i.name!==task.item && (level===1&&task.source==='practice' ? i.cat!==l.cat : i.cat===l.cat)).map(i=>i.name);
    return shuffled([task.item,...shuffled(peers).slice(0,level===1?1:level===2?2:3)]);
  }, []);
  const answers = React.useMemo(() => shuffled(readingQuestion.answers.slice(0, level === 1 ? 2 : level === 2 ? 3 : 4)), []);
  const tiles = React.useMemo(() => shuffled([...target, ...shuffled((language === 'ar' ? 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ').split('')).slice(0, level === 1 ? 0 : level === 2 ? 2 : task.source === 'practice' ? 6 : 4)]), []);
  const phraseTarget = phrase?.text[language].replace(/[.!؟?]/g, '').split(/\s+/) || [];
  const phraseTiles = React.useMemo(() => {
    const extras = shuffled(Object.values(PHRASES).flatMap(p => p.text[language].replace(/[.!؟?]/g, '').split(/\s+/)).filter(word => !phraseTarget.includes(word)));
    return shuffled([...phraseTarget, ...Array.from(new Set(extras)).slice(0, level === 3 ? 3 : 1)]);
  }, []);
  const phrasePuzzle = task.skill === 'phrase' && graded && level === 3;
  const phrasePictures = learningStyle(profile) === 'pictures' && !graded;
  const progress = useRef({ attempts: 0, hints: 0, committed: false });
  const callback = useRef(onRecord); callback.current = onRecord;
  const eventId = useRef(uid());
  function event(correct: boolean, count: number, help: number): LearningEvent {
    const at = Date.now(); return { id: eventId.current, at, date: localDate(at), item: task.item, language, skill: task.skill, level, attempts: count, hints: help, correct, source: task.source, ...(['adventure','journey'].includes(task.source) ? { taskId: task.id } : {}), ...(task.journeyId?{journeyId:task.journeyId}:{}), ...(task.variant?{variant:task.variant}:{}), ...(task.reviewOf?{reviewOf:task.reviewOf}:{}) };
  }
  useEffect(() => () => {
    const p = progress.current;
    if (!p.committed && p.attempts > 0) { p.committed = true; callback.current(event(false, p.attempts, p.hints)); }
  }, []);
  function finish(correct: boolean, explicitHelp = hints) {
    if (progress.current.committed) return;
    const count = progress.current.attempts + 1;
    progress.current.attempts = count; setAttempts(count);
    if (!correct) { setFeedback(t('tryAgain')); return; }
    progress.current.committed = true;
    callback.current(event(true, count, explicitHelp)); setDone(true); setFeedback(t(explicitHelp || count > 1 ? 'supported' : task.skill==='recall'?'memoryWin':'correct')); stop();
  }
  function skip() {
    stop();
    if (!progress.current.committed) { progress.current.committed = true; callback.current(event(false, progress.current.attempts, progress.current.hints)); }
    onBack();
  }
  function pictureChoices(mode: 'recognition' | 'sound' | 'phrase') {
    const locked = done || (mode !== 'recognition' && !heard);
    return <Row style={s.answerGrid}>{options.map((id, index) => {
      const chosen = selected === id;
      const correct = id === task.item;
      const tone = PLAY_COLORS[index % PLAY_COLORS.length];
      return <Pressable key={id} testID={`${mode}-choice-${id}`} accessibilityRole="button" accessibilityLabel={lesson(id, language).name} accessibilityState={{ disabled: locked, selected: chosen }} disabled={locked} onPress={() => { setSelected(id); finish(correct); }} style={({ pressed }) => [s.answerPicture, { borderColor: chosen ? correct ? C.green : C.pink : tone.color + '55', backgroundColor: chosen ? correct ? '#E5F5E8' : '#FFE9ED' : tone.tint, opacity: pressed ? 0.75 : locked && !done ? 0.6 : 1 }]}>
        <View style={s.answerNumber}><Txt style={{ color: tone.color, fontSize: 12 }}>{chosen ? correct ? '✓' : '↻' : index + 1}</Txt></View>
        {task.skill === 'recall' ? <Text style={{ fontSize: 72, lineHeight: 108 }}>{ITEMS.find(i => i.name === id)?.emoji}</Text> : <Art id={id} size={110} style={{ width: '100%', height: 110, borderRadius: 20 }} />}
      </Pressable>;
    })}</Row>;
  }
  return <Card style={s.exerciseCard}><Row style={s.questionHeader}><View style={s.questionBadge}><Txt style={s.eyebrow}>{ICONS[task.skill]} {t(task.skill === 'listening' ? 'listen' : task.skill)} · {t('practiceLevel')} {level}</Txt></View><Button secondary label={t('back')} onPress={() => { stop(); onBack(); }} style={s.compactBtn} /></Row>{task.review && <Txt style={s.review}>{t('review')} · {t('reviewNote')}</Txt>}
    {task.skill === 'recognition' && <><View style={s.questionPrompt}><Txt style={s.questionInstruction}>{t(clue ? 'practiceClue' : 'choosePicture')}</Txt><Txt style={clue ? s.questionInstruction : s.questionWord}>{clue || l.name}</Txt>{!clue && <Button testID="question-word-audio" label={speaking && spoken === l.name ? `■ ${t('stop')}` : `🔊 ${t('hearWord')}`} onPress={() => speaking && spoken === (clue || l.name) ? stop() : say(clue || l.name)} style={s.questionAudio} />}</View>{pictureChoices('recognition')}</>}
    {task.variant==='word'&&<><Heading title={t('wordDiscovery')} note={t('wordDiscoveryBody')} /><Art id={task.item} size={140} style={{alignSelf:'center'}} /><WordPair id={task.item} onHeard={lang=>{if(lang===language)finish(true);}} /><PhrasePair id={task.item} /><Txt style={s.muted}>{t('wordTogetherNote')}</Txt><Button label={t('wordTogether')} disabled={done} onPress={()=>{setHints(1);progress.current.hints=1;finish(true,1);}} /></>}
    {(task.skill==='sound'||task.skill==='recall')&&<><View style={s.soundPrompt}><Txt style={{fontSize:48,lineHeight:65}}>🎧</Txt><Txt style={s.questionInstruction}>{t(task.skill==='recall'?'recallInstruction':'soundInstruction')}</Txt><Button testID="sound-play" label={speaking&&spoken===l.name?`■ ${t('stop')}`:`🔊 ${t('playWord')}`} onPress={()=>speaking&&spoken===l.name?stop():say(l.name,()=>setHeard(true))} style={s.questionAudio} /><Txt style={s.muted}>{t('listenFirst')}</Txt></View>{pictureChoices('sound')}</>}
    {task.skill==='phrase'&&phrase&&<>
      <Txt style={s.questionInstruction}>{t(phrasePuzzle ? 'practiceBuildSentence' : phrasePictures ? 'phraseInstruction' : 'phraseGapInstruction')}</Txt>
      {!phrasePictures && !graded && <Art id={task.item} size={120} style={{alignSelf:'center'}} />}
      <View style={s.phrasePrompt}>
        {!phrasePuzzle && <Txt style={[s.heroTitle,{textAlign:'center'}]}>{phrasePictures ? phrase.text[language] : phrase.gap[language]}</Txt>}
        <Button testID="phrase-play" label={speaking&&spoken===phrase.text[language]?`■ ${t('stop')}`:`🔊 ${t('hearPhrase')}`} onPress={()=>speaking&&spoken===phrase.text[language]?stop():say(phrase.text[language],()=>setHeard(true))} style={s.questionAudio} />
      </View>
      {phrasePuzzle ? <>
        <Txt testID="built-phrase" style={[s.questionInstruction,{padding:16,backgroundColor:C.pale,borderRadius:18,marginBottom:12}]}>{phraseWords.map(i=>phraseTiles[i]).join(' ') || '…'}</Txt>
        <Row style={[s.wrap,{justifyContent:'center'}]}>{phraseTiles.map((word,i)=><Button key={i} testID={`phrase-tile-${i}`} secondary label={word} disabled={done||phraseWords.includes(i)||phraseWords.length>=phraseTarget.length} onPress={()=>setPhraseWords(v=>[...v,i])} />)}</Row>
        <Button testID="phrase-check" label={t('practiceCheckSentence')} disabled={done||phraseWords.length!==phraseTarget.length} onPress={()=>finish(phraseWords.map(i=>phraseTiles[i]).join(' ')===phraseTarget.join(' '))} />
        <Button secondary label={t('undo')} disabled={done||!phraseWords.length} onPress={()=>setPhraseWords(v=>v.slice(0,-1))} />
      </> : phrasePictures ? pictureChoices('phrase') : options.map(id=><Button key={id} testID={`phrase-choice-${id}`} secondary label={lesson(id,language).name} disabled={done} onPress={()=>{setSelected(id);finish(id===task.item);}} />)}
      {done&&<PhrasePair id={task.item} />}
    </>}

    {task.skill === 'spelling' && <><View style={[s.questionPrompt, { backgroundColor: '#E1F6F0' }]}><Txt style={s.questionInstruction}>{t('spellInstruction')}</Txt>{(!graded || level < 3) && <Art id={task.item} size={100} style={{ alignSelf: 'center' }} />}<Button label={`🔊 ${t('hearWord')}`} onPress={() => say(l.name)} style={s.questionAudio} /></View>{done && <Txt style={[s.heroTitle, { textAlign: 'center' }]}>{l.name}</Txt>}{language === 'ar' && <Txt style={s.muted}>{t('arabicLetters')}</Txt>}
      <Txt testID="built-word" style={[s.builtWord, language === 'ar' && { fontFamily: undefined }]}>{spellingPreview(task.item, language, letters.map(i => tiles[i]).join('')) || '…'}</Txt>
      <Row style={[s.wrap, { justifyContent: 'center' }]}>{[...target].map((_, i) => <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${i + 1}: ${letters[i] === undefined ? '…' : tiles[letters[i]]}`} onPress={() => !done && setLetters(v => v.slice(0, -1))} style={s.letterSlot}><Txt style={{ fontSize: 22 }}>{letters[i] === undefined ? '' : tiles[letters[i]]}</Txt></Pressable>)}</Row>
      <Row style={[s.wrap, { justifyContent: 'center' }]}>{tiles.map((letter, i) => <Pressable accessibilityRole="button" accessibilityLabel={letter} key={i} disabled={done || letters.includes(i) || letters.length >= target.length} onPress={() => setLetters(v => [...v, i])} style={[s.letterTile, { backgroundColor: PLAY_COLORS[i % PLAY_COLORS.length].tint, borderColor: PLAY_COLORS[i % PLAY_COLORS.length].color + '66' }, letters.includes(i) && { opacity: 0.25 }]}><Txt style={{ fontSize: 23 }}>{letter}</Txt></Pressable>)}</Row>
      <Button label={t('check')} disabled={done || letters.length !== target.length} onPress={() => finish(letters.map(i => tiles[i]).join('') === target)} /><Button secondary label={t('undo')} disabled={done || !letters.length} onPress={() => setLetters(v => v.slice(0, -1))} />
    </>}
    {(task.skill === 'comprehension' || (task.skill === 'listening' && task.variant !== 'word')) && <>
      <Row style={[s.exerciseHero, { backgroundColor: CATEGORY_TONES[l.cat] || '#FFF0D8' }]}>
        <Art id={task.item} size={74} style={s.storyHeroArt} />
        <View style={{ flex: 1 }}>
          <Txt style={s.exerciseWordTitle}>{l.name}</Txt>
          <Txt style={s.muted}>{l.tag}</Txt>
        </View>
        {task.skill === 'comprehension' && <Button secondary label={t('story')} onPress={() => setShowStory(v => !v)} style={s.compactBtn} />}
      </Row>
      {task.skill === 'comprehension' && !showStory && <Button secondary label={speaking && spoken === l.story ? `■ ${t('stop')}` : `🔊 ${t('hearStory')}`} onPress={() => speaking ? stop() : say(l.story)} style={s.compactBtn} />}
      {(showStory || task.skill === 'listening') && <StoryBox story={l.story} rate={profile.rate} onListenDone={task.skill === 'listening' ? () => listeningCheck ? setHeard(true) : finish(true) : undefined} />}
      {task.skill === 'listening' && <View style={s.togetherBox}><Txt style={s.muted}>{t('togetherNote')}</Txt><Button label={t('readTogether')} disabled={done} onPress={() => { setHints(1); progress.current.hints = 1; if (listeningCheck) setHeard(true); else finish(true, 1); }} style={{ minHeight: 44, paddingVertical: 8 }} /></View>}
      {(task.skill === 'comprehension' || (listeningCheck && heard)) && <><View style={s.questionPrompt}><Txt style={s.eyebrow}>💭 {t('question')}</Txt><Txt style={s.questionInstruction}>{readingQuestion.question}</Txt></View><View style={{ gap: 10 }}>{answers.map((a, index) => <Pressable key={a} accessibilityRole="button" accessibilityLabel={a} disabled={done} onPress={() => { setSelected(a); finish(a === readingQuestion.answers[0]); }} style={({ pressed }) => [s.answerRow, selected === a && { borderColor: a === readingQuestion.answers[0] ? C.green : C.pink, backgroundColor: a === readingQuestion.answers[0] ? '#E5F5E8' : '#FFE9ED' }, pressed && { opacity: 0.7 }]}><Row style={{ gap: 12, alignItems: 'center' }}><View style={s.answerNumber}><Txt>{selected === a ? a === readingQuestion.answers[0] ? '✓' : '↻' : index + 1}</Txt></View><Txt style={{ flex: 1, fontSize: 16 }}>{a}</Txt></Row></Pressable>)}</View></>}
    </>}
    {!!feedback && <Row style={[s.questionFeedback, { backgroundColor: done ? '#E5F5E8' : '#FFF0DA' }]}><Txt style={{ fontSize: 30 }}>{done ? '🌟' : '💪'}</Txt><Txt accessibilityLiveRegion="polite" style={{ flex: 1, color: C.ink }}>{feedback}</Txt></Row>}
    {done && <><WordPair id={task.item} compact /><Row style={{ flexWrap: 'wrap', gap: 8 }}>{task.skill!=='recall'&&<Button testID="practice-other-language" secondary label={t(language === 'en' ? 'tryArabic' : 'tryEnglish')} onPress={onOtherLanguage} style={{ flex: 1, minHeight: 44, paddingVertical: 8 }} />}<Button testID="activity-next" label={t('next')} onPress={onNext} style={{ flex: 1, minHeight: 44, paddingVertical: 8 }} /></Row></>}
    {!done && <Button secondary label={t('skip')} onPress={skip} style={s.questionSkip} />}
    {attempts > 0 && <Txt style={s.muted}>{t('answer')}: {attempts}</Txt>}
  </Card>;
}

type DrawTool = 'brush' | 'line' | 'circle' | 'star' | 'heart' | 'rect' | 'eraser';
function buildShapePath(tool: Exclude<DrawTool, 'brush' | 'eraser'>, x0: number, y0: number, x1: number, y1: number): string {
  const clampX = (v: number) => Math.max(4, Math.min(496, v)).toFixed(1);
  const clampY = (v: number) => Math.max(4, Math.min(326, v)).toFixed(1);
  if (tool === 'line') {
    const dx = Math.abs(x1 - x0) < 2 && Math.abs(y1 - y0) < 2 ? x0 + 36 : x1;
    return `M ${clampX(x0)} ${clampY(y0)} L ${clampX(dx)} ${clampY(y1)}`;
  }
  if (tool === 'rect') {
    const w = Math.abs(x1 - x0) < 8 ? 38 : x1 - x0;
    const h = Math.abs(y1 - y0) < 8 ? 28 : y1 - y0;
    const xa = clampX(x0), ya = clampY(y0), xb = clampX(x0 + w), yb = clampY(y0 + h);
    return `M ${xa} ${ya} L ${xb} ${ya} L ${xb} ${yb} L ${xa} ${yb} L ${xa} ${ya}`;
  }
  const r = Math.max(18, Math.min(110, Math.hypot(x1 - x0, y1 - y0)));
  if (tool === 'circle') {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      pts.push(`${i === 0 ? 'M' : 'L'} ${clampX(x0 + Math.cos(a) * r)} ${clampY(y0 + Math.sin(a) * r)}`);
    }
    return pts.join(' ');
  }
  if (tool === 'star') {
    const pts: string[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.42;
      pts.push(`${i === 0 ? 'M' : 'L'} ${clampX(x0 + Math.cos(a) * rad)} ${clampY(y0 + Math.sin(a) * rad)}`);
    }
    return pts.join(' ');
  }
  const pts: string[] = [];
  const scale = r / 16;
  for (let i = 0; i <= 28; i++) {
    const t = (i / 28) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push(`${i === 0 ? 'M' : 'L'} ${clampX(x0 + hx * scale)} ${clampY(y0 + hy * scale)}`);
  }
  return pts.join(' ');
}

function DrawingStudio({ profile, onSave, onDeleteArt, onOpenStory, onPractise }: {
  profile: Profile;
  onSave: (id: string, strokes: Stroke[]) => void;
  onDeleteArt: (artId: string) => void;
  onOpenStory: (id: string) => void;
  onPractise: (id: string) => void;
}) {
  const { t, language, say } = useUI();
  const [guideCat, setGuideCat] = useState<'all' | 'animals' | 'fruits' | 'veggies' | 'foods'>('all');
  const [guide, setGuide] = useState('Apple');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[][]>([]);
  const [color, setColor] = useState('#7044DC');
  const [brushSize, setBrushSize] = useState<number>(6);
  const [tool, setTool] = useState<DrawTool>('brush');
  const [backdrop, setBackdrop] = useState<'trace' | 'grid' | 'blank'>('trace');
  const [saved, setSaved] = useState(false);
  const [previewArt, setPreviewArt] = useState<Profile['artworks'][number] | null>(null);
  const [size, setSize] = useState({ width: 500, height: 330 });
  const current = useRef<Stroke | null>(null);
  const startPoint = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const eraser = tool === 'eraser';
  const settings = useRef({ color, brushSize, tool, size, count: strokes.length });
  settings.current = { color, brushSize, tool, size, count: strokes.length };
  const responder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: e => {
      const st = settings.current;
      if (st.count >= 500) { current.current = null; return; }
      const x = e.nativeEvent.locationX * 500 / st.size.width;
      const y = e.nativeEvent.locationY * 330 / st.size.height;
      startPoint.current = { x, y };
      const strokeColor = st.tool === 'eraser' ? '#FFFFFF' : st.color;
      const strokeWidth = st.tool === 'eraser' ? 28 : st.brushSize;
      const d = st.tool === 'brush' || st.tool === 'eraser'
        ? `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + 0.1).toFixed(1)} ${(y + 0.1).toFixed(1)}`
        : buildShapePath(st.tool, x, y, x, y);
      current.current = { d, color: strokeColor, width: strokeWidth };
      setRedoStack([]);
      setStrokes(v => v.length < 500 ? [...v, current.current!] : v);
      setSaved(false);
    },
    onPanResponderMove: e => {
      if (!current.current || current.current.d.length > 29000) return;
      const st = settings.current;
      const x = e.nativeEvent.locationX * 500 / st.size.width;
      const y = e.nativeEvent.locationY * 330 / st.size.height;
      if (st.tool === 'brush' || st.tool === 'eraser') {
        current.current = { ...current.current, d: current.current.d + ` L ${x.toFixed(1)} ${y.toFixed(1)}` };
      } else {
        current.current = { ...current.current, d: buildShapePath(st.tool, startPoint.current.x, startPoint.current.y, x, y) };
      }
      setStrokes(v => [...v.slice(0, -1), current.current!]);
    },
    onPanResponderRelease: () => { current.current = null; }, onPanResponderTerminate: () => { current.current = null; }, onPanResponderTerminationRequest: () => false,
  })).current;

  const filteredGuides = ITEMS.filter(i => guideCat === 'all' || i.cat === guideCat);
  const currentItem = ITEMS.find(i => i.name === guide) || ITEMS[0];
  const enLesson = lesson(guide, 'en');
  const arLesson = lesson(guide, 'ar');
  const palette = ['#29243E','#7044DC','#4157D8','#2986B0','#147B54','#68B631','#E0AA19','#F58A3C','#E04F3E','#C63D68','#905C38','#8A94A6'];
  const tools: { id: DrawTool; icon: string; en: string; ar: string }[] = [
    { id: 'brush', icon: '✏️', en: 'Brush', ar: 'فرشاة' },
    { id: 'line', icon: '📏', en: 'Line', ar: 'خط' },
    { id: 'circle', icon: '⭕', en: 'Circle', ar: 'دائرة' },
    { id: 'star', icon: '⭐', en: 'Star', ar: 'نجمة' },
    { id: 'heart', icon: '❤️', en: 'Heart', ar: 'قلب' },
    { id: 'rect', icon: '⬜', en: 'Box', ar: 'مربع' },
    { id: 'eraser', icon: '🧽', en: t('eraser'), ar: t('eraser') },
  ];
  const sizes: { w: number; en: string; ar: string }[] = [
    { w: 3, en: 'Fine', ar: 'رفيع' },
    { w: 6, en: 'Medium', ar: 'متوسط' },
    { w: 12, en: 'Bold', ar: 'عريض' },
    { w: 22, en: 'Marker', ar: 'خطاط' },
  ];
  const drawSteps = language === 'ar'
    ? ['١. ارسم الشكل الخارجي', '٢. أضف الملامح والتفاصيل', '٣. لون وأضف النجوم']
    : ['1. Big outline shape', '2. Key features', '3. Fun colours & stamps'];

  function handleUndo() {
    setStrokes(v => {
      if (!v.length) return v;
      setRedoStack(r => [...r, v]);
      return v.slice(0, -1);
    });
    setSaved(false);
  }
  function handleRedo() {
    setRedoStack(r => {
      if (!r.length) return r;
      const next = r[r.length - 1];
      setStrokes(next);
      return r.slice(0, -1);
    });
    setSaved(false);
  }
  function selectGuide(nextId: string) {
    setGuide(nextId);
    setStrokes([]);
    setRedoStack([]);
    setSaved(false);
  }

  return <>
    <Card style={s.studioCard}>
      <Row style={[s.studioTopRow, { backgroundColor: CATEGORY_TONES[currentItem.cat] || '#FFF0D8' }]}>
        <Art id={guide} size={64} style={s.storyHeroArt} />
        <View style={{ flex: 1, gap: 2 }}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
            <Txt style={s.studioWordTitle}>{lesson(guide, language).name} · <Text style={{ color: C.primary, fontFamily: language === 'en' ? undefined : 'Poppins_600SemiBold' }}>{lesson(guide, language === 'en' ? 'ar' : 'en').name}</Text></Txt>
            <Row style={{ gap: 5 }}>
              <Button secondary label={`🔊 ${enLesson.name}`} onPress={() => say(enLesson.name, undefined, 'en')} style={s.compactAudioBtn} textStyle={s.compactBtnText} />
              <Button secondary label={`🔊 ${arLesson.name}`} onPress={() => say(arLesson.name, undefined, 'ar')} style={s.compactAudioBtn} textStyle={s.compactBtnText} />
            </Row>
          </Row>
          <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
            {drawSteps.map(stepText => <View key={stepText} style={s.studioStepPill}><Txt style={s.studioStepText}>{stepText}</Txt></View>)}
          </Row>
        </View>
      </Row>

      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <Row style={{ flexWrap: 'wrap', gap: 5, flex: 1 }}>
          {(['all','animals','fruits','veggies','foods'] as const).map(cat => (
            <Pressable key={cat} onPress={() => setGuideCat(cat)} style={[s.studioCatChip, guideCat === cat && s.studioCatChipActive]}>
              <Txt style={[s.studioCatText, guideCat === cat && { color: '#fff' }]}>{CATEGORY_NAMES[language][cat]}</Txt>
            </Pressable>
          ))}
        </Row>
        <Button secondary label={`🎲 ${t('newGuide')}`} onPress={() => selectGuide(NAMES[(NAMES.indexOf(guide) + 1) % NAMES.length])} style={s.compactAudioBtn} textStyle={s.compactBtnText} />
      </Row>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.guideStrip}>
        {filteredGuides.map(it => {
          const active = it.name === guide;
          return (
            <Pressable key={it.name} onPress={() => selectGuide(it.name)} style={[s.guideChip, active && s.guideChipActive]}>
              <Art id={it.name} size={28} style={{ borderRadius: 8 }} />
              <Txt style={[s.guideChipText, active && { color: C.primary, fontFamily: 'Poppins_700Bold' }]}>{lesson(it.name, language).name}</Txt>
            </Pressable>
          );
        })}
      </ScrollView>

      <View testID="drawing-canvas" {...responder.panHandlers} onLayout={e => setSize(e.nativeEvent.layout)} style={[s.canvas, { height: undefined, aspectRatio: 500 / 330 }]}>
        {backdrop === 'grid' && (
          <View pointerEvents="none" style={s.canvasHint}>
            <Svg width="100%" height="100%" viewBox="0 0 500 330" preserveAspectRatio="none">
              {[55, 110, 165, 220, 275].map(y => <Path key={`h-${y}`} d={`M 0 ${y} L 500 ${y}`} stroke="#EBF0FA" strokeWidth={1} />)}
              {[70, 140, 210, 280, 350, 420].map(x => <Path key={`v-${x}`} d={`M ${x} 0 L ${x} 330`} stroke="#EBF0FA" strokeWidth={1} />)}
            </Svg>
          </View>
        )}
        {backdrop === 'trace' && (
          <View pointerEvents="none" style={s.canvasHint}>
            <Art id={guide} size={210} style={{ opacity: 0.16, backgroundColor: 'transparent' }} />
          </View>
        )}
        <Paint strokes={strokes} />
        {!strokes.length && (
          <View pointerEvents="none" style={[s.canvasHint, { justifyContent: 'flex-end', paddingBottom: 12 }]}>
            <View style={s.canvasPromptPill}><Txt style={s.muted}>✦ {t('drawing')} · {lesson(guide, language).name}</Txt></View>
          </View>
        )}
        <View pointerEvents="none" style={s.canvasStrokeBadge}>
          <Txt style={s.canvasStrokeText}>{strokes.filter(st => st.color !== '#FFFFFF').length} ✦</Txt>
        </View>
      </View>

      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <Row style={{ flexWrap: 'wrap', gap: 5 }}>
          {tools.map(tl => (
            <Pressable
              key={tl.id}
              accessibilityRole="button"
              accessibilityState={{ selected: tool === tl.id }}
              onPress={() => setTool(tl.id)}
              style={[s.toolPill, tool === tl.id && s.toolPillActive]}
            >
              <Txt style={[s.toolPillText, tool === tl.id && { color: '#fff' }]}>{tl.icon} {language === 'ar' ? tl.ar : tl.en}</Txt>
            </Pressable>
          ))}
        </Row>
        <Row style={{ flexWrap: 'wrap', gap: 5 }}>
          {([
            ['trace', '🔍', language === 'ar' ? 'تتبع' : 'Trace'],
            ['grid', '📏', language === 'ar' ? 'شبكة' : 'Grid'],
            ['blank', '⬜', language === 'ar' ? 'فارغ' : 'Blank'],
          ] as const).map(([id, icon, label]) => (
            <Pressable key={id} onPress={() => setBackdrop(id)} style={[s.backdropPill, backdrop === id && s.backdropPillActive]}>
              <Txt style={[s.backdropPillText, backdrop === id && { color: C.primary, fontFamily: 'Poppins_700Bold' }]}>{icon} {label}</Txt>
            </Pressable>
          ))}
        </Row>
      </Row>

      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Row style={{ flexWrap: 'wrap', gap: 7, flex: 1 }}>
          {palette.map(c => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('pen')} ${c}`}
              accessibilityState={{ selected: c === color && !eraser }}
              key={c}
              onPress={() => { setColor(c); if (tool === 'eraser') setTool('brush'); }}
              style={[s.pen, { backgroundColor: c }, c === color && !eraser && s.penSelected]}
            />
          ))}
        </Row>
        <Row style={{ gap: 5 }}>
          {sizes.map(sz => (
            <Pressable key={sz.w} onPress={() => setBrushSize(sz.w)} style={[s.sizePill, brushSize === sz.w && s.sizePillActive]}>
              <View style={{ width: Math.min(16, sz.w + 2), height: Math.min(16, sz.w + 2), borderRadius: 10, backgroundColor: brushSize === sz.w ? C.primary : C.ink }} />
              <Txt style={[s.sizePillText, brushSize === sz.w && { color: C.primary, fontFamily: 'Poppins_700Bold' }]}>{language === 'ar' ? sz.ar : sz.en}</Txt>
            </Pressable>
          ))}
        </Row>
      </Row>

      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Row style={{ flexWrap: 'wrap', gap: 6 }}>
          <Button secondary label={`↩ ${t('undo')}`} disabled={!strokes.length} onPress={handleUndo} style={s.compactBtn} textStyle={s.compactBtnText} />
          <Button secondary label={`↪ ${language === 'ar' ? 'إعادة' : 'Redo'}`} disabled={!redoStack.length} onPress={handleRedo} style={s.compactBtn} textStyle={s.compactBtnText} />
          <Button secondary label={`🗑 ${t('clear')}`} disabled={!strokes.length} onPress={() => { setRedoStack(r => strokes.length ? [...r, strokes] : r); setStrokes([]); setSaved(false); }} style={s.compactBtn} textStyle={s.compactBtnText} />
          <Button secondary label={`📖 ${t('openStory')}`} onPress={() => onOpenStory(guide)} style={s.compactBtn} textStyle={s.compactBtnText} />
          <Button secondary label={`🔤 ${t('spelling')}`} onPress={() => onPractise(guide)} style={s.compactBtn} textStyle={s.compactBtnText} />
        </Row>
        <Button
          testID="save-drawing"
          label={saved ? `✓ ${t('savedArt')}` : `💾 ${t('saveArt')}`}
          disabled={saved || !strokes.some(p => p.color !== '#FFFFFF')}
          onPress={() => { onSave(guide, strokes); setSaved(true); }}
          style={{ minHeight: 44, paddingVertical: 8, paddingHorizontal: 18, marginVertical: 0 }}
        />
      </Row>
    </Card>

    <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 6 }}>
      <Heading title={`🎨 ${t('portfolio')} (${profile.artworks.length}/30)`} note={t('maxArt')} />
    </Row>
    <Row style={[s.wrap, { alignItems: 'stretch' }]}>
      {profile.artworks.slice().reverse().map(a => {
        const known = NAMES.includes(a.item);
        const itemTitle = known ? lesson(a.item, language).name : a.item;
        const otherTitle = known ? lesson(a.item, language === 'en' ? 'ar' : 'en').name : '';
        return (
          <Card key={a.id} style={s.artCard}>
            <Pressable onPress={() => setPreviewArt(a)} style={s.artPreviewBox}>
              <Paint strokes={a.strokes} />
            </Pressable>
            <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
              <View style={{ flex: 1 }}>
                <Txt style={s.heading}>{itemTitle} {otherTitle ? `· ${otherTitle}` : ''}</Txt>
                <Txt style={s.muted}>{new Date(a.at).toLocaleDateString(language === 'ar' ? 'ar' : 'en')} · {a.strokes.length} ✦</Txt>
              </View>
              {known && <Button secondary label="🔊" onPress={() => say(itemTitle)} style={s.compactAudioBtn} textStyle={s.compactBtnText} />}
            </Row>
            <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              <Button secondary label={`✏️ ${language === 'ar' ? 'تعديل' : 'Remix'}`} onPress={() => { if (known) setGuide(a.item); setStrokes(a.strokes); setRedoStack([]); setSaved(false); }} style={[s.compactAudioBtn, { flex: 1 }]} textStyle={s.compactBtnText} />
              <Button secondary label={`🔍 ${language === 'ar' ? 'عرض' : 'View'}`} onPress={() => setPreviewArt(a)} style={[s.compactAudioBtn, { flex: 1 }]} textStyle={s.compactBtnText} />
              <Button secondary label="×" onPress={() => onDeleteArt(a.id)} style={s.compactAudioBtn} textStyle={s.compactBtnText} />
            </Row>
          </Card>
        );
      })}
    </Row>
    {!profile.artworks.length && <Txt style={s.muted}>{t('noArt')}</Txt>}

    <Modal visible={!!previewArt} transparent animationType="none" onRequestClose={() => setPreviewArt(null)}>
      <View style={s.overlay}>
        <View style={[s.sheet, { maxWidth: 580, padding: 16, gap: 10 }]}>
          {previewArt && <>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt style={s.heading}>🎨 {NAMES.includes(previewArt.item) ? `${lesson(previewArt.item, 'en').name} · ${lesson(previewArt.item, 'ar').name}` : previewArt.item}</Txt>
              <Button secondary label={`× ${t('close')}`} onPress={() => setPreviewArt(null)} style={s.compactBtn} textStyle={s.compactBtnText} />
            </Row>
            <View style={{ width: '100%', aspectRatio: 500 / 330, backgroundColor: '#fff', borderRadius: 18, borderWidth: 2, borderColor: C.border, overflow: 'hidden' }}>
              <Paint strokes={previewArt.strokes} />
            </View>
            <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Txt style={s.muted}>{new Date(previewArt.at).toLocaleDateString(language === 'ar' ? 'ar' : 'en')} · {previewArt.strokes.length} strokes</Txt>
              <Row style={{ gap: 8 }}>
                {NAMES.includes(previewArt.item) && <Button secondary label={`📖 ${t('openStory')}`} onPress={() => { const it = previewArt.item; setPreviewArt(null); onOpenStory(it); }} style={s.compactBtn} textStyle={s.compactBtnText} />}
                <Button label={`✏️ ${language === 'ar' ? 'تعديل على اللوحة' : 'Edit on canvas'}`} onPress={() => { if (NAMES.includes(previewArt.item)) setGuide(previewArt.item); setStrokes(previewArt.strokes); setRedoStack([]); setSaved(false); setPreviewArt(null); }} style={s.compactBtn} textStyle={s.compactBtnText} />
              </Row>
            </Row>
          </>}
        </View>
      </View>
    </Modal>
  </>;
}
function SettingsSpace({ family, profile, onSwitch, onEdit, onAdd, onUpdate, onFamily, onReassess, onRestore }: {
  family: Family; profile: Profile; onSwitch: (p: Profile) => void; onEdit: () => void; onAdd: () => void;
  onUpdate: (fn: (p: Profile) => Profile) => void; onFamily: React.Dispatch<React.SetStateAction<Family>>; onReassess: () => void; onRestore: (f: Family) => void;
}) {
  const { t, language, stop } = useUI();
  const [section, setSection] = useState<'family' | 'progress' | 'learning' | 'data'>('family');
  const [reportLanguage, setReportLanguage] = useState<Language>(profile.language);
  const [backup, setBackup] = useState('');
  const [backupError, setBackupError] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<Family | null>(null);
  const [deleting, setDeleting] = useState(false);
  const stats = SKILLS.map(skill => ({ skill, ...report(profile, skill, reportLanguage) }));
  const total = stats.reduce((sum, r) => sum + r.total, 0);
  const independent = stats.reduce((sum, r) => sum + r.independent, 0);
  const supported = stats.reduce((sum, r) => sum + r.supported, 0);
  const unfinished = stats.reduce((sum, r) => sum + r.unfinished, 0);
  useEffect(() => { setReportLanguage(profile.language); setDeleting(false); setPendingRestore(null); setBackup(''); setBackupError(false); }, [profile.id, profile.language]);
  function selectSection(next: typeof section) { setSection(next); setDeleting(false); setPendingRestore(null); }
  return <View testID="settings-page">
    <View style={s.settingsHero}><Row style={{ alignItems: 'flex-start' }}><View style={s.settingsIcon}><Txt style={{ fontSize: 27 }}>⚙</Txt></View><View style={{ flex: 1 }}><Txt style={s.welcomeEyebrow}>{t('yourFamilySpace')}</Txt><Txt accessibilityRole="header" style={s.heroTitle}>{t('settingsTitle')}</Txt><Txt style={s.body}>{t('settingsIntro')}</Txt></View></Row><Row style={s.settingsContext}><Txt style={s.choiceText}>{profile.avatar} {profile.name}</Txt><Txt style={s.muted}>{t('autoApply')}</Txt></Row></View>
    <Row style={s.settingsTabs}>{([['family','👥','familyTab'],['progress','◷','progressTab'],['learning','✦','learningTab'],['data','▣','dataTab']] as const).map(([id,icon,label]) => <Pressable key={id} testID={`settings-tab-${id}`} accessibilityRole="tab" accessibilityState={{ selected: section === id }} onPress={() => selectSection(id)} style={[s.settingsTab, section === id && s.settingsTabActive]}><Txt style={{ fontSize: 21, color: section === id ? C.primary : C.muted }}>{icon}</Txt><Txt style={[s.settingsTabLabel, section === id && { color: C.primary }]}>{t(label)}</Txt></Pressable>)}</Row>
    {section === 'family' && <>

    <Card><Heading title={t('profiles')} note={t('switchChild')} /><Row style={[s.wrap, { alignItems: 'stretch' }]}>{family.profiles.map(p => <Pressable key={p.id} accessibilityRole="button" accessibilityState={{ selected: p.id === profile.id }} onPress={() => onSwitch(p)} style={[s.familyProfile, p.id === profile.id && s.familyProfileActive]}><Row style={{ alignItems: 'center' }}><Txt style={{ fontSize: 30, lineHeight: 43 }}>{p.avatar}</Txt><View style={{ flex: 1 }}><Txt style={s.heading}>{p.name}</Txt><Txt style={s.muted}>{p.age} {t('yearsOld')} · {p.language === 'ar' ? 'العربية' : 'English'}</Txt></View><Txt style={{ color: C.primary }}>{p.id === profile.id ? '✓' : '○'}</Txt></Row><Txt style={[s.passportGoal, { marginTop: 10 }]}>{t(p.goal)}</Txt><Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 8 }}><Txt style={s.muted}>⭐ {p.stars} · 🎨 {p.artworks.length}</Txt><Txt style={s.muted}>{p.limitMinutes} {t('minutes')}</Txt></Row></Pressable>)}</Row><Row style={s.wrap}><Button secondary label={t('edit')} onPress={onEdit} /><Button secondary label={t('addChild')} onPress={onAdd} disabled={family.profiles.length >= 8} /></Row>{family.profiles.length >= 8 && <Txt style={s.muted}>{t('profileLimit')}</Txt>}</Card>
    </>}
    {section === 'progress' && <>
    <Card><Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}><Heading title={`${profile.avatar} ${profile.name}`} note={t('lastWeek')} /><Row>{(['en','ar'] as const).map(l => <Choice selected={reportLanguage === l} key={l} label={l === 'ar' ? 'العربية' : 'English'} onPress={() => setReportLanguage(l)} />)}</Row></Row>
      <Row style={[s.wrap, { alignItems: 'stretch' }]}>{[[total, 'total'],[independent,'independent'],[supported,'withHelp'],[unfinished,'unfinished']].map(([n,key]) => <View key={key} testID={`report-summary-${key}`} style={s.stat}><Txt style={s.statNumber}>{n}</Txt><Txt style={s.muted}>{t(key as Key)}</Txt></View>)}</Row>
      <MemoryReport profile={profile} language={reportLanguage} /><Txt style={s.muted}>{t('evidence')}</Txt>
      {stats.map(r => <View key={r.skill} style={s.reportRow}><Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}><Txt style={s.heading}>{ICONS[r.skill]} {t(r.skill)}</Txt><Txt style={s.muted}>{r.total} {t('total')}</Txt></Row><View style={[s.reportTrack, language === 'ar' && { flexDirection: 'row-reverse' }]}><View style={{ backgroundColor: C.green, width: `${r.total ? r.independent / r.total * 100 : 0}%`, height: 9 }} /><View style={{ backgroundColor: C.orange, width: `${r.total ? r.supported / r.total * 100 : 0}%`, height: 9 }} /></View><Txt style={s.muted}>{t('independent')}: {r.independent} · {t('withHelp')}: {r.supported} · {t('unfinished')}: {r.unfinished}</Txt></View>)}
    </Card>
    <Card><Heading title={t('portfolio')} note={t('maxArt')} /><Row style={s.wrap}>{profile.artworks.slice(-6).reverse().map(a => <View key={a.id} style={{ width: '47%', height: 130, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 12 }}><Paint strokes={a.strokes} /></View>)}</Row>{!profile.artworks.length && <Txt style={s.muted}>{t('noArt')}</Txt>}</Card>
    </>}
    {section === 'learning' && <>
    <Card><Heading title={t('settings')} note={t('sessionNote')} />
      <Txt style={s.label}>{t('language')}</Txt><Row style={s.wrap}>{(['en','ar'] as const).map(l => <Choice key={l} selected={profile.language === l} label={l === 'ar' ? 'العربية' : 'English'} onPress={() => { stop(); onFamily(f => ({ ...f, uiLanguage: l, profiles: f.profiles.map(p => p.id === profile.id ? { ...p, language: l } : p) })); }} />)}</Row>
      <Txt style={s.label}>{t('learningStyle')}</Txt><Txt style={s.muted}>{t('learningStyleHelp')}</Txt><Row style={s.wrap}>{(['pictures','letters'] as const).map(mode=><Choice key={mode} selected={learningStyle(profile)===mode} label={t(mode==='pictures'?'picturesStyle':'lettersStyle')} onPress={()=>onUpdate(p=>({...p,learningStyle:mode}))} />)}</Row>
      <Txt style={s.label}>{t('goal')}</Txt><Row style={s.wrap}>{(['vocabulary','reading'] as const).map(g => <Choice key={g} selected={profile.goal === g} label={t(g)} onPress={() => onUpdate(p => ({ ...p, goal: g }))} />)}</Row>
      <Txt style={s.label}>{t('sessionLimit')}</Txt><Row style={s.wrap}>{[5,10,15,20].map(n => <Choice key={n} selected={profile.limitMinutes === n} label={`${n} ${t('minutes')}`} onPress={() => onUpdate(p => ({ ...p, limitMinutes: n }))} />)}</Row><Txt style={s.muted}>{t('usedToday')}: {Math.ceil((profile.dailySeconds[localDate()] || 0) / 60)} {t('minutes')}</Txt>
      <Txt style={s.label}>{t('override')} · {profile.language === 'ar' ? 'العربية' : 'English'}</Txt><Row style={s.wrap}>{[1,2,3].map(n => <Choice key={n} selected={profile.startingLevel[profile.language] === n} label={t(('level'+n) as Key)} onPress={() => onUpdate(p => ({ ...p, startingLevel: { ...p.startingLevel, [p.language]: n }, assessed: { ...p.assessed, [p.language]: true } }))} />)}</Row>
      <Button secondary label={t('reassess')} onPress={onReassess} /><Txt style={s.muted}>{t('reassessNote')}</Txt>
      <Heading title={t('accessibility')} /><Txt style={s.label}>{t('speed')}</Txt><Row style={s.wrap}>{([0.65,0.8,1] as const).map((n,i) => <Choice key={n} selected={profile.rate === n} label={t(['slow','normal','fast'][i] as Key)} onPress={() => { stop(); onUpdate(p => ({ ...p, rate: n })); }} />)}</Row>
      <Row style={[s.wrap, { justifyContent: 'space-between' }]}><Txt>{t('motion')}</Txt><SettingToggle label={t('motion')} value={profile.reducedMotion} onChange={() => onUpdate(p => ({ ...p, reducedMotion: !p.reducedMotion }))} /></Row>
      <Row style={[s.wrap, { justifyContent: 'space-between' }]}><View style={{ flex: 1 }}><Txt>{t('narration')}</Txt><Txt style={s.muted}>{t('narrationScope')}</Txt></View><SettingToggle label={t('narration')} value={family.sound} onChange={() => { stop(); onFamily(f => ({ ...f, sound: !f.sound })); }} /></Row><Txt style={s.muted}>{t('voiceMissing')}</Txt>
    </Card>
    </>}
    {section === 'data' && <>
    {hasLocalBackend() && <LocalBackendBackup family={family} onReview={value => { setPendingRestore(value); setBackupError(false); }} />}
    <Card><Heading title={t('privacy')} note={t('privacyBody')} /><Txt style={s.muted}>{t('retained')}</Txt>{family.legacyStars > 0 && <Txt style={s.muted}>{t('legacy')}: ⭐ {family.legacyStars}</Txt>}<Heading title={t('backup')} note={t('backupBody')} /><Txt style={s.muted}>{t('exportNote')}</Txt>
      <Button secondary label={t('generate')} onPress={() => { const raw = JSON.stringify(family); setPendingRestore(null); if (raw.length > 8000000) { setBackupError(true); return; } setBackup(raw); setBackupError(false); }} />
      <Input testID="backup-text" accessibilityLabel={t('backupPlaceholder')} placeholder={t('backupPlaceholder')} multiline value={backup} onChangeText={value => { setBackup(value); setPendingRestore(null); setBackupError(false); }} style={{ minHeight: 120, maxHeight: 200, textAlignVertical: 'top', fontFamily: undefined, fontSize: 12 }} autoCapitalize="none" autoCorrect={false} />
      <Button secondary label={t('restore')} disabled={!backup.trim()} onPress={() => { try { setPendingRestore(parseFamily(backup)); setBackupError(false); } catch { setPendingRestore(null); setBackupError(true); } }} />
      {backupError && <Txt accessibilityRole="alert" style={s.errorText}>{t('invalidBackup')}</Txt>}
      {pendingRestore && <View style={s.storyCard}><Txt>{t('restoreReview')} ({pendingRestore.profiles.length})</Txt><Txt style={s.label}>{pendingRestore.profiles.map(p => p.name).join(' · ')}</Txt><Button label={t('restoreConfirm')} onPress={() => { onRestore(pendingRestore); setPendingRestore(null); setBackup(''); setSection('family'); }} /><Button secondary label={t('cancel')} onPress={() => setPendingRestore(null)} /></View>}
    </Card>
    <Card style={s.dangerCard}><Heading title={t('manageProfile')} note={profile.name} /><Button secondary label={t('deleteProfile')} onPress={() => setDeleting(true)} />{deleting && <><Txt style={s.errorText}>{profile.name}: {t('deleteWarning')}</Txt><Button style={{ backgroundColor: C.pink, borderColor: C.pink }} label={t('confirmDelete')} onPress={() => { stop(); onFamily(f => { const profiles = f.profiles.filter(p => p.id !== profile.id); return { ...f, profiles, activeId: profiles[0]?.id || '', uiLanguage: profiles[0]?.language || f.uiLanguage }; }); setDeleting(false); }} /><Button secondary label={t('cancel')} onPress={() => setDeleting(false)} /></>}</Card>
    </>}
  </View>;
}

function LocalBackendBackup({ family, onReview }: { family: Family; onReview: (family: Family) => void }) {
  const { language } = useUI();
  const arabic = language === 'ar';
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<'saved' | 'empty' | 'error' | null>(null);

  async function sync(save: boolean) {
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch('/api/family', save ? {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ family }),
      } : undefined);
      if (!response.ok) throw new Error('Local backend request failed');
      if (save) {
        setStatus('saved');
      } else {
        const payload = await response.json();
        if (payload.initialized) {
          onReview(parseFamily(JSON.stringify(payload.family)));
        } else {
          setStatus('empty');
        }
      }
    } catch {
      setStatus('error');
    } finally {
      setBusy(false);
    }
  }

  const messages = {
    saved: arabic ? 'تم الحفظ على الخادم المحلي.' : 'Saved to the local server.',
    empty: arabic ? 'لا توجد نسخة محفوظة على الخادم المحلي.' : 'The local server has no saved backup.',
    error: arabic ? 'تعذّر الاتصال بالخادم المحلي. حاول مرة أخرى.' : 'The local server request failed. Try again.',
  };

  return <Card>
    <Heading title={arabic ? 'نسخة الخادم المحلي' : 'Local server backup'} />
    <Button secondary disabled={busy} label={arabic ? 'حفظ على الخادم' : 'Save to local server'} onPress={() => void sync(true)} />
    <Button secondary disabled={busy} label={arabic ? 'تحميل من الخادم' : 'Load from local server'} onPress={() => void sync(false)} />
    {status && <Txt accessibilityRole="alert" style={status === 'error' ? s.errorText : s.muted}>{messages[status]}</Txt>}
  </Card>;
}

const s = StyleSheet.create({
  practiceHero: { padding: 20, borderRadius: 28, backgroundColor: '#FFF0C9', borderWidth: 1, borderColor: '#F1D99E' },
  practiceHeroTitle: { fontFamily: 'Poppins_700Bold', fontSize: 25, lineHeight: 34, color: C.ink, marginVertical: 5 },
  practiceGame: { flexGrow: 1, borderRadius: 26, borderWidth: 1.5, padding: 14 },
  practiceGameIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  practiceGameTitle: { fontFamily: 'Poppins_700Bold', fontSize: 16, lineHeight: 23, color: C.ink, minHeight: 46 },
  practiceGameNote: { fontSize: 12, lineHeight: 19, color: C.muted, minHeight: 42, marginTop: 3, marginBottom: 12 },
  practiceGameAction: { borderRadius: 14, paddingHorizontal: 12, minHeight: 43, alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' },
  practiceGameActionText: { color: '#FFFFFF', fontFamily: 'Poppins_600SemiBold', fontSize: 13 },
  memoryCard: { backgroundColor: '#E7E7FF', borderColor: '#B8B4EE', borderWidth: 2, marginTop: 14 }, memoryReport: { padding: 16, backgroundColor: '#EEF0FF', borderRadius: 20, marginVertical: 18 }, memoryStat: { flexGrow: 1, flexBasis: 125, backgroundColor: '#fff', padding: 14, borderRadius: 17 },
  soundPrompt: { padding: 18, backgroundColor: '#E3F3FF', borderRadius: 22, borderWidth: 1, borderColor: '#BAD9F1', alignItems: 'center', gap: 10, marginBottom: 14 }, soundChoice: { minWidth: 118, minHeight: 124, borderWidth: 3, borderColor: '#E4D9FB', borderRadius: 24, padding: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFEFC' },
  phrasePair: { padding: 14, marginVertical: 14, borderRadius: 20, backgroundColor: '#FFF0D4', borderWidth: 1, borderColor: '#F1D69F' }, phraseLine: { paddingVertical: 7, gap: 5 }, phraseText: { fontSize: 19, lineHeight: 30, color: C.ink }, phrasePrompt: { padding: 18, borderRadius: 20, backgroundColor: '#F2E7FF', marginVertical: 12 },

  wordPair: { alignItems: 'stretch', flexWrap: 'wrap', gap: 10, marginVertical: 12 }, wordSide: { flex: 1, minWidth: 125, padding: 12, borderRadius: 18, backgroundColor: '#EEF0FF', gap: 7 },
  wordLanguage: { color: C.muted, fontSize: 12, textAlign: 'center', lineHeight: 20 }, pairWord: { color: C.ink, fontSize: 24, lineHeight: 35, textAlign: 'center', fontWeight: '700' },
  dailyWord: { padding: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 22, marginBottom: 16 }, libraryTranslation: { color: C.primary, fontSize: 16, lineHeight: 26, textAlign: 'center' },
  wordEvidence: { paddingTop: 14, marginTop: 14, borderTopWidth: 1, borderColor: C.border, alignItems: 'flex-start' }, wordCount: { fontSize: 24, lineHeight: 34, fontFamily: 'Poppins_700Bold', color: C.primary },

  settingsHero: { backgroundColor: '#EDF0FF', borderRadius: 26, padding: 22, borderWidth: 1, borderColor: '#D9DFF5', marginBottom: 18 },
  settingsIcon: { width: 50, height: 50, borderRadius: 17, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  settingsContext: { justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderColor: '#D8DFF1' },
  settingsTabs: { padding: 6, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, marginBottom: 20, gap: 4 },
  settingsTab: { flex: 1, minHeight: 66, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, paddingVertical: 6, borderRadius: 14, gap: 3 },
  settingsTabActive: { backgroundColor: C.pale }, settingsTabLabel: { fontFamily: 'Poppins_600SemiBold', fontSize: 11, lineHeight: 20, color: C.muted },
  toggle: { width: 58, height: 44, borderRadius: 24, backgroundColor: '#CFD5E2', justifyContent: 'center', paddingHorizontal: 5, ...ltrLayout }, toggleOn: { backgroundColor: C.primary },
  toggleThumb: { width: 30, height: 30, backgroundColor: '#fff', borderRadius: 18, alignSelf: 'flex-start' },
  dangerCard: { borderColor: '#E7C9CB', backgroundColor: '#FFF8F7' },

  welcomePanel: { backgroundColor: '#FFF1D9', borderWidth: 1, borderColor: '#EFDBB8', borderRadius: 30, overflow: 'hidden' },
  welcomeScene: { minHeight: 240, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  sceneSun: { position: 'absolute', width: 180, height: 180, borderRadius: 100, backgroundColor: '#F9D990', top: 20, alignSelf: 'center' },
  sceneHill: { position: 'absolute', width: 500, height: 160, borderRadius: 240, backgroundColor: '#BCE7DB', top: 170, transform: [{ rotate: '-8deg' }] },
  sceneLion: { zIndex: 2, transform: [{ rotate: '-6deg' }], padding: 7, borderRadius: 75, backgroundColor: '#fff', marginTop: 10 },
  sceneRabbit: { position: 'absolute', right: 22, bottom: 26, zIndex: 3, padding: 5, backgroundColor: '#fff', borderRadius: 26, transform: [{ rotate: '9deg' }], borderWidth: 1, borderColor: '#E5D5B8' },
  sceneApple: { position: 'absolute', left: 24, top: 40, padding: 4, backgroundColor: '#fff', borderRadius: 19, transform: [{ rotate: '-12deg' }] },
  sceneSpark: { position: 'absolute', right: 36, top: 24 },
  sceneLabel: { position: 'absolute', zIndex: 4, bottom: 10, left: 18, paddingHorizontal: 13, paddingVertical: 6, borderRadius: 16, backgroundColor: C.primary }, sceneLabelText: { fontSize: 11, color: '#fff' },
  welcomeCopy: { flex: 1, padding: 24, gap: 12 }, welcomeEyebrow: { color: C.primary, fontFamily: 'Poppins_700Bold', fontSize: 10, lineHeight: 18, letterSpacing: 1.2 },
  welcomeTitle: { fontFamily: 'Poppins_700Bold', fontSize: 30, lineHeight: 40, color: C.ink }, welcomeDescription: { fontSize: 14, lineHeight: 24, color: C.muted },
  welcomeCTA: { borderRadius: 17, minHeight: 54, backgroundColor: C.primary, marginTop: 6 },
  welcomeFeature: { flex: 1, minWidth: 90, gap: 9, paddingVertical: 4 }, featureIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, featureTitle: { fontFamily: 'Poppins_700Bold', fontSize: 13, lineHeight: 22 },
  parentWelcome: { backgroundColor: C.pale, borderRadius: 22, padding: 20 }, welcomeDetails: { borderTopWidth: 1, borderColor: C.border, marginTop: 14, paddingTop: 6 },
  onboardingTrack: { height: 4, borderRadius: 5, backgroundColor: C.border }, stepLabel: { fontSize: 10, lineHeight: 17, color: C.muted }, onboardingTitle: { fontFamily: 'Poppins_700Bold', fontSize: 27, lineHeight: 38 },
  avatarChoice: { width: '22%', minHeight: 88, borderWidth: 2, borderColor: C.border, borderRadius: 18, padding: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFDF8' },
  avatarSelected: { borderColor: C.primary, backgroundColor: C.pale }, avatarLabel: { fontSize: 11, lineHeight: 18, textAlign: 'center' }, avatarTick: { position: 'absolute', right: -5, top: -5, width: 20, height: 20, borderRadius: 12, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  profilePreview: { backgroundColor: '#FFF1D9', borderWidth: 1, borderColor: '#E9D3B0', borderRadius: 24, padding: 22, gap: 8 }, previewAvatar: { width: 88, height: 88, backgroundColor: '#fff', borderRadius: 32, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E9D3B0' },
  previewGreeting: { fontFamily: 'Poppins_700Bold', fontSize: 21, lineHeight: 31, textAlign: 'center', marginTop: 8 }, detailPill: { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }, detailPillText: { fontSize: 11, lineHeight: 20 }, previewDivider: { height: 1, backgroundColor: '#E3CEAA', marginVertical: 10 },
  goalOption: { padding: 15, borderWidth: 2, borderColor: C.border, borderRadius: 18, marginVertical: 5 }, goalSelected: { borderColor: C.primary, backgroundColor: '#F4F5FF' },
  editorActions: { paddingTop: 10, borderTopWidth: 1, borderColor: C.border, marginBottom: 12 }, miniStep: { width: 30, height: 30, borderRadius: 11, backgroundColor: '#E6EBFF', alignItems: 'center', justifyContent: 'center' }, preservedNote: { paddingTop: 12, marginTop: 12, borderTopWidth: 1, borderColor: '#D6E0CA' },
  childPassport: { padding: 20, borderRadius: 24, backgroundColor: C.pale, marginBottom: 20, borderWidth: 1, borderColor: C.border }, passportAvatar: { width: 64, height: 72, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }, passportGoal: { fontSize: 12, color: C.primary },
  familyProfile: { padding: 16, borderWidth: 2, borderColor: C.border, backgroundColor: '#FFFDF9', borderRadius: 20, flexGrow: 1, width: '47%', minWidth: 230 }, familyProfileActive: { backgroundColor: '#F4F5FF', borderColor: C.primary },

  root: { flex: 1, backgroundColor: C.bg, ...ltrLayout }, center: { alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: 'Poppins_500Medium', fontSize: 14, lineHeight: 23, color: C.ink, writingDirection: 'ltr' },
  arabic: { fontFamily: undefined, writingDirection: 'rtl', textAlign: 'right', fontSize: 17, lineHeight: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 }, wrap: { flexWrap: 'wrap', marginVertical: 8 },
  header: { paddingHorizontal: 20, paddingVertical: 14, width: '100%', maxWidth: 940, alignSelf: 'center' },
  logo: { fontFamily: 'Poppins_700Bold', fontSize: 22, lineHeight: 32 }, tagline: { fontSize: 9, lineHeight: 16, letterSpacing: 1, color: C.muted },
  content: { width: '100%', maxWidth: 900, alignSelf: 'center', padding: 18, paddingBottom: 30 },
  section: { gap: 5, marginTop: 8, marginBottom: 15 }, heading: { fontFamily: 'Poppins_700Bold', fontSize: 17, lineHeight: 27 },
  heroTitle: { fontFamily: 'Poppins_700Bold', fontSize: 27, lineHeight: 38 }, body: { fontSize: 14, lineHeight: 24, color: C.muted, marginVertical: 8 },
  muted: { fontSize: 12, lineHeight: 21, color: C.muted }, label: { fontFamily: 'Poppins_600SemiBold', marginTop: 12, marginBottom: 8 },
  narrowGutter: { paddingHorizontal: 12 },
  narrowCard: { paddingHorizontal: 14 },
  card: { boxShadow: '0px 4px 16px rgba(34, 48, 87, 0.07)', backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, borderRadius: 24, padding: 20, marginBottom: 16 },
  welcome: { alignItems: 'center', gap: 12, paddingVertical: 34 }, featureRow: { flexWrap: 'wrap', alignItems: 'stretch' }, bigIcon: { fontSize: 37, lineHeight: 52 },
  button: { borderWidth: 1, borderColor: C.primary, backgroundColor: C.primary, borderRadius: 16, minHeight: 48, paddingHorizontal: 18, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', marginVertical: 5 },
  secondary: { backgroundColor: C.pale, borderColor: '#CDD5FF' }, buttonText: { color: '#fff', fontFamily: 'Poppins_600SemiBold', textAlign: 'center', fontSize: 14, lineHeight: 23 },
  choice: { borderWidth: 1, borderColor: C.border, backgroundColor: '#fff', borderRadius: 15, minHeight: 46, minWidth: 46, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 13, paddingVertical: 9 },
  chosen: { backgroundColor: C.primary, borderColor: C.primary }, choiceText: { fontSize: 13, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#CBD3EA', borderRadius: 14, backgroundColor: '#FFFEFC', padding: 14, minHeight: 50, color: C.ink, fontSize: 16, marginVertical: 8 },
  badge: { backgroundColor: C.cream, borderRadius: 16, padding: 10 }, profileStrip: { justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 18 }, profileName: { fontFamily: 'Poppins_700Bold', fontSize: 19, lineHeight: 30 },
  adventureHero: { backgroundColor: '#F1EDFF', borderColor: '#D6CEF7', gap: 10 }, eyebrow: { color: C.primary, fontFamily: 'Poppins_700Bold', fontSize: 13, lineHeight: 24 },
  adventureScene: { backgroundColor: '#DDD3FB', borderRadius: 24, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 16, gap: 12 },
  adventureHalo: { position: 'absolute', width: 218, height: 218, top: -28, borderRadius: 109, backgroundColor: '#F5EDFF' },
  adventureArt: { borderRadius: 40, borderWidth: 3, borderColor: '#FFFFFF' },
  adventureWords: { justifyContent: 'center', flexWrap: 'wrap', gap: 8 },
  adventureWord: { color: C.ink, backgroundColor: '#FFFFFF', borderRadius: 12, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 4, fontFamily: 'Poppins_600SemiBold', fontSize: 16, lineHeight: 25, writingDirection: 'ltr' },
  adventureArabic: { backgroundColor: '#DFF6EF', fontFamily: undefined, fontWeight: '600', writingDirection: 'rtl' },
  adventureProgress: { gap: 5 },
  adventureSegment: { flex: 1, height: 7, borderRadius: 8, backgroundColor: '#D6CEF7' },
  adventureSegmentDone: { backgroundColor: C.primary },
  familyPractice: { backgroundColor: '#E7F6EF', borderColor: '#B9DECF', gap: 8 },
  familyPhrases: { gap: 6, alignItems: 'stretch' },
  everydayTileArt: { width: 82, height: 82, alignSelf: 'center', marginVertical: 10, borderRadius: 24 },
  everydayToolbar: { justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  everydayCompactButton: { minHeight: 44, alignSelf: 'flex-start' },
  everydayLanguage: { backgroundColor: '#EAE7F7', borderRadius: 15, padding: 4, gap: 3 },
  everydayLangOption: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 11, borderRadius: 11 },
  everydayLangActive: { backgroundColor: '#FFFFFF' },
  everydayLangText: { color: C.ink, fontWeight: '700' },
  everydayPlaces: { flexWrap: 'wrap', alignItems: 'stretch', gap: 14 },
  everydayPlace: { flex: 1, flexBasis: '43%', minWidth: 250, overflow: 'hidden', borderRadius: 24, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  everydayPlaceArt: { width: '100%', height: 178 },
  everydayPlaceCopy: { padding: 15, gap: 7, flex: 1 },
  everydayPlaceAction: { color: C.primary, fontFamily: 'Poppins_700Bold' },
  everydayTopic: { borderRadius: 24, backgroundColor: '#DDF5EC', borderWidth: 1, borderColor: '#B7E4D6', padding: 13, gap: 12 },
  everydayTopicArt: { width: 100, height: 100, borderRadius: 16 },
  everydayLevelPanel: { gap: 9 },
  everydayLevelGrid: { flexWrap: 'wrap', gap: 7, alignItems: 'stretch' },
  everydayLevelOption: { flexGrow: 1, flexBasis: 128, alignItems: 'center', gap: 3, padding: 8, borderRadius: 15, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  everydayLevelActive: { backgroundColor: C.primary, borderColor: C.primary },
  everydayLevelNumber: { fontFamily: 'Poppins_700Bold', color: C.primary },
  everydayLevelName: { fontFamily: 'Poppins_600SemiBold', textAlign: 'center', fontSize: 12 },
  everydayOnDark: { color: '#FFFFFF' },
  everydayGuideCard: { flexGrow: 1, flexBasis: '44%', minWidth: 222, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  everydayGuideArt: { width: '100%', height: 156, resizeMode: 'contain', backgroundColor: '#FFF5E8' },
  everydayExercise: { padding: 16, borderRadius: 24, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  everydayPrompt: { backgroundColor: '#EEE8FF', borderRadius: 20, gap: 12, padding: 16 },
  everydayFeedback: { backgroundColor: '#DDF5EC', borderRadius: 16, padding: 12 },
  everydayPicture: { flexGrow: 1, flexBasis: '42%', minWidth: 112, alignItems: 'center', overflow: 'hidden', borderRadius: 18, borderWidth: 2, borderColor: '#EADAC8', backgroundColor: '#FFF4E6' },
  everydayPictureCorrect: { borderColor: '#13785D' },
  everydayAnswerArt: { width: '100%', height: 148, resizeMode: 'contain' },
  everydayPromptArt: { width: 142, height: 142, alignSelf: 'center', borderRadius: 17 },
  everydayWordPrompt: { fontFamily: 'Poppins_700Bold', fontSize: 26, lineHeight: 36, color: C.ink },
  everydayCorrectMark: { color: '#0E644D', marginBottom: 5, fontFamily: 'Poppins_600SemiBold', textAlign: 'center' },
  taskRow: { padding: 16, backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: C.border }, stepNumber: { width: 36, height: 36, borderRadius: 13, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  offlineCard: { marginTop: 20, backgroundColor: '#F0F7E9', borderColor: '#CBDDB7' },
  category: { flex: 1, minWidth: 130, borderRadius: 20, padding: 16, gap: 8 },
  libraryCard: { padding: 12, borderWidth: 1, borderColor: C.border, backgroundColor: '#fff', borderRadius: 22, alignItems: 'center', gap: 5, flexGrow: 1 }, link: { color: C.primary, fontSize: 12, marginTop: 10 },
  pictureOption: { backgroundColor: '#fff', borderWidth: 3, borderColor: C.border, borderRadius: 22, padding: 8, marginVertical: 14 },
  letterTile: { width: 47, height: 51, borderRadius: 12, backgroundColor: C.pale, borderWidth: 1, borderColor: '#D5DDF7', alignItems: 'center', justifyContent: 'center' },
  letterSlot: { width: 42, height: 49, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: '#A2B0E7', alignItems: 'center', justifyContent: 'center' },
  builtWord: { fontSize: 28, lineHeight: 46, textAlign: 'center', color: C.primary, marginTop: 10 },
  storyCard: { backgroundColor: '#FFF8EA', padding: 11, borderRadius: 16, marginVertical: 2, borderWidth: 1, borderColor: '#F2DFB6', gap: 5 },
  storyHeader: { justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  storyHeading: { fontFamily: 'Poppins_700Bold', fontSize: 13.5, lineHeight: 19, color: C.ink },
  story: { fontSize: 13.5, lineHeight: 21, color: C.ink },
  storyHighlight: { backgroundColor: '#FFE566', color: C.ink, fontFamily: 'Poppins_600SemiBold', borderRadius: 6, paddingHorizontal: 4, paddingVertical: 1, textDecorationLine: 'underline', textDecorationColor: '#E0A800' },
  sentencePill: { backgroundColor: '#FFE566', paddingHorizontal: 7, paddingVertical: 1, borderRadius: 10 },
  sentencePillText: { fontSize: 10.5, lineHeight: 15, fontFamily: 'Poppins_700Bold', color: C.ink },
  sentenceDots: { justifyContent: 'center', gap: 5, marginTop: 1 },
  sentenceDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#E5D5B5' },
  sentenceDotActive: { width: 20, backgroundColor: '#E0A800' },
  compactBtn: { minHeight: 44, paddingHorizontal: 10, paddingVertical: 4, marginVertical: 0, borderRadius: 11 },
  compactAudioBtn: { minHeight: 44, minWidth: 44, paddingHorizontal: 8, paddingVertical: 4, marginVertical: 0, borderRadius: 10 },
  compactBtnText: { fontSize: 12, lineHeight: 16 },
  storyModalBody: { gap: 6 },
  storyModalHeader: { justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  storyTagBadge: { backgroundColor: C.pale, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 11, flexShrink: 1 },
  storyTagText: { fontSize: 11.5, lineHeight: 16, color: C.primary, fontFamily: 'Poppins_600SemiBold' },
  storyHeroCard: { padding: 9, borderRadius: 16, borderWidth: 1, borderColor: '#E9DFCE', gap: 4 },
  storyHeroArt: { borderRadius: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  storyAbout: { fontSize: 12, lineHeight: 17, color: C.ink },
  factsBox: { backgroundColor: '#fff', borderRadius: 14, padding: 8, borderWidth: 1, borderColor: C.border, gap: 3 },
  factsTitle: { fontFamily: 'Poppins_700Bold', fontSize: 12, lineHeight: 17, color: C.primary },
  factsList: { gap: 3 },
  factChip: { alignItems: 'center', gap: 6, backgroundColor: '#FAFBFD', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  factText: { flex: 1, fontSize: 11.5, lineHeight: 16, color: C.ink },
  exerciseCard: { padding: 18, marginBottom: 10, borderWidth: 1.5, borderRadius: 30 },
  questionHeader: { justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 16 },
  questionBadge: { backgroundColor: C.pale, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14 },
  questionPrompt: { padding: 20, borderRadius: 24, backgroundColor: '#EEF2FF', alignItems: 'center', gap: 10, marginBottom: 18 },
  questionInstruction: { fontFamily: 'Poppins_600SemiBold', fontSize: 18, lineHeight: 28, color: C.ink, textAlign: 'center' },
  questionWord: { fontFamily: 'Poppins_700Bold', fontSize: 34, lineHeight: 48, color: C.ink, textAlign: 'center' },
  questionAudio: { minHeight: 48, paddingHorizontal: 22, alignSelf: 'center', marginVertical: 0 },
  answerGrid: { flexWrap: 'wrap', justifyContent: 'center', gap: 14, width: '100%', maxWidth: 540, alignSelf: 'center', marginVertical: 8 },
  answerPicture: { flexBasis: '44%', maxWidth: 220, minHeight: 160, borderWidth: 2, borderRadius: 26, padding: 12, gap: 8, alignItems: 'center', justifyContent: 'center' },
  answerNumber: { width: 30, height: 30, borderRadius: 11, backgroundColor: '#FFFFFFCC', alignItems: 'center', justifyContent: 'center' },
  answerRow: { padding: 16, minHeight: 66, borderRadius: 20, borderWidth: 2, borderColor: '#D7DFF7', backgroundColor: '#F5F7FF' },
  questionFeedback: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: 22, alignItems: 'center', marginVertical: 16 },
  questionSkip: { minHeight: 44, paddingVertical: 7, paddingHorizontal: 18, backgroundColor: '#F5F6FA', alignSelf: 'center', marginTop: 18 },
  exerciseHero: { padding: 9, borderRadius: 16, borderWidth: 1, borderColor: '#E9DFCE', marginBottom: 4 },
  exerciseWordTitle: { fontFamily: 'Poppins_700Bold', fontSize: 20, lineHeight: 26, color: C.ink },
  togetherBox: { gap: 3, marginTop: 2 },
  review: { color: C.green, backgroundColor: '#EDF7EE', padding: 10, borderRadius: 12, marginVertical: 6 }, feedback: { backgroundColor: '#FFF1BD', borderRadius: 16, marginVertical: 12, paddingHorizontal: 12, color: C.ink, paddingVertical: 4, textAlign: 'center', fontFamily: 'Poppins_600SemiBold' },
  canvas: { height: 330, width: '100%', backgroundColor: '#fff', borderWidth: 2, borderColor: '#D5DDF7', borderRadius: 18, overflow: 'hidden', marginVertical: 4, ...({ touchAction: 'none' } as any) },
  canvasHint: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  canvasPromptPill: { backgroundColor: 'rgba(255,250,241,0.9)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: C.border },
  canvasStrokeBadge: { position: 'absolute', top: 8, right: 10, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, borderWidth: 1, borderColor: C.border },
  canvasStrokeText: { fontSize: 11, lineHeight: 15, color: C.primary, fontFamily: 'Poppins_700Bold' },
  studioCard: { padding: 14, gap: 8, marginBottom: 10 },
  studioTopRow: { padding: 10, borderRadius: 16, borderWidth: 1, borderColor: '#E9DFCE', gap: 10, alignItems: 'center' },
  studioWordTitle: { fontFamily: 'Poppins_700Bold', fontSize: 18, lineHeight: 24, color: C.ink },
  studioStepPill: { backgroundColor: 'rgba(255,255,255,0.85)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  studioStepText: { fontSize: 10.5, lineHeight: 15, color: C.ink },
  studioCatChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: '#F5F7FC', borderWidth: 1, borderColor: C.border },
  studioCatChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  studioCatText: { fontSize: 11.5, lineHeight: 16, color: C.ink },
  guideStrip: { gap: 6, paddingVertical: 2 },
  guideChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, backgroundColor: '#FAFBFD', borderWidth: 1, borderColor: C.border },
  guideChipActive: { backgroundColor: C.pale, borderColor: C.primary },
  guideChipText: { fontSize: 11.5, lineHeight: 16, color: C.ink },
  toolPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 11, backgroundColor: '#FAFBFD', borderWidth: 1, borderColor: C.border },
  toolPillActive: { backgroundColor: C.primary, borderColor: C.primary },
  toolPillText: { fontSize: 11.5, lineHeight: 16, color: C.ink, fontFamily: 'Poppins_600SemiBold' },
  backdropPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border },
  backdropPillActive: { backgroundColor: C.pale, borderColor: C.primary },
  backdropPillText: { fontSize: 11, lineHeight: 15, color: C.muted },
  pen: { width: 34, height: 34, borderRadius: 18, borderWidth: 3, borderColor: C.pale },
  penSelected: { borderColor: C.ink, transform: [{ scale: 1.08 }] },
  sizePill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: '#fff' },
  sizePillActive: { borderColor: C.primary, backgroundColor: C.pale },
  sizePillText: { fontSize: 11, lineHeight: 15, color: C.muted },
  artCard: { width: '47%', minWidth: 210, flexGrow: 1, padding: 12, gap: 4 },
  artPreviewBox: { height: 150, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  stat: { backgroundColor: C.pale, flexGrow: 1, minWidth: 100, padding: 15, borderRadius: 16 }, statNumber: { fontFamily: 'Poppins_700Bold', fontSize: 26, lineHeight: 38, color: C.primary },
  reportRow: { borderTopWidth: 1, borderColor: C.border, paddingTop: 13, marginTop: 15 }, reportTrack: { flexDirection: 'row', height: 9, backgroundColor: '#E5E9F2', borderRadius: 8, overflow: 'hidden', marginVertical: 10 },
  navSafe: { borderTopWidth: 1, borderColor: C.border, backgroundColor: '#fff' }, nav: { width: '100%', maxWidth: 900, alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 7 },
  navItemActive: { backgroundColor: C.pale, borderColor: '#CDD5FF' },
  navItem: { flex: 1, borderWidth: 1, borderColor: 'transparent', paddingVertical: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 16, minHeight: 64 }, navLabel: { fontSize: 12, lineHeight: 22, fontFamily: 'Poppins_600SemiBold' },
  overlay: { ...ltrLayout, flex: 1, backgroundColor: 'rgba(32,24,48,0.55)', alignItems: 'center', justifyContent: 'center', padding: 10 }, sheet: { backgroundColor: C.bg, width: '100%', maxWidth: 680, maxHeight: '96%', borderRadius: 24, overflow: 'hidden' },
  sheetContent: { padding: 14 },
  gateSheet: { width: '100%', maxWidth: 460, backgroundColor: '#fff', padding: 24, borderRadius: 24 }, error: { backgroundColor: '#FCE5E5', padding: 14 }, errorText: { color: '#AC2345', marginVertical: 10 },
  toast: { position: 'absolute', bottom: 100, alignSelf: 'center', maxWidth: '90%', backgroundColor: C.ink, borderRadius: 18, padding: 16, elevation: 15 }, footer: { textAlign: 'center', fontSize: 11, color: C.muted, marginVertical: 24 },
});
