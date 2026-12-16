import {playerBodies, type GarageKind, type PlayableKind} from '../../simulation/vehicles.ts';

export const playerModel = 'sedan' satisfies PlayableKind;
export function isPlayable(kind: string): kind is PlayableKind {
  return Object.prototype.hasOwnProperty.call(playerBodies, kind);
}

function fleetModel(name:string,kind:PlayableKind,prefix:string,radius:number) {
  const axles=kind==='truck'?['Front','Middle','Rear']:['Front','Rear'];
  return {name,url:'fleet/'+kind+'.bin',paint:prefix+'_BodyPaint',
    wheels:{radius,nodes:axles.flatMap(axle=>['L','R'].map(side=>prefix+'_Wheel_'+axle+'_'+side))},
    headlights:['L','R'].map(side=>prefix+'_Socket_Headlamp_'+side),
    lenses:{frontLens:prefix+'_Headlamp', rearLens:prefix+'_TailLamp',
      frontFogLens:prefix+'_FrontFog',rearFogLens:prefix+'_RearFog'}};
}

export const vehicleCatalog = {
  sedan: {
    name: '公路轿车',
    url: 'runtime/assets/coastal-sedan.bin',
    paint: 'BodyPaint',
    wheels: {
      radius: .355,
      nodes: ['Wheel_Front_L', 'Wheel_Front_R', 'Wheel_Rear_L', 'Wheel_Rear_R'],
    },
    headlights: ['Socket_Headlamp_L', 'Socket_Headlamp_R'],
    lenses: {frontLens: 'Headlamp', rearLens: 'TailLamp', frontFogLens: 'FrontFog', rearFogLens: 'RearFog'},
  },
  trail: {
    name: '薄荷越野',
    url: 'trail/mint-trail.bin',
    paint: 'MT_BodyPaint',
    wheels: {
      radius: .45,
      nodes: ['MT_Wheel_Front_L', 'MT_Wheel_Front_R', 'MT_Wheel_Rear_L', 'MT_Wheel_Rear_R'],
    },
    headlights: ['MT_Lamp_L', 'MT_Lamp_R'],
    lenses: {frontLens: 'MT_Headlamp', rearLens: 'MT_TailLamp', frontFogLens: 'MT_FrontFog', rearFogLens: 'MT_RearFog'},
  },
  ambulance:fleetModel('救护车','ambulance','AM',.46),
  nitro:fleetModel('极速跑车','nitro','GT',.352),
  truck:fleetModel('厢式货车','truck','HX',.5),
  stunt:fleetModel('特技赛车','stunt','RX',.385),
  carrier: {name: '平板拖车'},
} as const satisfies Record<GarageKind, {name: string} & Record<string, unknown>>;
