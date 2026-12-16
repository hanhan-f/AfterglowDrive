import type {DriveMode} from '../economy/rewards.ts';
import type {PlayableKind} from '../simulation/vehicles.ts';
import type {HighwayRun} from '../simulation/HighwayRun.ts';
import type {RoadPosition} from '../simulation/RoadRoute.ts';

type Fields=Record<string,string|number>;
type Source='tutorial'|'menu'|'garage'|'restart'|'chase'|'trial';
type EventName='visit_start'|'resource_ready'|'resource_error'|'game_start'|'first_input'|'game_pause'|'drive_resume'
  |'app_hide'|'app_show'|'game_over'|'run_exit'|'tutorial_step'|'tutorial_complete'|'first_landing'
  |'first_crash'|'revive_offer'|'revive_choice'|'close_pass'|'vehicle_upgrade'|'vehicle_unlock'
  |'achievement_unlock'|'achievement_apply'|'skill_used'|'vehicle_trial_end'
  |'scene_enter'|'play_again'|'play_duration'|'record_break'|'challenge_complete'|'road_event';
export type LogEntry={event:EventName;data:Fields};
const checkpoints=[30,60,120,200,300,600];
const pendingKey='afterglow.analytics.interrupted';
const revision='fleet1';

// 主动退出即时记账。切后台不等于退出，只有下一次冷启动才确认中断。
export class DriveAnalytics {
  readonly recent:LogEntry[]=[];
  private readonly visit:string;
  private readonly cohort:string;
  private readonly version:string;
  private debug=false;
  private sequence=0;
  private last=Date.now();
  private foreground=true;
  private driving=false;
  private foregroundMs=0;
  private driveMs=0;
  private threshold=0;
  private runMs=0;
  private formalCount=0;
  private runId='';
  private mode:DriveMode|'trial'|'none'='none';
  private seen=new Set<EventName>();
  private sceneStart=-1;
  private segment='';
  private distance=0;
  get visible() {return this.foreground;}

  constructor(cohort:'new'|'returning'|'unknown') {
    this.cohort=cohort;
    this.visit=this.last.toString(36)+'-'+Math.random().toString(36).slice(2,10);
    let version='';
    try {version=wx.getAccountInfoSync?.().miniProgram.version || '';}catch {}
    this.version=version || revision;
    try {this.debug=wx.getStorageSync('afterglow.analytics.debug')===true;}catch {}
    try {
      const pending=wx.getStorageSync(pendingKey);
      if(pending && typeof pending.run_id==='string' && pending.run_id) {
        wx.removeStorageSync(pendingKey);
        this.send('run_exit',{...pending,reason:'cold_start'});
      }
    } catch {}
    this.event('visit_start');
  }

  private send(event:EventName,data:Fields) {
    this.recent.push({event,data});
    if(this.recent.length>160)this.recent.shift();
    if(this.debug)console.info('[drive]',event,data);
    // 不等待网络，不重试已调用的事件，不让统计失败中断游戏。
    try {wx.reportEvent?.(event,data);}catch {}
  }
  private fields():Fields {
    return {visit_id:this.visit,run_id:this.runId,run_no:this.formalCount,seq:++this.sequence,
      version:this.version,cohort:this.cohort,mode:this.mode,fg_ms:this.foregroundMs,
      drive_ms:this.driveMs,run_ms:this.runMs};
  }
  private clock() {
    const now=Date.now(),delta=Math.max(0,now-this.last);
    this.last=now;
    if(!this.foreground)return;
    this.foregroundMs+=delta;
    if(!this.driving || !this.runId)return;
    this.runMs+=delta;
    if(this.mode==='trial')return;
    this.driveMs+=delta;
    while(this.threshold<checkpoints.length && this.driveMs>=checkpoints[this.threshold]*1000) {
      this.send('play_duration',{...this.fields(),seconds:checkpoints[this.threshold++]});
    }
  }
  event(name:EventName,data:Fields={}) {
    this.clock();
    this.send(name,{...this.fields(),...data});
  }
  once(name:'first_input'|'first_landing'|'first_crash'|'skill_used',data:Fields) {
    if(!this.runId || this.seen.has(name))return;
    this.seen.add(name);
    this.event(name,data);
  }
  begin(id:string,mode:DriveMode|'trial',vehicle:PlayableKind,source:Source,best:number) {
    if(this.runId)this.end('restart');
    this.clock();
    if(mode!=='trial')this.formalCount++;
    this.runId=id;
    this.mode=mode;
    this.seen.clear();
    this.runMs=this.distance=0;
    this.sceneStart=-1;
    this.segment='';
    this.event('game_start',{source,vehicle,best});
    if(mode!=='trial' && this.formalCount>1)this.event('play_again',{source});
  }
  moving(value:boolean) {
    this.clock();
    this.driving=value;
  }
  position(run:HighwayRun,road:RoadPosition) {
    this.distance=Math.floor(run.distance);
    if(this.sceneStart===road.section.start)return;
    this.sceneStart=road.section.start;
    this.segment=road.section.id;
    this.event('scene_enter',{scene:this.segment,distance:this.distance});
  }
  hide(phase:string) {
    if(!this.foreground)return;
    this.event('app_hide',{phase,distance:this.distance,scene:this.segment});
    this.foreground=false;
    if(this.runId) {
      const last=this.recent[this.recent.length-1].data;
      try {wx.setStorageSync(pendingKey,{...last,seq:this.sequence+1});}catch {}
    }
  }
  show(phase:string) {
    if(this.foreground)return;
    this.clock();
    this.foreground=true;
    try {wx.removeStorageSync(pendingKey);}catch {}
    this.event('app_show',{phase});
  }
  end(reason:'restart'|'menu'|'dispose'|'trial'|'timeout'|'crash'|'decline',data:Fields={}) {
    if(!this.runId)return;
    this.moving(false);
    const exit=reason==='restart'||reason==='menu'||reason==='dispose';
    this.event(exit?'run_exit':'game_over',{reason,distance:this.distance,scene:this.segment,...data});
    if(!this.foreground)try {wx.removeStorageSync(pendingKey);}catch {}
    this.runId='';
    this.mode='none';
    this.runMs=this.distance=0;
    this.segment='';
  }
}
