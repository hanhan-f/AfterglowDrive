// Run with Node. No renderer, external textures or WeChat environment required.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Box3, Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

for (const name of ['ambulance','nitro','truck','stunt']) {
  const source = suffix => new URL('../src/art/vehicles/'+name+suffix,import.meta.url);
  const spec = JSON.parse(await readFile(source('.json'),'utf8'));
  const bytes = await readFile(source('.glb'));
  const {scene} = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
  scene.updateMatrixWorld(true);
  const box = new Box3().setFromObject(scene,true);
  const size = box.getSize(new Vector3());
  assert.ok(Math.abs(box.min.y)<.0001);
  [size.z,size.x,size.y].forEach((v,i)=>assert.ok(Math.abs(v-spec.dimensions_LWH[i])<.001));
  const materials = new Set();
  let triangles = 0, primitives = 0;
  scene.traverse(ob=>{
    assert.ok(!ob.isLight && !ob.isCamera && !ob.name.includes('Studio'));
    if (!ob.isMesh) return;
    primitives++;
    const g=ob.geometry;
    triangles+=(g.index?.count ?? g.attributes.position.count)/3;
    assert.ok(g.attributes.position.array.every(Number.isFinite));
    materials.add(ob.material.name);
  });
  assert.equal(triangles,spec.triangles);
  assert.deepEqual([...materials].sort(),spec.materials);
  for(const key of [spec.paint,...Object.values(spec.lenses)])assert.ok(materials.has(key),key);
  assert.equal(spec.headlights.length,2);
  for(const key of spec.sockets){
    const node=scene.getObjectByName(key);
    assert.ok(node,key);
    const pos=node.getWorldPosition(new Vector3());
    if(spec.headlights.includes(key))assert.ok(pos.z<0);
    if(key.includes('Boost'))assert.ok(pos.z>0);
  }
  assert.equal(spec.wheels.nodes.length,name==='truck'?6:4);
  for(const key of spec.wheels.nodes){
    const wheel=scene.getObjectByName(key);
    assert.ok(wheel?.isMesh,key);
    const pos=wheel.getWorldPosition(new Vector3());
    assert.ok(Math.abs(pos.y-spec.wheels.radius)<.0001);
    assert.equal(pos.x<0,key.endsWith('_L'));
    assert.equal(pos.z<0,key.includes('Front'));
    const colors=wheel.geometry.attributes.color;
    assert.ok(wheel.material.vertexColors && new Set(colors.array).size>3);
    const before=new Box3().setFromObject(wheel,true);
    wheel.rotation.x=-Math.PI/2;
    wheel.updateMatrixWorld(true);
    const after=new Box3().setFromObject(wheel,true);
    assert.ok(after.min.distanceTo(before.min)<.001 && after.max.distanceTo(before.max)<.001);
  }
  console.log(name,triangles,'triangles,',primitives,'primitives,',bytes.length,'bytes');
}
