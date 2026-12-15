import {DrivingInput, type MotionMode} from '../input/DrivingInput';
import {CoastalWeather, type WeatherKind, type WeatherMode} from '../simulation/CoastalWeather';
import {HighwayRun} from '../simulation/HighwayRun';
import {RoadRoute,type RoadId} from '../simulation/RoadRoute';
import {relayStartSeconds} from '../simulation/RelayChallenge';
import type {GarageKind, PlayableKind} from '../simulation/vehicles';
import {rewardVersion, type DriveMode, type Receipt, type RunScore} from '../economy/rewards';
import {handling, paintByLevel, paints, type Paint} from '../economy/catalog';
import {changeEquipment, ownsCar, readProfile, settleRun, type GarageAction, type Profile} from '../storage/playerProfile';
import {createHighwayScene} from '../render/createHighwayScene';
import {disposePlayerModel, loadPlayerAsset, type PlayerAsset} from '../render/playerAsset';
import {isPlayable, vehicleCatalog} from '../assets/vehicles/catalog';
import {GarageLift, type ModelAvailability} from './GarageLift';
import {GarageRotation} from './GarageRotation';
import {DrivingAudio} from './DrivingAudio';
import {loadAssetPack} from '../platform/subpackages';

export type Phase = 'menu' | 'garage' | 'running' | 'countdown' | 'paused' | 'impact' | 'revive' | 'over';
export interface GameState {
  phase: Phase;
  startSignal: number | null;
  revivesLeft: number;
  soundOn: boolean;
  motion: MotionMode;
  notice: string;
  best: number;
  previousBest: number;
  driveMode: DriveMode;
  clock: string;
  autoTime: boolean;
  weather: WeatherMode;
  garageModel: GarageKind;
  displayedModel: GarageKind;
  garageLights: boolean;
  workshop: boolean;
  equipped: PlayableKind;
  previewStatus: ModelAvailability | 'switching';
  profile: Profile;
  storageError: string;
  trial: boolean;
  saving: boolean;
  receipt: Receipt | null;
  saveError: string;
  shopping: boolean;
  previewPaint: Paint | null;
}
export interface Telemetry {
  road: CoastalWeather['road'];
  rampAhead:number|null;
  progress: HighwayRun['progress'];
  guide: HighwayRun['guide'];
  stuntVisible:boolean;
  relay: HighwayRun['relay'];
  stunts: HighwayRun['stunts'];
  secondsLeft: number;
  distance: number;
  speed: number;
  passes: number;
  clock: string;
  weather: WeatherKind;
}
const tick = 1 / 120;
const countdownMs = 3000;
const reviveFadeSeconds = 3;
export const challengeSeconds = 60;

export class DrivingGame {
  readonly input = new DrivingInput();
  private run = new HighwayRun();
  private weather = new CoastalWeather();
  private lastSecond?:RoadId;
  private view: ReturnType<typeof createHighwayScene>;
  private phase: Phase = 'menu';
  readonly audio = new DrivingAudio(() => this.publish());
  private model: GarageKind;
  private lift: GarageLift;
  private rotation = new GarageRotation();
  private garageLights = false;
  private garageLoading = false;
  private garageReady = false;
  private workshop = false;
  private foreground = true;
  private resumeTilt = false;
  private loadingModels = new Set<PlayableKind>();
  private failedModels = new Set<PlayableKind>();
  private driveMode: DriveMode = 'endless';
  private previousBest=0;
  private profile: Profile;
  private storageError: string;
  private session: Pick<RunScore, 'runId' | 'version' | 'mode' | 'vehicle'> | null = null;
  private finalScore: RunScore | null = null;
  private receipt: Receipt | null = null;
  private saving = false;
  private saveError = '';
  private shopping = false;
  private trialReturn: {run: HighwayRun; weather: CoastalWeather} | null = null;
  private drivingPaint: Paint | null = null;
  private previewPaint: Paint | null | undefined;
  private ticksLeft = challengeSeconds / tick;
  private revivesLeft = 1;
  private startSignal: number | null = null;
  private signalDeadline = 0;
  private fadeRemaining = 0;
  private notice = '';
  private noticeTimer = 0;
  private disposed = false;
  private frame = 0;
  private previous = Date.now();
  private accumulator = 0;
  private previewOffset = 0;
  private hudElapsed = 0;
  private onState: (value: GameState) => void;
  private onTelemetry: (value: Telemetry) => void;

