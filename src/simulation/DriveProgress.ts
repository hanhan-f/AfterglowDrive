import {nextGoal} from '../economy/rewards.ts';
import type {RunChallenges} from './RunChallenges.ts';

export const closePassSeconds=1.2;

export class DriveProgress {
  challenges:RunChallenges|null=null;
  closePasses=0;
  goldenPasses=0;
  goldenLeft=0;
  lastPassGolden=false;
  closePassLeft=0;
  goal=nextGoal(0);
  reached:typeof this.goal|null=null;
  goalLeft=0;

  advance(dt:number,distance:number) {
    this.goldenLeft=Math.max(0,this.goldenLeft-dt);
    this.closePassLeft=Math.max(0,this.closePassLeft-dt);
    this.goalLeft=Math.max(0,this.goalLeft-dt);
    if(distance>=this.goal.target) {
      this.reached=this.goal;
      this.goal=nextGoal(distance);
      this.goalLeft=1.7;
    }
  }
  recordClosePass() {
    this.closePasses++;
    // 以完全超越的时刻为准。弹字期间即使事件结束，已拿到的奖励不变。
    this.lastPassGolden=this.goldenLeft>0;
    if(this.lastPassGolden)this.goldenPasses++;
    this.closePassLeft=closePassSeconds;
  }
}
