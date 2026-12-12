export const weatherPresets = {
  clear:  {label:'晴',   cloud:.10, rain:0, mist:0},
  cloudy: {label:'多云', cloud:.76, rain:0, mist:.13},
  rain:   {label:'阵雨', cloud:.94, rain:1, mist:.33},
  fog:    {label:'海雾', cloud:.58, rain:0, mist:1}
};
export type WeatherKind = keyof typeof weatherPresets;
export type WeatherMode = WeatherKind | 'auto';

export class CoastalWeather {
  readonly random: () => number;
  minutes: number;
  elapsed: number;
  mode: WeatherMode;
  untilChange: number;
  kind: WeatherKind = 'clear';
  cloud = 0;
  rain = 0;
  mist = 0;
  from = {cloud: 0, rain: 0, mist: 0};
  transition = 0;
  constructor(random=Math.random) {
    this.random=random;
    this.minutes=17*60+30;
    this.elapsed=0;
    this.mode='auto';
    this.untilChange=12;
    this.setTarget('clear',true);
  }
  setTarget(kind: WeatherKind,instant=false) {
    this.kind=kind;
    const next=weatherPresets[kind];
    this.from=instant?next:{cloud:this.cloud,rain:this.rain,mist:this.mist};
    this.transition=instant?6:0;
    if(instant)Object.assign(this,{cloud:next.cloud,rain:next.rain,mist:next.mist});
  }
  choose(mode: WeatherMode) {
    this.mode=mode;
    if(mode!=='auto')this.setTarget(mode,true);
    this.untilChange=12;
  }
  step(dt: number) {
    this.elapsed+=dt;
    this.minutes=(this.minutes+dt*8)%1440;
    if(this.mode==='auto'){
      this.untilChange-=dt;
      if(this.untilChange<=0){
        const options=(Object.keys(weatherPresets) as WeatherKind[]).filter(k=>k!==this.kind);
        this.setTarget(options[Math.floor(this.random()*options.length)]);
        this.untilChange=22+this.random()*14;
      }
    }
    this.transition=Math.min(6,this.transition+dt);
    const t=this.transition/6, blend=t*t*(3-2*t);
    const next=weatherPresets[this.kind];
    for(const key of ['cloud','rain','mist'] as const)this[key]=this.from[key]+(next[key]-this.from[key])*blend;
  }
  get clock(){
    const n=Math.floor(this.minutes);
    return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  }
}
