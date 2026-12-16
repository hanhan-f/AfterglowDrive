import type {PlayableKind} from '../simulation/vehicles.ts';
import type {AchievementId} from './achievements.ts';

export type DriveMode = 'endless' | 'timed' | 'relay';
export const coinsPerGate = 2;
export const rewardVersion = 7;
export const firstRecordCoins=5;
export const closePassCoins = 5;
export function closePassReward(closePasses:number,goldenPasses:number) {
  return (closePasses+goldenPasses)*closePassCoins;
}
const goals = [[300,2],[500,3],[1000,5],[2000,8],[5000,12]] as const;
export function nextGoal(distance:number) {
  let start=0;
  for (const [target,coins] of goals) {
    if (distance<target) return {start,target,coins};
    start=target;
  }
  start=Math.floor(distance/5000)*5000;
  return {start,target:start+5000,coins:20};
}
function milestoneCoins(distance:number) {
  let total=0;
  for(const [target,coins] of goals) if(distance>=target)total+=coins;
  return total+Math.max(0,Math.floor(distance/5000)-1)*20;
}
export interface StuntStats {airtimeMs:number; rolls:number}
export function stuntCoins({airtimeMs,rolls}:StuntStats,vehicle?:PlayableKind) {
  if (!Number.isSafeInteger(airtimeMs) || airtimeMs<0 || !Number.isSafeInteger(rolls) || rolls<0)
    throw new Error('特技数据无效');
  // 按全局累计滞空时间结算，单次不足半秒的余量留给下一跳。
  return Math.floor(airtimeMs/500) + rolls*(vehicle==='stunt'?7:5);
}
export interface RunScore {
  runId: string; mode: DriveMode; vehicle: PlayableKind; version: number;
  distance: number; passes: number; finishedAt: number;
  gates?: number;
  stunts?: StuntStats;
  landings?: number;
  closePasses?: number;
  goldenPasses?: number;
  recordPrize?: boolean;
  // 仅用于按原规则重算第 3 版收据。
  passStats?: {close:number; extraUnits:number; bestCombo:number};
}
export function rewards({distance, passes, version, mode,vehicle, gates=0, stunts,closePasses=0,goldenPasses=0,passStats,recordPrize}: Omit<RunScore,'runId'|'vehicle'|'finishedAt'> & {vehicle?:PlayableKind}) {
  if (![1,2,3,4,5,6,rewardVersion].includes(version)) throw new Error('未知奖励规则版本');
  if (!Number.isFinite(distance) || distance < 0 || !Number.isSafeInteger(Math.floor(distance))
    || !Number.isSafeInteger(passes) || passes < 0) throw new Error('里程或超车数无效');
  const mileage = Math.floor(distance / 50), overtakes = version<4 ? passes*3 : 0;
  const milestoneBonus=version>=3 ? milestoneCoins(distance) : 0;
  let passBonus=0;
  if(version>=4) {
    if(!Number.isSafeInteger(closePasses) || closePasses<0 || closePasses>passes)throw new Error('惊险超车次数无效');
    if(version>=5 && (!Number.isSafeInteger(goldenPasses) || goldenPasses<0 || goldenPasses>closePasses ||
      (mode==='relay' && goldenPasses!==0)))throw new Error('黄金车流次数无效');
    passBonus=closePassReward(closePasses,version>=5?goldenPasses:0);
  } else if(version===3 && passStats) {
    const {close,extraUnits,bestCombo}=passStats;
    if(![close,extraUnits,bestCombo].every(n=>Number.isSafeInteger(n) && n>=0) ||
      close>passes || extraUnits>passes*2 || bestCombo>passes) throw new Error('超车奖励数据无效');
    passBonus=close*2+extraUnits*3;
  }
  if (!Number.isSafeInteger(gates) || gates<0) throw new Error('过门次数无效');
  const gateBonus = mode==='relay' ? gates*coinsPerGate : 0;
  const stuntBonus = version>=2 && stunts ? stuntCoins(stunts,version>=7?vehicle:undefined) : 0;
  const recordBonus=version>=6 && recordPrize?firstRecordCoins:0;
  const total = mileage + overtakes + gateBonus + stuntBonus + passBonus + milestoneBonus + recordBonus;
  if (!Number.isSafeInteger(total)) throw new Error('奖励超出范围');
  return {mileage, overtakes, gateBonus, stuntBonus, passBonus, milestoneBonus,recordBonus,total};
}
export interface Receipt extends RunScore, ReturnType<typeof rewards> {balance: number; unlocked?:AchievementId[];unlockedCars?:PlayableKind[]}
