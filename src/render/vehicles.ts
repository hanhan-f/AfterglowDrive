import * as T from 'three';
import {carrierDeck, deckHeight, playerBodies, trafficBodies, struckLifetime, type GarageKind, type PlayableKind, type TrafficCar, type StruckSedan, type VehicleKind} from '../simulation/vehicles';
import {wreckAxes,wreckGroundHeight} from '../simulation/collision';
import {createCanvas, getTextureContext} from './canvas';
import type {Shapes} from './shapes';
import type {PlayerAsset} from './playerAsset';
import {isPlayable} from '../assets/vehicles/catalog';
import {shiftTime} from '../simulation/VehicleSkills';

export function createVehicles(scene: T.Scene, {piece, material, cylinder}: Shapes, player: PlayerAsset,
  shadowTemplate:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>) {
  const carColors=[0x347e89,0xc86049,0xe4d9c7,0x718096,0xb7c46e];
  const frontLens=new T.MeshStandardMaterial({color:0x646d72,emissive:0xffe1ac,emissiveIntensity:0});
  const rearLens=new T.MeshStandardMaterial({color:0x501b20,emissive:0xff2917,emissiveIntensity:0});
  const frontFogLens=new T.MeshStandardMaterial({color:0x504532,emissive:0xffbd54,emissiveIntensity:0});
  const rearFogLens=new T.MeshStandardMaterial({color:0x42181d,emissive:0xff1607,emissiveIntensity:0});
  const wheelCenters=[-1.25,1.27];
  // A stamped rocker profile leaves daylight around each tire and below the bumpers.
  const profile=new T.Shape();
  profile.moveTo(-2.04,.76);profile.lineTo(-1.97,.50);
  for(const z of wheelCenters){
    profile.lineTo(z-.43,.39);
    for(let i=1;i<=8;i++){
      const a=Math.PI*(1-i/8);
      profile.lineTo(z+.43*Math.cos(a),.39+.42*Math.sin(a));
    }
  }
  profile.lineTo(1.99,.50);profile.lineTo(2.04,.78);
  profile.lineTo(1.92,.88);profile.lineTo(-1.84,.88);profile.closePath();
  const shell=new T.ExtrudeGeometry(profile,{depth:1.79,bevelEnabled:true,bevelThickness:.019,
    bevelSize:.018,bevelSegments:1,steps:1});
  shell.translate(0,0,-.895);shell.rotateY(-Math.PI/2);
  function makeTrafficSedan(color: number) {
    const g=new T.Group();
    g.add(new T.Mesh(shell,material(color)));
    piece(g,color,0,.86,-1.37,1.79,.13,1.05);
    const cabin=piece(g,0x304851,0,1.04,.08,1.52,.52,1.88);
    cabin.rotation.x=.025;
    piece(g,color,0,1.33,.19,1.48,.10,1.20);
    piece(g,color,0,.92,1.48,1.78,.13,.95);
    for(const x of [-.88,.88])for(const z of wheelCenters){
      const tire=piece(g,0x202e34,x,.39,z,.70,.23,.70,cylinder);tire.rotation.z=Math.PI/2;
      const hub=piece(g,0xbebcb1,x*1.11,.39,z,.35,.08,.35,cylinder);hub.rotation.z=Math.PI/2;
    }
    piece(g,0x25313a,0,.62,2.055,1.73,.21,.06);
    for(const x of [-.61,.61]) {
      piece(g,0xff4e36,x,.66,2.095,.42,.14,.04).material=rearLens;
      piece(g,0xffeac4,x,.71,-2.055,.48,.13,.05).material=frontLens;
      piece(g,0x504532,x,.50,-2.05,.20,.10,.07).material=frontFogLens;
    }
    piece(g,0xffe4b4,0,.48,2.08,.38,.13,.035);
    piece(g,0x42181d,-.66,.47,2.08,.19,.09,.045).material=rearFogLens;
    return g;
  }
  const hero = new T.Group();
  hero.rotation.order = 'YXZ';
  scene.add(hero);
  const npcLenses = {frontLens, rearLens, frontFogLens, rearFogLens};
  const players = new Map<PlayableKind, PlayerAsset>();
  const lensSets = [npcLenses];
  const headlights: {lamp: T.SpotLight; mountHeight: number}[] = [];
  function addHeadlight(parent: T.Object3D, mount: T.Vector3) {
    const lamp = new T.SpotLight(0xffe6b5, 0, 58, .30, .77, 1);
    lamp.position.copy(mount);
    lamp.target.position.set(mount.x, .03, -20);
    parent.add(lamp, lamp.target);
    headlights.push({lamp, mountHeight: mount.y});
    return lamp;
  }
  function addPlayer(asset: PlayerAsset) {
    players.set(asset.kind, asset);
    asset.model.traverse(part => { if (part instanceof T.Mesh) part.castShadow = true; });
    // 模型的原点在地面，翻车时绕该车型碰撞盒的中心旋转。
    asset.model.position.y = -playerBodies[asset.kind].wreckSize[1];
    asset.model.visible = false;
    hero.add(asset.model);
    for (const key of Object.keys(npcLenses) as (keyof typeof npcLenses)[]) {
      asset.lenses[key].emissive.copy(npcLenses[key].emissive);
    }
    lensSets.push(asset.lenses);
    for (const mount of asset.headlights) addHeadlight(asset.chassis, mount);
  }
  addPlayer(player);
  function makeUtilityVehicle(kind: Exclude<VehicleKind, 'sedan'>) {
    const g=new T.Group();
    const medical=kind==='ambulance', ramp=kind==='carrier';
    const paint=medical?0xfff6de:ramp?0xed9e36:0x396d77;
    const steel=0x69777c, trim=0x35464d, glass=0x436572, white=0xf5efe0;
    const length=trafficBodies[kind].halfLength*2, rear=length/2;
    const cabZ=-rear+.96;
    const frameFront=-rear+.41, frameRear=ramp?1.99:rear-.41;
    piece(g,trim,0,.59,(frameFront+frameRear)/2,1.48,.26,frameRear-frameFront);
    const axles=kind==='truck'?[cabZ,1.40,2.43]:[cabZ,medical?1.75:1.97];
    for(const z of axles)for(const side of [-1,1]){
      piece(g,0x222d33,side*.99,.46,z,.92,.22,.92,cylinder).rotation.z=Math.PI/2;
      piece(g,0xa9b2ae,side*1.11,.46,z,.48,.045,.48,cylinder).rotation.z=Math.PI/2;
    }
    piece(g,paint,0,1.02,cabZ,2.03,.64,1.89);
    piece(g,glass,0,1.61,cabZ+.08,1.9,.66,1.57);
    piece(g,paint,0,1.98,cabZ+.08,2.03,.13,1.67);
    piece(g,trim,0,.80,-rear,1.85,.17,.1);
    for(const side of [-1,1]){
      piece(g,white,side*.69,1.03,-rear,.36,.13,.07).material=frontLens;
      piece(g,0x504532,side*.69,.78,-rear-.045,.22,.10,.06).material=frontFogLens;
      piece(g,paint,side*.955,1.60,cabZ+.62,.05,.61,.18);
      piece(g,trim,side*1.09,1.62,cabZ-.52,.17,.23,.12);
    }
    if(ramp){
      // Each rail slopes down to a low loading lip. The crossmembers show through the gap.
      const z0=carrierDeck.frontZ,z1=carrierDeck.rearZ,y0=deckHeight(z0)-.065,y1=deckHeight(z1)-.065;
      const angle=Math.atan2(y0-y1,z1-z0), deckLength=Math.hypot(z1-z0,y1-y0);
      const deckY=(z: number)=>y0+(y1-y0)*(z-z0)/(z1-z0);
      for(const side of [-1,1]){
        piece(g,steel,side*.65,(y0+y1)/2,(z0+z1)/2,.72,.13,deckLength).rotation.x=angle;
        piece(g,paint,side*1.035,(y0+y1)/2+.05,(z0+z1)/2,.07,.20,deckLength).rotation.x=angle;
      }
      for(let z=z0+.25;z<z1;z+=.46){
        piece(g,trim,0,deckY(z)-.1,z,2.04,.08,.09).rotation.x=angle;
        for(const side of [-1,1])piece(g,0xadb5af,side*.65,deckY(z)+.078,z,.65,.025,.05).rotation.x=angle;
      }
      piece(g,trim,0,1.63,z0,1.98,.36,.13);
      piece(g,0xdaaa58,0,1.82,z0,.66,.34,.34,cylinder).rotation.z=Math.PI/2;
      piece(g,paint,0,2.12,cabZ+.5,.98,.15,.24);
    }else{
      const front=cabZ+.88,depth=rear-front, top=medical?2.63:3.14;
      piece(g,medical?white:0x829da3,0,(top+.82)/2,(rear+front)/2,2.16,top-.82,depth);
      for(const side of [-1,1]){
        const x=side*.53;
        piece(g,medical?white:0xc1d1cd,x,(top+.92)/2,rear+.015,1.035,top-.92,.04);
        if(medical){
          piece(g,glass,x,2.08,rear+.045,.71,.46,.045);
          piece(g,0xe37530,x,1.62,rear+.055,1.03,.17,.045);
          piece(g,0xe37530,side*1.09,1.62,(rear+front)/2,.05,.17,depth);
          piece(g,0x2379b6,side*.76,top+.10,front+.5,.44,.16,.36);
          piece(g,0x2379b6,side*.76,top+.10,rear-.21,.31,.14,.22);
        }else{
          piece(g,steel,x,1.99,rear+.069,.06,1.87,.06);
          piece(g,trim,x+side*.12,1.48,rear+.09,.27,.06,.05);
          for(let z=front+.28;z<rear-.12;z+=.58)
            piece(g,0xa6babb,side*1.085,2,z,.05,1.94,.06);
        }
      }
      if(medical){
        // A blue medical cross spans the rear doors and remains legible from the chase camera.
        piece(g,0x247ba4,0,1.29,rear+.068,.43,.13,.035);
        piece(g,0x247ba4,0,1.29,rear+.07,.13,.43,.035);
        piece(g,0x3b5058,0,top+.045,front+.50,1.84,.08,.32);
      }
    }
    const lightY=ramp?.40:.73;
    if(!ramp)piece(g,trim,0,lightY,rear,2.15,.20,.17);
    for(const side of [-1,1])piece(g,0xf6573e,side*.9,lightY,rear+.089,.23,.12,.06).material=rearLens;
    piece(g,0x42181d,-.62,lightY-.03,rear+.093,.16,.10,.06).material=rearFogLens;
    return g;
  }

  // Bake rigid NPC parts into one vertex-coloured mesh per model for mobile rendering.
  const fleetMaterial=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.76});
  const fleetMaterials=[fleetMaterial,frontLens,rearLens,frontFogLens,rearFogLens];
  function bakeVehicle(group: T.Group){
    const positions: number[] = [], colors: number[] = [];
    const indices: number[][] = fleetMaterials.map(() => []);
    const point = new T.Vector3();
    group.updateMatrixWorld(true);
    group.traverse(part=>{
      if (!(part instanceof T.Mesh)) return;
      const mesh: T.Mesh = part;
      const {geometry, material} = mesh;
      if (!(material instanceof T.MeshStandardMaterial)) throw new Error('Vehicle meshes require standard paint.');
      const attr=geometry.attributes.position,index=geometry.index;
      // 普通车漆的颜色写入顶点，灯罩保留独立的材质分组，天气变化时仍能调节发光强度。
      const bucket=indices[Math.max(0,fleetMaterials.indexOf(material))];
      const count=index?index.count:attr.count;
      for(let i=0;i<count;i++){
        point.fromBufferAttribute(attr,index?index.getX(i):i).applyMatrix4(part.matrixWorld);
        bucket.push(positions.length/3);
        positions.push(point.x,point.y,point.z);
        colors.push(material.color.r,material.color.g,material.color.b);
      }
    });
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices.flat());
    let start=0;
    indices.forEach((bucket,i)=>{geometry.addGroup(start,bucket.length,i);start+=bucket.length;});
    geometry.computeVertexNormals();geometry.computeBoundingSphere();
    return geometry;
  }
  const sedans = carColors.map(paint => bakeVehicle(makeTrafficSedan(paint)));
  const utility = {
    truck: bakeVehicle(makeUtilityVehicle('truck')),
    ambulance: bakeVehicle(makeUtilityVehicle('ambulance')),
    carrier: bakeVehicle(makeUtilityVehicle('carrier')),
  };
  const fleet = [...sedans, ...Object.values(utility)];
  const pool: ReturnType<typeof createTrafficModel>[] = [];
  // A soft footprint gives each NPC a visible beam on the road without adding lights per car.
  const beamCanvas=createCanvas();beamCanvas.width=64;beamCanvas.height=128;
  const beamCtx=getTextureContext(beamCanvas),beamPixels=beamCtx.createImageData(64,128);
  for(let y=0;y<128;y++)for(let x=0;x<64;x++){
    const reach=1-y/127,side=(x-31.5)/32,width=.17+.73*reach;
    const lobe=(axis: number)=>Math.exp(-Math.pow((side-axis)/width,2)*2.8);
    const alpha=Math.min(1,lobe(-.22)+lobe(.22))*Math.pow(1-reach,1.35)*Math.min(1,(1-reach)*12,reach*30);
    beamPixels.data.set([255,232,174,Math.round(alpha*200)],(y*64+x)*4);
  }
  beamCtx.putImageData(beamPixels,0,0);
  const beamMap=new T.CanvasTexture(beamCanvas);beamMap.colorSpace=T.SRGBColorSpace;
  const beamPaint=new T.MeshBasicMaterial({map:beamMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0});
  const beamShape=new T.PlaneGeometry(6.4,13);
  beamShape.rotateX(-Math.PI/2);
  const haloCanvas=createCanvas();haloCanvas.width=128;haloCanvas.height=32;
  const haloCtx=getTextureContext(haloCanvas);
  for(const x of [32,96]){
    const halo=haloCtx.createRadialGradient(x,16,0,x,16,15);
    halo.addColorStop(0,'rgba(255,45,14,.85)');halo.addColorStop(.28,'rgba(255,38,12,.45)');
    halo.addColorStop(1,'rgba(255,22,8,0)');haloCtx.fillStyle=halo;haloCtx.fillRect(x-16,0,32,32);
  }
  const haloMap=new T.CanvasTexture(haloCanvas);haloMap.colorSpace=T.SRGBColorSpace;
  const haloPaint=new T.MeshBasicMaterial({map:haloMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
  const haloShape=new T.PlaneGeometry(1,1);

  const preview = new T.Mesh(sedans[0], fleetMaterials);
  preview.castShadow = true;
  // 三种工具车共用展车网格和灯位，换车时只需按新车的前保险杠移动光源。
  const previewLamps = [-.69, .69].map(x => addHeadlight(preview, new T.Vector3(x, 1.03, 0)));
  scene.add(preview);

  const goldRing=new T.RingGeometry(.92,1,32).rotateX(-Math.PI/2);
  const goldPaint=new T.MeshBasicMaterial({color:0xffc341,transparent:true,opacity:.88,depthWrite:false});
  function createTrafficModel(geometry: T.BufferGeometry) {
    const mesh = new T.Mesh(geometry, fleetMaterials);
    const beam = new T.Mesh(beamShape, beamPaint);
    const halo = new T.Mesh(haloShape, haloPaint);
    const ring=new T.Mesh(goldRing,goldPaint);
    ring.position.y=.034;
    mesh.add(beam, halo, ring);
    scene.add(mesh);
    return {mesh, beam, halo, ring, nose: 0};
  }

  // 被撞开的车只保留车身和落地投影，各自淡出，不改变普通车流的灯光或共享材质。
  function createStruckModel() {
    const mesh=new T.Mesh(sedans[0],fleetMaterial.clone());
    mesh.material.transparent=true;
    const shadow=shadowTemplate.clone();
    shadow.material=shadowTemplate.material.clone();
    scene.add(mesh,shadow);
    return {mesh,shadow};
  }
  const struckPool:ReturnType<typeof createStruckModel>[]=[];
  function updateTraffic(traffic: readonly TrafficCar[],golden:boolean,struck:readonly StruckSedan[]) {
    // 车流会按纵向位置重排，同一池槽下一帧可能对应另一辆车，车型和灯的位置都要重新匹配。
    traffic.forEach((car,i)=>{
      const geometry = car.kind === 'sedan' ? sedans[car.style] : utility[car.kind];
      const model = pool[i] ??= createTrafficModel(geometry);
      const {mesh, beam, halo, ring} = model;
      ring.visible=golden && !car.passed && !car.yielded && car.z<0;
      if(ring.visible)ring.scale.set(car.halfWidth+.28,1,car.halfLength+.4);
      mesh.visible = true;
      mesh.geometry = geometry;
      mesh.position.set(car.x,0,car.z);
      mesh.rotation.y=car.shift?-.16*Math.sign(car.shift.to-car.lane)*Math.sin(Math.PI*car.shift.elapsed/shiftTime):0;
      const sedan = car.kind === 'sedan';
      model.nose = sedan ? 2.08 : car.halfLength;
      beam.position.y = .023;
      halo.position.set(0,sedan?.66:car.kind==='carrier'?.40:.73,sedan?2.12:car.halfLength+.13);
      halo.scale.set(sedan?2.44:3.60,.77,1);
    });
    for(let i=traffic.length;i<pool.length;i++)pool[i].mesh.visible=false;
    struck.forEach((car,i)=>{
      const {mesh,shadow}=struckPool[i] ??= createStruckModel();
      mesh.visible=shadow.visible=true;
      mesh.geometry=sedans[car.style];
      const alpha=T.MathUtils.smoothstep(struckLifetime-car.time,0,.4);
      mesh.material.opacity=alpha;
      shadow.position.set(car.x,.03,car.z);
      shadow.rotation.set(-Math.PI/2,car.yaw,0,'YXZ');
      shadow.scale.set(3,5.3,1);
      shadow.material.opacity=.54*alpha/(1+car.lift);
      const size=playerBodies.sedan.wreckSize;
      mesh.rotation.set(car.pitch,car.yaw,car.roll,'YXZ');
      mesh.position.set(0,-size[1],0).applyQuaternion(mesh.quaternion);
      mesh.position.x+=car.x;
      mesh.position.y+=car.lift+wreckGroundHeight(wreckAxes(car),size);
      mesh.position.z+=car.z;
    });
    for(let i=struck.length;i<struckPool.length;i++)struckPool[i].mesh.visible=struckPool[i].shadow.visible=false;
  }

  function updateBeams(fogLights: number) {
    for (const {mesh, beam, nose} of pool) {
      if (!mesh.visible) continue;
      beam.scale.set(1+.34*fogLights, 1, 1-.51*fogLights);
      beam.position.z = -nose-6.5*beam.scale.z;
    }
  }

  function displayModel(kind: GarageKind) {
    const playable = isPlayable(kind);
    hero.visible = playable;
    preview.visible = !playable;
    if (!playable) {
      preview.geometry = utility[kind];
      for (const lamp of previewLamps) lamp.position.z = -trafficBodies[kind].halfLength - .045;
    }
    for (const asset of players.values()) asset.model.visible = asset.kind === kind;
    return playable ? players.get(kind) : undefined;
  }

  const warmBeam = new T.Color(0xffe6b5), fogBeam = new T.Color(0xffc369);
  function updateVehicleLights(lowBeam: number, fogLights: number, power: number, previewReach?: number) {
    for (const {frontLens, rearLens, frontFogLens, rearFogLens} of lensSets) {
      frontLens.emissiveIntensity = lowBeam * 2;
      rearLens.emissiveIntensity = Math.max(lowBeam, fogLights) * 1.85;
      frontFogLens.emissiveIntensity = fogLights * 2.6;
      rearFogLens.emissiveIntensity = fogLights * 3.2;
    }
    for (const {lamp, mountHeight} of headlights) {
      lamp.color.copy(warmBeam).lerp(fogBeam, fogLights);
      lamp.position.y = mountHeight - .21 * fogLights;
      // 展台按灯位前方的米数落光，避免光斑落在镜头外；公路则沿用远处的照射目标。
      lamp.target.position.z = previewReach === undefined ? -20 + 10 * fogLights : lamp.position.z - previewReach;
      lamp.distance = 58 - 34 * fogLights;
      lamp.angle = .30 + .21 * fogLights;
      lamp.intensity = Math.max(lowBeam * 45 * (1 - .58 * fogLights), fogLights * 22) * power;
    }
    beamPaint.color.copy(warmBeam).lerp(fogBeam, fogLights);
  }
  return {hero, preview, updateVehicleLights, updateBeams, beamMap, beamPaint, haloPaint, players, addPlayer,
    fleet, beamShape, haloShape, displayModel, updateTraffic};
}
