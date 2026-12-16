import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {playerModel, vehicleCatalog} from '../assets/vehicles/catalog.ts';
import {playerBodies, type PlayableKind} from '../simulation/vehicles.ts';
import {loadAssetPack} from '../platform/subpackages.ts';

export function disposePlayerModel(model: T.Group) {
  const geometries = new Set<T.BufferGeometry>();
  const materials = new Set<T.Material>();
  model.traverse(node => {
    if (!(node instanceof T.Mesh)) return;
    geometries.add(node.geometry);
    for (const mat of Array.isArray(node.material) ? node.material : [node.material]) materials.add(mat);
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}

export async function loadPlayerAsset(kind: PlayableKind = playerModel) {
  if (kind === 'trail') await loadAssetPack('trail');
  else if(kind!=='sedan') await loadAssetPack('fleet');
  const spec = vehicleCatalog[kind];
  const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
    wx.getFileSystemManager().readFile({filePath: spec.url, success: file => resolve(file.data as ArrayBuffer), fail: reject});
  });
  const {scene: model} = await new GLTFLoader().parseAsync(bytes, '');
  try {
    const materials = new Map<string, T.MeshStandardMaterial>();
    const surfaces = new Set<T.Material>();
    model.traverse(node => {
      if (!(node instanceof T.Mesh)) return;
      for (const mat of Array.isArray(node.material) ? node.material : [node.material]) {
        surfaces.add(mat);
        if (mat instanceof T.MeshStandardMaterial) materials.set(mat.name, mat);
      }
    });
    function material(name: string) {
      const result = materials.get(name);
      if (!result) throw new Error(`车辆模型缺少材质 ${name}`);
      return result;
    }
    const headlights = spec.headlights.map(name => {
      const socket = model.getObjectByName(name);
      if (!socket) throw new Error(`车辆模型缺少灯位 ${name}`);
      return model.worldToLocal(socket.getWorldPosition(new T.Vector3()));
    });
    const bodyPaint = material(spec.paint);
    const factoryColor = bodyPaint.color.clone();
    let currentColor: string | null = null;
    function setPaint(color: string | null) {
      if (color === currentColor) return;
      currentColor = color;
      if (color) bodyPaint.color.set(color);
      else bodyPaint.color.copy(factoryColor);
    }
    // 在拆分轮轴前收集整车材质；透明度相对原值缩放，效果结束后还原玻璃等部件的混合和深度设置。
    const originalSurfaces = Array.from(surfaces, mat => ({
      mat, opacity: mat.opacity, transparent: mat.transparent, depthWrite: mat.depthWrite,
    }));
    let lastOpacity = 1;
    function setReviveOpacity(scale: number) {
      if (scale === lastOpacity) return;
      lastOpacity = scale;
      for (const {mat, opacity, transparent, depthWrite} of originalSurfaces) {
        const blend = scale < 1 || transparent;
        if (mat.transparent !== blend) {
          mat.transparent = blend;
          mat.needsUpdate = true;
        }
        mat.opacity = opacity * scale;
        mat.depthWrite = scale < 1 ? false : depthWrite;
      }
    }
    const lenses = {
      frontLens: material(spec.lenses.frontLens), rearLens: material(spec.lenses.rearLens),
      frontFogLens: material(spec.lenses.frontFogLens), rearFogLens: material(spec.lenses.rearFogLens),
    };
    const beacons=kind==='ambulance'?['AM_Beacon_L','AM_Beacon_R'].map(material):[];
    const exhaust=kind==='nitro'?material('GT_Boost'):null;
    const jets:T.Mesh[]=[];
    if(exhaust) {
      const shape=new T.ConeGeometry(.113,1,8);
      shape.rotateX(Math.PI/2);
      shape.translate(0,0,.5);
      const glow=new T.MeshBasicMaterial({color:0x44ecff,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
      for(const side of ['L','R']) {
        const mount=model.getObjectByName('GT_Socket_Boost_'+side);
        if(!mount)throw new Error('缺少氮气喷口');
        const jet=new T.Mesh(shape,glow);
        jet.visible=false;
        // GLB 空节点可能带有坐标系转换，尾焰始终沿车尾的 +Z 轴。
        jet.position.copy(model.worldToLocal(mount.getWorldPosition(new T.Vector3())));
        model.add(jet);
        jets.push(jet);
      }
    }
    function showSkill(active:boolean,time:number) {
      for(let i=0;i<beacons.length;i++)
        beacons[i].emissiveIntensity=active && Math.floor(time*5)%2===i?9:.16;
      if(exhaust)exhaust.emissiveIntensity=active?6:.1;
      for(const jet of jets) {
        jet.visible=active;
        if(active)jet.scale.z=1.42+.28*Math.sin(42*time);
      }
    }
    const wheelNodes = spec.wheels.nodes.map(name => {
      const pivot = model.getObjectByName(name);
      if (!pivot) throw new Error(`车辆模型缺少轮轴 ${name}`);
      return pivot;
    });
    // 整车原点在地面。车身绕重心俯仰，四个轮轴保留原来的世界姿态，独立于悬挂运动。
    const assembly = new T.Group();
    const suspension = new T.Group();
    suspension.position.y = playerBodies[kind].wreckSize[1];
    assembly.add(suspension);
    suspension.attach(model);
    const wheels = wheelNodes.map(pivot => {
      assembly.attach(pivot);
      return {pivot, rest: pivot.quaternion.clone()};
    });
    function setWheelTravel(metres: number) {
      // 车头朝 −Z，前进时绕局部 X 轴负向滚动。用累计路程求角度，暂停和重开时轮姿自然对应。
      const angle = (-metres / spec.wheels.radius) % (2 * Math.PI);
      for (const {pivot, rest} of wheels) {
        pivot.quaternion.copy(rest);
        pivot.rotateX(angle);
      }
    }
    return {kind, model: assembly, chassis: model, suspension, headlights, setWheelTravel, setReviveOpacity, setPaint, lenses,showSkill};
  } catch (error) {
    disposePlayerModel(model);
    throw error;
  }
}

export type PlayerAsset = Awaited<ReturnType<typeof loadPlayerAsset>>;
