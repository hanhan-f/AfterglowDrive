import type {PlayableKind} from '../simulation/vehicles.ts';

export type DriveMode = 'endless' | 'timed' | 'relay';
export const coinsPerGate = 2;
export const rewardVersion = 2;
export interface StuntStats {airtimeMs:number; rolls:number}
export function stuntCoins({airtimeMs,rolls}:StuntStats) {
  if (!Number.isSafeInteger(airtimeMs) || airtimeMs<0 || !Number.isSafeInteger(rolls) || rolls<0)
    throw new Error('特技数据无效');
  // 按全局累计滞空时间结算，单次不足半秒的余量留给下一跳。
  return Math.floor(airtimeMs/500) + rolls*5;
}
export interface RunScore {
  runId: string; mode: DriveMode; vehicle: PlayableKind; version: number;
  distance: number; passes: number; finishedAt: number;
  gates?: number;
  stunts?: StuntStats;
}
export function rewards({distance, passes, version, mode, gates=0, stunts}: Pick<RunScore, 'distance' | 'passes' | 'version' | 'mode' | 'gates' | 'stunts'>) {
  if (version !== 1 && version !== rewardVersion) throw new Error('未知奖励规则版本');
  if (!Number.isFinite(distance) || distance < 0 || !Number.isSafeInteger(Math.floor(distance))
    || !Number.isSafeInteger(passes) || passes < 0) throw new Error('里程或超车数无效');
  const mileage = Math.floor(distance / 50), overtakes = passes * 3;
  if (!Number.isSafeInteger(gates) || gates<0) throw new Error('过门次数无效');
  const gateBonus = mode==='relay' ? gates*coinsPerGate : 0;
  const stuntBonus = version>=2 && stunts ? stuntCoins(stunts) : 0;
  const total = mileage + overtakes + gateBonus + stuntBonus;
  if (!Number.isSafeInteger(total)) throw new Error('奖励超出范围');
  return {mileage, overtakes, gateBonus, stuntBonus, total};
}
export interface Receipt extends RunScore, ReturnType<typeof rewards> {balance: number}