  constructor(canvas: HTMLCanvasElement, overlay: import("../platform/Overlay").Overlay, player: PlayerAsset,
    profile: Profile, storageError: string,
    onState: (value: GameState) => void, onTelemetry: (value: Telemetry) => void) {
    this.profile = profile;
    this.storageError = storageError;
    this.onState = onState;
    this.onTelemetry = onTelemetry;
    this.input.subscribe(pressed=>{
      if (!pressed || (this.run.guide?.aligning && pressed!=='gas')) return;
      this.audio.control(pressed);
    });
    this.model = this.run.playerModel = player.kind;
    this.lift = new GarageLift(this.model);
    this.view = createHighwayScene(canvas, overlay, player);
    wx.onHide(this.suspend);
    wx.onShow(this.resume);
    this.publish();
    this.refreshHud();
    this.frame = requestAnimationFrame(this.draw);
  }

  private get modelAvailability(): ModelAvailability {
    if (!isPlayable(this.model) || this.view.hasPlayer(this.model)) return 'ready';
    return this.failedModels.has(this.model) ? 'failed' : 'loading';
  }

  private get previewStatus(): GameState['previewStatus'] {
    const availability = this.modelAvailability;
    if (availability === 'ready' && (this.lift.moving || this.model !== this.lift.displayed)) return 'switching';
    return availability;
  }

  private publish() {
    if (this.disposed) return;
    this.onState({phase: this.phase, soundOn: this.audio.on, motion: this.input.mode, notice: this.notice, best: this.profile.best[this.driveMode],
      driveMode: this.driveMode, previousBest:this.previousBest,revivesLeft: this.revivesLeft, startSignal: this.startSignal,
      clock: this.weather.clock, autoTime:this.weather.autoTime, weather: this.weather.mode, garageModel: this.model, garageLights: this.garageLights,
      displayedModel: this.lift.displayed, equipped: this.profile.selected, previewStatus: this.previewStatus, workshop:this.workshop,
      profile: this.profile, storageError: this.storageError, trial: !!this.trialReturn, saving: this.saving,
      receipt: this.receipt, saveError: this.saveError, shopping: this.shopping, previewPaint: this.garagePaint});
  }

  private get garagePaint() {
    if (!isPlayable(this.lift.displayed)) return null;
    return this.previewPaint === undefined || this.model !== this.lift.displayed
      ? this.profile.loadouts[this.lift.displayed].paint : this.previewPaint;
  }

  private acceptProfile(profile: Profile) {
    // 刷新与购买可能交错返回，旧读取不能覆盖刚提交的余额或装配。
    if (profile.revision >= this.profile.revision) this.profile = profile;
    this.storageError = '';
  }

  private async refreshProfile() {
    try { this.acceptProfile(await readProfile()); }
    catch (error) { this.storageError = error instanceof Error ? error.message : String(error); }
    this.publish();
  }

  private refreshHud() {
    const {distance, passes, speed, impact, stunts} = this.run;
    this.onTelemetry({distance: Math.floor(distance), passes, relay: this.run.relay, stunts,
      road:this.weather.road,rampAhead:this.run.rampAhead,
      progress:this.run.progress,guide:this.run.guide,stuntVisible:!!(this.run.jump?.flight || this.run.lastStunt),
      clock: this.weather.clock, secondsLeft: Math.ceil(this.ticksLeft * tick),
      weather: this.weather.kind, speed: Math.round(3.6 * (impact ? Math.hypot(impact.forward, impact.vx) : speed))});
  }

