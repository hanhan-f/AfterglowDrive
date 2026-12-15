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
  const tunnelFog=new T.Color(0x738994),tunnelLight=new T.Color(0xddefff);
  const clearRoad=roadMaterial.color.clone(),wetRoad=new T.Color(0x273446);
  const drops=490,rainCoords=new Float32Array(drops*6);
  const dropSeeds=Array.from({length:drops},()=>[rand()*26,rand()*14,rand()*48]);
  const rainGeometry=new T.BufferGeometry();
  rainGeometry.setAttribute('position',new T.BufferAttribute(rainCoords,3).setUsage(T.DynamicDrawUsage));
  const rainfall=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({color:0xc5d9e8,transparent:true,depthWrite:false}));
  rainfall.frustumCulled=false;scene.add(rainfall);
  // 路灯在沥青上的碎光仅覆盖路面。纹理随里程移动，不需要反射相机。
  const sheen=new T.Mesh(new T.PlaneGeometry(11.36,132).rotateX(-Math.PI/2).translate(0,.006,-60),
    new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{travel:{value:0},tunnel:{value:0},neon:{value:0},rain:{value:0}},
      vertexShader:`varying vec2 road;
        void main(){road=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 road;
        uniform float travel,tunnel,neon,rain;
        void main(){
          float z=travel-road.y;
          float grain=.5+.25*sin(road.x*11.+z*43.+sin(z*13.))+.25*sin(road.x*5.-z*21.+sin(road.x*6.+z*27.));
          float x=abs(road.x);
          float edge=smoothstep(2.1,5.8,x);
          float pool=.5+.5*cos(.392699*z);
          vec3 neonLight=road.x>0.?vec3(1.,.12,.52):vec3(.04,.78,1.);
          vec3 color=neonLight*edge*neon*(.18+.42*pool);
          color+=vec3(.64,.84,1.)*tunnel*exp(-abs(x-3.35))*(.08+.16*pool);
          color+=rain*(vec3(.10,.15,.21)*(.35+pool)*(.4+.6*edge)+vec3(.65,.32,.07)*edge*pool*pool);
          gl_FragColor=vec4(color,(.38+.5*grain)*smoothstep(-70.,-14.,road.y));
        }`,
    }));
  scene.add(sheen);
  function atmosphere(w: CoastalWeather, run: HighwayRun){
    const hour=w.minutes/60, aIndex=skyStops.findIndex(stop=>stop.h>hour)-1;
    const a=skyStops[aIndex],b=skyStops[aIndex+1],t=(hour-a.h)/(b.h-a.h);
    const altitude=Math.sin((hour-6)*Math.PI/12);
    const dark=1-T.MathUtils.smoothstep(altitude,-.48,.18);
    const gray=w.cloud*.62+w.mist*.29;
    overcast.setRGB(.34,.40,.44).multiplyScalar(1-dark*.83);
    zenith.lerpColors(a.top,b.top,t).lerp(overcast,gray);
    horizon.lerpColors(a.horizon,b.horizon,t).lerp(overcast,gray);
    // 自动海雾下保留前车与跳板的辨识距离，手选海雾仍用原有浓度。
    const mistDensity=w.mode==='auto'?Math.min(w.mist*.020,.011):w.mist*.020;
    fog.color.copy(horizon);fog.density=.0085+mistDensity+w.rain*.005;
    ambient.intensity=T.MathUtils.lerp(a.fill,b.fill,t)*(1-w.cloud*.12);
    ambient.color.setRGB(1-dark*.42,.96-dark*.23,.9+dark*.10);
    sun.color.lerpColors(a.light,b.light,t);
    sun.intensity=T.MathUtils.lerp(a.direct,b.direct,t)*(1-w.cloud*.64);
    sun.position.set(-Math.cos((hour-6)*Math.PI/12)*48,12+Math.max(altitude,0)*45,-40);
    const cover=w.tunnel;
    const rain=w.rain*(1-cover);
    const {section,inside,remaining}=w.road;
    const blend=T.MathUtils.smoothstep(Math.min(inside,remaining),0,54);
    const neon=section.id==='neon'?blend:0;
    const storm=section.id==='storm'?blend*rain:0;
    sheen.visible=cover+rain+neon>0;
    const light=sheen.material.uniforms;
    light.travel.value=run.distance%4096;
    light.tunnel.value=cover;
    light.neon.value=neon;
    light.rain.value=rain;
    ambient.intensity+=.52*neon+.32*storm;
    fog.density+=.002*storm;
    if(cover>0) {
      ambient.intensity=T.MathUtils.lerp(ambient.intensity,1.26,cover);
      ambient.color.lerp(tunnelLight,cover);
      sun.intensity=T.MathUtils.lerp(sun.intensity,.38,cover);
      fog.color.lerp(tunnelFog,cover);
      fog.density=T.MathUtils.lerp(fog.density,.007,cover);
    }
    roadMaterial.color.copy(clearRoad).lerp(wetRoad,rain*.8);
    roadMaterial.roughness=.76-.51*rain;
    sky(zenith, horizon, (hour-6)*Math.PI/12, dark, w, camera.aspect);
    const night=T.MathUtils.smoothstep(-altitude,.04,.34);
    const rainLights=T.MathUtils.smoothstep(w.rain,.42,.88)*.70;
    const fogLights=T.MathUtils.smoothstep(w.mist,.46,.82)*(1-cover);
    const lowBeam=Math.max(night,rainLights,cover), rearLights=Math.max(lowBeam,fogLights);
    updateVehicleLights(lowBeam, fogLights, run.impact ? Math.max(0, 1 - run.impact.time / .45) : 1);
    beamPaint.visible=haloPaint.visible=rearLights>0;
    beamPaint.opacity=Math.max(lowBeam*.45,fogLights*.35);
    haloPaint.opacity=rearLights*.76;
    updateBeams(fogLights);
    rainfall.visible=rain>.015;
    if(!rainfall.visible)return;
    rainfall.position.set(camera.position.x,0,camera.position.z);
    const n=Math.ceil(240*rain+250*storm);
    for(let i=0;i<n;i++){
      const p=dropSeeds[i],j=i*6;
      const x=(p[0]+w.elapsed*3)%26-13,y=14-(p[1]+w.elapsed*17)%14,z=(p[2]+w.elapsed*9)%48-48;
      rainCoords[j]=x;rainCoords[j+1]=y;rainCoords[j+2]=z;
      rainCoords[j+3]=x+.06+.11*storm;rainCoords[j+4]=y-.38-.19*storm;rainCoords[j+5]=z+.13+.13*storm;
    }
    rainGeometry.setDrawRange(0,n*2);rainGeometry.attributes.position.needsUpdate=true;
    rainfall.material.opacity=.52*rain;
  }
  return atmosphere;
}
