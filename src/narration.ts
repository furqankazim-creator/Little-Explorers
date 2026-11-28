import type { Language } from './learning';
export type DeviceVoice = { identifier: string; language: string; quality?: string; localService?: boolean };
export function chooseVoice(voices: DeviceVoice[], language: Language) {
  const normalize = (value: string) => value.toLowerCase().replace(/_/g, '-');
  const preferred = language === 'ar' ? 'ar-sa' : 'en-us';
  const matching = voices.filter(v => normalize(v.language) === language || normalize(v.language).startsWith(`${language}-`));
  const score = (v: DeviceVoice) => (normalize(v.language) === preferred ? 100 : 0) + (v.localService ? 20 : 0) + (v.quality === 'Enhanced' ? 10 : 0);
  return matching.sort((a,b) => score(b) - score(a))[0];
}
type Subscription = { remove: () => void };
export type Clip = {
  playbackRate: number; shouldCorrectPitch: boolean; play: () => void; pause: () => void; remove: () => void;
  addListener: (event: 'playbackStatusUpdate', callback: (status: { playing: boolean; didJustFinish: boolean; error?: string | null; currentTime?: number }) => void) => Subscription;
};
type Request = { language: Language; rate: number; onState: (playing: boolean, text: string) => void; onDone?: () => void; onError: (reason: 'voice' | 'audio') => void };
type SpeechOptions = { language: string; rate: number; voice?: string; onStart: () => void; onDone: () => void; onStopped: () => void; onError: () => void };
type Ports = { getAudio: (text: string, language: Language) => number | undefined; createClip: (source: number) => Clip; speech: { voices: () => Promise<DeviceVoice[]>; stop: () => Promise<void>; speak: (text: string, options: SpeechOptions) => void } };
export class Narrator {
  private run = 0;
  private clip: Clip | undefined;
  private subscription: Subscription | undefined;
  private startTimer: ReturnType<typeof setTimeout> | undefined;
  private current: Request | undefined;
  private stopping: Promise<void> = Promise.resolve();
  private ports: Ports;
  constructor(ports: Ports) { this.ports = ports; }
  private clearTimer() { if (this.startTimer) clearTimeout(this.startTimer); this.startTimer = undefined; }
  private releaseClip() {
    this.subscription?.remove(); this.subscription = undefined;
    const clip = this.clip; this.clip = undefined;
    if (clip) { try { clip.pause(); } catch {} try { clip.remove(); } catch {} }
  }
  stop() {
    this.run++; this.clearTimer(); this.releaseClip();
    this.current?.onState(false, ''); this.current = undefined;
    try { this.stopping = this.ports.speech.stop().catch(() => {}); } catch { this.stopping = Promise.resolve(); }
  }
  speak(text: string, request: Request) {
    this.stop();
    const run = this.run; this.current = request; request.onState(true, text);
    const finish = (error?: 'voice' | 'audio') => {
      if (run !== this.run || this.current !== request) return;
      this.clearTimer(); this.releaseClip(); this.current = undefined;
      request.onState(false, '');
      if (error) request.onError(error); else request.onDone?.();
    };
    const source = this.ports.getAudio(text, request.language);
    if (source !== undefined) {
      try {
        const clip = this.ports.createClip(source); this.clip = clip;
        clip.shouldCorrectPitch = true;
        // Bundled clips use a gentle generated rate; preserve the existing parent speed choices.
        clip.playbackRate = Math.max(0.5, Math.min(1.5, request.rate / 0.8));
        this.subscription = clip.addListener('playbackStatusUpdate', status => {
          if (run !== this.run || this.current !== request) return;
          if (status.error) finish('audio');
          else if (status.didJustFinish) finish();
          else if (status.playing && (status.currentTime === undefined || status.currentTime > 0)) this.clearTimer();
        });
        this.startTimer = setTimeout(() => finish('audio'), 8000);
        // Keep play in the tap handler so mobile browsers retain the user gesture.
        clip.play();
      } catch { finish('audio'); }
      return;
    }
    void this.speakWithDevice(text, request, run, finish);
  }
  private async speakWithDevice(text: string, request: Request, run: number, finish: (error?: 'voice' | 'audio') => void) {
    try {
      let timeout: ReturnType<typeof setTimeout> | undefined;
      let voices: DeviceVoice[];
      try {
        voices = await Promise.race([this.ports.speech.voices(), new Promise<DeviceVoice[]>(resolve => { timeout = setTimeout(() => resolve([]), 1500); })]);
      } catch { voices = []; } finally { if (timeout) clearTimeout(timeout); }
      await this.stopping;
      if (run !== this.run || this.current !== request) return;
      const voice = chooseVoice(voices, request.language);
      // Never fall back to an English/default voice for unknown Arabic text.
      if (request.language === 'ar' && !voice) { finish('voice'); return; }
      let started = false;
      this.startTimer = setTimeout(() => finish('voice'), 8000);
      this.ports.speech.speak(text, {
        language: voice?.language || 'en-US', voice: voice?.identifier, rate: request.rate,
        onStart: () => { if (run === this.run) { started = true; this.clearTimer(); } },
        onDone: () => finish(started ? undefined : 'voice'),
        onStopped: () => { if (run === this.run) this.stop(); },
        onError: () => finish('voice'),
      });
    } catch { finish('voice'); }
  }
}