  private change(phase: Phase) {
    const greenLight = this.phase === 'countdown' && phase === 'running';
    this.phase = phase;
    this.audio.enter(phase);
    if (phase === 'impact') this.audio.impact(true);
    // 绿灯放行时沿用玩家在候发期间按住的方向和踏板，其余阶段交接清空输入。
    if (!greenLight) {
      this.input.clear();
      this.run.braking = false;
    }
    if (phase !== 'countdown') this.startSignal = greenLight ? 0 : null;
    this.notice = '';
    clearTimeout(this.noticeTimer);
    this.publish();
    this.refreshHud();
  }

  private resume = () => {
    if (this.foreground || this.disposed) return;
    this.foreground = true;
    this.previous = Date.now();
    this.audio.setForeground(true);
    if (this.resumeTilt) {
      this.resumeTilt = false;
      this.input.calibrate(message=>{this.notice=message;this.publish();});
    }
    void this.refreshProfile();
    this.frame = requestAnimationFrame(this.draw);
  };

  private suspend = () => {
    if (!this.foreground) return;
    this.foreground = false;
    cancelAnimationFrame(this.frame);
    this.audio.setForeground(false);
    if (this.phase === 'garage') this.rotation.cancel(Date.now());
    this.resumeTilt = this.input.mode === 'tilt';
    if (this.input.mode !== 'manual') {
      this.input.cancelMotion();
      this.notice = '';
      this.publish();
    }
    this.pause();
    this.input.clear();
  };

  async start(restart = false,firstDrive=false) {
    if (!['menu', 'garage', 'over', 'paused'].includes(this.phase) || this.saving || this.shopping || this.garageLoading) return;
    if (this.input.mode === 'waiting') this.input.cancelMotion();
    if (this.phase === 'paused' && !restart) {
      this.beginCountdown();
      return;
    }
    if (this.trialReturn) return;
    const vehicle = this.profile.selected;
    if (!ownsCar(this.profile, vehicle)) return;
    if (this.phase === 'garage' && (this.model !== vehicle || this.previewStatus !== 'ready')) return;
    if (!this.view.hasPlayer(vehicle)) {
      const phase = this.phase;
      await this.loadModel(vehicle);
      if (this.disposed || phase !== this.phase || this.profile.selected !== vehicle || !this.view.hasPlayer(vehicle)) return;
    }
    const nonce=Math.random();
    const seed=Date.now() ^ (nonce*4294967296);
    this.session = {runId: Date.now().toString(36) + '-' + nonce.toString(36).slice(2),
      version: rewardVersion, mode: this.driveMode, vehicle};
    this.finalScore = this.receipt = null;
    this.saveError = '';
    this.run.playerModel = vehicle;
    this.run.tuning = handling(vehicle, this.profile.loadouts[vehicle]);
    this.drivingPaint = this.profile.loadouts[vehicle].paint;
    this.previousBest=this.profile.best[this.driveMode];
    this.run.reset(this.driveMode === 'relay',firstDrive,seed);
    this.weather.reset(new RoadRoute(seed,firstDrive,this.lastSecond));
    this.lastSecond=this.weather.road.next.id;
    this.ticksLeft = (this.run.relay ? relayStartSeconds : challengeSeconds) / tick;
    this.revivesLeft = 1;
    this.fadeRemaining = 0;
    this.accumulator = 0;
    this.previous = Date.now();
    this.change('running');
  }

  pause() { if (this.phase === 'running' || this.phase === 'countdown') this.change('paused'); }

  private beginCountdown(duration=countdownMs) {
    this.previous = Date.now();
    this.accumulator = 0;
    this.signalDeadline = this.previous + duration;
    this.startSignal = duration / 1000;
    this.change('countdown');
  }

