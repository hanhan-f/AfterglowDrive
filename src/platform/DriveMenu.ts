import type {DrivingGame, GameState, Telemetry} from '../game/DrivingGame';
import {stuntCoins,type DriveMode} from '../economy/rewards';
import {airTime} from './StuntDisplay';
import {relayStartSeconds} from '../simulation/RelayChallenge';
import type {Box} from './GaragePanel';
import {racingCanvas} from './RacingCanvas';

type Command = DriveMode | 'settings' | 'garage' | 'start';
type SymbolName = Exclude<Command,'start'> | 'record' | 'restart' | 'home';
const cream='#fff6df', gold='#ffca73', ink='#12232e';
const modes = [
  ['endless','无尽公路','沿海岸公路尽可能远地行驶'],
  ['timed','限时挑战','60 秒内驶出最远里程'],
  ['relay','追时接力',relayStartSeconds+' 秒起步，过门加 4 秒，每连过 3 门再加 2 秒'],
] as const;

// 图标使用以中心为原点的 32 × 32 坐标，随安全区一起缩放。
function icon(c:CanvasRenderingContext2D,name:SymbolName,x:number,y:number,size:number,color:string) {
  c.save();
  c.translate(x,y);
  c.scale(size/32,size/32);
  c.fillStyle=c.strokeStyle=color;
  c.lineWidth=2.5;
  c.lineCap='round';
  c.lineJoin='round';
  function line(...points:number[]) {
    c.beginPath();
    c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  function circle(x:number,y:number,r:number) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.stroke();
  }
  switch(name) {
    case 'endless':
      c.beginPath(); c.arc(0,-3,10,Math.PI,2*Math.PI); c.fill();
      line(-14,0,14,0);
      line(-5,0,-13,13); line(5,0,13,13);
      line(0,3,0,4); line(0,9,0,13);
      break;
    case 'timed':
      circle(0,2,11); line(-3,-14,3,-14); line(0,-14,0,-10);
      line(8,-6,11,-9); line(0,2,5,-4);
      c.beginPath(); c.arc(0,2,2,0,Math.PI*2); c.fill();
      break;
    case 'relay':
      line(-12,12,-12,-8,-9,-11,-3,-11); line(12,12,12,-8,9,-11,8,-11);
      c.beginPath(); c.moveTo(0,-12); c.lineTo(6,-12); c.lineTo(1,-2);
      c.lineTo(8,-2); c.lineTo(-4,14); c.lineTo(-1,3); c.lineTo(-7,3); c.fill();
      break;
    case 'settings':
      for(const row of [-1,0,1]) {
        const y=row*10, stop=row===0?6:-5;
        line(-14,y,stop-3,y); line(stop+3,y,14,y); circle(stop,y,3);
      }
      break;
    case 'restart':
      c.beginPath();c.arc(0,0,11,-Math.PI*.77,Math.PI*.98);c.stroke();
      line(-8,-14,-9,-6,-1,-5);
      break;
    case 'home':
      line(-14,-1,0,-13,14,-1);
      line(-10,-4,-10,12,-3,12,-3,3,3,3,3,12,10,12,10,-4);
      break;
    case 'garage':
      line(-14,12,-14,-6,0,-13,14,-6,14,12);
      line(-9,10,-9,5,-6,-2,6,-2,9,5,9,10,-9,10);
      line(-8,4,8,4); line(-7,10,-7,13); line(7,10,7,13);
      break;
    case 'record':
      line(-8,-11,8,-11,8,-4); c.beginPath(); c.arc(0,-4,8,0,Math.PI); c.stroke();
      line(-8,-4,-8,-11); line(-9,-8,-14,-8,-13,-2,-7,0);
      line(9,-8,14,-8,13,-2,7,0); line(0,4,0,11); line(-6,12,6,12);
  }
  c.restore();
}

