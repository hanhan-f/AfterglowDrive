import {isPlayable, vehicleCatalog} from '../assets/vehicles/catalog';
import {carPrices, engineTopSpeed, maxLevel, paintByLevel, paints, parts, partNames, partStat, statLabels, upgradePrices, type Part} from '../economy/catalog';
import type {DrivingGame, GameState} from '../game/DrivingGame';
import {carrierDeck, type GarageKind, type PlayableKind} from '../simulation/vehicles';
import {ownsCar} from '../storage/playerProfile';
import {skills} from '../simulation/VehicleSkills';
import {carGoals,isEarnedCar} from '../economy/catalog';
import {achievements,canApplyPaint,type Achievement} from '../economy/achievements';
import {racingCanvas} from './RacingCanvas';
import type {UiCue} from '../game/DrivingAudio';

export type Box = {x:number; y:number; w:number; h:number};
type Action = (key:string, area:Box, click:()=>void, cue?:UiCue)=>void;
const models = Object.keys(vehicleCatalog) as GarageKind[];
const size:Record<GarageKind,number[]> = {
  sedan:[4.17,1.93,1.39], trail:[3.55,2,2.13], truck:[7.37,2.63,3.08], ambulance:[5.95,2.52,2.77],
  nitro:[4.59,2.19,1.29],stunt:[4.11,2.13,1.86],
  carrier:[7.80,2.35,carrierDeck.frontHeight],
};
const largest = [0,1,2].map(i=>Math.max(...models.map(m=>size[m][i])));
const cream='#fff6df', muted='#c0cbd0', gold='#ffca73', dark='#12232e', line='#53636e';
const sheetInk='#203431', sheetMute='#526057';
const box=(x:number,y:number,w:number,h:number):Box=>({x,y,w,h});
const factoryColors={sedan:'#ffb42c',trail:'#70cbb0',truck:'#086978',ambulance:'#fff1d8',nitro:'#ef1823',stunt:'#7917df'};

export function garageLayout(w:number,h:number,header:number,workshop:boolean) {
  const roster=Math.min(142,Math.max(88,w*.135));
  const inspector=workshop?Math.min(350,Math.max(228,w*.34)):Math.min(242,Math.max(150,w*.22));
  const bottom=workshop?Math.min(90,Math.max(64,h*.19)):64;
  const left=workshop?0:roster+8;
  return {header, roster, inspector, bottom, stage:box(left,header,w-inspector-8-left,h-header-bottom)};
}
type Layout = ReturnType<typeof garageLayout>;

