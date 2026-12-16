import * as T from 'three';
import type {Impact,StruckSedan} from '../simulation/vehicles';
import {createCanvas, getTextureContext} from './canvas';

export function createImpactEffects(scene: T.Scene, rocks: T.BufferGeometry, box: T.BoxGeometry, rand: () => number) {
  const dummy = new T.Object3D();
  // All effects share three instanced batches. Their origin stays at the contact point.
  const burst=new T.Group();
  const tint=new T.Color();
  const glowCanvas=createCanvas();
  glowCanvas.width=glowCanvas.height=64;
  const ctx=getTextureContext(glowCanvas);
  const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'rgba(255,248,196,1)');
  gradient.addColorStop(.22,'rgba(255,205,80,.92)');
  gradient.addColorStop(.52,'rgba(255,108,25,.42)');
  gradient.addColorStop(1,'rgba(255,82,12,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glowCanvas),
    transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  burst.add(glow);
  function effectBatch(geometry: T.BufferGeometry, material: T.Material, count: number) {
    const m=new T.InstancedMesh(geometry,material,count);
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    burst.add(m);return m;
  }
  const flame=effectBatch(rocks,new T.MeshBasicMaterial(),16);
  function makeSmokePuff() {
    const geometry=new T.IcosahedronGeometry(1,5);
    const positions=geometry.getAttribute('position'), normals=geometry.getAttribute('normal');
    const colors=[], direction=new T.Vector3(), gradient=new T.Vector3(), normal=new T.Vector3();
    // Sample in 3D so duplicated vertices on the icosahedron share a seamless surface.
    const waves=[[3.8,1.4,-2.6,.3,.095],[-2.3,4.1,2.7,1.7,.085],[2.9,-3.2,4.8,2.1,.065]];
    for(let i=0;i<positions.count;i++){
      direction.fromBufferAttribute(positions,i).normalize();
      let radius=1;
      gradient.set(0,0,0);
      for(const [kx,ky,kz,phase,strength] of waves){
        const angle=kx*direction.x+ky*direction.y+kz*direction.z+phase;
        radius+=strength*Math.sin(angle);
        const slope=strength*Math.cos(angle);
        gradient.x+=kx*slope;gradient.y+=ky*slope;gradient.z+=kz*slope;
      }
      positions.setXYZ(i,direction.x*radius,direction.y*radius,direction.z*radius);
      normal.copy(direction).multiplyScalar(radius+direction.dot(gradient)).sub(gradient).normalize();
      normals.setXYZ(i,normal.x,normal.y,normal.z);
      const shade=.90+.42*(radius-1);
      colors.push(shade,shade,shade);
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    return geometry;
  }
  const smoke=effectBatch(makeSmokePuff(),new T.MeshLambertMaterial({vertexColors:true}),13);
  const shards=effectBatch(box,new T.MeshBasicMaterial(),32);
  const emberColors=[0xffd767,0xff9a39,0xffedb6,0xc89050,0x373b40];
  const fireHot=new T.Color(0xfff2a4),fireCool=new T.Color(0xf24c13);
  const soot=new T.Color(0x484448),ash=new T.Color(0xa99c91);
  function scatter(batch: T.InstancedMesh) {
    return Array.from({length:batch.count},()=>{
      const angle=rand()*Math.PI*2;
      return {dx:Math.cos(angle),dz:Math.sin(angle),r:rand(),q:rand(),turn:rand()*6.28};
    });
  }
  const flames=scatter(flame),puffs=scatter(smoke),fragments=scatter(shards);
  function updateBurst(hit: Impact | StruckSedan | null) {
    if (!hit) {
      burst.visible = false;
      return;
    }
    const struck='strength' in hit;
    const t=struck ? hit.time*2 : hit.time-hit.lastHit;
    burst.visible=t<(struck?1.4:2.5);
    if(!burst.visible)return;
    flame.visible=smoke.visible=!struck;
    burst.position.set(hit.hitX,.60,hit.hitZ);
    glow.position.set(0,.5+t,1.2);
    glow.scale.setScalar(4.3+4*t);
    glow.material.opacity=Math.max(0,1-t/.55)*(struck?hit.strength:1);
    function write(batch: T.InstancedMesh, i: number, x: number, y: number, z: number,
      w: number, h: number, d: number, rotation: number, color: T.Color){
      dummy.position.set(x,y,z);dummy.rotation.set(rotation*.6,rotation,rotation*.8);
      dummy.scale.set(w,h,d);dummy.updateMatrix();
      batch.setMatrixAt(i,dummy.matrix);batch.setColorAt(i,color);
    }
    if(!struck)flames.forEach((p,i)=>{
      const life=.28+p.q*.42, age=Math.min(1,t/life);
      const radius=(.44+p.r*.65)*(1+.8*age)*(1-age*age);
      const travel=(.14+age*1.75)*p.r;
      write(flame,i,p.dx*travel,.12+age*(1.2+p.q),p.dz*travel,radius,radius*1.12,radius,p.turn,
        tint.copy(fireHot).lerp(fireCool,Math.min(1,age*.78+p.q*.48)));
    });
    if(!struck)puffs.forEach((p,i)=>{
      const age=Math.max(0,Math.min(1,(t-.09-p.q*.20)/(1.5+p.r*.65)));
      const size=(1+p.q*.7)*Math.pow(Math.sin(Math.PI*age),.7);
      const spread=.45+2.2*age;
      write(smoke,i,p.dx*spread*p.r,.4+age*(3+p.q),p.dz*spread,size,size*.92,size,
        p.turn+age*.6,tint.copy(soot).lerp(ash,age));
    });
    fragments.forEach((p,i)=>{
      const life=.65+p.q*.75, age=Math.min(1,t/life);
      const travel=(2.6+5*p.r)*t;
      const y=Math.max(-.55,(3+p.q*5)*t-7.5*t*t);
      const size=(.038+p.r*.07)*(1-age*age)*(struck ? .45+hit.strength : 1);
      write(shards,i,p.dx*travel,y,p.dz*travel,size,size*(i%4===0?2:5),size,p.turn+t*7,
        tint.setHex(emberColors[i%emberColors.length]));
    });
    for(const m of [flame,smoke,shards]){
      if(!m.visible)continue;
      m.instanceMatrix.needsUpdate=true;
      if (m.instanceColor) m.instanceColor.needsUpdate=true;
    }
  }
  scene.add(burst);
  return updateBurst;
}
