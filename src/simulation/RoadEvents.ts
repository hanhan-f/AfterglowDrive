import {randomStream} from './RoadRoute.ts';

export const goldenSeconds=12;
type RoadEvent='twinRamp'|'goldenTraffic';

// 记录的是可以开始排布车流的里程。实际相遇点由车速和前方净空决定。
export class RoadEvents {
  private readonly random:()=>number;
  nextDistance:number;
  nextKind:RoadEvent;

  constructor(seed:number,firstDrive:boolean) {
    this.random=randomStream(seed^0x415cb677);
    this.nextDistance=(firstDrive?800:420)+Math.floor(341*this.random());
    this.nextKind=firstDrive || this.random()>=.5?'twinRamp':'goldenTraffic';
  }

  take(distance:number) {
    if(distance<this.nextDistance)return null;
    // 从实际插入点算下一次间隔，堵车、复活或长时间停车后不补发。
    this.nextDistance=distance+1100+Math.floor(801*this.random());
    const kind=this.nextKind;
    this.nextKind=kind==='twinRamp'?'goldenTraffic':'twinRamp';
    return kind;
  }
}
