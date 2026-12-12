import type {Phase} from './DrivingGame';
import type {HighwayRun} from '../simulation/HighwayRun';

const files = {
  menu:'music/coast-at-dusk.mp3', garage:'music/garage-after-hours.mp3',
  motor:'runtime/assets/motor.wav', road:'runtime/assets/asphalt.wav', traffic:'runtime/assets/passing-tires.wav',
  horn:'runtime/assets/horn-tap.wav', impact:'runtime/assets/body-hit.wav', brake:'runtime/assets/brake-chirp.wav',
};
type Clip = keyof typeof files;
export class DrivingAudio {
  private voices = new Map<Clip,WechatMinigame.InnerAudioContext>();
  private active = new Set<Clip>();
  private phase:Phase = 'menu';
  private foreground = true;
  private started = false;
  private musicReady = false;
  private loading = false;
  private muted = false;
  private braking = false;
  private lastMix = 0;
  constructor(private changed:()=>void) {
    try { this.muted = !!wx.getStorageSync('afterglow.audio.muted'); } catch {}
  }
  get on() { return !this.muted; }
  private voice(key: Clip) {
    let voice = this.voices.get(key);
    if (!voice) {
      voice = wx.createInnerAudioContext();
      voice.src = files[key];
      this.voices.set(key, voice);
    }
    return voice;
  }
  private sync() {
    const audible = this.foreground && this.started && !this.muted;
    const music = this.phase === 'menu' || this.phase === 'garage' ? this.phase : null;
    if (audible && music && !this.musicReady && !this.loading) {
      this.loading = true;
      wx.loadSubpackage({name:'music', success:() => { this.musicReady = true; this.sync(); },
        fail:error=>console.warn('背景音乐分包加载失败',error.errMsg),
        complete:() => { this.loading = false; }});
    }
    const wanted:Clip[] = !audible ? [] : music && this.musicReady ? [music]
      : this.phase === 'running' ? ['motor','road','traffic'] : [];
    for (const key of this.active) {
      if (!wanted.includes(key)) {this.voices.get(key)?.stop(); this.active.delete(key);}
    }
    for (const key of wanted) {
      if (this.active.has(key)) continue;
      const voice = this.voice(key);
      voice.loop = true;
      voice.volume = music ? .38 : key === 'traffic' ? 0 : .12;
      voice.play();
      this.active.add(key);
    }
  }
  activate() { this.started = true; this.sync(); }
  toggle() {
    this.muted = !this.muted;
    try {wx.setStorageSync('afterglow.audio.muted', this.muted);} catch {}
    this.started = true;
    this.stopShots();
    this.sync();
    this.changed();
  }
  private stopShots() {
    for (const key of ['horn','impact','brake'] as const) this.voices.get(key)?.stop();
  }
  setForeground(value:boolean) { this.foreground=value; if (!value) this.stopShots(); this.sync(); }
  enter(phase:Phase) { this.phase=phase; this.braking=false; this.stopShots(); this.sync(); }
  private shot(key:Clip, volume:number) {
    if (!this.started || !this.foreground || this.muted) return;
    const voice=this.voice(key);
    voice.volume=volume;
    voice.stop();
    voice.play();
  }
  horn() { if (this.phase === 'running') this.shot('horn', .4); }
  impact(first:boolean) { this.shot('impact',first ? .7 : .35); }
  update(run:HighwayRun, pedal:number, rain:number) {
    if (!this.active.has('motor')) return;
    if (pedal < 0 && !this.braking && run.speed > 17) this.shot('brake',.24);
    this.braking = pedal < 0;
    const now=Date.now();
    if (now-this.lastMix < 100) return;
    this.lastMix=now;
    const motor=this.voice('motor');
    motor.volume=.13 + Math.max(0,pedal)*.085 + run.speed*.0008;
    motor.playbackRate=Math.min(2,.75+run.speed*.022);
    this.voice('road').volume=Math.min(.23,run.speed*.0048)*(1+rain*.3);
    let passing=0;
    for (const car of run.traffic) {
      if (Math.abs(car.z)<16) passing=Math.max(passing,Math.min(1,(run.speed-car.speed)/23)/(1+(car.z/2.4)**2+((car.x-run.x)/4.2)**2));
    }
    this.voice('traffic').volume=passing*.8;
  }
  dispose() { this.started=false; this.foreground=false; for (const voice of this.voices.values()) voice.destroy(); this.voices.clear(); this.active.clear(); }
}
