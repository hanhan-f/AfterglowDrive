import type {PlayableKind} from '../simulation/vehicles.ts';

export const parts = ['brake', 'steering', 'paintwork', 'engine'] as const;
export type Part = typeof parts[number];
export type MechanicalPart = Exclude<Part, 'paintwork'>;
export const partNames = {brake:'制动', steering:'转向', paintwork:'车身涂装', engine:'引擎'};
export const upgradePrices = [3, 5, 7, 10, 15] as const;
export const maxLevel = upgradePrices.length;
export const carPrices = {sedan:0, trail:180, truck:300, nitro:600};
export const carGoals = {
  ambulance:{metric:'total',target:5000,label:'累计行驶',unit:'米'},
  stunt:{metric:'landings',target:20,label:'平稳落地',unit:'次'},
} as const;
export type EarnedCar=keyof typeof carGoals;
export function isEarnedCar(kind:PlayableKind):kind is EarnedCar {
  return Object.prototype.hasOwnProperty.call(carGoals,kind);
}
export const paints = {
  gold: {name:'落日黄', color:'#edb44e'}, ivory: {name:'雾白', color:'#e3e4d9'},
  mint: {name:'薄荷绿', color:'#88cdb9'}, blue: {name:'海湾蓝', color:'#587caa'},
  coral: {name:'珊瑚红', color:'#cd7866'},
  aurora: {name:'极光紫', color:'#a379ff'}, lagoon: {name:'冰川青', color:'#29dfe2'},
  blaze: {name:'熔岩橙', color:'#ff5c16'}, rose: {name:'霞光粉', color:'#fc77ac'},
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
// 以轿车的五级升级曲线为基准，保留各车型原厂差异。
const specs = {
  sedan:{top:52,brake:14,steering:13,engine:7},
  trail:{top:50,brake:16,steering:12,engine:7},
  ambulance:{top:48.6,brake:14,steering:9.6,engine:6.2},
  truck:{top:42,brake:12,steering:8,engine:5},
  nitro:{top:61,brake:14,steering:14,engine:9.6},
  stunt:{top:55,brake:14,steering:13.5,engine:8.2},
};
const brakeRates = [14, 14.3, 14.6, 15, 15.5, 16.1];
const steeringRates = [13, 13.25, 13.55, 13.9, 14.4, 14.95];
const engineRates = [7, 7.1, 7.2, 7.4, 7.6, 7.7];
export function engineTopSpeed(level:number,vehicle:PlayableKind) {
  return specs[vehicle].top + 2 * level;
}
export const statLabels = {brake:'制动减速度', steering:'转向响应', engine:'加速度'};
export function partStat(vehicle: PlayableKind, part: MechanicalPart, level: number) {
  const curve=part==='brake'?brakeRates:part==='steering'?steeringRates:engineRates;
  return Number((curve[level]*specs[vehicle][part]/curve[0]).toFixed(2));
}
export function handling(vehicle: PlayableKind, loadout: Loadout) {
  // 制动、加速以 m/s² 计；转向是每秒响应系数，仅改变达到横移速度的快慢。
  return {braking:partStat(vehicle, 'brake', loadout.levels.brake), steering:partStat(vehicle,'steering',loadout.levels.steering),
    acceleration:partStat(vehicle,'engine',loadout.levels.engine), topSpeed:engineTopSpeed(loadout.levels.engine,vehicle)};
}