  revive() {
    if (this.phase !== 'revive' || this.revivesLeft < 1) return;
    this.revivesLeft--;
    this.run.revive();
    this.fadeRemaining = reviveFadeSeconds;
    this.beginCountdown(1000);
  }

  declineRevive() { if (this.phase === 'revive') this.finishRun(); }

  chooseDriveMode(mode: DriveMode) {
    if (this.phase !== 'menu') return;
    this.driveMode = mode;
    this.publish();
  }

  useManualControls() {
    this.input.cancelMotion();
    clearTimeout(this.noticeTimer);
    this.notice = '';
    this.publish();
  }

  calibrate() {
    if (!['menu', 'over', 'paused'].includes(this.phase)) return;
    // 在暂停菜单中切换转向方式时，保留设置页，等玩家主动继续。
    const launchAfterCalibration = this.phase === 'over';
    clearTimeout(this.noticeTimer);
    this.notice = '保持自然握姿，正在校准体感…';
    void this.input.calibrate(message => {
      if (launchAfterCalibration) this.start();
      this.notice = message;
      this.publish();
      this.noticeTimer = setTimeout(() => { this.notice = ''; this.publish(); }, 3600);
    });
    this.publish();
  }

  async openGarage(workshop=false) {
    if ((this.phase !== 'menu' && this.phase !== 'over') || this.saving || this.garageLoading) return;
    if (!this.garageReady) {
      const phase = this.phase;
      this.garageLoading = true;
      wx.showLoading({title:'正在加载车库',mask:true});
      try {
        await loadAssetPack('garage');
        this.garageReady = true;
      } catch (error) {
        console.warn('车库分包加载失败',error);
      } finally {
        this.garageLoading = false;
        wx.hideLoading();
      }
      if (this.disposed || !this.foreground || this.phase !== phase) return;
      if (!this.garageReady) {
        wx.showToast({title:'车库加载失败，请重试',icon:'none'});
        return;
      }
    }
    if (this.input.mode === 'waiting') this.input.cancelMotion();
    this.model = this.profile.selected;
    this.previewPaint = undefined;
    this.lift = new GarageLift(this.model);
    this.rotation = new GarageRotation();
    this.garageLights = true;
    this.workshop=workshop;
    this.change('garage');
    void this.inspectModel(this.model);
    void this.refreshProfile();
  }

  beginGarageDrag(timeMs: number) {
    if (this.phase === 'garage' && !this.lift.moving) this.rotation.beginDrag(timeMs);
  }

  endGarageDrag(timeMs: number, released: boolean) {
    this.rotation.endDrag(timeMs, released && !this.lift.moving);
  }

  setGarageLights(on: boolean) {
    if (this.phase !== 'garage') return;
    this.garageLights = on;
    this.publish();
  }

  rotateGarage(radians: number, pointerTimeMs?: number) {
    if (this.phase !== 'garage' || this.lift.moving) return;
    this.rotation.rotateBy(radians, pointerTimeMs ?? Date.now(), pointerTimeMs !== undefined);
  }

  async inspectModel(kind: GarageKind) {
    if (this.phase !== 'garage' || this.workshop) return;
    this.previewPaint = undefined;
    this.notice = '';
    this.model = kind;
    this.publish();
    if (isPlayable(kind)) await this.loadModel(kind);
  }

  private async loadModel(kind: PlayableKind) {
    if (this.view.hasPlayer(kind) || this.loadingModels.has(kind)) return;
    this.failedModels.delete(kind);
    this.loadingModels.add(kind);
    this.publish();
    try {
      const asset = await loadPlayerAsset(kind);
      // 快速换页时只缓存已完成的模型，由当前预览决定可见性；会话结束后回收迟到的解析结果。
      if (this.disposed) disposePlayerModel(asset.model);
      else this.view.addPlayer(asset);
    } catch (error) {
      if (!this.disposed) {
        console.error(error);
        this.failedModels.add(kind);
        if (this.phase !== 'garage' && this.profile.selected === kind) this.notice = '车辆模型加载失败，请重试';
      }
    } finally {
      this.loadingModels.delete(kind);
      if (!this.disposed) this.publish();
    }
  }

