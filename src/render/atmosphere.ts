import * as T from 'three';
import type {CoastalWeather} from '../simulation/CoastalWeather';
import type {HighwayRun} from '../simulation/HighwayRun';
import type {createVehicles} from './vehicles';
import {createSky} from './sky';

interface AtmosphereOptions {
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  ambient: T.HemisphereLight;
  sun: T.DirectionalLight;
  roadMaterial: T.MeshStandardMaterial;
  vehicles: ReturnType<typeof createVehicles>;
  rand: () => number;
}

export function createAtmosphere({scene, camera, ambient, sun, roadMaterial, vehicles, rand}: AtmosphereOptions) {
  const {updateVehicleLights, updateBeams, beamPaint, haloPaint} = vehicles;
  const fog = new T.FogExp2(0xf5c29c, .0095);
  scene.fog = fog;
  const sky = createSky(scene);
  // Interpolate the sky and lighting between local hours on the coastal clock.
  const skyStops=[
    [0,0x102038,0x344964,0xbdd5fb,.58,.18],
    [5,0x182c47,0x536080,0xb6c8f5,.72,.25],
    [6.5,0x8094ae,0xffc89a,0xffd6ac,1.65,1.45],
    [9,0x569bca,0xc3e3ec,0xffefcd,2.15,2.05],
    [15.5,0x619dc1,0xdbe5de,0xffebb9,2.2,2.1],
    [17.5,0x587e91,0xf8be8a,0xffdeb0,2.2,2.15],
    [19,0x48577c,0xe39a88,0xffad86,1.32,1.1],
    [20.5,0x172a49,0x53617c,0xc9d9ff,.68,.23],
    [24,0x102038,0x344964,0xbdd5fb,.58,.18]
  ].map(([h,top,horizon,light,fill,direct])=>({h,top:new T.Color(top),horizon:new T.Color(horizon),light:new T.Color(light),fill,direct}));
  const zenith=new T.Color(),horizon=new T.Color(),overcast=new T.Color();
  const clearRoad=roadMaterial.color.clone(),wetRoad=new T.Color(0x273446);
  const drops=240,rainCoords=new Float32Array(drops*6);
  const dropSeeds=Array.from({length:drops},()=>[rand()*26,rand()*14,rand()*48]);
  const rainGeometry=new T.BufferGeometry();
  rainGeometry.setAttribute('position',new T.BufferAttribute(rainCoords,3).setUsage(T.DynamicDrawUsage));
  const rainfall=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({color:0xc5d9e8,transparent:true,depthWrite:false}));
  rainfall.frustumCulled=false;scene.add(rainfall);
  function atmosphere(w: CoastalWeather, run: HighwayRun){
    const hour=w.minutes/60, aIndex=skyStops.findIndex(stop=>stop.h>hour)-1;
    const a=skyStops[aIndex],b=skyStops[aIndex+1],t=(hour-a.h)/(b.h-a.h);
    const altitude=Math.sin((hour-6)*Math.PI/12);
    const dark=1-T.MathUtils.smoothstep(altitude,-.48,.18);
    const gray=w.cloud*.62+w.mist*.29;
    overcast.setRGB(.34,.40,.44).multiplyScalar(1-dark*.83);
    zenith.lerpColors(a.top,b.top,t).lerp(overcast,gray);
    horizon.lerpColors(a.horizon,b.horizon,t).lerp(overcast,gray);
    fog.color.copy(horizon);fog.density=.0085+w.mist*.020+w.rain*.005;
    ambient.intensity=T.MathUtils.lerp(a.fill,b.fill,t)*(1-w.cloud*.12);
    ambient.color.setRGB(1-dark*.42,.96-dark*.23,.9+dark*.10);
    sun.color.lerpColors(a.light,b.light,t);
    sun.intensity=T.MathUtils.lerp(a.direct,b.direct,t)*(1-w.cloud*.64);
    sun.position.set(-Math.cos((hour-6)*Math.PI/12)*48,12+Math.max(altitude,0)*45,-40);
    roadMaterial.color.copy(clearRoad).lerp(wetRoad,w.rain*.8);
    roadMaterial.roughness=.76-.51*w.rain;
    sky(zenith, horizon, (hour-6)*Math.PI/12, dark, w, camera.aspect);
    const night=T.MathUtils.smoothstep(-altitude,.04,.34);
    const rainLights=T.MathUtils.smoothstep(w.rain,.42,.88)*.70;
    const fogLights=T.MathUtils.smoothstep(w.mist,.46,.82);
    const lowBeam=Math.max(night,rainLights), rearLights=Math.max(lowBeam,fogLights);
    updateVehicleLights(lowBeam, fogLights, run.impact ? Math.max(0, 1 - run.impact.time / .45) : 1);
    beamPaint.visible=haloPaint.visible=rearLights>0;
    beamPaint.opacity=Math.max(lowBeam*.45,fogLights*.35);
    haloPaint.opacity=rearLights*.76;
    updateBeams(fogLights);
    rainfall.visible=w.rain>.015;
    if(!rainfall.visible)return;
    rainfall.position.set(camera.position.x,0,camera.position.z);
    const n=Math.ceil(drops*w.rain);
    for(let i=0;i<n;i++){
      const p=dropSeeds[i],j=i*6;
      const x=(p[0]+w.elapsed*3)%26-13,y=14-(p[1]+w.elapsed*17)%14,z=(p[2]+w.elapsed*9)%48-48;
      rainCoords[j]=x;rainCoords[j+1]=y;rainCoords[j+2]=z;
      rainCoords[j+3]=x+.06;rainCoords[j+4]=y-.38;rainCoords[j+5]=z+.13;
    }
    rainGeometry.setDrawRange(0,n*2);rainGeometry.attributes.position.needsUpdate=true;
    rainfall.material.opacity=.52*w.rain;
  }
  return atmosphere;
}
