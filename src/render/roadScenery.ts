import * as T from 'three';
import {tileLength as span,roadNames,type RoadId,type RoadPosition} from '../simulation/RoadRoute';

// 每 160 米合批，建筑和自发光灯带各一次绘制。区块只在驶近时可见。
export function createRoadScenery(scene:T.Scene,box:T.BoxGeometry) {
  const solid=new T.MeshLambertMaterial();
  const lit=new T.MeshBasicMaterial();
  const glassLight=new T.MeshBasicMaterial({vertexColors:true});
  const tiles=new Map<RoadId,T.Group[]>();
  const rotors:T.Group[]=[];
  const dummy=new T.Object3D();
  const up=new T.Vector3(0,1,0),axis=new T.Vector3();
  const sides=[-1,1];
  let seed=3645;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  type Block={matrix:T.Matrix4;color:number};
  const surfaces:Block[]=[],lamps:Block[]=[];
  // 窗户固定在楼体上。直接拼成一张带顶点色的网格，避免逐窗提交实例矩阵。
  const positions:number[]=[],colors:number[]=[],indices:number[]=[];
  const tint=new T.Color();
  function windowLight(color:number,x:number,y:number,z:number,w:number,h:number,side=0) {
    const i=positions.length/3,dx=side?0:w/2,dz=side*w/2;
    positions.push(x-dx,y-h/2,-z-dz, x+dx,y-h/2,-z+dz, x+dx,y+h/2,-z+dz, x-dx,y+h/2,-z-dz);
    indices.push(i,i+1,i+2,i,i+2,i+3);
    tint.setHex(color);
    for(let j=0;j<4;j++)colors.push(tint.r,tint.g,tint.b);
  }
  function flushWindows(group:T.Group) {
    if(!indices.length)return;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    group.add(new T.Mesh(geometry,glassLight));
    positions.length=colors.length=indices.length=0;
  }
  function block(color:number,x:number,y:number,z:number,w:number,h:number,d:number,light=false,roll=0) {
    dummy.position.set(x,y,-z);
    dummy.rotation.set(0,0,roll);
    dummy.scale.set(w,h,d);dummy.updateMatrix();
    (light?lamps:surfaces).push({matrix:dummy.matrix.clone(),color});
  }
  function beam(color:number,x:number,y:number,z:number,x2:number,y2:number,z2:number,r:number,light=false) {
    axis.set(x2-x,y2-y,z-z2);
    dummy.position.set((x+x2)/2,(y+y2)/2,-(z+z2)/2);
    dummy.scale.set(r,axis.length(),r);
    dummy.quaternion.setFromUnitVectors(up,axis.normalize());dummy.updateMatrix();
    (light?lamps:surfaces).push({matrix:dummy.matrix.clone(),color});
  }
  function flush(group:T.Group,blocks:Block[],mat:T.Material) {
    if(!blocks.length)return;
    const mesh=new T.InstancedMesh(box,mat,blocks.length);
    const color=new T.Color();
    blocks.forEach(({matrix,color:hex},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.setHex(hex));});
    mesh.computeBoundingSphere();
    group.add(mesh);
    blocks.length=0;
  }
  function streetlight(side:number,z:number,tint:number) {
    const x=side*7;
    block(0x46536b,x,3.82,z,.14,7.7,.15);
    beam(0x46536b,x,7.5,z,x-side*1.9,8.2,z,.16);
    block(tint,x-side*2.45,8.2,z,1.5,.12,.38,true);
    block(tint,x,1.16,z,.18,.72,.18,true);
  }
  function tunnel(first:boolean,last:boolean) {
    // 保持拱顶净空，容纳最高跳跃及跟车相机。
    block(0x24303f,0,10.6,80,8.6,1,160);
    for(const s of sides) {
      block(0x52677a,s*7.9,3.2,80,1,6.8,160);
      block(0x38485c,s*5.96,8.27,80,.85,5.7,160,false,s*Math.PI/4);
      block(0x122839,s*7.33,1.45,80,.22,2.8,160);
      block(0x17d5df,s*7.19,2.8,80,.08,.14,160,true);
      block(0xe68c31,s*7.19,.94,80,.08,.11,160,true);
      for(let z=0;z<span;z+=8) {
        block(0x1a2531,s*7.3,4.64,z,.23,3.32,.18);
        block(0x233340,s*3.35,9.95,z+4,.84,.4,8);
        block(0xfff1ba,s*3.35,9.7,z+4,.55,.12,6.6,true);
        block(0x9ddfff,s*7.23,5.75,z+4,.18,.24,4.8,true);
        block(0xffb24a,s*6.16,.68,z,.13,.18,.58,true);
        if(z%32===0) {
          block(0x263443,s*7.24,4.16,z+4,.23,1.92,4.6);
          for(const dir of [-1,1])for(const dz of [3,4.6])
            beam(0x5cffe5,s*7.08,4.16+dir*.57,z+dz,s*7.08,4.16,z+dz+1,.18,true);
        }
      }
    }
    for(const z of [0,span]) {
      if(z===0?!first:!last)continue;
      block(0x43546a,0,12,z,27,3.6,4);
      block(0x1e2f40,0,11,z-2,21,1.6,.4);
      block(0xffc05c,0,13.5,z-2,26,.22,.3,true);
      for(const s of sides) {
        block(0x71818c,s*10.7,5,z,6.4,10.5,4);
        block(0x213443,s*8.4,4.9,z-2,1.64,9.8,.42);
        for(let i=0;i<8;i++)block(0xffb140,s*8.4,.8+i*1.16,z-2.25,1.45,.42,.14,true,-s*.45);
      }
      for(const x of [-3.6,0,3.6])for(const s of sides)
        beam(0x4fffc2,x,10.64,z-2.27,x+s*.5,11.18,z-2.27,.2,true);
    }
  }
  function bridge() {
    const red=0xdc492d;
    for(const s of sides) {
      const x=s*8;
      block(red,x,15,80,1.65,31,2.2);
      block(0x7b3034,x,1,80,2.4,3.5,3.2);
      block(0xff6039,x,30.8,80,.55,.42,.55,true);
      block(0xb8372b,x,1,80,.46,1.6,160);
      for(const y of [15,22]) {
        beam(red,x,y,80,-x,y+6,80,.65);
        block(0xffbd6a,x-s*.86,y+2.7,80,.15,4,.23,true);
      }
      const cable=(z:number)=>4.6+24.7*(1-Math.cos(Math.PI*z/80))*.5;
      for(let z=0;z<span;z+=8) {
        beam(red,x,cable(z),z,x,cable(z+8),z+8,.36);
        block(0xe7c3a2,x,(cable(z)+1)/2,z,.095,cable(z)-1,.095);
        block(0xffcb76,s*6.25,.96,z,.18,.3,.25,true);
      }
      for(let z=20;z<span;z+=40)streetlight(s,z,0xffdf94);
    }
    for(const y of [14.5,21.5,28.5])block(red,0,y,80,16,1.15,1.65);
    block(0xffd684,0,14.45,79.13,14,.15,.09,true);
  }
  function city(neon:boolean) {
    const colors=neon?[0x32e9ff,0xf948b8,0xa57aff,0x5affbb]:[0xffd599,0x94dfff,0xffab65,0xb2e5ec];
    for(const s of sides) {
      const accent=neon?(s<0?0x16eaff:0xff3799):0xffb156;
      // 高架两侧的平行匝道、桥墩和隔音屏。
      block(0x38455c,s*14,2,80,7,1,160);
      block(0x445466,s*6.94,.76,80,.55,1.6,160);
      block(accent,s*6.62,1.48,80,.1,neon?.19:.065,160,true);
      for(let z=0;z<span;z+=20) {
        block(0x293749,s*14,1,z,1.6,2.5,2.4);
        block(0x25314a,s*14,3,z,7,.42,20);
        block(accent,s*10.54,2.62,z,.12,.14,17,true);
        const tint=colors[Math.floor(random()*colors.length)];
        const height=8+Math.floor(random()*17)*2;
        const x=s*(24+random()*6);
        const paint=neon?0x23304d:0x44536b;
        block(paint,x,height/2,z+10,12,height,16);
        block(0x1a2840,x,height+1,z+10,8,2,10);
        block(0x30394c,s*43,height*.78,z+5,13,height*1.56,18);
        block(0xed6847,s*43,height*1.56,z+5,.55,.54,.55,true);
        const glass=neon?0x222344:0x30394e;
        for(let y=5;y<height;y+=3) {
          if(random()>.22) {
            if(neon)windowLight(tint,x-s*6.05,y,z+10,12,.55,s);
            else for(const dz of [4,7,10,13,16])
              windowLight(random()<.55?tint:glass,x-s*6.05,y,z+dz,2.3,1.3,s);
          }
          for(const dx of [-3,0,3])if(random()>.3)
            windowLight(tint,x+dx,y,z+1.94,2,.9);
        }
        if(neon) {
          block(tint,x-s*5.6,height*.5,z+1.9,.44,height,.32,true);
          block(tint,x,height-.75,z+1.9,12,.45,.32,true);
        }
        if(z%40===0)streetlight(s,z+9,neon?accent:0xffe7ae);
      }
    }
    if(neon)for(let z=8;z<span;z+=32) {
      for(const s of sides) {
        const color=s===1?0xff42ab:0x34f2ff;
        block(0x27264e,s*8.1,4,z,.65,8,.76);
        block(color,s*7.72,4,z,.16,8,.22,true);
        beam(color,s*7.72,8,z,s*4.5,11,z,.24,true);
        block(color,s*2.85,11,z,3.4,.22,.24,true);
      }
    }
    else {
      block(0x303f56,0,11,80,95,1.4,8);
      block(0x8293a2,0,12,80,95,.85,8);
      block(0xffcd86,0,11.1,75.92,38,.12,.18,true);
      for(const s of sides)block(0x485873,s*9.4,5,80,1.2,11,6);
    }
  }
  function storm(group:T.Group) {
    for(const s of sides) {
      block(0x344c5a,s*7,.64,80,.75,1.4,160);
      for(let z=0;z<span;z+=8) {
        block(0xff9923,s*6.55,1,z,.15,.59,3.6,true);
        block(0x70d4ee,s*6.25,.6,z,.17,.16,.52,true);
        if(z%32===0)streetlight(s,z+3,0xffb336);
      }
      // 海上风机以独立轴心转动，每台只用一个实例网格。
      const x=s*(28+random()*20),z=s>0?35:117;
      block(0x9eb2bb,x,10,z,.9,22,.9);
      block(0xff5728,x,21,z,.5,.43,.5,true);
      const rotor=new T.Group();
      rotor.position.set(x,20,-z+1);
      const blades=new T.InstancedMesh(box,solid,3);
      for(let i=0;i<3;i++) {
        const angle=i*Math.PI*2/3;
        dummy.rotation.set(0,0,angle);dummy.scale.set(.72,13,.32);
        dummy.position.set(-6.5*Math.sin(angle),6.5*Math.cos(angle),0);dummy.updateMatrix();
        blades.setMatrixAt(i,dummy.matrix);
      }
      rotor.add(blades);group.add(rotor);rotors.push(rotor);
    }
  }
  function lighthouse() {
    block(0x584954,34,.24,80,18,1.2,12);
    for(let i=0;i<5;i++)block(i%2?0xcb4735:0xf8efda,34,2+i*2.5,80,4.6-i*.45,2.5,4.6-i*.45);
    block(0x393951,34,13.3,80,4,.55,4);
    block(0xffe3a5,34,14.65,80,2.4,2.2,2.4,true);
    block(0xcc462c,34,16.1,80,3.6,.8,3.6);
    block(0x494255,34,17.5,80,.16,2.5,.16);
  }
  for(const id of Object.keys(roadNames) as RoadId[]) {
    if(id==='coast')continue;
    const groups:T.Group[]=[];
    tiles.set(id,groups);
    for(let i=0;i<(id==='tunnel'?3:4);i++) {
      const group=new T.Group();
      switch(id) {
        case 'tunnel':tunnel(i===0,i===2);break;
        case 'bridge':bridge();break;
        case 'city':case 'neon':city(id==='neon');break;
        case 'storm':storm(group);break;
        case 'dawn':
          if(i===1)lighthouse();
          for(let z=10;z<span;z+=32) {
            block(0xffdf9c,8+random()*24,-.38,z,2+random()*7,.04,.32,true);
            block(0xffab64,7+random()*12,-.38,z+6,3+random()*4,.04,.24,true);
          }
          break;
      }
      flush(group,surfaces,solid);flush(group,lamps,lit);flushWindows(group);
      groups.push(group);scene.add(group);
    }
  }
  // 邻近三段不会同名，可以复用每种场景的一套网格，无需在切段时创建模型。
  return (offset:number,elapsed:number,road:RoadPosition|null)=>{
    for(const groups of tiles.values())for(const group of groups)group.visible=false;
    if(!road)return;
    for(const part of [road.previous,road.section,road.next]) {
      const groups=tiles.get(part.id);
      if(!groups)continue;
      for(let at=part.start;at<part.end;at+=span) {
        const z=offset-at;
        if(z< -246 || z>=span+48)continue;
        const index=part.id==='tunnel' && at+span===part.end?2:(at-part.start)/span;
        groups[index].position.z=z;
        groups[index].visible=true;
      }
    }
    for(const rotor of rotors)if(rotor.parent?.visible)rotor.rotation.z=elapsed*.85+rotor.position.x;
  };
}
