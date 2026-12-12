import type {PlayableKind} from '../simulation/vehicles.ts';

export type DriveMode = 'endless' | 'timed';
export const rewardVersion = 1;
export interface RunScore {
  runId: string; mode: DriveMode; vehicle: PlayableKind; version: number;
  distance: number; passes: number; finishedAt: number;
}
export function rewards({distance, passes, version}: Pick<RunScore, 'distance' | 'passes' | 'version'>) {
  if (version !== 1) throw new Error('未知奖励规则版本');
  if (!Number.isFinite(distance) || distance < 0 || !Number.isSafeInteger(Math.floor(distance))
    || !Number.isSafeInteger(passes) || passes < 0) throw new Error('里程或超车数无效');
  const mileage = Math.floor(distance / 50), overtakes = passes * 3;
  const total = mileage + overtakes;
  if (!Number.isSafeInteger(total)) throw new Error('奖励超出范围');
  return {mileage, overtakes, total};
}
export interface Receipt extends RunScore, ReturnType<typeof rewards> {balance: number}
