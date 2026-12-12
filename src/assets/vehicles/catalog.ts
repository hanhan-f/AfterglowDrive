import {playerBodies, type GarageKind, type PlayableKind} from '../../simulation/vehicles.ts';

export const playerModel = 'sedan' satisfies PlayableKind;
export function isPlayable(kind: string): kind is PlayableKind {
  return Object.prototype.hasOwnProperty.call(playerBodies, kind);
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
    url: 'runtime/assets/mint-trail.bin',
    paint: 'MT_BodyPaint',
    wheels: {
      radius: .45,
      nodes: ['MT_Wheel_Front_L', 'MT_Wheel_Front_R', 'MT_Wheel_Rear_L', 'MT_Wheel_Rear_R'],
    },
    headlights: ['MT_Lamp_L', 'MT_Lamp_R'],
    lenses: {frontLens: 'MT_Headlamp', rearLens: 'MT_TailLamp', frontFogLens: 'MT_FrontFog', rearFogLens: 'MT_RearFog'},
  },
  truck: {name: '厢式货车'},
  ambulance: {name: '救护车'},
  carrier: {name: '平板拖车'},
} as const satisfies Record<GarageKind, {name: string} & Record<string, unknown>>;
