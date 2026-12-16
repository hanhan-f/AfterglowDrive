import type {Phase} from './DrivingGame';
import type {HighwayRun} from '../simulation/HighwayRun';
import type {Control} from '../input/DrivingInput';

const files = {
  menu:'music/coast-at-dusk.mp3', garage:'music/garage-after-hours.mp3',
  motor:'runtime/assets/motor.wav', road:'runtime/assets/asphalt.wav', traffic:'runtime/assets/passing-tires.wav',
  skid:'runtime/assets/skid.wav',
  siren:'runtime/assets/sfx/siren.wav',
};
type Clip = keyof typeof files;
export type UiCue='tap'|'select'|'back'|'switch'|'silent';
const samples={
  tap:'sfx/tap', select:'sfx/select', back:'sfx/back', switch:'sfx/switch',
  lift:'sfx/lift', upgrade:'sfx/upgrade', throttle:'sfx/throttle',
  count:'sfx/count', go:'sfx/go', launch:'sfx/launch', roll:'sfx/roll', land:'sfx/land',
  trick:'sfx/trick', combo:'sfx/combo', miss:'sfx/miss', finish:'sfx/finish',
  closePass:'sfx/close-pass',record:'sfx/record',boost:'sfx/boost',
  horn:'horn-tap', impact:'body-hit', brake:'brake-chirp', gate:'relay-chime',
};
type Shot=keyof typeof samples;
export class DrivingAudio {
  private voices = new Map<Clip,WechatMinigame.InnerAudioContext>();
  private effects=new Map<Shot,WechatMinigame.InnerAudioContext>();
  private played=new Map<Shot,number>();
  private active = new Set<Clip>();
  private phase:Phase = 'menu';
  private foreground = true;
  private started = false;
  private musicReady = false;
  private loading = false;
  private muted = false;
  private lastMix = 0;
  private rpm = 1;
  private lastGear = 0;
  private shiftTime = 0;
  private duckUntil = 0;
  private skidGain = 0;
  private readonly changed:()=>void;
  constructor(changed:()=>void) {
    this.changed=changed;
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
    if (wanted.includes('motor') && this.active.has('skid')) wanted.push('skid');
    else this.skidGain=0;
    for (const key of this.active) {
      if (!wanted.includes(key)) {this.voices.get(key)?.stop(); this.active.delete(key);}
    }
    for (const key of wanted) {
      if (this.active.has(key)) continue;
      const voice = this.voice(key);
      voice.loop = true;
      voice.volume = music ? .31 : key === 'motor' ? .13 : 0;
      voice.play();
      this.active.add(key);
    }
  }
  activate() {
    if(this.started)return;
    this.started=true;
    this.sync();
    if(!this.muted) { this.effect('tap');this.effect('select'); }
  }
  toggle() {
    this.muted = !this.muted;
    try {wx.setStorageSync('afterglow.audio.muted', this.muted);} catch {}
    this.started = true;
    this.stopShots();
    this.sync();
    if (!this.muted) this.ui('select');
    this.changed();
  }
  private stopShots() {
    for (const [key,voice] of this.effects) if(this.played.has(key))voice.stop();
    this.played.clear();
    this.duckUntil=0;
  }
  setForeground(value:boolean) { this.foreground=value; if (!value) this.stopShots(); this.sync(); }
  enter(phase:Phase) {
    const previous=this.phase;
    this.phase=phase;
    this.stopShots();
    this.sync();
    if (phase==='running') {
      this.lastMix=this.lastGear=this.shiftTime=0;
      this.shot('go',.29);
    } else if (phase==='countdown') this.count();
    else if (phase==='paused' || phase==='menu') this.ui('back');
    else if (phase==='garage') this.ui(previous==='menu'?'select':'back');
    else if (phase==='over') this.shot('finish',.36);
  }
  // 短音效走低延迟通道，按最近播放顺序缓存，避免每种操作都长期占用实例。
  private effect(key:Shot) {
    let voice=this.effects.get(key);
    if(voice) this.effects.delete(key);
    else {
      if(this.effects.size>=7) {
        const oldest=this.effects.keys().next().value!;
        this.effects.get(oldest)!.destroy();
        this.effects.delete(oldest);
        this.played.delete(oldest);
      }
      try { voice=wx.createInnerAudioContext({useWebAudioImplement:true}); }
      catch { voice=wx.createInnerAudioContext(); }
      voice.src='runtime/assets/'+samples[key]+'.wav';
    }
    this.effects.set(key,voice);
    return voice;
  }
  private shot(key:Shot,volume:number,rate=1,cooldown=45) {
    if (!this.started || !this.foreground || this.muted) return;
    const now=Date.now(), last=this.played.get(key);
    if(last!==undefined && now>=last && now-last<cooldown)return;
    const voice=this.effect(key);
    if(last!==undefined)voice.stop();
    voice.volume=volume;
    voice.playbackRate=rate;
    voice.play();
    this.played.set(key,now);
  }
  ui(cue:UiCue) {
    if(cue!=='silent')this.shot(cue,cue==='switch' ? .27 : .25);
  }
  control(control:Control) {
    if(this.phase!=='running' && this.phase!=='countdown')return;
    if(control==='gas')this.shot('throttle',.24,1,120);
    else if(control==='brake')this.shot('brake',.33,1,90);
    else this.shot('switch',.16,control==='left'?1.1:1.22,65);
  }
  garageLift() { this.shot('lift',.25,1,300); }
  purchase(success:boolean) { this.shot(success?'upgrade':'miss',.32); }
  count(urgent=false) { this.shot('count',urgent ? .19 : .29,urgent?1.22:1,350); }
  horn() { if (this.phase === 'running') this.shot('horn',.34,1,160); }
  skill(kind:'ambulance'|'nitro') {
    if(kind==='nitro')this.shot('boost',.52);
    else this.siren(true);
  }
  private siren(on:boolean) {
    if(on && this.active.has('motor') && !this.active.has('siren')) {
      const voice=this.voice('siren');
      voice.loop=true;voice.volume=.22;voice.play();
      this.active.add('siren');
    } else if(!on && this.active.delete('siren'))this.voices.get('siren')?.stop();
  }
  gate(bonus:number) {
    if(!bonus) { this.shot('miss',.22);return; }
    this.shot(bonus===6?'combo':'gate',.32);
    this.duckUntil=Date.now()+260;
  }
  launch(speed:number) {
    const intensity=Math.max(0,Math.min(1,(speed-22)/26));
    this.shot('launch',.46+.12*intensity,.93+.18*intensity);
  }
  roll() { this.shot('roll',.33); }
  milestone() {this.shot('upgrade',.26,1.15);}
  record() {
    this.shot('record',.41);
    this.duckUntil=Date.now()+460;
  }
  closePass() {
    this.shot('closePass',.52,1,160);
    this.duckUntil=Date.now()+340;
  }
  land(roll:boolean,reward:boolean) {
    this.shot('land',.41);
    if(reward)this.shot('trick',roll ? .36 : .24,roll?1.18:.9);
    this.duckUntil=Date.now()+300;
  }
  impact(first:boolean) { this.shot('impact',first ? .72 : .34,first?1:.8,135); }
  private mixSkid(speed:number,pressed:boolean,airborne:boolean,elapsed:number,duck:number) {
    // 只在主动制动且轮胎接地时起声。松开后短暂淡出，离地或停稳立即静音。
    const intensity=Math.min(1,Math.max(0,(speed-3)/41));
    const target=pressed ? .41*intensity**.7 : 0;
    const playing=this.active.has('skid');
    if(!playing && (!target || airborne))return;
    const skid=this.voice('skid');
    const blend=1-Math.exp(-Math.max(40,elapsed)/(pressed?72:36));
    this.skidGain+=(target-this.skidGain)*blend;
    if(airborne || !intensity || (!pressed && this.skidGain<.012)){
      this.skidGain=0;
      skid.stop();
      this.active.delete('skid');
      return;
    }
    skid.playbackRate=.71+.43*intensity;
    skid.volume=this.skidGain*duck;
    if(!playing){
      skid.loop=true;
      skid.play();
      this.active.add('skid');
    }
  }
  update(run:HighwayRun, pedal:number, rain:number) {
    if (!this.active.has('motor')) return;
    this.siren(run.playerModel==='ambulance' && !!run.skill.active);
    const now=Date.now();
    const elapsed=now-this.lastMix;
    if (this.lastMix && elapsed>=0 && elapsed<40) return;
    const airborne=run.jump?.phase==='air', slow=run.bulletTime;
    const gear=Math.min(5,Math.floor(run.speed/12)+1);
    if(this.lastGear && gear>this.lastGear && pedal>0 && !airborne)this.shiftTime=now;
    // 换挡后转速平滑回落。只改变混音，不干预物理车速。
    const shift=this.shiftTime ? Math.max(0,1-Math.abs(now-this.shiftTime)/150) : 0;
    const target=.75+run.speed*.012+(run.speed-(gear-1)*12)*.034+(pedal>0 ? .16 : 0);
    this.rpm+=(Math.min(1.97,target)-this.rpm)*(this.lastMix && elapsed>0 ? 1-Math.exp(-elapsed/85) : 1);
    this.lastGear=gear;
    this.lastMix=now;
    // 奖励响起时压低行驶声，最后 160 毫秒渐回正常音量。
    const duck=1-.36*Math.max(0,Math.min(1,(this.duckUntil-now)/160));
    this.mixSkid(run.speed,pedal<0,airborne,elapsed,duck);
    const motor=this.voice('motor');
    motor.volume=(.12+Math.max(0,pedal)*.085+run.speed*.00065)*duck*(airborne ? .68 : 1)*(1-.42*shift);
    const pitch=run.playerModel==='trail'?.89:run.playerModel==='truck'?.69:run.playerModel==='ambulance'?.78:1;
    motor.playbackRate=Math.max(.55,this.rpm*(1-.17*slow)*pitch);
    const road=this.voice('road');
    road.volume=Math.min(.21,run.speed*.0043)*(1+rain*.42)*(airborne ? .08 : 1)*duck;
    road.playbackRate=.77+Math.min(1,run.speed/60)*.57;
    let passing=0;
    for (const car of run.traffic) {
      if (Math.abs(car.z)<16) passing=Math.max(passing,Math.min(1,Math.abs(run.speed-car.speed)/23)/(1+(car.z/3)**2+((car.x-run.x)/4.2)**2));
    }
    this.voice('traffic').volume=passing*.52*duck*(airborne ? .26 : 1);
  }
  dispose() {
    this.started=false;this.foreground=false;
    for(const voice of [...this.voices.values(),...this.effects.values()]) voice.destroy();
    this.voices.clear();this.effects.clear();this.active.clear();this.played.clear();
  }
}