export function drawDriveMenu(c:CanvasRenderingContext2D,s:GameState,w:number,h:number,screen:Box,
  pressed:string|undefined,action:(label:string,box:Box,command:Command)=>void) {
  c.save();
  const inset=8;
  // 暗角延伸到刘海区，仅控件按安全区定位。
  const shade=c.createLinearGradient(inset,0,Math.min(w*.58,380),0);
  shade.addColorStop(0,'rgba(10,21,34,.52)');
  shade.addColorStop(1,'rgba(10,21,34,0)');
  c.fillStyle=shade;c.fillRect(screen.x,screen.y,screen.w,screen.h);
  const bottom=c.createLinearGradient(0,h-106,0,h+4);
  bottom.addColorStop(0,'rgba(10,18,30,0)');
  bottom.addColorStop(1,'rgba(10,18,30,.85)');
  c.fillStyle=bottom;c.fillRect(screen.x,screen.y,screen.w,screen.h);

  function text(value:string,x:number,y:number,size:number,color:string,slant=false,bold=true,center=false) {
    c.save();c.translate(x,y);
    if(slant) c.transform(1,0,-.14,1,0,0);
    c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px sans-serif';
    c.textAlign=center?'center':'left';c.textBaseline='middle';c.fillText(value,0,0);
    c.restore();
  }
  const {band,chevron,stripes,checks}=racingCanvas(c);
  function tool(command:'settings'|'garage',label:string,x:number,width:number) {
    const down=pressed===label;
    band(x,5,width,36,8,down?gold:'rgba(13,30,41,.9)','rgba(255,255,255,.33)');
    icon(c,command,x+22,23,20,down?ink:gold);
    text(label,x+38,24,14,down?ink:cream);
    action(label,{x,y:1,w:width,h:44},command);
  }
  tool('settings','驾驶设置',inset,112);
  tool('garage','车库',inset+116,84);

  const top=h-232;
  stripes(inset+22,top-22);
  text('驾驶模式',inset+56,top-15,14,cream,true);
  c.fillStyle='rgba(255,245,216,.39)';c.fillRect(inset+120,top-16,92,1);
  for(const [index,[mode,label]] of modes.entries()) {
    const selected=mode===s.driveMode, down=pressed===label;
    const x=inset+20-index*10, y=top+index*54+(down?2:0);
    const width=selected?222:194, height=46;
    const fill=c.createLinearGradient(x,y,x+width,y);
    fill.addColorStop(0,selected?'#fff4cb':'rgba(13,30,41,.96)');
    fill.addColorStop(1,selected?'#ffbd60':'rgba(16,35,46,.82)');
    band(x,y+3,width,height,12,selected?'#e16a39':'rgba(14,26,36,.67)');
    band(x,y,width,height,12,down?gold:fill,selected?'#fff2be':'rgba(255,255,255,.27)');
    if(selected) {
      checks(x+width,y,height);
      band(x+width-9,y,17,height,12,'#ff8542');
      chevron(x+width-32,y+23,9,ink);
    }
    icon(c,mode,x+32,y+23,29,selected||down?ink:gold);
    text(label,x+60,y+24,selected?23:19,selected||down?ink:cream,true);
    action(label,{x,y:top+index*54,w:width+(selected?8:0),h:height+3},mode);
  }
  const relay=s.driveMode==='relay';
  icon(c,'record',inset+10,h-47,21,gold);
  text(relay?'过门纪录   '+s.best+' 道':'个人纪录   '+s.best+' m',inset+28,h-46,16,gold);
  text(modes.find(mode=>mode[0]===s.driveMode)![2],inset,h-19,14,cream,false,false);

  action('开始驾驶',driveButton(c,w,h,'开始驾驶',pressed),'start');
  c.restore();
}

function driveButton(c:CanvasRenderingContext2D,w:number,h:number,label:string,pressed?:string) {
  const {band,chevron}=racingCanvas(c);
  const x=w-188, y=h-66+(pressed===label?3:0);
  const start=c.createLinearGradient(0,y,0,y+52);
  start.addColorStop(0,'#ffe491'); start.addColorStop(1,'#ff9a39');
  for(let i=0;i<3;i++) band(x-26+i*9,y,21,52,16,['rgba(255,128,68,.44)','rgba(255,128,68,.73)','#ff8644'][i]);
  band(x,y+4,180,52,16,'#be4e28');
  band(x,y,180,52,16,start,'#ffefa7');
  c.save();c.translate(x+72,y+27);c.transform(1,0,-.14,1,0,0);
  c.fillStyle=ink;c.font='bold 24px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText(label,0,0);c.restore();
  chevron(x+134,y+26,12,'#b05a26');chevron(x+147,y+26,12,ink);
  return {x,y:h-66,w:180,h:56};
}