export class GaragePanel {
  private images = new Map<string,WechatMinigame.Image>();
  private loaded=false;
  private part:Part|null=null;
  private graphics:ReturnType<typeof racingCanvas>;
  constructor(private c:CanvasRenderingContext2D,private invalidate:()=>void, private action:Action) {
    this.graphics=racingCanvas(c);
  }
  reset(part:Part|null=null) { this.part=part; }
  private load() {
    if(this.loaded)return;
    this.loaded=true;
    for(const key of [...models,'workshop-parts']) {
      const img=wx.createImage();
      img.onload=()=>{this.images.set(key,img);this.invalidate();};
      const fleet=['ambulance','truck','stunt','nitro'].includes(key);
      img.src='garage/'+(fleet?'f-':'')+key+(key==='workshop-parts'?'.jpg':'.png');
    }
  }
  private plate(b:Box,fill:string,edge?:string,end?:string,r=3) {
    const c=this.c,{x,y,w,h}=b;
    c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
    if(end) {
      const gradient=c.createLinearGradient(x,y,x+w,y+h);
      gradient.addColorStop(0,fill);gradient.addColorStop(1,end);c.fillStyle=gradient;
    } else c.fillStyle=fill;
    c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke();}
  }
  private text(t:string,x:number,y:number,px:number,color=cream,bold=false,align:CanvasTextAlign='left') {
    const c=this.c;
    c.textAlign=align;c.textBaseline='middle';c.font=(bold?'bold ':'')+px+'px sans-serif';
    c.fillStyle=color;c.fillText(t,x,y);
  }
  private rule(x:number,y:number,w:number,h:number,color:string) {
    this.c.fillStyle=color;this.c.fillRect(x,y,w,h);
  }
  private title(t:string,x:number,y:number,size:number,color=cream,center=false) {
    const c=this.c;
    c.save();c.translate(x,y);c.transform(1,0,-.14,1,0,0);
    this.text(t,0,0,size,color,true,center?'center':'left');
    c.restore();
  }
  private tab(b:Box,active:boolean) {
    const {x,y,w,h}=b, {band,checks}=this.graphics;
    const fill=this.c.createLinearGradient(x,y,x+w,y+h);
    fill.addColorStop(0,active?'#fff4cb':'rgba(34,52,65,.96)');
    fill.addColorStop(1,active?'#ffb24f':'rgba(11,25,36,.94)');
    band(x,y,w,h,9,fill,active?'#fff0bb':line);
    if(active) {
      checks(x+w,y,h,7);
      band(x,y+h-3,w-8,3,1,'#ff7c3c');
    }
  }
  private button(t:string,b:Box,click:(()=>void)|null,primary=false,light=false,cue:UiCue='tap') {
    const {x,y,w,h}=b, {band,chevron}=this.graphics;
    const main=primary && !!click, large=main && h>=40 && t.length<=5;
    const slant=Math.round(h*.24);
    const fill=this.c.createLinearGradient(x,y,x,y+h);
    fill.addColorStop(0,main?'#ffe491':'#243c4a');
    fill.addColorStop(1,main?'#ff9a39':dark);
    if(main)band(x,y+2,w,h-2,slant,'#cf572d');
    band(x,y,w,main?h-3:h,slant,click?fill:light?'#dad9cc':'#23333f',main?'#ffefa7':line);
    const cy=y+h/2-(main?1:0);
    if(large) {
      chevron(x+w-36,cy,9,'#ba632a');
      chevron(x+w-26,cy,9,dark);
    }
    this.title(t,x+w/2-(large?12:0),cy,large?19:14,click?(primary?dark:cream):(light?sheetMute:muted),true);
    if(click)this.action(t,b,click,cue);
  }
  drawWallet(amount:number,right:number,centerY:number) {
    const label=amount+' 里程币';
    this.c.font='bold 14px sans-serif';
    const width=Math.ceil(this.c.measureText(label).width)+22;
    const left=right-width;
    this.plate(box(left,centerY-15,width,30),'#102127','#89714c');
    this.text(label,left+width/2,centerY,14,'#ffda9e',true,'center');
    return left;
  }
  draw(g:DrivingGame,s:GameState,w:number,h:number,l:Layout,walletRight:number,walletY:number,bleedX:number,bleedY:number,fullW:number) {
    this.load();
    this.rule(-bleedX,-bleedY,fullW,l.header+bleedY-4,'rgba(10,24,35,.95)');
    this.rule(-bleedX,l.header-4,fullW,1,'#465866');
    const name=vehicleCatalog[s.displayedModel].name;
    this.graphics.stripes(6,walletY-7);
    this.title(s.achievement?'成长成就':s.workshop?name+' / 改装':'车库',40,walletY,20);
    const walletLeft=this.drawWallet(s.profile.balance,walletRight,walletY);
    this.button(s.workshop || s.achievement?'返回车库':'返回主菜单',box(walletLeft-112,walletY-16,104,32),
      s.shopping?null:()=>s.achievement?g.setAchievement(null):s.workshop?g.setWorkshop(false):g.closeGarage(),false,false,'back');
    if(s.achievement && isPlayable(s.displayedModel)) {
      this.career(g,s,s.displayedModel,s.achievement,w,h,l);
      return;
    }
    if(s.workshop && isPlayable(s.displayedModel)) {
      this.workshop(g,s,s.displayedModel,w,h,l);
      if(s.launchReady && !s.shopping && !s.storageError && s.equipped===s.displayedModel) {
        this.button('装好出发',box(8,l.header+10,144,42),()=>void g.start(),true);
        const installed=s.profile.loadouts[s.equipped].paint;
        if(installed!==s.previewPaint)this.text('出发车漆 · '+(installed?paints[installed].name:'原厂'),24,l.header+68,13,cream,true);
      }
    } else {
      const {earned}=s.profile.career;
      const focus=achievements.find(a=>earned.includes(a.id) && a.paint!==s.previewPaint) ?? achievements[0];
      this.button('成长成就',box(walletLeft-222,walletY-16,102,32),s.shopping?null:()=>g.setAchievement(focus));
      this.showroom(g,s,w,h,l);
    }
  }
  private career(g:DrivingGame,s:GameState,vehicle:PlayableKind,focus:Achievement,w:number,h:number,l:Layout) {
    const {career,loadouts}=s.profile,{stage,header,inspector}=l;
    const {band,checks}=this.graphics;
    const x=w-inspector, rowH=Math.min(82,(h-header-24)/achievements.length);
    const top=header+(h-header-(rowH+6)*achievements.length+6)/2;
    const paint=paints[focus.paint],owned=career.earned.includes(focus.id),applied=loadouts[vehicle].paint===focus.paint;
    this.text('已达成  '+career.earned.length+' / '+achievements.length,136,header-21,14,gold,true);
    band(4,header+10,184,38,9,'rgba(11,25,36,.92)');
    band(4,header+10,32,38,9,paint.color);
    this.title(paint.name,45,header+29,21);
    this.text(applied?'已应用':owned?'已解锁':'预览中',128,header+29,13,owned?'#87f3cc':muted,true);
    achievements.forEach((item,i)=>{
      const y=top+i*(rowH+6),active=item===focus,done=career.earned.includes(item.id);
      const color=paints[item.paint].color, current=Math.min(career[item.metric],item.target);
      const tx=x+48, end=w-13, ink=active?dark:cream;
      band(x,y,inspector,rowH,5,active?'#fff1cf':'rgba(13,30,44,.96)',active?gold:line);
      checks(w,y,rowH,8,!active);
      band(x,y,9,rowH,5,color);
      const cy=y+rowH/2;
      // 六边形车漆样章，达成后点亮中央星标。
      const c=this.c;
      c.save();c.translate(x+27,cy);
      c.beginPath();
      for(let j=0;j<6;j++)c.lineTo(15*Math.sin(j*Math.PI/3),-15*Math.cos(j*Math.PI/3));
      c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=active?dark:cream;c.lineWidth=1.2;c.stroke();
      if(done) {
        c.beginPath();
        for(let j=0;j<10;j++) {
          const r=j%2?4:9;
          c.lineTo(r*Math.sin(j*Math.PI/5),-r*Math.cos(j*Math.PI/5));
        }
        c.fillStyle=dark;c.fill();
      } else this.badge(0,0,true);
      c.restore();
      this.title(item.name,tx,cy-13,17,ink);
      this.text(done?'已达成':current+' / '+item.target,end,cy-13,12,active?'#855016':gold,true,'right');
      this.text(item.goal+' '+item.target+' '+item.unit,tx,cy+6,12,active?sheetMute:muted,true);
      this.rule(tx,cy+17,end-tx,4,active?'#d7c8ae':'#425465');
      this.rule(tx,cy+17,(end-tx)*current/item.target,4,active?dark:color);
      if(!s.shopping)this.action(item.name,box(x,y,inspector,rowH),()=>g.setAchievement(item),'select');
    });
    const left=stage.w/2-157, y=h-56;
    band(left,y,314,50,9,'rgba(10,24,35,.95)',line);
    this.text(vehicleCatalog[vehicle].name,left+19,y+16,14,cream,true);
    this.text(owned?'全车系永久车漆':'还差 '+(focus.target-career[focus.metric])+' '+focus.unit,left+19,y+35,12,owned?'#87f3cc':gold,true);
    const ready=!s.shopping && !s.storageError && s.previewStatus==='ready';
    const launch=applied && vehicle===s.equipped;
    const text=s.shopping?'正在保存…':!owned?'尚未达成':launch?'装好出发':applied?'已应用':'免费应用';
    this.button(text,box(left+148,y+4,158,42),!ready || !owned?null:launch?()=>void g.start():
      applied?null:()=>void g.shop(vehicle,{type:'paint',color:focus.paint}),true);
  }
  private badge(x:number,y:number,locked:boolean) {
    const c=this.c;
    c.save();c.translate(x,y);
    c.fillStyle=dark;c.beginPath();c.arc(0,0,8,0,2*Math.PI);c.fill();
    c.strokeStyle=c.fillStyle=locked?gold:muted;c.lineWidth=1.4;
    if(locked) {
      c.beginPath();c.arc(0,-1,2.5,Math.PI,2*Math.PI);c.stroke();
      c.fillRect(-4,-1,8,6);
    } else {
      c.beginPath();c.moveTo(-5,0);c.quadraticCurveTo(0,-7,5,0);
      c.quadraticCurveTo(0,7,-5,0);c.stroke();
      c.beginPath();c.arc(0,0,1.6,0,2*Math.PI);c.fill();
    }
    c.restore();
  }
  private showroom(g:DrivingGame,s:GameState,w:number,h:number,l:Layout) {
    const {stage,roster,header,inspector}=l, kind=s.displayedModel;
    const vehicle=isPlayable(kind)?kind:null;
    const ready=s.previewStatus==='ready' && s.garageModel===kind && !s.shopping;
    const owned=vehicle && ownsCar(s.profile,vehicle);
    const gaps=4*(models.length-1);
    const rowH=Math.min(82,(h-header-gaps-6)/models.length);
    const y0=header+(h-header-(models.length*rowH+gaps))/2;
    models.forEach((m,i)=>{
      const y=y0+i*(rowH+4), selected=m===s.garageModel, b=box(0,y,roster,rowH);
      const locked=isPlayable(m) && !ownsCar(s.profile,m), preview=!isPlayable(m);
      this.tab(b,selected);
      const image=this.images.get(m);
      if(image) {
        const scale=Math.min((roster-17)/image.width,(rowH-14)/image.height);
        const cx=roster/2+(preview||locked?-3:2);
        this.c.globalAlpha=preview && !selected ? .78 : 1;
        this.c.drawImage(image as unknown as CanvasImageSource,cx-image.width*scale/2,y+(rowH-12-image.height*scale)/2,image.width*scale,image.height*scale);
        this.c.globalAlpha=1;
      }
      if(locked||preview)this.badge(roster-13,y+11,locked);
      this.text(vehicleCatalog[m].name,roster/2-3,y+rowH-8,12,selected?dark:cream,true,'center');
      this.action('model-'+m,b,()=>void g.inspectModel(m));
    });
    const status=s.previewStatus==='failed'?'模型加载失败':s.previewStatus==='loading'?'模型加载中':
      s.previewStatus==='switching'?'展台换车中':kind===s.equipped?'当前驾驶车辆':vehicle?(owned?'已解锁':'待解锁'):'公路车流车型';
    this.title(vehicleCatalog[kind].name,stage.x+12,header+22,26);
    const signal=ready && kind===s.equipped?'#87f3cc':gold;
    this.graphics.band(stage.x+12,header+42,10,8,3,signal);
    this.text(status,stage.x+28,header+46,12,signal,true);
    if(vehicle && vehicle!=='sedan'){
      const {name,detail}=skills[vehicle],right=stage.x+stage.w-6;
      const type=vehicle==='ambulance'||vehicle==='nitro'?'主动':'被动';
      const span=Math.min(stage.w-130,210);
      this.graphics.band(right-span,header+2,span,45,7,'rgba(10,24,35,.87)');
      this.title(type+' · '+name,right-span/2,header+15,15,gold,true);
      this.c.save();
      this.c.font='bold 12px sans-serif';this.c.textAlign='center';this.c.textBaseline='middle';
      this.c.fillStyle=cream;this.c.fillText(detail,right-span/2,header+33,span-14);this.c.restore();
    }
    for(const dir of [-1,1]) {
      const x=dir<0?stage.x+20:stage.x+stage.w-20,y=stage.y+stage.h*.54,c=this.c;
      c.save();c.translate(x,y);c.scale(dir,1);
      this.graphics.chevron(-2,0,11,gold);c.restore();
      this.action(dir<0?'上一辆':'下一辆',box(x-21,y-24,42,48),()=>void g.inspectModel(models[(models.indexOf(s.garageModel)+dir+models.length)%models.length]));
    }
    const x=w-inspector, panelH=vehicle?156:128;
    const y=header+Math.max(4,(h-header-112-panelH)/2);
    this.plate(box(x,y,inspector,panelH),'rgba(20,38,51,.97)',line,'rgba(11,25,36,.94)',2);
    this.graphics.band(x,y,inspector,33,0,'#263c49');
    this.graphics.checks(w,y,33,7,true);
    this.rule(x,y,3,33,gold);
    this.title('车身尺寸',x+12,y+17,16);
    ['车长','车宽','车高'].forEach((t,i)=>{
      const row=y+48+28*i;
      this.text(t,x+12,row,12,muted);
      this.text(size[kind][i].toFixed(2)+' m',w-12,row,14,cream,true,'right');
      const span=inspector-24;
      this.rule(x+12,row+10,span,4,'#405464');
      this.rule(x+12,row+10,span*size[kind][i]/largest[i],4,gold);
      for(let j=1;j<16;j++) this.rule(x+12+j*span/16-1,row+10,2,4,dark);
    });
    if(vehicle) {
      this.text('原厂制动',x+12,y+137,12,muted);
      this.text(partStat(vehicle,'brake',0)+' m/s²',w-12,y+137,13,cream,true,'right');
    }
    const colors=vehicle?paintByLevel.slice(0,s.profile.loadouts[vehicle].levels.paintwork+1):[];
    const installed=vehicle && s.profile.loadouts[vehicle].paint;
    if(installed && !colors.includes(installed))colors.push(installed);
    const toolW=vehicle?Math.max(232,colors.length*30+128):128, tx=stage.x+(stage.w-toolW)/2;
    const ty=h-54;
    if(ready) {
      const cx=stage.x+stage.w/2;
      this.text('拖动旋转',cx,ty-12,12,cream,true,'center');
      for(const side of [-1,1]) {
        this.c.save();this.c.translate(cx+side*37,ty-12);this.c.scale(side,1);
        this.graphics.chevron(0,0,5,gold);this.c.restore();
      }
    }
    this.graphics.band(tx,ty,toolW,50,10,'rgba(12,27,38,.94)',line);
    if(vehicle) {
      const single=colors.length===1;
      this.text('车漆预览',tx+(single?48:16),ty+14,12,cream,true);
      this.text(s.previewPaint?paints[s.previewPaint].name:'原厂',tx+(single?48:76),ty+(single?34:14),12,gold);
      if(single) {
        this.plate(box(tx+16,ty+12,25,25),factoryColors[vehicle],cream,undefined,12);
      } else colors.forEach((p,i)=>this.swatch(tx+14+i*30,ty+23,25,p,s.previewPaint===p,ready?()=>g.previewColor(p):null));
    }
    const lx=tx+toolW-106;
    if(vehicle)this.rule(lx-10,ty+9,1,32,line);
    this.text('灯光预览',lx,ty+25,12,cream,true);
    this.plate(box(lx+55,ty+15,34,20),s.garageLights?gold:'#39474e',line,undefined,10);
    this.plate(box(lx+(s.garageLights?72:58),ty+18,14,14),s.garageLights?dark:muted,undefined,undefined,7);
    this.action('灯光预览',box(lx-8,ty,106,50),()=>g.setGarageLights(!s.garageLights),'switch');
    const main=box(x,h-46,inspector,46);
    if(s.previewStatus==='failed')this.button('重新加载模型',main,()=>void g.inspectModel(s.garageModel));
    else if(!ready)this.button(s.shopping?'正在保存…':status,main,null);
    else if(!vehicle)this.button('仅供预览',main,null);
    else if(owned) {
      this.button('改装与车漆',box(x,h-92,inspector,38),()=>g.setWorkshop(true));
      this.button(s.equipped===vehicle?'开始驾驶':'选用此车',main,s.equipped===vehicle?()=>void g.start():
        s.storageError?null:()=>void g.shop(vehicle,{type:'selectCar'}),true);
    } else {
      this.button('试驾 30 秒',box(x,h-106,inspector,36),()=>g.startTrial(vehicle));
      if(isEarnedCar(vehicle)) {
        const goal=carGoals[vehicle],progress=s.profile.career[goal.metric];
        this.text(goal.label+' '+goal.target+' '+goal.unit+' 解锁',x+inspector/2,h-58,12,cream,true,'center');
        this.button('还差 '+(goal.target-progress)+' '+goal.unit,main,null);
        this.rule(x+6,h-4,(inspector-16)*progress/goal.target,3,gold);
        return;
      }
      const price=carPrices[vehicle],gap=price-s.profile.balance;
      this.text('解锁'+vehicleCatalog[vehicle].name+' · '+price+' 币',x+inspector/2,h-58,12,cream,true,'center');
      this.button(gap>0?'还差 '+gap+' 里程币':'购买 · '+price+' 里程币',main,
        gap>0 || s.storageError?null:()=>void g.shop(vehicle,{type:'buyCar'}),true);
    }
  }
  private swatch(x:number,y:number,w:number,p:typeof paintByLevel[number],active:boolean,click:(()=>void)|null) {
    const b=box(x,y,w,20);
    this.plate(b,p?paints[p].color:'#29363c',active?gold:line,undefined,3);
    if(active) {
      const c=this.c;
      c.save();c.lineWidth=2.4;c.strokeStyle=p==='ivory'||p==='gold'||p==='mint'?dark:cream;
      c.beginPath();c.moveTo(x+w/2-5,y+10);c.lineTo(x+w/2-1,y+14);c.lineTo(x+w/2+6,y+6);c.stroke();c.restore();
    }
    if(click)this.action('paint-'+(p||'factory'),b,click,'select');
  }
  private workshop(g:DrivingGame,s:GameState,vehicle:PlayableKind,w:number,h:number,l:Layout) {
    const topSpeedKmh=(level:number)=>Math.round(engineTopSpeed(level,vehicle)*3.6);
    const {inspector,bottom,header}=l, loadout=s.profile.loadouts[vehicle], part=this.part;
    const choose=(p:Part|null)=>{this.part=p;g.previewColor();};
    const panelH=part?Math.min(234,h-header-bottom-8):Math.min(202,h-header-bottom-8);
    const x=w-inspector,y=header+(h-header-bottom-panelH)/2, pad=12, inner=inspector-2*pad;
    this.plate(box(x,y,inspector,panelH),'#faf6ed','#a29e8f','#eae3d1',1);
    this.graphics.band(x,y,inspector,29,0,dark);
    this.graphics.checks(w,y,29,7,true);
    this.rule(x,y,3,29,gold);
    this.text(part?vehicleCatalog[vehicle].name:'改装总览',x+pad,y+15,13,gold,true);
    if(part){
      const back=box(w-76,y,76,31);
      this.text('← 总览',back.x+back.w/2,back.y+15,13,cream,true,'center');
      if(!s.shopping)this.action('总览',back,()=>choose(null),'back');
    }
    const level=part?loadout.levels[part]:0, max=level>=maxLevel;
    this.title(part?partNames[part]+'升级':vehicleCatalog[vehicle].name,x+pad,y+45,21,sheetInk);
    this.rule(x+pad,y+60,inner,1,'#a7a89e');
    if(!part) {
      const step=(panelH-64)/5;
      (['brake','steering','engine','topSpeed'] as const).forEach((p,i)=>{
        const row=y+61+(i+.5)*step;
        const value=p==='topSpeed'?topSpeedKmh(loadout.levels.engine)+' km/h':
          partStat(vehicle,p,loadout.levels[p])+(p==='steering'?' /秒':' m/s²');
        this.text(p==='topSpeed'?'极速':statLabels[p],x+pad,row,13,sheetMute);
        this.text(value,w-pad,row,18,sheetInk,true,'right');
        this.rule(x+pad,row+step/2,inner,1,'#bdbeb0');
      });
      this.text('当前涂装',x+pad,y+panelH-step/2,12,sheetMute);
      this.text(loadout.paint?paints[loadout.paint].name:'原厂车漆',w-pad,y+panelH-step/2,13,sheetInk,true,'right');
    } else {
      const to=max?level:level+1;
      const price=upgradePrices[level], canTrade=!s.shopping && !s.storageError;
      const paint=part==='paintwork', at=(f:number)=>y+62+(panelH-64)*f;
      const compact=paint && panelH<218;
      const levelY=compact?y+77:at(.22), levelStep=compact?51:0;
      this.text('当前等级',x+pad,compact?levelY:at(.07),11,sheetMute);
      this.text('Lv.'+level,x+pad+levelStep,levelY,compact?16:20,sheetInk,true);
      if(!max){
        const targetX=x+pad+inner*.55;
        this.text('→',x+inspector/2,levelY,16,sheetMute,false,'center');
        this.text('目标等级',targetX,compact?levelY:at(.07),11,sheetMute);
        this.text('Lv.'+to,targetX+levelStep,levelY,compact?16:20,'#90500e',true);
      }
      const statY=compact?y+99:at(.38);
      this.text(paint?(max?'已解锁':'升级解锁'):statLabels[part],x+pad,statY,12,sheetMute);
      const color=paintByLevel[to];
      const value=paint?(color?paints[color].name:'原厂车漆'):
        partStat(vehicle,part,level)+(max?'':' → '+partStat(vehicle,part,to))+(part==='steering'?' /秒':' m/s²');
      this.text(value,w-pad,statY,13,sheetInk,true,'right');
      if(part==='engine') {
        const speeds=topSpeedKmh(level)+(max?'':' → '+topSpeedKmh(to))+' km/h';
        this.text('极速',x+pad,at(.53),12,sheetMute);
        this.text(speeds,w-pad,at(.53),13,sheetInk,true,'right');
      }
      if(paint) {
        const sw=(inner-5*4)/6;
        paintByLevel.forEach((p,i)=>this.swatch(x+pad+i*(sw+4),statY+12,sw,p,s.previewPaint===p,s.shopping?null:()=>g.previewColor(p)));
        const p=s.previewPaint, unlocked=canApplyPaint(s.profile.career,level,p), applied=loadout.paint===p;
        this.button((!unlocked?'Lv.'+paintByLevel.indexOf(p)+' 解锁':applied?'已应用':'应用')+(p?paints[p].name:'原厂车漆'),
          box(x+pad,y+panelH-32,inner,27),unlocked&&!applied&&canTrade?()=>void g.shop(vehicle,{type:'paint',color:p}):null,false,true);
      } else if(to<maxLevel) {
        const costY=at(part==='engine'?.68:.61);
        this.text('后续 Lv.'+to+' → Lv.'+(to+1),x+pad,costY,12,sheetMute);
        this.text(upgradePrices[to]+' 币',w-pad,costY,13,sheetInk,true,'right');
      }
      const buy=box(x+pad,y+panelH-(paint?64:38),inner,paint?29:32);
      if(max)this.text('已达最高等级',buy.x+inner/2,buy.y+14,14,sheetMute,true,'center');
      else {
        const gap=price-s.profile.balance;
        this.button(gap>0?'升级需 '+price+' 币 · 还差 '+gap+' 币':'升级至 Lv.'+to+' · '+price+' 币',buy,
          gap>0||!canTrade?null:async()=>{
            const upgraded=await g.shop(vehicle,{type:'upgrade',part,level});
            if(upgraded && paint && this.part===part)g.previewColor(paintByLevel[to]);
          },true,true);
      }
    }
    const navY=h-bottom+4, gap=6, bw=(w-gap*3)/4;
    parts.forEach((p,i)=>{
      const b=box(i*(bw+gap),navY+3,bw,bottom-10), active=p===part, lv=loadout.levels[p];
      this.tab(b,active);
      const img=this.images.get('workshop-parts'), side=Math.min(b.h-10,bw*.35);
      if(img) {
        const tileW=img.width/2,tileH=img.height/2;
        const c=this.c;
        c.save();c.beginPath();c.arc(b.x+11+side/2,b.y+b.h/2,side/2,0,Math.PI*2);c.clip();
        c.drawImage(img as unknown as CanvasImageSource,(i%2)*tileW,Math.floor(i/2)*tileH,tileW,tileH,b.x+11,b.y+(b.h-side)/2,side,side);
        c.restore();
      }
      const tx=b.x+side+17,cy=b.y+b.h/2;
      this.text('Lv.'+lv+' / '+maxLevel,tx,cy-16,11,active?dark:gold,true);
      const step=Math.min(9,(b.x+bw-tx-54)/maxLevel);
      for(let j=0;j<maxLevel;j++) this.graphics.band(tx+40+step*j,cy-19,step-1,6,1,
        j<lv?(active?dark:gold):(active?'#d89e52':'#485d68'));
      this.title(partNames[p],tx,cy,16,active?dark:cream);
      this.text(lv===maxLevel?'已满级':'下一级 · '+upgradePrices[lv]+' 币',tx,cy+16,11,active?dark:muted);
      if(!s.shopping)this.action('part-'+p,b,()=>choose(p),'select');
    });
  }
}
