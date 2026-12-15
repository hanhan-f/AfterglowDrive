import * as T from 'three';
import type {Shapes} from './shapes';
import {tileLength,type RoadPosition} from '../simulation/RoadRoute';

export function createCoast(scene: T.Scene, {piece, material, box, cylinder}: Shapes, rand: () => number) {
  const road = 0x414b59, shoulder = 0xbfa381;
  piece(scene,0x528e96,0,-.57,-100,520,.3,430);
  piece(scene,shoulder,0,-.23,-98,18,.44,300);
  piece(scene,road,0,-.065,-98,11.4,.13,300);
  for (const x of [-5.36,5.36]) piece(scene,0xffe3a0,x,.011,-98,.10,.014,300);
  // A folded silhouette creates the distant headlands across the bay.
  function ridge(xStart: number, xEnd: number, z: number, height: number, color: number) {
    const vertices=[];
    let lastX=xStart, lastH=0;
    for(let i=1;i<=26;i++){
      const x=xStart+(xEnd-xStart)*i/26;
      const h=(.38+rand()*.62)*height*Math.sin(Math.PI*i/26);
      vertices.push(lastX,-1,z, x,-1,z, x,h,z, lastX,-1,z, x,h,z, lastX,lastH,z);
      lastX=x;lastH=h;
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({color,side:T.DoubleSide})));
  }
  ridge(-180,-14,-150,33,0x9c858f);ridge(-138,-22,-103,19,0xac8986);
  ridge(24,205,-142,14,0xb49b98);
  const dummy = new T.Object3D();
  const batches = new Map<string, {geo: T.BufferGeometry; color: number; transforms: T.Matrix4[]}>();
  function stamp(geo: T.BufferGeometry, color: number, x: number, y: number, z: number,
    w: number, h: number, d: number, rx=0, ry=0, rz=0) {
    const key=geo.uuid+color;
    let batch = batches.get(key);
    if (!batch) {
      batch = {geo, color, transforms: []};
      batches.set(key, batch);
    }
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();
    batch.transforms.push(dummy.matrix.clone());
  }
  const foliage = [0x245750,0x356951,0x41765b];
  const rocks = new T.IcosahedronGeometry(1,0);
  const leaf = new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0, .55,.19,.13, 1,-.16,0, 0,0,0, 1,-.16,0, .55,.19,-.13,
    0,0,0,.55,.19,-.13,.55,.29,0, 0,0,0,.55,.29,0,.55,.19,.13,
    .55,.19,.13,.55,.29,0,1,-.16,0, .55,.29,0,.55,.19,-.13,1,-.16,0
  ],3));leaf.computeVertexNormals();
  function palm(x: number, z: number, h: number) {
    stamp(cylinder,0x74513b,x,h/2-.1,z,.32,h,.34,0,0,-.065);
    for(let i=0;i<9;i++){
      const angle=i*2*Math.PI/9+rand()*.22;
      stamp(leaf,foliage[i%3],x+h*.032,h-.12,z,2.9+rand()*1.1,2.3,3,0,angle,.07+rand()*.22);
    }
  }
  const loop = 240;
  for(let z=-216;z<24;z+=8){
    for(const x of [-1.8,1.8])stamp(box,0xf5e9ce,x,.015,z,.11,.018,3.8);
    for(const x of [-6.25,6.25]) {
      stamp(box,0xc6bbac,x,.40,z,.13,.8,.14);
      stamp(box,0xd4c6ac,x,.67,z,.15,.17,8);
    }
    for(let k=0;k<3;k++)stamp(box,0x98c2ba,14+rand()*55,-.38,z+rand()*6,1+rand()*5,.03,.10+rand()*.28);
  }
  for(let z=-tileLength+4;z<0;z+=8) {
    const h=3+rand()*5;
    const rockWidth=5+rand()*7;
    stamp(rocks,rand()>.45?0xb07557:0xc88e6c,-8.8-rockWidth-rand()*2,h*.22-1,z,rockWidth,h,6+rand()*5);
    if(rand()<.56)palm(-8-rand()*3,z,3.6+rand()*4);
    if(rand()<.38)palm(8+rand()*.8,z+2,3.5+rand()*3.5);
  }
  const coast = new T.Group();
  const land = new T.Group();
  for (const {geo,color,transforms} of batches.values()) {
    const mat=material(color);
    if(geo===leaf)mat.side=T.DoubleSide;
    const mesh=new T.InstancedMesh(geo,mat,transforms.length);
    transforms.forEach((m,i)=>mesh.setMatrixAt(i,m));
    (geo===box?coast:land).add(mesh);
  }
  const coastNext=coast.clone();scene.add(coast,coastNext);
  const shores=[land,land.clone(),land.clone(),land.clone()];
  scene.add(...shores);
  function scroll(offset: number,road:RoadPosition|null) {
    const phase = (offset % loop + loop) % loop;
    coast.position.z = phase;
    coastNext.position.z = phase - loop;
    // 道路标线和护栏连续滚动，岩壁和棕榈只出现在海岸段。
    const start=Math.floor(offset/tileLength)*tileLength;
    shores.forEach((group,i)=>{
      const at=start+(i-1)*tileLength;
      const part=road && (at<road.section.start?road.previous:at>=road.section.end?road.next:road.section);
      group.visible=!part || part.id==='coast'||part.id==='dawn';
      group.position.z=offset-at;
    });
  }
  return {scroll, roadMaterial: material(road), rocks};
}