  setWorkshop(open: boolean) {
    if (this.phase !== 'garage' || this.shopping || !isPlayable(this.model) || this.previewStatus !== 'ready'
      || !ownsCar(this.profile, this.model)) return;
    this.workshop = open;
    this.previewPaint = undefined;
    this.notice = '';
    this.publish();
  }

  previewColor(paint?: Paint | null) {
    if (this.phase !== 'garage' || !isPlayable(this.model) || this.previewStatus !== 'ready') return;
    if (!this.workshop && paint && paintByLevel.indexOf(paint) > this.profile.loadouts[this.model].levels.paintwork) return;
    this.previewPaint = paint;
    this.notice = '';
    this.publish();
  }

  async shop(vehicle: PlayableKind, action: GarageAction) {
    if (this.phase !== 'garage' || this.shopping || this.storageError || this.previewStatus !== 'ready'
      || vehicle !== this.lift.displayed) return false;
    this.shopping = true;
    this.publish();
    try {
      this.acceptProfile(await changeEquipment(vehicle, action));
      if (this.phase === 'garage') {
        this.audio.purchase(true);
        const car = vehicleCatalog[vehicle].name;
        if (action.type === 'upgrade') this.notice = '';
        else if (action.type === 'paint') this.notice = car + ' · 已应用' + (action.color ? paints[action.color].name : '原厂车漆');
        else this.notice = car + (action.type === 'buyCar' ? ' 已购买' : ' 已选用');
      }
      return true;
    } catch (error) {
      this.audio.purchase(false);
      await this.refreshProfile();
      this.notice = error instanceof Error ? error.message : String(error);
      return false;
    } finally {
      this.shopping = false;
      this.publish();
    }
  }

