import {carPrices, carGoals, isEarnedCar, factoryLoadout, maxLevel, parts, upgradePrices, type EarnedCar,
  type Loadout, type Paint, type Part} from '../economy/catalog.ts';
import {rewards, type DriveMode, type Receipt, type RunScore} from '../economy/rewards.ts';
import {playerBodies,type PlayableKind} from '../simulation/vehicles.ts';
import {advanceCareer, canApplyPaint, initialCareer, type Career} from '../economy/achievements.ts';

export interface Profile {
  career:Career;
  recordPrizes?:Partial<Record<DriveMode,boolean>>;
  id: 'local'; schemaVersion: 3; revision: number; balance: number;
  owned: string[]; selected: PlayableKind; loadouts: Record<PlayableKind, Loadout>; best: Record<DriveMode, number>;
}
export function migrateProfile(read: (key: string) => string | null): Profile {
  function legacy(key: string) {
    try { return read(key); } catch { return null; }
  }
  function distance(key: string) {
    const value = Number(legacy(key));
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  }
  const selected = legacy('afterglow.vehicle') === 'trail' ? 'trail' : 'sedan';
  const owned = ['sedan.vehicle'];
  if (selected === 'trail') owned.push('trail.vehicle');
  const best={endless:distance('afterglow.distance'),timed:distance('afterglow.timed.distance'),relay:0};
  const profile:Profile={id: 'local', schemaVersion: 3, revision: 0, balance: 0, selected, owned,
    loadouts: Object.fromEntries(Object.keys(playerBodies).map(k=>[k,factoryLoadout()])) as Profile['loadouts'],
    best,career:initialCareer(best)};
  grantCars(profile);
  return profile;
}

function grantCars(profile:Profile) {
  const unlocked:EarnedCar[]=[];
  for(const vehicle of Object.keys(carGoals) as EarnedCar[]) {
    const {metric,target}=carGoals[vehicle];
    if(profile.career[metric]<target || ownsCar(profile,vehicle))continue;
    profile.owned.push(vehicle+'.vehicle');
    unlocked.push(vehicle);
  }
  return unlocked;
}

export function ownsCar(profile: Profile, vehicle: PlayableKind) {
  return profile.owned.includes(vehicle + '.vehicle');
}
const profileKey = 'afterglow.minigame.profile.v1';
const marker='afterglow.minigame.firstDrive';
export function playerCohort() {
  try {
    return [profileKey,marker,'afterglow.vehicle','afterglow.distance','afterglow.timed.distance']
      .some(key=>wx.getStorageSync(key)!=='')?'returning':'new';
  } catch {return 'unknown';}
}
// 资源和输入就绪后才留标记，暂停退出或杀进程也不会重复教学。
export function claimFirstDrive() {
  try {
    if(playerCohort()!=='new')return false;
    wx.setStorageSync(marker,true);
    return true;
  } catch {return false;}
}
type Save = {profile: Profile; receipt: Receipt | null};

function load(): Save {
  const data = wx.getStorageSync(profileKey);
  if (data === '') return {profile: migrateProfile(key => wx.getStorageSync(key)), receipt: null};
  if (data?.profile?.schemaVersion !== 3 || !Number.isSafeInteger(data.profile.balance)
    || data.profile.balance < 0 || !Object.prototype.hasOwnProperty.call(playerBodies,data.profile.selected)
    || !ownsCar(data.profile, data.profile.selected)) {
    throw new Error('无法读取本机玩家档案');
  }
  data.profile.best.relay ??= 0;
  data.profile.career ??= initialCareer(data.profile.best,data.receipt);
  for(const key of Object.keys(playerBodies))data.profile.loadouts[key]??=factoryLoadout();
  grantCars(data.profile);
  return data;
}

// 每次操作重新读取，并将余额、装备与最近一局收据一次写入。落盘失败时界面仍持有旧档。
function commit(data: Save) {
  data.profile.revision++;
  wx.setStorageSync(profileKey, data);
}

export async function readProfile() {
  return load().profile;
}
export type GarageAction = {type:'buyCar' | 'selectCar'} | {type:'upgrade'; part:Part; level:number}
  | {type:'paint'; color:Paint | null};

export async function changeEquipment(vehicle: PlayableKind, action: GarageAction) {
  const data = load();
  const {profile} = data;
  if (!Object.prototype.hasOwnProperty.call(playerBodies, vehicle)) throw new Error('未知车型');
  function charge(price: number) {
    if (profile.balance < price) throw new Error(`还差 ${price - profile.balance} 里程币`);
    profile.balance -= price;
  }
  const loadout = profile.loadouts[vehicle];
  if (action.type !== 'buyCar' && !ownsCar(profile, vehicle)) throw new Error('请先解锁车型');
  switch (action.type) {
    case 'buyCar':
      if (isEarnedCar(vehicle)) throw new Error('请完成车辆解锁目标');
      if (ownsCar(profile, vehicle)) throw new Error('已购买');
      charge(carPrices[vehicle]);
      profile.owned.push(vehicle + '.vehicle');
      break;
    case 'selectCar':
      profile.selected = vehicle;
      break;
    case 'upgrade': {
      const {part, level} = action;
      // 用玩家点击时看到的等级比对最新存档，防止并发请求以更贵的价格连升两级。
      if (!parts.includes(part) || !Number.isInteger(level) || level < 0 || loadout.levels[part] !== level)
        throw new Error('等级已变更，请重新确认');
      if (level >= maxLevel) throw new Error('已达最高等级');
      charge(upgradePrices[level]);
      loadout.levels[part]++;
      break;
    }
    case 'paint': {
      if (!canApplyPaint(profile.career,loadout.levels.paintwork,action.color)) throw new Error('此车漆尚未解锁');
      loadout.paint = action.color;
      break;
    }
    default: throw new Error('未知车库操作');
  }
  commit(data);
  return profile;
}
export async function settleRun(score: RunScore) {
  const data = load();
  const {profile} = data;
  if (data.receipt?.runId === score.runId) return {profile, result:data.receipt};
  const previous = wx.getStorageSync('afterglow.receipt.' + score.runId);
  if (previous) return {profile, result:previous as Receipt};
  const record=score.mode==='relay' ? score.gates ?? 0 : Math.floor(score.distance);
  const best=profile.best[score.mode];
  // 由最新存档判定，奖励标记、收据和余额一起写入。首次建立纪录不发突破奖。
  const recordPrize=score.version>=6 && best>0 && record>best && !profile.recordPrizes?.[score.mode];
  const reward = rewards({...score,recordPrize});
  const balance = profile.balance + reward.total;
  if (!Number.isSafeInteger(balance)) throw new Error('钱包余额超出范围');
  const unlocked=advanceCareer(profile.career,score);
  const receipt: Receipt = {...score,recordPrize,...reward,balance,unlocked,unlockedCars:grantCars(profile)};
  profile.balance = balance;
  if(recordPrize)(profile.recordPrizes??={})[score.mode]=true;
  profile.best[score.mode] = Math.max(profile.best[score.mode], record);
  // 下一局先归档上一张收据，再提交新的钱包快照；中途失败时旧快照仍可重试。
  if (data.receipt) wx.setStorageSync('afterglow.receipt.' + data.receipt.runId, data.receipt);
  data.receipt = receipt;
  commit(data);
  return {profile, result:receipt};
}
