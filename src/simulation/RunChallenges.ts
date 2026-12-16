import type {DriveMode} from '../economy/rewards.ts';

export const targets={speedKmh:120,seconds:5,safeMeters:500};
export const celebrationSeconds=1.8;

export class RunChallenges {
  readonly mode:DriveMode;
  readonly best:number;
  readonly chasing:boolean;
  readonly config:typeof targets;
  readonly prize:number;
  score=0;
  broken=false;
  celebration=0;
  highSeconds=0;
  safeMeters=0;
  highDone=false;
  safeDone=false;
  completed:'speed'|'safe'|null=null;
  completedLeft=0;
  private pending=false;

  constructor(mode:DriveMode,best:number,chasing=false,prize=0,config=targets) {
    this.mode=mode;
    this.best=best;
    this.chasing=chasing && best>0;
    this.prize=best>0?prize:0;
    this.config=config;
  }

  get unit() {return this.mode==='relay'?'道':'m';}
  get remaining() {return Math.max(0,this.best+1-this.score);}
  get near() {return this.remaining<=(this.mode==='relay'?2:151);}
  resetSafety(){this.safeMeters=0;}

  // 用与结算相同的整数比分。追平还差一米（或一道门）才算刷新。
  step(dt:number,distance:number,delta:number,speed:number,gates:number,crashed:boolean) {
    this.score=this.mode==='relay'?gates:Math.floor(distance);
    this.completedLeft=Math.max(0,this.completedLeft-dt);
    if(this.best>0 && !this.broken && this.score>this.best) {
      this.broken=this.pending=true;
    }
    if(crashed) {
      this.celebration=0;
      this.safeMeters=this.highSeconds=0;
      return;
    }
    this.safeMeters+=delta;
    this.highSeconds=speed*3.6>=this.config.speedKmh?this.highSeconds+dt:0;
    if(!this.safeDone && this.safeMeters>=this.config.safeMeters) {
      this.safeDone=true;
      this.completed='safe';
      this.completedLeft=1.8;
    }
    if(!this.highDone && this.highSeconds+1e-8>=this.config.seconds) {
      this.highDone=true;
      this.completed='speed';
      this.completedLeft=1.8;
    }
  }

  // 计时门、特技和跳板先显示，留出空间后再播放唯一一次破纪录提示。
  showRecord(dt:number,blocked:boolean) {
    if(blocked) {
      this.celebration=0;
      return false;
    }
    if(this.pending) {
      this.pending=false;
      this.celebration=celebrationSeconds;
      return true;
    }
    this.celebration=Math.max(0,this.celebration-dt);
    return false;
  }
}
