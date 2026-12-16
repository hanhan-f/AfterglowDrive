import {createCanvas} from '../render/canvas';
import * as T from 'three';
import {GaragePanel, garageLayout} from './GaragePanel';
import {airTime, readout, StuntDisplay} from './StuntDisplay';
import type {HighwayRun} from '../simulation/HighwayRun';
import {weatherPresets} from '../simulation/CoastalWeather';
import {drawDriveMenu,drawPauseMenu} from './DriveMenu';
import {drawDriveFeedback} from './DriveFeedback';
import {racingCanvas} from './RacingCanvas';
import {carPrices,parts,upgradePrices,maxLevel,partNames,paints,paintByLevel,type Part} from '../economy/catalog';
import {ownsCar} from '../storage/playerProfile';
import {achievements} from '../economy/achievements';
import {vehicleCatalog} from '../assets/vehicles/catalog';
import {drawDrivingSettings} from './DrivingSettings';
import {loadAssetPack} from './subpackages';
import {closePassReward,stuntCoins} from '../economy/rewards';
import type {DrivingGame, GameState, Telemetry} from '../game/DrivingGame';
import type {Control} from '../input/DrivingInput';
import type {UiCue} from '../game/DrivingAudio';

type Hit = {label:string; x:number; y:number; w:number; h:number; click?:()=>void; control?:Control; cue?:UiCue};
type Finger = {hit?:Hit; x:number; drag:boolean};
type PointerPhase = 'start'|'move'|'end'|'cancel';
const mouseId = -1;
const ink = '#172d32', paper = '#fff1d4', amber = '#f5b967', glass = 'rgba(19,39,43,.91)';
const mint = '#77f5ce';
const art = {left:'steer-left',right:'steer-right',brake:'brake',gas:'accelerator',pause:'pause'};

function recommendation(s:GameState) {
  const {balance,loadouts,selected}=s.profile;
  const levels=loadouts[selected].levels;
  const part:Part|undefined=levels.paintwork===0?'paintwork':
    parts.filter(p=>levels[p]<maxLevel).sort((a,b)=>levels[a]-levels[b])[0];
  if(!ownsCar(s.profile,'trail') && balance>=carPrices.trail)return {text:'已可解锁薄荷越野',part:null};
  if(!part)return {text:'当前车辆已全部升满',part:null};
  const price=upgradePrices[levels[part]];
  const name=part==='paintwork'?paints[paintByLevel[levels[part]+1]!].name:partNames[part]+' Lv.'+(levels[part]+1);
  return {text:name+(balance>=price?'  ·  '+price+' 币可升级':'  ·  还差 '+(price-balance)+' 币'),part};
}

export class Overlay {
  private surface = createCanvas();
  private ctx = this.surface.getContext('2d')!;
  private texture = new T.CanvasTexture(this.surface);
  private scene = new T.Scene();
  private camera = new T.Camera();
  private stunt = new StuntDisplay();
  private images = new Map();
  private loadingControls = false;
  private hits:Hit[] = [];
  private garagePanel = new GaragePanel(this.ctx,()=>{this.dirty=true;},
    (label,area,click,cue)=>this.hits.push({label,...area,click,cue}));
  private windowW = 1;
  private windowH = 1;
  private fingers = new Map<number,Finger>();
  private game!:DrivingGame;
  private desktop = false;
  private unsubscribeInput?:()=>void;
  private state?:GameState;
  private hud?:Telemetry;
  private dirty = true;
  private settings = false;
  private scale = 1;
  private ratio = 1;
  private left = 0;
  private top = 0;
  private toolsY = 58;
  private walletRight = 0;
  private walletCenterY = 22;
  private width = 0;
  private height = 0;

