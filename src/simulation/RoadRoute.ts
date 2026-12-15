import type {WeatherKind} from './CoastalWeather.ts';

export const tileLength=160;
export const roadNames={
  coast:'滨海公路',tunnel:'海岬隧道',bridge:'跨海大桥',city:'城市高架',
  neon:'霓虹夜路',storm:'暴雨高速',dawn:'日出海岸',
} as const;
export type RoadId=keyof typeof roadNames;
const ids=Object.keys(roadNames) as RoadId[];
export interface Section {
  id:RoadId;
  name:string;
  start:number;
  end:number;
  hour:number;
  endHour:number;
  weather:WeatherKind;
}
export interface RoadPosition {
  section:Section;
  previous:Section;
  next:Section;
  inside:number;
  remaining:number;
}

// 分开使用路线、气候、事件的随机序列，避免改变 NPC 的抽取顺序。
export function randomStream(seed:number) {
  return ()=>{
    seed=(seed+0x6d2b79f5)|0;
    let n=Math.imul(seed^(seed>>>15),seed|1);
    n^=n+Math.imul(n^(n>>>7),n|61);
    return ((n^(n>>>14))>>>0)/4294967296;
  };
}
function pick<T>(random:()=>number,items:readonly T[]):T {
  return items[Math.floor(random()*items.length)];
}

const intro=[
  {id:'coast',tiles:3,hour:17.5,endHour:18},
  {id:'tunnel',tiles:2,hour:18,endHour:18.5},
  {id:'bridge',tiles:4,hour:18.5,endHour:19},
] as const;

// 仅缓存前两段、当前段和预告段。倒回旧里程时用原种子重建。
export class RoadRoute {
  private readonly seed:number;
  private readonly tutorial:boolean;
  private readonly avoidSecond?:RoadId;
  private layout:()=>number;
  private climate:()=>number;
  private window:Section[]=[];
  constructor(seed:number,tutorial=false,avoidSecond?:RoadId) {
    this.seed=seed;
    this.tutorial=tutorial;
    this.avoidSecond=avoidSecond;
    this.layout=randomStream(seed);
    this.climate=randomStream(seed^0x66ac0b1f);
  }

  private append() {
    const recent=this.window;
    const last=recent[recent.length-1];
    const start=last?.end ?? 0;
    const fixed=this.tutorial?intro[recent.length]:undefined;
    let section:Section;
    if(fixed) {
      section={id:fixed.id,name:roadNames[fixed.id],start,end:start+fixed.tiles*tileLength,
        hour:fixed.hour,endHour:fixed.endHour,weather:'clear'};
    } else {
      const hour=last?last.endHour%24:pick(this.climate,[6.5,12,17.5,20.5]);
      const previousThree=recent.slice(-3);
      const choices=ids.filter(id=>{
        if(previousThree.some(s=>s.id===id))return false;
        if(recent.length===1 && id===this.avoidSecond)return false;
        if(id==='neon')return hour>=19.5 || hour<3;
        if(id==='dawn')return hour>=4.5 && hour<7;
        return true;
      });
      const id=last?pick(this.layout,choices):'coast';
      const tiles=pick(this.layout,!last || id==='tunnel'?[2,3]:[2,3,4]);
      // 霓虹路段在天亮前结束，日出段则保证能行驶到晨光出现。
      const duration=id==='dawn'?1.5 : (1.5+this.climate()*1.5)*tiles/3;
      const endHour=id==='neon'?Math.min(hour+duration,hour<3?5.5:29.5):hour+duration;
      const weather:WeatherKind=id==='storm'?'rain':id==='tunnel'?last.weather:
        !last || id==='dawn'?pick(this.climate,['clear','clear','cloudy']):
        pick(this.climate,['clear','clear','cloudy','rain','fog']);
      section={id,name:roadNames[id],start,end:start+tiles*tileLength,hour,endHour,weather};
    }
    recent.push(section);
    if(recent.length>4)recent.shift();
  }

  at(distance:number):RoadPosition {
    const parts=this.window;
    if(parts.length && distance<parts[0].end && parts[0].start>0) {
      parts.length=0;
      this.layout=randomStream(this.seed);
      this.climate=randomStream(this.seed^0x66ac0b1f);
    }
    while(parts.length<2 || parts[parts.length-2].end<=distance)this.append();
    const i=parts.findIndex(s=>distance<s.end);
    const section=parts[i];
    return {section,previous:parts[i-1]??section,next:parts[i+1],
      inside:distance-section.start,remaining:section.end-distance};
  }
}

export function smooth(value:number) {
  const t=Math.min(1,Math.max(0,value));
  return t*t*(3-2*t);
}
