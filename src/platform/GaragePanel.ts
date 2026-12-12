import {isPlayable, vehicleCatalog} from '../assets/vehicles/catalog';
import {carPrices, engineTopSpeed, maxLevel, paintByLevel, paints, parts, partNames, partStat, statLabels, upgradePrices, type Part} from '../economy/catalog';
import type {DrivingGame, GameState} from '../game/DrivingGame';
import {carrierDeck, type GarageKind, type PlayableKind} from '../simulation/vehicles';
import {ownsCar} from '../storage/playerProfile';

export type Box = {x:number; y:number; w:number; h:number};
type Action = (key:string, area:Box, click:()=>void)=>void;
const models = Object.keys(vehicleCatalog) as GarageKind[];
const size:Record<GarageKind,number[]> = {
  sedan:[4.17,1.93,1.39], trail:[3.55,2,2.13], truck:[7.30,2.35,3.12], ambulance:[5.90,2.35,2.79],
  carrier:[7.80,2.35,carrierDeck.frontHeight],
};
const largest = [0,1,2].map(i=>Math.max(...models.map(m=>size[m][i])));
const cream='#f4f1e7', muted='#c0cbd0', gold='#f3bc70', dark='#203039', line='#586770';
const sheetInk='#203431', sheetMute='#526057';
const box=(x:number,y:number,w:number,h:number):Box=>({x,y,w,h});
const topSpeedKmh=(level:number)=>Math.round(engineTopSpeed(level)*3.6);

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
  constructor(private c:CanvasRenderingContext2D,private invalidate:()=>void, private action:Action) {}
  reset() { this.part=null; }
  private load() {
    if(this.loaded)return;
    this.loaded=true;
    for(const key of [...models,'workshop-parts']) {
      const img=wx.createImage();
      img.onload=()=>{this.images.set(key,img);this.invalidate();};
      img.src='runtime/assets/garage/'+key+(key==='workshop-parts'?'.jpg':'.png');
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
  private button(t:string,b:Box,click:(()=>void)|null,primary=false,light=false) {
    this.plate(b,click?(primary?'#ffda9d':dark):(light?'#dad9cc':'#2a383f'),
      click?(primary?'#ffe0aa':line):(light?'#aeb5a8':line),click&&primary?'#e9a849':undefined);
    this.text(t,b.x+b.w/2,b.y+b.h/2,14,click?(primary?sheetInk:cream):(light?sheetMute:muted),true,'center');
    if(click)this.action(t,b,click);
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
    this.rule(-bleedX,-bleedY,fullW,l.header+bleedY-4,'#122128');
    this.rule(-bleedX,l.header-4,fullW,1,line);
    const name=vehicleCatalog[s.displayedModel].name;
    this.text(s.workshop?name+' / 改装':'车库',8,walletY,19,cream,true);
    const walletLeft=this.drawWallet(s.profile.balance,walletRight,walletY);
    this.button(s.workshop?'返回车库':'返回主菜单',box(walletLeft-100,walletY-16,92,32),
      s.shopping?null:()=>s.workshop?g.setWorkshop(false):g.closeGarage());
    if(s.workshop && isPlayable(s.displayedModel)) {
      this.workshop(g,s,s.displayedModel,w,h,l);
    } else this.showroom(g,s,w,h,l);
  }
  private showroom(g:DrivingGame,s:GameState,w:number,h:number,l:Layout) {
    const {stage,roster,header,inspector}=l, kind=s.displayedModel;
    const vehicle=isPlayable(kind)?kind:null;
    const ready=s.previewStatus==='ready' && s.garageModel===kind && !s.shopping;
    const owned=vehicle && ownsCar(s.profile,vehicle);
    const rowH=Math.min(82,(h-header-4*4)/5);
    const y0=header+(h-header-(5*rowH+16))/2;
    models.forEach((m,i)=>{
      const y=y0+i*(rowH+4), selected=m===s.garageModel, b=box(0,y,roster,rowH);
      const tag=isPlayable(m)?(ownsCar(s.profile,m)?'':'待解锁'):'仅供预览';
      this.plate(b,selected?'#514638':'#32404a',selected?gold:line,selected?'#292925':'#142129');
      if(selected)this.rule(1,y+2,3,rowH-4,gold);
      const image=this.images.get(m);
      if(image) {
        const scale=Math.min((roster-8)/image.width,(rowH-(tag?24:16))/image.height);
        this.c.globalAlpha=tag ? .70 : 1;
        this.c.drawImage(image as unknown as CanvasImageSource,(roster-image.width*scale)/2,y+2,image.width*scale,image.height*scale);
        this.c.globalAlpha=1;
      }
      this.text(vehicleCatalog[m].name,roster/2,y+rowH-(tag?17:9),12,selected?'#ffdaa0':cream,true,'center');
      if(tag){
        const badgeW=tag.length*10+10;
        this.plate(box((roster-badgeW)/2,y+rowH-13,badgeW,12),'#182126','#998562',undefined,2);
        this.text(tag,roster/2,y+rowH-7,10,'#ffda9e',false,'center');
      }
      this.action('model-'+m,b,()=>void g.inspectModel(m));
    });
    const status=s.previewStatus==='failed'?'模型加载失败':s.previewStatus==='loading'?'模型加载中':
      s.previewStatus==='switching'?'展台换车中':kind===s.equipped?'当前驾驶车辆':vehicle?(owned?'已解锁':'待解锁'):'公路车流车型';
    this.rule(stage.x+8,header+15,15,3,muted);
    this.text(status,stage.x+29,header+16,12,muted);
    this.text(vehicleCatalog[kind].name,stage.x+8,header+42,26,cream,true);
    for(const dir of [-1,1]) {
      const x=dir<0?stage.x+18:stage.x+stage.w-18,y=stage.y+stage.h*.54,c=this.c;
      c.save();c.strokeStyle=gold;c.lineWidth=4;c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(x-dir*5,y-12);c.lineTo(x+dir*5,y);c.lineTo(x-dir*5,y+12);c.stroke();c.restore();
      this.action(dir<0?'上一辆':'下一辆',box(x-18,y-24,36,48),()=>void g.inspectModel(models[(models.indexOf(s.garageModel)+dir+models.length)%models.length]));
    }
    const x=w-inspector, panelH=vehicle?148:126;
    const y=header+Math.max(0,(h-header-96-panelH)/2);
    this.plate(box(x,y,inspector,panelH),'#22323a',line,'#152029');
    this.rule(x+2,y,inspector-4,2,'#899291');
    this.text('车身尺寸',x+12,y+18,17,cream,true);
    ['车长','车宽','车高'].forEach((t,i)=>{
      const row=y+45+27*i;
      this.text(t,x+12,row,12,muted);
      this.text(size[kind][i].toFixed(2)+' m',w-12,row,14,cream,true,'right');
      this.rule(x+12,row+10,inspector-24,3,'#3b494e');
      this.rule(x+12,row+10,(inspector-24)*size[kind][i]/largest[i],3,'#dfac67');
    });
    if(vehicle) {
      this.text('原厂制动',x+12,y+130,12,muted);
      this.text(partStat(vehicle,'brake',0)+' m/s²',w-12,y+130,13,cream,true,'right');
    }
    const colors=vehicle?paintByLevel.slice(0,s.profile.loadouts[vehicle].levels.paintwork+1):[];
    const toolW=vehicle?Math.max(188,colors.length*24+98):100, tx=stage.x+(stage.w-toolW)/2;
    const ty=h-51;
    this.plate(box(tx,ty,toolW,49),'#18272e',line);
    if(vehicle) {
      this.text('车漆预览',tx+8,ty+12,12,cream,true);
      this.text(s.previewPaint?paints[s.previewPaint].name:'原厂',tx+64,ty+12,10,muted);
      colors.forEach((p,i)=>this.swatch(tx+8+i*24,ty+22,20,p,s.previewPaint===p,ready?()=>g.previewColor(p):null));
    }
    const lx=tx+toolW-83;
    if(vehicle)this.rule(lx-6,ty+8,1,33,line);
    this.text('灯光预览',lx,ty+24,11,cream,true);
    this.plate(box(lx+48,ty+16,29,17),s.garageLights?gold:'#39474e',line,undefined,8);
    this.plate(box(lx+(s.garageLights?62:51),ty+19,11,11),s.garageLights?dark:muted,undefined,undefined,5);
    this.action('灯光预览',box(lx-4,ty,86,49),()=>g.setGarageLights(!s.garageLights));
    const main=box(x,h-42,inspector,42);
    if(s.previewStatus==='failed')this.button('重新加载模型',main,()=>void g.inspectModel(s.garageModel));
    else if(!ready)this.button(s.shopping?'正在保存…':status,main,null);
    else if(!vehicle)this.button('仅供预览',main,null);
    else if(owned) {
      this.button('改装与车漆',box(x,h-78,inspector,30),()=>g.setWorkshop(true));
      this.button(s.equipped===vehicle?'开始驾驶':'选用此车',main,s.equipped===vehicle?()=>void g.start():
        s.storageError?null:()=>void g.shop(vehicle,{type:'selectCar'}),true);
    } else {
      const price=carPrices[vehicle],gap=price-s.profile.balance;
      this.button('试驾 30 秒',box(x,h-94,inspector,30),()=>g.startTrial(vehicle));
      this.text('解锁'+vehicleCatalog[vehicle].name+' · '+price+' 币',x+2,h-53,11);
      this.button(gap>0?'还差 '+gap+' 里程币':'购买 · '+price+' 里程币',main,
        gap>0 || s.storageError?null:()=>void g.shop(vehicle,{type:'buyCar'}),true);
    }
  }
  private swatch(x:number,y:number,w:number,p:typeof paintByLevel[number],active:boolean,click:(()=>void)|null) {
    const b=box(x,y,w,20);
    this.plate(b,p?paints[p].color:'#29363c',active?'#f2ba65':line,undefined,4);
    if(active)this.text('✓',x+w/2,y+10,13,p==='ivory'?dark:cream,true,'center');
    if(click)this.action('paint-'+(p||'factory'),b,click);
  }
  private workshop(g:DrivingGame,s:GameState,vehicle:PlayableKind,w:number,h:number,l:Layout) {
    const {inspector,bottom,header}=l, loadout=s.profile.loadouts[vehicle], part=this.part;
    const choose=(p:Part|null)=>{this.part=p;g.previewColor();};
    const panelH=part?Math.min(234,h-header-bottom-8):Math.min(202,h-header-bottom-8);
    const x=w-inspector,y=header+(h-header-bottom-panelH)/2, pad=12, inner=inspector-2*pad;
    this.plate(box(x,y,inspector,panelH),'#faf6ed','#a29e8f','#eae3d1',1);
    this.rule(x,y,inspector,4,'#e4a442');
    this.text(part?vehicleCatalog[vehicle].name:'改装总览',x+pad,y+18,12,sheetMute,true);
    if(part){
      const back=box(w-66,y+5,58,26);
      this.text('← 总览',back.x+back.w/2,back.y+13,12,sheetInk,true,'center');
      if(!s.shopping)this.action('总览',back,()=>choose(null));
    }
    const level=part?loadout.levels[part]:0, max=level>=maxLevel;
    this.text(part?partNames[part]+'升级':vehicleCatalog[vehicle].name,x+pad,y+42,23,sheetInk,true);
    this.rule(x+pad,y+59,inner,2,sheetInk);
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
      this.text('当前等级',x+pad,at(.07),11,sheetMute);
      this.text('Lv.'+level,x+pad,at(.22),20,sheetInk,true);
      if(!max){
        this.text('→',x+inner*.40,at(.22),16,sheetMute);
        this.text('目标等级',x+inner*.57,at(.07),11,sheetMute);
        this.text('Lv.'+to,x+inner*.57,at(.22),20,'#90500e',true);
      }
      this.text(paint?(max?'已解锁':'升级解锁'):statLabels[part],x+pad,at(.38),12,sheetMute);
      const color=paintByLevel[to];
      const value=paint?(color?paints[color].name:'原厂车漆'):
        partStat(vehicle,part,level)+(max?'':' → '+partStat(vehicle,part,to))+(part==='steering'?' /秒':' m/s²');
      this.text(value,w-pad,at(.38),13,sheetInk,true,'right');
      if(part==='engine') {
        const speeds=topSpeedKmh(level)+(max?'':' → '+topSpeedKmh(to))+' km/h';
        this.text('极速',x+pad,at(.53),12,sheetMute);
        this.text(speeds,w-pad,at(.53),13,sheetInk,true,'right');
      }
      if(paint) {
        const sw=(inner-5*4)/6;
        paintByLevel.forEach((p,i)=>this.swatch(x+pad+i*(sw+4),at(.49)-9,sw,p,s.previewPaint===p,s.shopping?null:()=>g.previewColor(p)));
        const p=s.previewPaint, unlocked=paintByLevel.indexOf(p)<=level, applied=loadout.paint===p;
        this.button((!unlocked?'Lv.'+paintByLevel.indexOf(p)+' 解锁':applied?'已应用':'应用')+(p?paints[p].name:'原厂车漆'),
          box(x+pad,y+panelH-29,inner,25),unlocked&&!applied&&canTrade?()=>void g.shop(vehicle,{type:'paint',color:p}):null,false,true);
      } else if(to<maxLevel) {
        const costY=at(part==='engine'?.68:.61);
        this.text('后续 Lv.'+to+' → Lv.'+(to+1),x+pad,costY,12,sheetMute);
        this.text(upgradePrices[to]+' 币',w-pad,costY,13,sheetInk,true,'right');
      }
      const buy=box(x+pad,y+panelH-(paint?58:35),inner,27);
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
    this.rule(0,navY-4,w,bottom,'#101c20');
    this.rule(0,navY-4,w,1,line);
    parts.forEach((p,i)=>{
      const b=box(i*(bw+gap),navY+3,bw,bottom-10), active=p===part, lv=loadout.levels[p];
      this.plate(b,active?'#283133':'#13262c',active?gold:'#41504f');
      if(active)this.rule(b.x+2,b.y+b.h-3,b.w-4,2,gold);
      const img=this.images.get('workshop-parts'), side=Math.min(b.h-6,bw*.39);
      if(img) {
        const tileW=img.width/2,tileH=img.height/2;
        this.c.drawImage(img as unknown as CanvasImageSource,(i%2)*tileW,Math.floor(i/2)*tileH,tileW,tileH,b.x+3,b.y+(b.h-side)/2,side,side);
      }
      const tx=b.x+side+8,cy=b.y+b.h/2;
      this.text('Lv.'+lv+' / '+maxLevel,tx,cy-15,11,gold,true);
      this.text(partNames[p],tx,cy,15,cream,true);
      this.text(lv===maxLevel?'已满级':'下一级 · '+upgradePrices[lv]+' 币',tx,cy+16,11,muted);
      if(!s.shopping)this.action('part-'+p,b,()=>choose(p));
    });
  }
}
