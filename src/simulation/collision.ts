import {deckHeight, type Impact, type TrafficCar} from './vehicles.ts';

// 各车型由若干碰撞盒近似，每项依次为局部 z 中心、半长、底部高度和顶部高度（米）。
export const wreckObstacles = {
  sedan:[[0,2.05,.20,.89],[.08,.94,.89,1.39]],
  ambulance:[[-1.91,.95,.22,2.07],[.46,2.40,.30,2.74]],
  truck:[[-2.59,.96,.22,2.08],[.91,2.66,.29,3.14]],
  carrier:[[-2.84,.96,.21,2.18],[-1.15,.74,.32,deckHeight(-1.69)],[.10,.53,.32,deckHeight(-.43)],
    [1.15,.53,.25,deckHeight(.62)],[2.20,.53,.18,deckHeight(1.67)],[3.27,.55,.17,deckHeight(2.72)]]
};
const worldAxes=[[1,0,0],[0,1,0],[0,0,1]];
const dot3=(a: number[],b: number[])=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function wreckAxes(s: Impact){
  // Same YXZ rotation order as the rendered chassis.
  const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
  const cr=Math.cos(s.roll),sr=Math.sin(s.roll);
  return [[cy*cr+sy*sp*sr,cp*sr,-sy*cr+cy*sp*sr],
    [-cy*sr+sy*sp*cr,cp*cr,sy*sr+cy*sp*cr],[sy*cp,-sp,cy*cp]];
}
export function wreckGroundHeight(axes: number[][], wreckSize: readonly number[]){
  return wreckSize.reduce((height,r,i)=>height+r*Math.abs(axes[i][1]),0);
}
export function wreckContact(s: Impact,axes: number[][],car: TrafficCar,part: number[], wreckSize: readonly number[]){
  const [z,halfLength,base,top]=part, height=(top-base)/2;
  const delta=[s.x-car.x,s.lift+wreckGroundHeight(axes,wreckSize)-(base+height),s.z-car.z-z];
  let depth=Infinity, normal: number[] = [];
  function overlaps(axis: number[]){
    const len=Math.hypot(...axis);
    if(len<.00001)return true;
    const distance=dot3(delta,axis);
    const shellWidth=car.kind==='sedan'?1.00:1.12;
    const npcRadius=shellWidth*Math.abs(axis[0])+height*Math.abs(axis[1])+halfLength*Math.abs(axis[2]);
    const radius=wreckSize.reduce((v,r,i)=>v+r*Math.abs(dot3(axes[i],axis)),npcRadius);
    const overlap=(radius-Math.abs(distance))/len;
    if(overlap<=0)return false;
    // 若沿此轴分离会把残车压进路面，改用其他可行的分离轴。
    const sign=distance<0?-1:1;
    if(overlap<depth && !(sign*axis[1]/len<-.7 && s.lift<overlap)){
      depth=overlap;normal=axis.map(v=>v*sign/len);
    }
    return true;
  }
  // 分离轴定理需检查两个盒子的面法线和棱的叉积。任一轴上投影分离即可排除接触。
  for(const axis of [...worldAxes,...axes])if(!overlaps(axis))return null;
  for(const [x,y,z] of axes){
    if(!overlaps([0,z,-y])||!overlaps([-z,0,x])||!overlaps([y,-x,0]))return null;
  }
  return {depth,normal};
}
