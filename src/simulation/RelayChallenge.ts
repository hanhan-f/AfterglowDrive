import type {HighwayRun} from './HighwayRun.ts';

export const relayStartSeconds = 20;
export const gateHalfWidth = 1.65;

export class RelayChallenge {
  nextDistance = 85;
  lane = 1;
  passed = 0;
  streak = 0;
  bestStreak = 0;
  lastBonus = 0;
  feedbackLeft = 0;

  constructor(run:HighwayRun) {
    this.chooseLane(run, -1);
  }

  get gateX() { return (this.lane-1)*3.6; }
  get bonus() { return this.streak%3===2 ? 6 : 4; }

  private chooseLane(run:HighwayRun, previous:number) {
    // 根据预计到门时间避开车流，优先选与上一道门不同的空车道。
    const eta=(this.nextDistance-run.distance)/Math.max(22,run.speed);
    const clearance=[24,24,24];
    for (const car of run.traffic) {
      const gap=Math.abs(this.nextDistance-run.distance+car.z-car.speed*eta)-car.halfLength;
      clearance[car.lane]=Math.min(clearance[car.lane],gap);
      if(car.shift)clearance[car.shift.to]=Math.min(clearance[car.shift.to],gap);
    }
    const available=[0,1,2].filter(lane=>lane!==previous && clearance[lane]>8);
    if (available.length) {
      this.lane=available[Math.floor(run.random()*available.length)];
    } else this.lane=clearance.indexOf(Math.max(...clearance));
  }

  advance(run:HighwayRun,previousDistance:number,previousX:number,dt:number) {
    this.feedbackLeft=Math.max(0,this.feedbackLeft-dt);
    if (run.distance<this.nextDistance) return 0;
    // 按车身中心穿过门线时的横向位置计分，飞跃过门同样有效。
    const fraction=(this.nextDistance-previousDistance)/(run.distance-previousDistance);
    const x=previousX+(run.x-previousX)*fraction;
    const success=!run.crashed && Math.abs(x-this.gateX)<=gateHalfWidth;
    this.lastBonus=success ? this.bonus : 0;
    this.feedbackLeft=1.15;
    if (success) {
      this.passed++;
      this.streak++;
      this.bestStreak=Math.max(this.bestStreak,this.streak);
    } else this.streak=0;
    this.nextDistance+=Math.min(330,135+this.passed*12);
    this.chooseLane(run,this.lane);
    return this.lastBonus;
  }
}
