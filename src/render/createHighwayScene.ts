import * as T from 'three';
import {wreckAxes, wreckGroundHeight} from '../simulation/collision';
import {createAtmosphere} from './atmosphere';
import {createCoast} from './coast';
import {createRoadScenery} from './roadScenery';
import {createImpactEffects} from './impactEffects';
import {createVehicles} from './vehicles';
import {createShapes} from './shapes';
import {createGarageStage} from './garageStage';
import {createRelayGate} from './relayGate';
import {createRecordSign} from './recordSign';
import type {HighwayRun} from '../simulation/HighwayRun';
import type {CoastalWeather} from '../simulation/CoastalWeather';
import {playerBodies, trafficBodies, type GarageKind, type PlayableKind} from '../simulation/vehicles';
import {isPlayable} from '../assets/vehicles/catalog';
import type {PlayerAsset} from './playerAsset';

// 低机位下用一张软边投影把轮胎贴住路面，首页不必开启实时阴影。
function createMenuShadow() {
  const pixels=new Uint8Array(64*64*4);
  for(let y=0;y<64;y++) for(let x=0;x<64;x++) {
    const r=(((x-31.5)/32)**4+((y-31.5)/32)**4)**.25;
    pixels[(y*64+x)*4+3]=Math.round(194*(1-T.MathUtils.smoothstep(r,.56,1)));
  }
  const map=new T.DataTexture(pixels,64,64);
  map.magFilter=map.minFilter=T.LinearFilter;
  map.needsUpdate=true;
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,
  }));
  shadow.rotation.x=-Math.PI/2;
  shadow.position.set(-.08,.022,.1);
  return shadow;
}

