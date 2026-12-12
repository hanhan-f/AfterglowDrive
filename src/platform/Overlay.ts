import {createCanvas} from '../render/canvas';
import * as T from 'three';
import {GaragePanel, garageLayout} from './GaragePanel';
import {weatherPresets} from '../simulation/CoastalWeather';
import type {DrivingGame, GameState, Telemetry} from '../game/DrivingGame';
import type {Control} from '../input/DrivingInput';

type Hit = {label:string; x:number; y:number; w:number; h:number; click?:()=>void; control?:Control};
type Finger = {hit?:Hit; x:number; drag:boolean};
type PointerPhase = 'start'|'move'|'end'|'cancel';
const mouseId = -1;
const ink = '#172d32', paper = '#fff1d4', amber = '#f5b967', glass = 'rgba(19,39,43,.91)';
const art = {left:'steer-left',right:'steer-right',brake:'brake',gas:'accelerator',pause:'pause'};

export class Overlay {
  private surface = createCanvas();
  private ctx = this.surface.getContext('2d')!;
  private texture = new T.CanvasTexture(this.surface);
  private scene = new T.Scene();
  private camera = new T.Camera();
  private images = new Map();
  private hits:Hit[] = [];
  private garagePanel = new GaragePanel(this.ctx,()=>{this.dirty=true;},
    (label,area,click)=>this.hits.push({label,...area,click}));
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
    this.scene.add(layer);
    for (const name of Object.values(art)) for (const state of ['idle','pressed']) {
      const key=name+'-'+state, image=wx.createImage();
      image.onload=()=>{this.images.set(key,image); this.dirty=true;};
      image.src='runtime/assets/controls/'+key+'.png';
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
  private clearFingers=()=>this.fingers.clear();
  private keyDown=(e:WechatMinigame.OnKeyDownListenerResult)=>this.keyboard(e,true);
  private keyUp=(e:WechatMinigame.OnKeyDownListenerResult)=>this.keyboard(e,false);
  private keyboard(e:WechatMinigame.OnKeyDownListenerResult,pressed:boolean) {
    if(pressed && this.state?.phase!=='running' && this.state?.phase!=='countdown')return;
    const code=e.code || (/^[wasd]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key);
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
      this.settings=false;
      // 绿灯放行后仍需用原触点接收松手事件，否则倒计时中按住的踏板会卡住。
      if (!(this.state?.phase==='countdown' && state.phase==='running')) this.fingers.clear();
    }
    if(state.phase!==this.state?.phase || state.workshop!==this.state?.workshop)this.garagePanel.reset();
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
        if (type==='end' && finger.hit && finger.hit.label===hit?.label) hit.click?.();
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
  private button(label:string,x:number,y:number,w:number,click:()=>void,primary=false,h=44) {
    this.rect(x,y,w,h,primary?amber:glass);
    this.rect(x,y+h-2,w,2,primary?'#d48745':'#57716e');
    this.label(label,x+w/2,y+h/2,16,primary?ink:paper,true,true);
    this.hits.push({label,x,y,w,h,click});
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
  private menu(s:GameState) {
    const g=this.game, h=this.height, w=this.width;
    this.button('驾驶设置',0,0,116,()=>{this.settings=true;this.dirty=true;});
    this.button('车库',124,0,100,()=>g.openGarage());
    this.garagePanel.drawWallet(s.profile.balance,this.walletRight,this.walletCenterY);
    this.rect(0,h-116,256,60,glass);
    this.label('个人纪录   '+s.best+' m',12,h-95,16,paper,true);
    this.label(s.driveMode==='timed'?'60 秒内驶出最远里程':'沿海岸公路尽可能远地行驶',12,h-72,14);
    this.button('无尽公路',0,h-48,124,()=>g.chooseDriveMode('endless'),s.driveMode==='endless',48);
    this.button('限时挑战',132,h-48,124,()=>g.chooseDriveMode('timed'),s.driveMode==='timed',48);
    this.button('开始驾驶',w-160,h-54,160,()=>void g.start(),true,54);
  }
  private preferences(s:GameState) {
    const g=this.game, x=(this.width-410)/2, y=(this.height-282)/2;
    this.rect(x,y,410,282,glass);
    this.label('驾驶设置',x+18,y+26,24,paper,true);
    const modes=['auto','clear','cloudy','rain','fog'] as const;
    this.button('天气　'+(s.weather==='auto'?'自动':weatherPresets[s.weather].label),x+16,y+52,184,
      ()=>g.setWeather(modes[(modes.indexOf(s.weather)+1)%modes.length]));
    this.button(s.soundOn?'声音　开':'声音　关',x+208,y+52,186,()=>g.audio.toggle());
    const shift=(step:number)=>{
      const [hour,minute]=s.clock.split(':').map(Number), value=(hour*60+minute+step+1440)%1440;
      g.setTime(String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0'));
    };
    this.button('− 30 分',x+16,y+108,100,()=>shift(-30));
    this.label(s.clock,x+205,y+130,22,paper,true,true);
    this.button('+ 30 分',x+294,y+108,100,()=>shift(30));
    this.button(s.motion==='manual'?'转向　触控':'转向　'+(s.motion==='waiting'?'校准中':'体感'),x+16,y+164,180,
      ()=>s.motion==='manual'?g.calibrate():g.useManualControls());
    this.button('返回',x+208,y+164,186,()=>{this.settings=false;this.dirty=true;},true);
    this.label(s.notice || (this.desktop?'W / ↑ 加速　S / ↓ 刹车　A / D 或 ← / → 转向':'体感校准时，请保持自然握姿'),x+16,y+240,14);
  }
  private drive(s:GameState,hud:Telemetry) {
    const w=this.width,h=this.height;
    this.rect(0,0,340,56,glass);
    this.label(hud.speed+' km/h',12,20,24,paper,true);
    this.label(hud.distance+' m    ·    超车 '+hud.passes,158,19,16,paper,true);
    this.label(hud.clock+'  '+weatherPresets[hud.weather].label,12,44,14,amber);
    if(s.trial || s.driveMode==='timed') this.label('剩余 '+hud.secondsLeft+' 秒',158,44,14,amber);
    if (s.phase==='running' || s.phase==='countdown') {
      this.control('left','左转',0,h-74,92,74);
      this.control('right','右转',96,h-74,92,74);
      this.control('brake','刹车',w-176,h-66,94,66);
      this.control('gas','油门',w-76,h-98,76,98);
      this.control('pause','暂停',w-50,this.toolsY,50,50);
      this.button('鸣笛',w-120,this.toolsY+4,64,()=>this.game.audio.horn());
      if (s.startSignal!==null) {
        this.rect(w/2-47,h*.28,94,54,glass);
        this.label(String(s.startSignal || '起步'),w/2,h*.28+27,29,s.startSignal?amber:'#a9deb6',true,true);
      }
    }
  }
  private summary(s:GameState,hud:Telemetry) {
    const paused=s.phase==='paused',revive=s.phase==='revive';
    const panelHeight=paused ? 276 : 232;
    const g=this.game,x=(this.width-390)/2,y=(this.height-panelHeight)/2;
    this.rect(x,y,390,panelHeight,glass);
    this.rect(x,y,4,panelHeight,amber);
    this.label(paused?'已暂停':revive?'车辆已停稳':'本局结算',x+18,y+32,26,paper,true);
    this.label(hud.distance+' m     ·     超车 '+hud.passes+' 次',x+18,y+80,22,paper,true);
    this.label(paused?(s.trial?'试驾中':'重开或返回主菜单将放弃本局奖励'):revive?'剩余 1 次复活机会':
      s.saveError || (s.receipt?'本局 +'+s.receipt.total+' 里程币　·　余额 '+s.receipt.balance:'正在保存…'),x+18,y+119,16,amber);
    if (s.saving) return;
    if (s.saveError) {this.button('重试保存',x+18,y+166,354,()=>void g.saveResult(),true);return;}
    this.button(paused?'继续驾驶':revive?'复活':'再来一局',x+18,y+166,168,()=>paused?void g.start():revive?g.revive():void g.start(true),true);
    this.button(revive?'结束本局':s.trial?'结束试驾':'主菜单',x+200,y+166,172,()=>revive?g.declineRevive():s.trial?g.endTrial():g.returnToMenu());
    if (paused) {
      this.button('驾驶设置',x+18,y+218,168,()=>{this.settings=true;this.dirty=true;});
      if (!s.trial) this.button('重新开始',x+200,y+218,172,()=>void g.start(true));
    }
  }
  private layout() {
    return garageLayout(this.width,this.height,Math.max(38,this.walletCenterY+21),!!this.state?.workshop);
  }
  garageFrame() {
    const b=this.layout().stage;
    return {x:(this.left+b.x*this.scale)/this.windowW,y:(this.top+b.y*this.scale)/this.windowH,
      w:b.w*this.scale/this.windowW,h:b.h*this.scale/this.windowH};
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
    else if(s.phase==='revive' || s.phase==='over' || s.phase==='paused') this.summary(s,hud);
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
  draw(renderer:T.WebGLRenderer) {
    if(this.dirty)this.paint();
    renderer.autoClear=false;
    renderer.render(this.scene,this.camera);
    renderer.autoClear=true;
  }
}
