import type {DrivingGame,GameState} from '../game/DrivingGame';
import {weatherPresets,type WeatherMode} from '../simulation/CoastalWeather';
import type {Box} from './GaragePanel';
import {racingCanvas} from './RacingCanvas';
import type {UiCue} from '../game/DrivingAudio';

const ink='#12232e', cream='#fff6df', gold='#ffca73', muted='#aabdc8';
const modes:WeatherMode[]=['auto','clear','cloudy','rain','fog'];
type SymbolName=WeatherMode|'time'|'steering'|'sound'|'mute';

function symbol(c:CanvasRenderingContext2D,name:SymbolName,x:number,y:number,color:string) {
  c.save();
  c.translate(x,y);
  c.lineWidth=2;c.lineCap='round';c.lineJoin='round';
  c.strokeStyle=c.fillStyle=color;
  function line(...points:number[]) {
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  function arc(radius:number,start=0,end=2*Math.PI) {
    c.beginPath();c.arc(0,0,radius,start,end);c.stroke();
  }
  switch(name) {
    case 'auto':
      for(let i=0;i<2;i++) {
        arc(9,Math.PI+.25,2*Math.PI-.26);
        line(4,-4,9,-2,10,-8);
        c.rotate(Math.PI);
      }
      break;
    case 'clear':
      arc(5);
      for(let i=0;i<8;i++) {line(0,-8,0,-11);c.rotate(Math.PI/4);}
      break;
    case 'cloudy':
    case 'rain':
      c.translate(0,name==='rain'?-3:1);
      c.beginPath();c.moveTo(-7,5);
      c.bezierCurveTo(-14,5,-14,-4,-7,-4);
      c.bezierCurveTo(-5,-12,6,-11,7,-4);
      c.bezierCurveTo(14,-4,14,5,7,5);c.closePath();c.stroke();
      if(name==='rain')for(const x of [-5,1,7])line(x,8,x-2,12);
      break;
    case 'fog':
      line(-8,-7,6,-7);line(-11,-2,11,-2);line(-7,3,8,3);line(-10,8,3,8);
      break;
    case 'time':
      arc(9);line(0,-5,0,0,4,2);break;
    case 'steering':
      arc(9);arc(2);line(-8,-2,-2,0);line(2,0,8,-2);line(0,2,0,9);break;
    case 'sound':
    case 'mute':
      line(-10,-3,-6,-3,-1,-8,-1,8,-6,3,-10,3,-10,-3);
      if(name==='sound') {arc(5,-.72,.72);arc(10,-.72,.72);}
      else {line(4,-3,10,3);line(4,3,10,-3);}
  }
  c.restore();
}

export function drawDrivingSettings(c:CanvasRenderingContext2D,g:DrivingGame,s:GameState,w:number,h:number,
  screen:Box,desktop:boolean,pressed:string|undefined,back:()=>void,
  action:(label:string,area:Box,click:()=>void,cue?:UiCue)=>void) {
  const {band,stripes,checks,chevron,sidePanel}=racingCanvas(c);
  c.save();
  const {scale,top}=sidePanel(screen,w,h);
  const width=312, left=8;
  function hit(label:string,x:number,y:number,bw:number,bh:number,click:()=>void,cue:UiCue) {
    action(label,{x:x*scale,y:top+y*scale,w:bw*scale,h:bh*scale},click,cue);
  }
  function text(value:string,x:number,y:number,size:number,color=cream,center=false,italic=false) {
    c.save();c.translate(x,y);
    if(italic)c.transform(1,0,-.14,1,0,0);
    c.textBaseline='middle';c.textAlign=center?'center':'left';
    c.font='bold '+size+'px sans-serif';c.fillStyle=color;c.fillText(value,0,0);c.restore();
  }
  function choice(label:string,x:number,y:number,bw:number,bh:number,active:boolean,click:()=>void,icon?:WeatherMode) {
    const down=pressed===label;
    const fill=c.createLinearGradient(x,y,x+bw,y+bh);
    fill.addColorStop(0,active?'#fff1bf':'#2a4252');
    fill.addColorStop(1,active?'#ffb14b':'#172c39');
    band(x,y+(down?2:0),bw,bh-2,8,down?gold:fill,active?'#ffe6a3':'#496071');
    if(active)band(x,y+bh-3,bw-7,3,1,'#ff8040');
    const cx=x+bw/2;
    if(icon)symbol(c,icon,cx+1,y+17,active||down?ink:gold);
    text(label,cx-(icon?2:0),y+(icon?bh-14:bh/2),14,active||down?ink:cream,true);
    hit(label,x,y-2,bw,bh+4,click,icon?'select':'tap');
  }
  stripes(left,19);
  text('驾驶设置',left+35,26,24,cream,false,true);
  band(225,6,110,39,6,'rgba(0,0,0,0)');
  checks(335,6,39,10,true);
  c.fillStyle='#415868';c.fillRect(left,49,width,1);
  text('天气',left,66,15);
  const cell=(width-4*5)/5;
  modes.forEach((mode,i)=>{
    const label=mode==='auto'?'自动':weatherPresets[mode].label;
    choice(label,left+i*(cell+5),82,cell,58,s.weather===mode,()=>g.setWeather(mode),mode);
  });

  function row(icon:SymbolName,label:string,y:number) {
    symbol(c,icon,left+11,y,gold);
    text(label,left+32,y,15);
    c.fillStyle='#324b5a';c.fillRect(left,y+26,width,1);
  }
  choice('随路段',left,148,74,40,s.autoTime,()=>g.setTime('auto'));
  c.fillStyle='#324b5a';c.fillRect(left,194,width,1);
  const shift=(step:number)=>{
    const [hour,minute]=s.clock.split(':').map(Number), value=(hour*60+minute+step+1440)%1440;
    g.setTime(String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0'));
  };
  choice('− 30 分',88,148,72,40,false,()=>shift(-30));
  text(s.clock,204,168,23,gold,true,true);
  choice('+ 30 分',248,148,72,40,false,()=>shift(30));
  row('steering','转向方式',220);
  const manual=desktop?'键鼠':'触控', tilt=s.motion==='waiting'?'校准中':'体感';
  choice(manual,130,200,92,40,s.motion==='manual',()=>g.useManualControls());
  choice(tilt,228,200,92,40,s.motion!=='manual',()=>{if(s.motion==='manual')g.calibrate();});
  row(s.soundOn?'sound':'mute','游戏声音',272);
  text(s.soundOn?'开':'关',244,272,15,s.soundOn?gold:muted);
  c.lineWidth=22;c.lineCap='round';c.strokeStyle=s.soundOn?gold:'#506573';
  c.beginPath();c.moveTo(280,272);c.lineTo(305,272);c.stroke();
  c.fillStyle=s.soundOn?ink:cream;c.beginPath();c.arc(s.soundOn?305:280,272,8,0,2*Math.PI);c.fill();
  hit('声音',left,250,width,44,()=>g.audio.toggle(),'silent');
  const hint=desktop?'W / ↑ 加速　S / ↓ 刹车　A / D 或 ← / → 转向':
    s.motion==='tilt'?'左右倾斜设备转向，轻触「触控」可切换':'开启体感时，请保持自然握姿';
  text(s.notice||hint,left,314,12,s.notice?gold:muted);
  c.restore();

  const x=w-148*scale,y=h-62*scale;
  c.save();c.translate(x,y);c.scale(scale,scale);
  const fill=c.createLinearGradient(0,0,0,49);
  fill.addColorStop(0,'#ffe491');fill.addColorStop(1,'#ff9a39');
  band(0,4,140,48,14,'#bd512a');
  band(0,pressed==='返回'?3:0,140,48,14,fill,'#fff0ad');
  text('返回',81,25,22,ink,true,true);
  c.translate(41,24);c.scale(-1,1);chevron(0,0,10,ink);
  c.restore();
  action('返回',{x,y,w:140*scale,h:52*scale},back,'back');
}