  startTrial(vehicle: PlayableKind) {
    if (this.phase !== 'garage' || this.shopping || this.model !== vehicle || this.previewStatus !== 'ready'
      || ownsCar(this.profile, vehicle)) return;
    this.trialReturn = {run: this.run, weather: this.weather};
    // 每次试驾重建同种子的车流，暂停继续则保留当前随机序列。
    let seed = 4617;
    this.run = new HighwayRun(() => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296));
    this.run.roadEvents=null;
    this.run.playerModel = vehicle;
    this.run.tuning = handling(vehicle, this.profile.loadouts[vehicle]);
    this.drivingPaint = this.garagePaint;
    this.weather = new CoastalWeather();
    this.weather.choose('clear');
    this.ticksLeft = 30 / tick;
    this.accumulator = this.fadeRemaining = 0;
    this.session = null;
    this.previous = Date.now();
    this.change('running');
  }

  endTrial() {
    if (!this.trialReturn) return;
    // 暂停试驾时可能仍在等待体感授权，避免迟到的回调从车库启动正式局。
    if (this.input.mode === 'waiting') this.input.cancelMotion();
    this.run = this.trialReturn.run;
    this.weather = this.trialReturn.weather;
    this.trialReturn = null;
    this.change('garage');
    void this.refreshProfile();
  }
  closeGarage() {
    if (this.phase !== 'garage' || this.shopping) return;
    // 从结算进入展台时模拟对象仍保留碰撞姿态，菜单预览应从完好的已选车辆开始。
    if (this.view.hasPlayer(this.profile.selected)) this.run.playerModel = this.profile.selected;
    this.run.reset();
    this.weather.reset();
    this.change('menu');
  }

  returnToMenu() {
    if ((this.phase !== 'over' && this.phase !== 'paused') || this.saving || this.trialReturn) return;
    this.input.cancelMotion();
    this.run.reset();
    this.weather.reset();
    this.change('menu');
  }

  private finishRun() {
    if (this.trialReturn) { this.endTrial(); return; }
    if (!this.session || this.finalScore) return;
    // 先冻结最后一个模拟步并退出驾驶阶段，再等待落盘。重试和复活都沿用开局 ID。
    this.finalScore = {...this.session, distance: this.run.distance, passes: this.run.passes,
      gates: this.run.relay?.passed ?? 0, stunts: this.run.stunts,closePasses:this.run.progress.closePasses,
      goldenPasses:this.run.progress.goldenPasses,finishedAt: Date.now()};
    this.change('over');
    void this.saveResult();
  }

  async saveResult() {
    if (this.phase !== 'over' || this.saving || this.receipt || !this.finalScore) return;
    this.saving = true;
    this.saveError = '';
    this.publish();
    try {
      const {profile, result} = await settleRun(this.finalScore);
      this.acceptProfile(profile);
      this.receipt = result;
    } catch (error) {
      this.saveError = error instanceof Error ? error.message : String(error);
    } finally {
      this.saving = false;
      this.publish();
    }
  }

  setTime(value: string) {
    if(value==='auto')this.weather.setTime(null);
    else {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return;
      const [hour, minute] = value.split(':').map(Number);
      this.weather.setTime(hour * 60 + minute);
    }
    this.publish();
    this.refreshHud();
  }

  setWeather(mode: WeatherMode) {
    this.weather.choose(mode);
    this.publish();
    this.refreshHud();
  }

  private draw = () => {
    if (!this.foreground || this.disposed) return;
    const now = Date.now();
    // 长帧最多补算 120 毫秒，避免页面卡顿后在一帧内追赶全部进度。
    const dt = Math.min(.12, Math.max(0, (now - this.previous) / 1000));
    this.previous = now;
    const replay=(this.phase==='revive' || this.phase==='over') && this.run.impact && !this.run.wreckSettled;
    const active = this.phase === 'running' || this.phase === 'impact' || replay;
    if (active) {
      // 驾驶和翻车共用固定步长，余下的零头留到下一帧，使碰撞检测的时间间隔稳定。
      this.accumulator += dt;
      if (this.phase === 'running') {
        this.fadeRemaining = Math.max(0, this.fadeRemaining - dt);
        if (this.startSignal === 0 && now >= this.signalDeadline) {
          this.startSignal = null;
          this.publish();
        }
        const steer = this.input.steering, pedal = this.run.guide?.aligning ? Number(this.input.held('gas')) : this.input.pedal;
        const beforeSeconds=Math.ceil(this.ticksLeft*tick);
        // 倒计时与行驶共用固定步长；暂停不扣时，最后一步之后不再累计里程。
        while (this.accumulator >= tick && !this.run.crashed && this.ticksLeft > 0) {
          // 子弹时间只影响车速，计时仍按前台时间。最后一步过门也能续时。
          const {distance, x, relay, stunts, jump,progress} = this.run;
          const {goal,closePasses}=progress;
          const wasFlying=jump?.flight?.launched, bank=Math.abs(jump?.roll ?? 0);
          this.run.step(tick*(1-.58*this.run.bulletTime), steer, pedal);
          if(!this.trialReturn && !this.run.crashed) {
            if(closePasses!==progress.closePasses)this.audio.closePass();
            else if(goal!==progress.goal)this.audio.milestone();
          }
          const current=this.run.jump;
          if (!wasFlying && current?.flight?.launched) this.audio.launch(this.run.speed);
          if (current?.flight?.spin && bank<Math.PI/2 && Math.abs(current.roll)>=Math.PI/2) this.audio.roll();
          if (this.run.stunts !== stunts) this.audio.land(this.run.stunts.rolls > stunts.rolls,!this.trialReturn);
          if (this.trialReturn || this.driveMode !== 'endless') this.ticksLeft--;
          if (relay) {
            const crossed=this.run.distance>=relay.nextDistance;
            const bonus = relay.advance(this.run, distance, x, tick);
            if (crossed && !this.run.crashed) {
              this.ticksLeft += Math.round(bonus / tick);
              this.audio.gate(bonus);
            }
          }
          this.accumulator -= tick;
        }
        this.weather.step(dt,this.run.distance);
        if (this.ticksLeft === 0) this.finishRun();
        else if (this.run.crashed && this.trialReturn) this.endTrial();
        else if (this.run.crashed) this.change('impact');
        else {
          const seconds=Math.ceil(this.ticksLeft*tick);
          if(seconds<=3 && seconds<beforeSeconds) this.audio.count(true);
          this.audio.update(this.run, pedal, this.weather.rain*(1-this.weather.tunnel));
        }
      } else {
        this.weather.step(dt,this.run.distance);
        const previousHits = this.run.impact?.hitCount;
        while (this.accumulator >= tick) {
          this.run.stepImpact(tick);
          this.accumulator -= tick;
        }
        if (previousHits !== this.run.impact?.hitCount) this.audio.impact(false);
        // 撞击演出一秒后即可操作，残车仍能在面板后自然停稳。
        if (this.phase==='impact' && this.run.impact!.time>=1) {
          if (this.revivesLeft > 0) this.change('revive');
          else this.finishRun();
        }
      }
      this.hudElapsed += dt;
      if (this.hudElapsed > .08) { this.refreshHud(); this.hudElapsed = 0; }
    } else if (this.phase === 'countdown') {
      // 信号灯按前台实时时间走，等待帧不进入物理累加器，也不扣限时挑战的秒数。
      const seconds = Math.max(0, Math.ceil((this.signalDeadline - now) / 1000));
      if (seconds === 0) {
        this.signalDeadline = now + 550;
        this.change('running');
      } else if (seconds !== this.startSignal) {
        this.startSignal = seconds;
        this.audio.count();
        this.publish();
      }
    } else if (this.phase === 'menu') {
      this.previewOffset += dt * 2;
    } else if (this.phase === 'garage') {
      const previousModel = this.lift.displayed;
      const previousStatus = this.previewStatus;
      const wasMoving = this.lift.moving;
      this.lift.step(dt, this.model, this.modelAvailability, false);
      if (!wasMoving && this.lift.moving) this.audio.garageLift();
      // 异步加载期间仍可拖车；在升降真正开始时交还转轴，避免上升后续播旧惯性。
      if (!wasMoving && this.lift.moving) this.rotation.cancel(now);
      if (previousModel !== this.lift.displayed || previousStatus !== this.previewStatus) this.publish();
      if (!this.lift.moving) this.rotation.step(dt, now, false);
    }
    const menu = this.phase === 'menu';
    // 每秒完成一次实体 → 半透明 → 实体，三个完整周期后恰好回到原材质。
    const reviveOpacity = this.phase === 'running' && this.fadeRemaining > 0
      ? 1 - .88 * Math.sin(Math.PI * (reviveFadeSeconds - this.fadeRemaining)) ** 2
      : 1;
    const paint = this.phase === 'garage' ? this.garagePaint : menu ? this.profile.loadouts[this.run.playerModel].paint : this.drivingPaint;
    this.view.draw(this.run, menu ? this.previewOffset : this.run.distance, menu, dt, this.weather,
      this.phase === 'garage' ? this.lift.displayed : null, this.rotation.angle + this.lift.yawOffset,
      this.garageLights, this.lift.depth, this.phase === 'revive' || this.phase === 'over', reviveOpacity, paint ? paints[paint].color : null);
    this.frame = requestAnimationFrame(this.draw);
  };

  dispose() {
    cancelAnimationFrame(this.frame);
    this.disposed = true;
    wx.offShow(this.resume);
    wx.offHide(this.suspend);
    this.audio.dispose();
    this.input.dispose();
    clearTimeout(this.noticeTimer);
    this.view.dispose();
  }
}
