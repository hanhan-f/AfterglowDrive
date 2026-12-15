/* Units are metres and seconds. Positive z points toward the camera. */
export const trafficBodies = {
  sedan:{halfLength:1.925,halfWidth:.84},
  truck:{halfLength:3.55,halfWidth:1.10},
  ambulance:{halfLength:2.85,halfWidth:1.05},
  carrier:{halfLength:3.80,halfWidth:1.08}
};

// 拖车局部 +Z 为车尾。前端略高于驾驶室，两条轮轨的顶面也是物理坡面。
export const carrierDeck = {
  rearZ:trafficBodies.carrier.halfLength, frontZ:-1.69,
  entryDepth:2*trafficBodies.carrier.halfLength*.10,
  rearHeight:.22, frontHeight:2.40, halfWidth:1.01
};
export const deckSlope = (carrierDeck.frontHeight-carrierDeck.rearHeight)/(carrierDeck.rearZ-carrierDeck.frontZ);
export function deckHeight(localZ:number) {
  return carrierDeck.rearHeight + (carrierDeck.rearZ-localZ)*deckSlope;
}

export type VehicleKind = keyof typeof trafficBodies;
// 驾驶接触范围与翻滚碰撞盒分别标定；翻滚盒依次是 X、Y、Z 方向的半尺寸（米）。
export const playerBodies = {
  sedan: {...trafficBodies.sedan, wreckSize: [.96, .69, 2.06]},
  trail: {halfLength: 1.71, halfWidth: .94, wreckSize: [1, 1.065, 1.78]},
} as const;
export type PlayableKind = keyof typeof playerBodies;
export type GarageKind = VehicleKind | PlayableKind;
export interface TrafficCar {
  id: number;
  kind: VehicleKind;
  halfLength: number;
  halfWidth: number;
  lane: number;
  x: number;
  z: number;
  desiredSpeed: number;
  speed: number;
  style: number;
  passed: boolean;
  closePass?: boolean;
  twinRamp?: 'first' | 'second';
  crashBraking?: boolean;
  lastWreckHit?: number;
}

export interface Impact {
  time: number;
  x: number;
  z: number;
  lift: number;
  vx: number;
  forward: number;
  up: number;
  yaw: number;
  roll: number;
  pitch: number;
  spin: number;
  twist: number;
  hitX: number;
  hitZ: number;
  grounded: boolean;
  lastHit: number;
  hitCount: number;
  contacts: Set<number>;
}
