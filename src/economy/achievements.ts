import {paintByLevel, type Paint} from './catalog.ts';
import type {DriveMode, RunScore} from './rewards.ts';

export const achievements = [
  {id:'first500', name:'初露锋芒', metric:'best', goal:'单局行驶', target:500, unit:'米', paint:'aurora'},
  {id:'air10', name:'空中特技', metric:'landings', goal:'累计平稳落地', target:10, unit:'次', paint:'lagoon'},
  {id:'close20', name:'贴地飞行', metric:'close', goal:'累计惊险超车', target:20, unit:'次', paint:'blaze'},
  {id:'total10k', name:'长途车手', metric:'total', goal:'累计行驶', target:10000, unit:'米', paint:'rose'},
] as const;
export type Achievement = typeof achievements[number];
export type AchievementId = Achievement['id'];
export type Career = Record<Achievement['metric'],number> & {earned:AchievementId[]};

function unlock(career:Career) {
  const unlocked=achievements.filter(a=>career[a.metric]>=a.target && !career.earned.includes(a.id)).map(a=>a.id);
  career.earned.push(...unlocked);
  return unlocked;
}

// 旧档仅补有证据的进度。接力纪录是门数，最近收据中的里程才是米数。
// 同模式最高分与最近收据可能是同一局，只取较大值。
export function initialCareer(best:Record<DriveMode,number>,last?:RunScore|null):Career {
  const valid=(n=0)=>Number.isSafeInteger(n) && n>0?n:0;
  const meters=valid(Math.floor(last?.distance??0));
  const distances=[valid(best.endless),valid(best.timed),0];
  if(last) {
    const i=last.mode==='relay'?2:last.mode==='timed'?1:0;
    distances[i]=Math.max(distances[i],meters);
  }
  const career:Career={best:Math.max(...distances),total:distances.reduce((sum,n)=>sum+n,0),
    close:valid(last?.closePasses),landings:valid(last?.landings),earned:[]};
  unlock(career);
  return career;
}

export function advanceCareer(career:Career,score:RunScore) {
  const meters=Math.floor(score.distance);
  const {landings=0,closePasses=0}=score;
  if(![landings,closePasses].every(n=>Number.isSafeInteger(n) && n>=0))throw new Error('成就次数无效');
  career.best=Math.max(career.best,meters);
  career.total+=meters;
  career.close+=closePasses;
  career.landings+=landings;
  return unlock(career);
}

export function canApplyPaint(career:Career,level:number,paint:Paint|null) {
  const required=paintByLevel.indexOf(paint);
  if(required>=0)return required<=level;
  return achievements.some(a=>a.paint===paint && career.earned.includes(a.id));
}