export function createHighwayScene(canvas: HTMLCanvasElement, overlay: import("../platform/Overlay").Overlay, player: PlayerAsset) {
  // 微信的上屏 Canvas 没有 DOM 事件接口，Three 通过这两个方法订阅上下文事件。
  canvas.addEventListener ??= () => {};
  canvas.removeEventListener ??= () => {};
  const options = {antialias:true, alpha:false, stencil:true};
  // r160 根据 WebGL2 构造器识别接口；部分微信引擎只暴露 WebGL1 和实例化扩展。
  const gl2 = typeof WebGL2RenderingContext !== 'undefined' && canvas.getContext('webgl2', options);
  const context = (gl2 || canvas.getContext('webgl', options)) as WebGLRenderingContext | null;
  if (!context) throw new Error('设备无法初始化 WebGL');
  const renderer = new T.WebGLRenderer({canvas, context, ...options});
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(56, 1, .1, 370);
  const previewPoint=new T.Vector3();
  const ambient=new T.HemisphereLight(0xfff2d5, 0x9a8188, 2.2);
  scene.add(ambient);
  const sun = new T.DirectionalLight(0xffdeb0, 2.15);
  sun.position.set(-32, 44, -46);
  scene.add(sun);
  let seed = 4617;
  function rand() {seed = (Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const shapes = createShapes();
  const coast = createCoast(scene, shapes, rand);
  const scenery=createRoadScenery(scene,shapes.box);
  const menuShadow=createMenuShadow();
  const vehicles = createVehicles(scene, shapes, player,menuShadow);
  scene.add(menuShadow);
  const {hero} = vehicles;
  let stage: ReturnType<typeof createGarageStage> | undefined;
  const updateBurst = createImpactEffects(scene, coast.rocks, shapes.box, rand);
  const updateGate = createRelayGate(scene);
  const updateRecord=createRecordSign(scene);
  const atmosphere = createAtmosphere({scene, camera, ambient, sun, roadMaterial: coast.roadMaterial, vehicles, rand});
  let width=0,height=0;
  let eventSize:WechatMinigame.OnWindowResizeListenerResult|undefined;
  let nextCheck=0,checksLeft=0;
  function resize(){
    const info=wx.getWindowInfo();
    const w=eventSize?.windowWidth ?? info.windowWidth, h=eventSize?.windowHeight ?? info.windowHeight;
    if (!(w>0 && h>0)) return;
    if(w===info.windowWidth && h===info.windowHeight)eventSize=undefined;
    const dpr=Math.min(info.pixelRatio||1,1.65);
    if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
    if(w!==width || h!==height) {
      width=w;height=h;
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    overlay.resize(w,h,dpr,info.safeArea);
  }
  function refreshLayout(size?:WechatMinigame.OnWindowResizeListenerResult){
    eventSize=size && size.windowWidth>0 && size.windowHeight>0 ? size : undefined;
    resize();
    // 窗口、安全区和胶囊不一定在同一帧转为横屏，且后两者更新不一定再发 resize。
    checksLeft=4;
    nextCheck=Date.now()+80;
  }
  const onShow=()=>refreshLayout();
  wx.onWindowResize(refreshLayout);
  wx.onShow(onShow);
  refreshLayout();

  function draw(run: HighwayRun, offset: number, menu: boolean, dt: number,
    weather: CoastalWeather, garageModel: GarageKind | null, garageAngle: number, garageLights: boolean, liftDepth: number,
    showResult: boolean, reviveOpacity: number, paintColor: string | null) {
    if(checksLeft && Date.now()>=nextCheck) {
      resize();
      checksLeft--;
      nextCheck=Date.now()+200*(4-checksLeft);
    }
    const visiblePlayer = vehicles.displayModel(garageModel ?? run.playerModel);
    visiblePlayer?.setReviveOpacity(reviveOpacity);
    visiblePlayer?.setPaint(paintColor);
    const usingSkill=!garageModel && !menu && !run.crashed && !showResult && run.skill.active>0;
    const boost=usingSkill && run.playerModel==='nitro';
    visiblePlayer?.showSkill(usingSkill,run.skill.elapsed);
    if (garageModel) {
      stage ??= createGarageStage(renderer, vehicles.beamMap);
      if (hero.parent !== stage.vehicleMount) {
        stage.vehicleMount.add(hero, vehicles.preview);
        renderer.shadowMap.enabled = true;
      }
      const body = isPlayable(garageModel) ? playerBodies[garageModel] : trafficBodies[garageModel];
      hero.position.set(0, visiblePlayer ? playerBodies[visiblePlayer.kind].wreckSize[1] : 0, 0);
      hero.rotation.set(0,0,0);
      visiblePlayer?.setWheelTravel(0);
      visiblePlayer?.suspension.rotation.set(0,0,0);
      vehicles.updateVehicleLights(garageLights ? 1 : 0, 0, 1, 1.8);
      stage.draw(renderer, camera.aspect, overlay.garageFrame(), body.halfLength, body.halfWidth, garageAngle, garageLights, liftDepth);
      overlay.draw(renderer);
      return;
    }
    if (hero.parent !== scene) {
      scene.add(hero, vehicles.preview);
      renderer.shadowMap.enabled = false;
    }
    const road=menu?null:weather.road;
    coast.scroll(offset,road);
    scenery(offset,weather.elapsed,road);
    const size = playerBodies[visiblePlayer?.kind ?? run.playerModel].wreckSize;
    const hit=run.impact;
    // 碰撞后公路里程冻结，车身在世界 −Z 方向还会继续滑行。
    visiblePlayer?.setWheelTravel(offset - (hit?.z ?? 0));
    visiblePlayer?.suspension.rotation.set(run.bodyPitch, 0, hit ? 0 : -run.vx*.009);
    if(hit){
      hero.position.set(hit.x,hit.lift+wreckGroundHeight(wreckAxes(hit),size),hit.z);
      hero.rotation.set(hit.pitch,hit.yaw,hit.roll);
    }else{
      hero.position.set(run.x,size[1]+(run.jump?.height ?? 0),0);
      hero.rotation.set(run.jump?.pitch ?? 0,-run.vx*.021,run.jump?.roll ?? run.landingRoll);
    }
    const struck=run.struckSedans[run.struckSedans.length-1];
    updateBurst(hit ?? struck ?? null);
    updateGate(hit || showResult || menu ? null : run.relay,run.distance);
    updateRecord(run,!!hit || showResult || menu);
    vehicles.updateTraffic(run.traffic,!menu && !hit && !showResult && run.progress.goldenLeft>0,run.struckSedans);
    const portrait=camera.aspect<.85;
    // 横屏菜单用更低、更近的后侧机位，把车辆留在模式卡和出发按钮之间。
    const menuHero=menu && camera.aspect>=1;
    menuShadow.visible=menuHero;
    if(menuHero) menuShadow.scale.set(size[0]*3.1,size[2]*2.8,1);
    const tall=run.playerModel==='truck'?1:run.playerModel==='ambulance'?.78:0;
    const menuDistance=6.1+Math.max(0,1.85-camera.aspect)*3.5+tall*3.8;
    const targetX=hit?hit.x*.72:run.x*.32;
    camera.position.x=menuHero?-3.35:T.MathUtils.damp(camera.position.x,targetX,5,dt);
    const followZ=hit?hit.z*.72:0;
    const jumpFollow=(run.jump?.height ?? 0)*.60;
    const targetFov=56-5*run.bulletTime+(boost?10:0);
    if (targetFov!==camera.fov) {
      camera.fov=T.MathUtils.damp(camera.fov,targetFov,12,dt);
      if(Math.abs(camera.fov-targetFov)<.01)camera.fov=targetFov;
      camera.updateProjectionMatrix();
    }
    camera.position.y=(menuHero?2.05+tall*1.72:(portrait?6.6:4.7)+tall*3.15)+(hit?.lift||0)*.25+jumpFollow;
    camera.position.z=(menuHero?menuDistance:(portrait?12.7:9.6)+tall*4.5)+followZ;
    camera.lookAt(hit?hit.x*.76:menuHero?-.8:run.x*.25,(menuHero?-.68:portrait?.60:1.05)+jumpFollow,-11+followZ);
    if(!hit && struck && struck.time<.32 && !menu && !showResult) {
      const kick=struck.strength*(1-struck.time/.32)**2;
      camera.rotateX(.035*kick*Math.cos(struck.time*48));
      camera.rotateZ(.018*kick*Math.sign(struck.vx)*Math.sin(struck.time*36));
    }
    if (showResult) {
      // 结算窗比驾驶视野窄，按停稳后车身的世界坐标取景；残车可能已滑离 z=0 很远。
      const {x, y, z} = hero.position;
      const range = Math.max(1, 1.25 / camera.aspect)*(1+tall*.57);
      camera.position.set(x - 2.7 * range, y + 1.8 * range, z + 5.8 * range);
      camera.lookAt(x, y + .25, z - .6);
    }
    atmosphere(weather,run);
    // 天气先刷新行车灯的基础亮度，再只点亮当前玩家车的制动灯，避免车流跟着亮灯。
    if (visiblePlayer && run.braking) visiblePlayer.lenses.rearLens.emissiveIntensity += 8;
    const preview=overlay.paused;
    if (preview) {
      // 暂停页与设置页共用取景框，避开左侧选项和右下角按钮，保留驾驶镜头的跟随位置。
      camera.updateMatrixWorld();
      const p=previewPoint.copy(hero.position).project(camera);
      camera.setViewOffset(width,height,(p.x*.5-.23)*width,(-p.y*.5-.08)*height,width,height);
    }
    renderer.render(scene,camera);
    if (preview) camera.clearViewOffset();
    overlay.draw(renderer,run);
  }

  function dispose() {
    overlay.unbind();
    wx.offWindowResize(refreshLayout);
    wx.offShow(onShow);
    if (hero.parent !== scene) scene.add(hero, vehicles.preview);
    stage?.dispose();
    // 车辆模型会切换几何体，场景遍历只能找到当前挂载的资源。先纳入全部车型，再去重释放。
    const geometries = new Set<T.BufferGeometry>([...vehicles.fleet, vehicles.beamShape, vehicles.haloShape]);
    const materials = new Set<T.Material>([...shapes.palette.values(), vehicles.beamPaint, vehicles.haloPaint]);
    scene.traverse(object => {
      if (object instanceof T.Mesh || object instanceof T.LineSegments) geometries.add(object.geometry);
      if (object instanceof T.Mesh || object instanceof T.LineSegments || object instanceof T.Sprite) {
        const paint = object.material;
        for (const mat of Array.isArray(paint) ? paint : [paint]) materials.add(mat);
      }
      if (object instanceof T.InstancedMesh || object instanceof T.Light) object.dispose();
    });
    for (const geometry of geometries) geometry.dispose();
    for (const mat of materials) {
      if ('map' in mat && mat.map instanceof T.Texture) mat.map.dispose();
      mat.dispose();
    }
    renderer.dispose();
  }
  return {draw, dispose, addPlayer: vehicles.addPlayer, hasPlayer: (kind: PlayableKind) => vehicles.players.has(kind)};
}
