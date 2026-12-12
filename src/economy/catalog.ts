import type {PlayableKind} from '../simulation/vehicles.ts';

export const parts = ['brake', 'steering', 'paintwork', 'engine'] as const;
export type Part = typeof parts[number];
export type MechanicalPart = Exclude<Part, 'paintwork'>;
export const partNames = {brake:'制动', steering:'转向', paintwork:'车身涂装', engine:'引擎'};
export const upgradePrices = [3, 5, 7, 10, 15] as const;
export const maxLevel = upgradePrices.length;
export const carPrices = {sedan:0, trail:180};
export const paints = {
  gold: {name:'落日黄', color:'#edb44e'}, ivory: {name:'雾白', color:'#e3e4d9'},
  mint: {name:'薄荷绿', color:'#88cdb9'}, blue: {name:'海湾蓝', color:'#587caa'},
  coral: {name:'珊瑚红', color:'#cd7866'},
} as const;
export type Paint = keyof typeof paints;
export const paintByLevel: readonly (Paint | null)[] = [null, 'gold', 'ivory', 'mint', 'blue', 'coral'];

export interface Loadout {
  levels: Record<Part, number>;
  paint: Paint | null;
}
export function factoryLoadout(): Loadout {
  return {levels:{brake:0, steering:0, engine:0, paintwork:0}, paint:null};
}
const brakeRates = {sedan:[14, 14.3, 14.6, 15, 15.5, 16.1], trail:[16, 16.3, 16.7, 17.2, 17.8, 18.4]};
const steeringRates = [13, 13.25, 13.55, 13.9, 14.4, 14.95];
const engineRates = [7, 7.1, 7.2, 7.4, 7.6, 7.7];
// 满油门极速（m/s），原厂 52，每级增加 2。
export function engineTopSpeed(level:number) {
  return 52 + 2 * level;
}
export const statLabels = {brake:'制动减速度', steering:'转向响应', engine:'加速度'};
export function partStat(vehicle: PlayableKind, part: MechanicalPart, level: number) {
  if (part === 'brake') return brakeRates[vehicle][level];
  return (part === 'steering' ? steeringRates : engineRates)[level];
}
export function handling(vehicle: PlayableKind, loadout: Loadout) {
  // 制动、加速以 m/s² 计；转向是每秒响应系数，仅改变达到横移速度的快慢。
  return {braking:partStat(vehicle, 'brake', loadout.levels.brake), steering:steeringRates[loadout.levels.steering],
    acceleration:engineRates[loadout.levels.engine], topSpeed:engineTopSpeed(loadout.levels.engine)};
}