export function drawPauseMenu(c:CanvasRenderingContext2D,g:DrivingGame,s:GameState,hud:Telemetry,
  w:number,h:number,screen:Box,pressed:string|undefined,settings:()=>void,
  action:(label:string,area:Box,click:()=>void)=>void) {
  const {sidePanel,band,checks}=racingCanvas(c);
  c.save();
  const {scale,top}=sidePanel(screen,w,h);
  function text(value:string,x:number,y:number,size:number,color=cream,italic=false,max=310) {
    c.save();c.translate(x,y);
    if(italic)c.transform(1,0,-.14,1,0,0);
    c.fillStyle=color;c.font='bold '+size+'px sans-serif';
    c.textAlign='left';c.textBaseline='middle';c.fillText(value,0,0,max);c.restore();
  }
  const muted='#b4c9d3';
  band(221,4,119,42,10,'rgba(0,0,0,0)');checks(338,4,42,11,true);
  band(8,15,11,22,5,'#ff9148');band(19,15,11,22,5,gold);
  text('已暂停',40,26,26,cream,true);
  icon(c,s.trial?'timed':s.driveMode,206,26,24,gold);
  text(s.trial?'试驾中':modes.find(([mode])=>mode===s.driveMode)![1],227,26,17,gold,true);
  c.fillStyle='#415868';c.fillRect(8,50,312,1);c.fillRect(188,66,1,55);
  text('行驶里程',10,73,14,muted);
  text('超车次数',212,73,14,muted);
  text(hud.distance+' m',8,105,34,gold,true,166);
  text(hud.passes+' 次',210,105,30,cream,true,110);

  const {relay,stunts}=hud;
  const showStunts=!s.trial && stunts.airtimeMs>0;
  const y=showStunts?142:154;
  const timed=s.trial || s.driveMode!=='endless';
  icon(c,timed?'timed':'record',19,y,21,gold);
  text(timed?'剩余 '+hud.secondsLeft+' 秒':'个人纪录  '+s.best+' m',38,y,15);
  if(relay)text('过门 '+relay.passed+' 道   ·   最高连击 '+relay.bestStreak,142,y,14,'#77f5ce',false,178);
  if(showStunts)text('滞空 '+airTime(stunts.airtimeMs)+' 秒   ·   横滚 '+stunts.rolls+' 圈   ·   特技 +'+stuntCoins(stunts,s.equipped)+' 币',
    10,168,14,'#77f5ce');

  function tool(name:SymbolName,label:string,x:number,y:number,width:number,click:()=>void) {
    const down=pressed===label,dy=y+(down?2:0);
    const fill=c.createLinearGradient(x,dy,x+width,dy+44);
    fill.addColorStop(0,'#2a4252');fill.addColorStop(1,'#172c39');
    band(x,dy,width,44,11,down?gold:fill,down?'#ffe6a3':'#526c7b');
    const center=x+width/2;
    icon(c,name,center-label.length*8-5,dy+22,21,down?ink:gold);
    text(label,center-label.length*8+13,dy+22,16,down?ink:cream);
    action(label,{x:x*scale,y:top+(y-5)*scale,w:width*scale,h:54*scale},click);
  }
  tool('settings','驾驶设置',8,190,312,settings);
  if(s.trial) {
    tool('garage','结束试驾',8,246,312,()=>g.endTrial());
    text('结束试驾后返回车库',10,312,14,muted);
  } else {
    tool('restart','重新开始',8,246,152,()=>void g.start(true));
    tool('home','主菜单',168,246,152,()=>g.returnToMenu());
    text('重开或返回主菜单将放弃本局奖励',10,312,14,gold);
  }
  c.restore();
  c.save();
  action('继续驾驶',driveButton(c,w,h,'继续驾驶',pressed),()=>void g.start());
  c.restore();
}
