import {RoadRoute,smooth} from './RoadRoute.ts';

export const weatherPresets = {
  clear:  {label:'晴',   cloud:.10, rain:0, mist:0},
  cloudy: {label:'多云', cloud:.76, rain:0, mist:.13},
  rain:   {label:'阵雨', cloud:.94, rain:1, mist:.33},
  fog:    {label:'海雾', cloud:.58, rain:0, mist:1}
};
export type WeatherKind = keyof typeof weatherPresets;
export type WeatherMode = WeatherKind | 'auto';

export class CoastalWeather {
  minutes=17*60+30;
  elapsed=0;
  mode:WeatherMode='auto';
  kind:WeatherKind='clear';
  cloud=.1;
  rain=0;
  mist=0;
  tunnel=0;
  private manualMinutes:number|null=null;
  private route=new RoadRoute(0,true);
  road=this.route.at(0);
  get autoTime() {return this.manualMinutes===null;}

  reset(route=new RoadRoute(0,true)) {
    this.route=route;
    this.step(0,0);
  }
  choose(mode:WeatherMode) {
    this.mode=mode;
    this.apply();
  }
  setTime(minutes:number|null) {
    this.manualMinutes=minutes;
    this.apply();
  }
  step(dt:number,distance:number) {
    this.elapsed+=dt;
    this.road=this.route.at(distance);
    this.apply();
  }
  private apply() {
    const {section,inside,remaining,previous,next}=this.road;
    const fraction=inside/(section.end-section.start);
    const hour=section.hour+(section.endHour-section.hour)*fraction;
    this.minutes=this.manualMinutes ?? (hour*60)%1440;
    this.tunnel=section.id==='tunnel' ? smooth((inside+28)/36)*smooth((remaining+8)/36)
      : next.id==='tunnel' ? smooth((28-remaining)/36)
      : previous.id==='tunnel' ? smooth((8-inside)/36) : 0;
    // 把洞外的天气切换藏在隧道内，出口处已经是下一段的完整天气。
    const tunnel=section.id==='tunnel';
    const neighbor=inside<80?previous:next;
    this.kind=this.mode==='auto'?(tunnel && fraction>=.5?next.weather:section.weather):this.mode;
    const base=weatherPresets[this.mode==='auto'?section.weather:this.mode];
    const other=weatherPresets[tunnel?next.weather:neighbor.weather];
    const blend=this.mode!=='auto'?0:tunnel?smooth((fraction-.2)/.6):
      neighbor.id==='tunnel'?0:smooth((80-Math.min(inside,remaining))/160);
    for(const key of ['cloud','rain','mist'] as const)this[key]=base[key]+(other[key]-base[key])*blend;
  }
  get clock(){
    const n=Math.floor(this.minutes);
    return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  }
}