  constructor() {
    this.texture.colorSpace = T.SRGBColorSpace;
    this.texture.generateMipmaps = false;
    this.texture.minFilter = T.LinearFilter;
    const layer = new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
      map:this.texture, transparent:true, depthTest:false, depthWrite:false, toneMapped:false,
    }));
    layer.frustumCulled = false;
    this.scene.add(layer,this.stunt.layer);
  }
  // 首页预取，下载期间或失败时仍可使用文字按钮。下一局补齐缺失的图片。
  private async loadControls() {
    if (this.loadingControls || this.images.size===Object.keys(art).length*2) return;
    this.loadingControls=true;
    try {
      await loadAssetPack('controls');
      const pending:Promise<void>[]=[];
      for (const name of Object.values(art)) for (const state of ['idle','pressed']) {
        const key=name+'-'+state;
        if (this.images.has(key)) continue;
        pending.push(new Promise<void>(resolve=>{
          const image=wx.createImage();
          image.onload=()=>{this.images.set(key,image);this.dirty=true;resolve();};
          image.onerror=()=>resolve();
          image.src='controls/'+key+'.png';
        }));
      }
      await Promise.all(pending);
    } catch (error) {
      console.warn('驾驶按钮分包加载失败',error);
    } finally {
      this.loadingControls=false;
    }
  }
  bind(game:DrivingGame) {
    this.game=game;
    this.unsubscribeInput=game.input.subscribe(()=>{this.dirty=true;});
    const platform=wx.getDeviceInfo?.().platform ?? wx.getSystemInfoSync?.().platform;
    this.desktop=platform==='windows' || platform==='mac';
    // PC 微信也可能把鼠标点击转成触摸，只订阅一套指针事件，避免一次点击执行两次。
    if(this.desktop && typeof wx.onMouseDown==='function' && typeof wx.onMouseUp==='function') {
      wx.onMouseDown(this.mouseDown);
      wx.onMouseMove?.(this.mouseMove);
      wx.onMouseUp(this.mouseUp);
    } else {
      wx.onTouchStart(this.touchStart);
      wx.onTouchMove(this.touchMove);
      wx.onTouchEnd(this.touchEnd);
      wx.onTouchCancel(this.touchCancel);
    }
    if(typeof wx.onKeyDown==='function' && typeof wx.onKeyUp==='function') {
      wx.onKeyDown(this.keyDown);
      wx.onKeyUp(this.keyUp);
    }
    wx.onHide(this.clearFingers);
  }
  private clearFingers=()=>{this.fingers.clear();this.dirty=true;};
  private keyDown=(e:WechatMinigame.OnKeyDownListenerResult)=>this.keyboard(e,true);
  private keyUp=(e:WechatMinigame.OnKeyDownListenerResult)=>this.keyboard(e,false);
  private keyboard(e:WechatMinigame.OnKeyDownListenerResult,pressed:boolean) {
    if(pressed && this.state?.phase!=='running' && this.state?.phase!=='countdown')return;
    const code=e.code || (/^[wasd]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key);
    if(pressed)this.game.audio.activate();
    if(code==='Space' || code===' '){if(pressed)this.game.useSkill();return;}
    this.game.input.key(code,pressed);
  }
  private mouseDown=(e:WechatMinigame.OnMouseDownListenerResult)=>{
    if(e.button===0)this.pointer('start',mouseId,e.x,e.y);
  };
  private mouseMove=(e:WechatMinigame.OnMouseMoveListenerResult)=>{
    if(this.fingers.has(mouseId))this.pointer('move',mouseId,e.x,e.y);
  };
  private mouseUp=(e:WechatMinigame.OnMouseDownListenerResult)=>{
    if(e.button===0)this.pointer('end',mouseId,e.x,e.y);
  };
  private touchStart=(e:WechatMinigame.OnTouchStartListenerResult)=>this.touch('start',e);
  private touchMove=(e:WechatMinigame.OnTouchStartListenerResult)=>this.touch('move',e);
  private touchEnd=(e:WechatMinigame.OnTouchStartListenerResult)=>this.touch('end',e);
  private touchCancel=(e:WechatMinigame.OnTouchStartListenerResult)=>this.touch('cancel',e);
  unbind() {
    this.stunt.dispose();
    this.unsubscribeInput?.();
    wx.offKeyDown?.(this.keyDown);
    wx.offKeyUp?.(this.keyUp);
    wx.offMouseDown?.(this.mouseDown);
    wx.offMouseMove?.(this.mouseMove);
    wx.offMouseUp?.(this.mouseUp);
    wx.offTouchStart?.(this.touchStart);
    wx.offTouchMove?.(this.touchMove);
    wx.offTouchEnd?.(this.touchEnd);
    wx.offTouchCancel?.(this.touchCancel);
    wx.offHide(this.clearFingers);
  }
  setState = (state:GameState) => {
    if (state.phase !== this.state?.phase) {
      if (state.phase==='menu' || state.phase==='running') void this.loadControls();
      this.settings=false;
      // 绿灯放行后仍需用原触点接收松手事件，否则倒计时中按住的踏板会卡住。
      if (!(this.state?.phase==='countdown' && state.phase==='running')) this.fingers.clear();
    }
    if(state.phase!==this.state?.phase || state.workshop!==this.state?.workshop)
      this.garagePanel.reset(state.workshop && this.state?.phase==='over'?recommendation(state).part:null);
    this.state=state;
    this.dirty=true;
  };
  setHud = (hud:Telemetry) => {this.hud=hud; this.dirty=true;};

  resize(w:number,h:number,dpr:number,area:WechatMinigame.SafeArea|undefined) {
    this.windowW=w;this.windowH=h;
    let left=0,top=0,right=w,bottom=h;
    if(area && area.left>=0 && area.top>=0) {
      if(area.right<=w && area.bottom<=h && area.right-area.left>w*.6 && area.bottom-area.top>h*.6) {
        ({left,top,right,bottom}=area);
      } else if(w>h && area.right<=h && area.bottom>h && area.bottom<=w &&
        area.right-area.left>h*.6 && area.bottom-area.top>w*.6) {
        // 微信可能给出竖屏正方向的安全区。横屏朝向未知时，两侧均预留刘海边距。
        left=Math.max(area.top,w-area.bottom);
        right=w-left;
        top=Math.max(area.left,h-area.right);
        bottom=h-top;
      }
    }
    this.left=left+10;
    this.top=top+6;
    const usableWidth=Math.max(1,right-this.left-10);
    const usableHeight=Math.max(1,bottom-this.top-8);
    this.scale=Math.min(usableWidth/640,usableHeight/330,1.35);
    this.width=usableWidth/this.scale; this.height=usableHeight/this.scale;
    this.stunt.resize(w,h,this.left+usableWidth/2,this.top,this.scale);
    const capsule = wx.getMenuButtonBoundingClientRect?.();
    const validCapsule=capsule && capsule.left>w/2 && capsule.right>capsule.left && capsule.right<=w+1 &&
      capsule.top>=0 && capsule.bottom>capsule.top && capsule.bottom<h/2;
    this.toolsY = validCapsule?Math.max(48,(capsule.bottom-this.top)/this.scale+8):58;
    // 胶囊使用窗口坐标，先扣除安全区偏移再换算为菜单坐标。
    if (validCapsule) {
      this.walletRight=Math.min(this.width,(capsule.left-this.left)/this.scale-8);
      this.walletCenterY=((capsule.top+capsule.bottom)/2-this.top)/this.scale;
    } else {
      this.walletRight=this.width-100;
      this.walletCenterY=22;
    }
    this.ratio=Math.min(dpr || 1,1.5);
    const pixelsW=Math.max(1,Math.round(w*this.ratio)),pixelsH=Math.max(1,Math.round(h*this.ratio));
    if(this.surface.width!==pixelsW || this.surface.height!==pixelsH) {
      this.texture.dispose();
      this.surface.width=pixelsW;
      this.surface.height=pixelsH;
    }
    this.dirty=true;
  }
  private touch(type:PointerPhase,event:WechatMinigame.OnTouchStartListenerResult) {
    for (const point of event.changedTouches) {
      this.pointer(type,point.identifier,point.clientX,point.clientY);
    }
  }
  private pointer(type:PointerPhase,id:number,clientX:number,clientY:number) {
    if (this.dirty) this.paint();
    const x=(clientX-this.left)/this.scale, y=(clientY-this.top)/this.scale;
    const hit=this.hits.find(b=>x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h);
    if((this.state?.phase==='menu' || this.paused || this.settings) && type!=='move') this.dirty=true;
    if (type==='start') {
      this.game.audio.activate();
      const stage=this.state?.phase==='garage'?this.layout().stage:null;
      const drag=!hit && !!stage && x>=stage.x && x<stage.x+stage.w && y>=stage.y && y<stage.y+stage.h
        && ![...this.fingers.values()].some(f=>f.drag);
      this.fingers.set(id,{hit,x,drag});
      if (drag) this.game.beginGarageDrag(Date.now());
      if (hit?.control) this.game.input.pointer(id,hit.control);
    } else {
      const finger=this.fingers.get(id);
      if (!finger) return;
      if (type==='move') {
        if (finger.drag) this.game.rotateGarage((x-finger.x)/this.layout().stage.w*Math.PI*2,Date.now());
        if (finger.hit?.control) this.game.input.pointer(id,hit?.control);
        finger.x=x;
      } else {
        this.fingers.delete(id);
        this.game.input.pointer(id);
        if (finger.drag) this.game.endGarageDrag(Date.now(),type==='end');
        if (type==='end' && hit?.click && finger.hit?.label===hit.label) {
          // 跨页面时由新阶段播放入场音，滑出取消和拖展台不播放按键声。
          const phase=this.state?.phase;
          hit.click();
          if (this.state?.phase===phase) this.game.audio.ui(hit.cue ?? 'tap');
        }
      }
    }
  }
  private rect(x:number,y:number,w:number,h:number,color:string) {
    this.ctx.fillStyle=color; this.ctx.fillRect(x,y,w,h);
  }
  private label(value:string,x:number,y:number,size=16,color=paper,bold=false,center=false) {
    const c=this.ctx;
    c.fillStyle=color; c.font=(bold?'bold ':'')+size+'px sans-serif';
    c.textAlign=center?'center':'left'; c.textBaseline='middle'; c.fillText(value,x,y);
  }
  private button(label:string,x:number,y:number,w:number,click:()=>void,primary=false,h=44,cue:UiCue='tap') {
    this.rect(x,y,w,h,primary?amber:glass);
    this.rect(x,y+h-2,w,2,primary?'#d48745':'#57716e');
    this.label(label,x+w/2,y+h/2,16,primary?ink:paper,true,true);
    this.hits.push({label,x,y,w,h,click,cue});
  }
  private control(key:keyof typeof art,label:string,x:number,y:number,w:number,h:number) {
    const pause=key==='pause', held=!pause && this.game.input.held(key);
    const img=this.images.get(art[key]+(held?'-pressed':'-idle'));
    if (img) {
      const scale=Math.min(w/img.width,h/img.height);
      this.ctx.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
    } else { this.rect(x,y,w,h,held?amber:glass); this.label(label,x+w/2,y+h/2,18,held?ink:paper,true,true); }
    this.hits.push({label,x,y,w,h,control:pause?undefined:key,click:pause?()=>this.game.pause():undefined});
  }
  private get fullScreen() {
    return {x:-this.left/this.scale,y:-this.top/this.scale,w:this.windowW/this.scale,h:this.windowH/this.scale};
  }
  get paused() { return this.state?.phase==='paused'; }
  private menu(s:GameState) {
    const g=this.game;
    const pressed=this.fingers.values().next().value?.hit?.label;
    drawDriveMenu(this.ctx,s,this.width,this.height,this.fullScreen,pressed,(label,box,command)=>{
      this.hits.push({label,...box,cue:command==='garage'?'silent':'select',click:()=>{
        if(command==='settings') {this.settings=true;this.dirty=true;}
        else if(command==='garage') void g.openGarage();
        else if(command==='start') void g.start();
        else g.chooseDriveMode(command);
      }});
    });
    this.garagePanel.drawWallet(s.profile.balance,this.walletRight,this.walletCenterY);
  }
  private preferences(s:GameState) {
    const pressed=this.fingers.values().next().value?.hit?.label;
    drawDrivingSettings(this.ctx,this.game,s,this.width,this.height,this.fullScreen,this.desktop,pressed,
      ()=>{this.settings=false;this.dirty=true;},(label,area,click,cue)=>this.hits.push({label,...area,click,cue}));
  }
  private drive(s:GameState,hud:Telemetry) {
    const w=this.width,h=this.height;
    const c=this.ctx;
    c.save();
    readout(c,hud.speed+' km/h',5,17,24,paper);
    if(s.trial || s.driveMode!=='endless') readout(c,'剩余 '+hud.secondsLeft+' 秒',130,18,15,hud.secondsLeft<=5?'#ff927d':amber);
    readout(c,hud.distance+' m    ·    超车 '+hud.passes,5,43,16,paper);
    readout(c,hud.clock+'  '+weatherPresets[hud.weather].label+'  ·  '+hud.road.section.name,5,64,14,amber);
    const relay=hud.relay;
    if(relay && !s.trial && s.phase!=='impact') {
      const color=relay.bonus===6?amber:mint;
      readout(c,['左道','中道','右道'][relay.lane]+'  '+(relay.nextDistance-hud.distance)+' m',5,94,17,color);
      readout(c,'+'+relay.bonus+' 秒',135,94,16,color);
      readout(c,'过门 '+relay.passed+'   ·   连击 '+relay.streak,5,117,14,paper);
      for(let i=0;i<3;i++) {
        this.rect(134+i*16,113,14,8,ink);
        this.rect(136+i*16,115,10,4,i<relay.streak%3?color:'#94aaa7');
      }
      if(relay.feedbackLeft>0) {
        const text=relay.lastBonus?relay.streak+' 连击  +'+relay.lastBonus+' 秒':'错过计时门';
        readout(c,text,5,142,16,relay.lastBonus===6?amber:relay.lastBonus?mint:'#ff927d');
      }
    }
    c.restore();
    if (s.phase==='running' || s.phase==='countdown') {
      if(hud.guide?.aligning)c.globalAlpha=.35;
      this.control('left','左转',0,h-74,92,74);
      this.control('right','右转',96,h-74,92,74);
      this.control('brake','刹车',w-176,h-66,94,66);
      c.globalAlpha=1;
      this.control('gas','油门',w-76,h-98,76,98);
      this.control('pause','暂停',w-50,this.toolsY,50,50);
      this.skillButton(hud,s.trial,w,h);
      if (s.startSignal!==null) {
        readout(c,String(s.startSignal || '起步'),w/2,h*.28+27,36,s.startSignal?amber:mint,'center');
      } else if(!s.trial)drawDriveFeedback(c,hud,w,h,this.desktop,!s.profile.career.earned.includes('first500'));
    }
  }
  private skillButton(hud:Telemetry,trial:boolean,w:number,h:number){
    const {vehicle,skill}=hud, y=this.toolsY+4;
    const siren=vehicle==='ambulance',nitro=vehicle==='nitro';
    if(nitro && skill.active) {
      const c=this.ctx;
      c.save();
      for(const side of [-1,1]){
        c.save();c.translate(side===1?0:w,h*.47);c.scale(side,1);
        for(let i=0;i<12;i++){
          const t=(i*.317+skill.elapsed*1.6)%1;
          const x=(1-t)*w*.19,b=(i%2?1:-1)*h*(.14+.034*(i%5));
          c.strokeStyle='rgba(111,234,255,'+(.5*t)+')';c.lineWidth=1+t*2;
          c.beginPath();c.moveTo(x,b*(1+t*.3));c.lineTo(x-62,b*(1.22+t*.3));c.stroke();
        }
        c.restore();
      }
      c.restore();
    }
    if(siren || nitro) {
      const ready=!skill.active && !skill.cooldown && (siren || skill.charge===100);
      const text=skill.active?(siren?'让行 ':'加速 ')+Math.ceil(skill.active)+'s':
        skill.cooldown?'冷却 '+Math.ceil(skill.cooldown)+'s':ready?(siren?'警笛':'氮气'):'氮气 '+skill.charge+'%';
      const x=w-154;
      this.button(text,x,y,98,()=>this.game.useSkill(),ready,44,'silent');
      const bar=skill.active?skill.active/(siren?5:4):siren?1-skill.cooldown/20:skill.charge/100;
      this.rect(x,y+40,98*bar,4,skill.active?'#78ddff':mint);
      if(this.desktop && ready)readout(this.ctx,'空格',x+49,y+56,12,paper,'center');
    } else {
      this.button('鸣笛',w-120,y,64,()=>this.game.useSkill(),false,44,'silent');
      if(vehicle==='truck')readout(this.ctx,skill.flash?'防护触发 · 减速':skill.shieldUsed?'侧擦防护已用':'侧擦防护 ×1',
        w-64,y+61,14,skill.shieldUsed?amber:mint,'center');
    }
    if(trial && !hud.stuntVisible){
      const tip=siren?(skill.active?'警笛开启 · 空位足够时前车让行':skill.cooldown?'警笛冷却中 · 自由驾驶':'按警笛，让前方车辆让行'):
        nitro?(skill.active?'氮气加速中':skill.charge===100?'按氮气，体验 4 秒加速':'惊险超车或飞跃可充能'):
        vehicle==='truck'?(skill.shieldUsed?'侧擦防护已用 · 注意避让':
          skill.elapsed<9?(skill.uses?'撞开轿车会减速，不计超车':'沿中道加速，体验撞开轿车'):
          skill.elapsed<16?'与左车并排时轻碰，体验一次防护':'车头能撞开轿车，遇到大车要避让'):
        vehicle==='stunt'?'对准中道跳板，偏侧上板可横滚':'越野车落地更容易回正';
      racingCanvas(this.ctx).band(w/2-132,29,264,32,8,glass);
      readout(this.ctx,tip,w/2,45,14,paper,'center');
    }
  }
  private summary(s:GameState,hud:Telemetry) {
    const revive=s.phase==='revive';
    const {relay,progress:p,stunts,distance}=hud;
    const {receipt:r,previousBest:best}=s;
    const score=relay?relay.passed:distance,unit=relay?' 道':' m';
    const record=score>best?(best?'刷新纪录  +'+(score-best)+unit:'首个纪录'):
      score===best && best>0?'追平纪录，再冲 1'+unit:'距破纪录还差 '+(best-score+1)+unit;
    const rows:string[]=[];
    if(relay)rows.push('过门 '+relay.passed+' 道   ·   最高连击 '+relay.bestStreak+(r?'   ·   含过门奖励 '+r.gateBonus+' 币':''));
    if(stunts.airtimeMs)rows.push('滞空 '+airTime(stunts.airtimeMs)+' 秒   ·   横滚 '+stunts.rolls+' 圈   ·   特技 +'+stuntCoins(stunts,hud.vehicle)+' 币');
    if(p.closePasses) {
      const bonus=r?.passBonus ?? closePassReward(p.closePasses,p.goldenPasses);
      const golden=p.goldenPasses?'（含双倍 '+p.goldenPasses+' 次）':'';
      rows.push('惊险超车 '+p.closePasses+' 次'+golden+'   ·   奖励 +'+bonus+' 币');
    }
    const g=this.game,c=this.ctx,w=452,h=(revive?188:232)+rows.length*22;
    const x=(this.width-w)*.28,y=(this.height-h)/2;
    const {band,checks,stripes}=racingCanvas(c);
    const fill=c.createLinearGradient(x,y,x+w,y+h);
    fill.addColorStop(0,'rgba(12,26,42,.98)');fill.addColorStop(1,'rgba(14,40,50,.95)');
    band(x,y,w,h,0,fill,'#73838b');
    band(x,y,w,46,0,'#233d4b');checks(x+w,y,46,10,true);
    stripes(x+16,y+17);
    this.label(revive?'还可以复活一次':relay?'追时接力结算':'本局结算',x+48,y+24,21,paper,true);
    this.label(revive?'保留里程与奖励':record,x+327,y+24,16,amber,true,true);
    this.label(distance+' m     ·     超车 '+hud.passes+' 次',x+16,y+68,22,paper,true);
    const {target,coins}=p.goal;
    this.label(target+' m 目标还差 '+(target-distance)+' m  ·  奖励 '+coins+' 币',x+16,y+96,15,amber,true);
    if(r?.recordBonus)this.label('首破 +'+r.recordBonus+' 币',x+309,y+68,15,amber,true);
    if(r?.milestoneBonus)this.label('里程碑 +'+r.milestoneBonus+' 币',x+310,y+96,14,mint,true);
    rows.forEach((row,i)=>this.label(row,x+16,y+119+22*i,15,mint,true));
    const buttonsY=y+h-59;
    if(revive) {
      this.button('复活',x+16,buttonsY,206,()=>g.revive(),true);
      this.button('结束本局',x+230,buttonsY,206,()=>g.declineRevive());
      return;
    }
    this.rect(x+16,buttonsY-63,w-32,1,'#45606b');
    this.label(s.saveError || (r?'本局 +'+r.total+' 里程币　·　余额 '+r.balance:'正在保存…'),x+16,buttonsY-45,17,paper,true);
    if (s.saving) return;
    if (s.saveError) {this.button('重试保存',x+16,buttonsY,w-32,()=>void g.saveResult(),true);return;}
    const next=recommendation(s);
    const gap=carPrices.trail-s.profile.balance;
    const trail=gap>0 && !ownsCar(s.profile,'trail')?'　　薄荷越野还差 '+gap+' 币':'';
    const reward=achievements.find(a=>r?.unlocked?.includes(a.id));
    const cars=r?.unlockedCars??[];
    if(cars.length) {
      const names=cars.map(k=>vehicleCatalog[k].name).join('、');
      const label='新车解锁 · '+names+'   查看 ›';
      this.button(label,x+16,buttonsY-34,reward?271:w-32,()=>void g.openGarage(false,null,cars[0]),false,29);
      if(reward)this.button('预览'+paints[reward.paint].name+'  ›',x+293,buttonsY-34,143,
        ()=>void g.openGarage(false,reward),false,29);
    } else if(reward && r?.unlocked) {
      const paint=paints[reward.paint],extra=r.unlocked.length-1;
      const bx=x+16,by=buttonsY-34;
      band(bx,by,w-32,29,7,'#30455c','#61718a');
      band(bx,by,28,29,7,paint.color);
      this.label('新成就  '+reward.name+(extra?'  等 '+(extra+1)+' 项':''),bx+36,by+15,15,paper,true);
      this.label('预览'+paint.name+'  ›',bx+345,by+15,16,amber,true,true);
      this.hits.push({label:'预览'+paint.name,x:bx,y:by,w:w-32,h:31,click:()=>void g.openGarage(false,reward)});
    } else this.label(next.text+trail,x+16,buttonsY-20,15,amber);
    if(s.best>0) {
      this.button('追 '+(s.best+1)+unit,x+16,buttonsY,126,()=>void g.start(true,false,true),true);
      this.button('再来一局',x+148,buttonsY,101,()=>void g.start(true));
    } else this.button('再来一局',x+16,buttonsY,233,()=>void g.start(true),true);
    this.button(next.part?'去改装':'去车库',x+255,buttonsY,90,()=>void g.openGarage(!!next.part));
    this.button('主菜单',x+351,buttonsY,85,()=>g.returnToMenu());
  }
  private layout() {
    return garageLayout(this.width,this.height,Math.max(38,this.walletCenterY+21),!!(this.state?.workshop || this.state?.achievement));
  }
  garageFrame() {
    const b=this.layout().stage;
    const model=this.state && !this.state.workshop && !this.state.achievement && this.state.displayedModel;
    // 特技车的高尾翼需要给技能说明留出上方空间。
    const inset=model==='stunt' ? .045 : 0;
    const shift=!model || model==='sedan' ? 0 : model==='stunt' ? 21 : 15;
    return {x:(this.left+(b.x+b.w*inset)*this.scale)/this.windowW,y:(this.top+(b.y+b.h*inset+shift)*this.scale)/this.windowH,
      w:b.w*(1-2*inset)*this.scale/this.windowW,h:b.h*(1-2*inset)*this.scale/this.windowH};
  }
  private garage(s:GameState) {
    this.garagePanel.draw(this.game,s,this.width,this.height,this.layout(),this.walletRight,this.walletCenterY,
      this.left/this.scale,this.top/this.scale,this.windowW/this.scale);
  }
  private paint() {
    const s=this.state,hud=this.hud;
    if(!s || !hud || !this.game) return;
    const c=this.ctx;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,this.surface.width,this.surface.height);
    c.setTransform(this.scale*this.ratio,0,0,this.scale*this.ratio,this.left*this.ratio,this.top*this.ratio);
    this.hits=[];
    if(this.settings) this.preferences(s);
    else if(s.phase==='menu') this.menu(s);
    else if(s.phase==='garage') this.garage(s);
    else if(this.paused) {
      drawPauseMenu(c,this.game,s,hud,this.width,this.height,this.fullScreen,this.fingers.values().next().value?.hit?.label,
        ()=>{this.settings=true;this.dirty=true;},(label,area,click)=>this.hits.push({label,...area,click,cue:'select'}));
    }
    else if(s.phase==='revive' || s.phase==='over') this.summary(s,hud);
    else this.drive(s,hud);
    const notice=s.storageError || s.notice;
    if(notice && !this.settings) {
      const w=Math.min(this.width,c.measureText(notice).width+32);
      this.rect((this.width-w)/2,this.height/2-20,w,40,glass);
      this.label(notice,this.width/2,this.height/2,16,paper,false,true);
    }
    this.texture.needsUpdate=true;
    this.dirty=false;
  }
  draw(renderer:T.WebGLRenderer,run?:HighwayRun) {
    if(this.dirty)this.paint();
    const s=this.state;
    this.stunt.draw(s?.phase==='running' && s.startSignal===null ? run : undefined,!!s?.trial);
    renderer.autoClear=false;
    renderer.render(this.scene,this.camera);
    renderer.autoClear=true;
  }
}
