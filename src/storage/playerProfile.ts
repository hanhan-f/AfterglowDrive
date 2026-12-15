import {carPrices, factoryLoadout, maxLevel, paintByLevel, parts, upgradePrices,
  type Loadout, type Paint, type Part} from '../economy/catalog.ts';
import {rewards, type DriveMode, type Receipt, type RunScore} from '../economy/rewards.ts';
import type {PlayableKind} from '../simulation/vehicles.ts';

export interface Profile {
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
  return {id: 'local', schemaVersion: 3, revision: 0, balance: 0, selected, owned,
    loadouts: {sedan: factoryLoadout(), trail: factoryLoadout()},
    best: {endless: distance('afterglow.distance'), timed: distance('afterglow.timed.distance'),relay:0}};
}

export function ownsCar(profile: Profile, vehicle: PlayableKind) {
  return profile.owned.includes(vehicle + '.vehicle');
}
const profileKey = 'afterglow.minigame.profile.v1';
// 资源和输入就绪后才留标记，暂停退出或杀进程也不会重复教学。
export function claimFirstDrive() {
  const marker='afterglow.minigame.firstDrive';
  try {
    if([profileKey,marker,'afterglow.vehicle','afterglow.distance','afterglow.timed.distance']
      .some(key=>wx.getStorageSync(key)!==''))return false;
    wx.setStorageSync(marker,true);
    return true;
  } catch {return false;}
}
type Save = {profile: Profile; receipt: Receipt | null};

function load(): Save {
  const data = wx.getStorageSync(profileKey);
  if (data === '') return {profile: migrateProfile(key => wx.getStorageSync(key)), receipt: null};
  if (data?.profile?.schemaVersion !== 3 || !Number.isSafeInteger(data.profile.balance)
    || data.profile.balance < 0 || !ownsCar(data.profile, data.profile.selected)) {
    throw new Error('无法读取本机玩家档案');
  }
  data.profile.best.relay ??= 0;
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
  if (!Object.prototype.hasOwnProperty.call(carPrices, vehicle)) throw new Error('未知车型');
  function charge(price: number) {
    if (profile.balance < price) throw new Error(`还差 ${price - profile.balance} 里程币`);
    profile.balance -= price;
  }
  const loadout = profile.loadouts[vehicle];
  if (action.type !== 'buyCar' && !ownsCar(profile, vehicle)) throw new Error('请先解锁车型');
  switch (action.type) {
    case 'buyCar':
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
      const level = paintByLevel.indexOf(action.color);
      if (level < 0 || level > loadout.levels.paintwork) throw new Error('此车漆尚未解锁');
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
  const reward = rewards(score);
  const balance = profile.balance + reward.total;
  if (!Number.isSafeInteger(balance)) throw new Error('钱包余额超出范围');
  const receipt: Receipt = {...score, ...reward, balance};
  profile.balance = balance;
  const record=score.mode==='relay' ? score.gates ?? 0 : Math.floor(score.distance);
  profile.best[score.mode] = Math.max(profile.best[score.mode], record);
  // 下一局先归档上一张收据，再提交新的钱包快照；中途失败时旧快照仍可重试。
  if (data.receipt) wx.setStorageSync('afterglow.receipt.' + data.receipt.runId, data.receipt);
  data.receipt = receipt;
  commit(data);
  return {profile, result:receipt};
}
