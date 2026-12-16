import {deckHeight, type Impact, type TrafficCar, type StruckSedan, type WreckMotion} from './vehicles.ts';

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
export function wreckAxes(s: WreckMotion){
  // Same YXZ rotation order as the rendered chassis.
  const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
  const cr=Math.cos(s.roll),sr=Math.sin(s.roll);
  return [[cy*cr+sy*sp*sr,cp*sr,-sy*cr+cy*sp*sr],
    [-cy*sr+sy*sp*cr,cp*cr,sy*sr+cy*sp*cr],[sy*cp,-sp,cy*cp]];
}
export function wreckGroundHeight(axes: number[][], wreckSize: readonly number[]){
  return wreckSize.reduce((height,r,i)=>height+r*Math.abs(axes[i][1]),0);
}

// 被货车顶开的轿车脱离车流，保留自身速度。正中碰撞优先向空车道偏转。
export function strikeSedan(car:TrafficCar,traffic:TrafficCar[],x:number,speed:number):StruckSedan {
  const closing=speed-car.speed;
  const strength=Math.min(1,Math.max(0,(closing-3)/20));
  const offset=car.x-x;
  let side=Math.sign(offset) || Math.sign(car.x) || (car.id%2?1:-1);
  if(car.lane===1 && Math.abs(offset)<.5 && traffic.some(other=>
    other.lane===1+side && Math.abs(other.z-car.z)<9))side=-side;
  const up=9*Math.sqrt(strength);
  return {
    style:car.style,strength,time:0,x:car.x,z:car.z,lift:0,up,grounded:up===0,
    hitX:x+offset*.56,hitZ:car.z+car.halfLength,
    forward:speed+closing*.13,vx:side*(5+strength*3),
    yaw:0,roll:0,pitch:0,spin:-side*strength*6.4,twist:side*(1.1+Math.abs(offset)*.8),
  };
}

// 翻滚、回弹和触地阻尼共用同一套积分。玩家翻车时路面冻结，行驶中则扣除镜头前进量。
export function advanceWreck(s:Impact|StruckSedan,dt:number,frameSpeed:number) {
  const sedan='strength' in s;
  s.time+=dt;
  s.x+=s.vx*dt;
  s.z+=(frameSpeed-s.forward)*dt;
  if(sedan)s.hitZ+=(frameSpeed-s.forward)*dt;
  if(Math.abs(s.x)>5.05) {
    const wall=Math.sign(s.x);
    s.x=wall*5.05;
    if(wall*s.vx>0)s.vx*=sedan ? -.08 : -.30;
  }
  if(!s.grounded || s.lift>.001) {
    s.grounded=false;
    s.up-=16*dt;
    s.lift+=s.up*dt;
    if(s.lift<=0 && s.up<0) {
      s.lift=0;
      s.up*=-.29;
      s.spin*=.62;
      if(s.up<1){s.up=0;s.grounded=true;}
    }
  }
  s.roll+=s.spin*dt;
  s.yaw+=s.twist*dt;
  s.pitch=(sedan ? -.56*s.strength : .21)*Math.sin(3.8*s.time)*Math.exp(-1.6*s.time);
  if(s.grounded) {
    const rest=Math.round(s.roll/(Math.PI/2))*Math.PI/2;
    s.roll+=(rest-s.roll)*(1-Math.exp(-8*dt));
  }
  const friction=Math.exp(-(s.grounded?3.8:.72)*dt);
  s.vx*=sedan ? Math.exp(-(s.grounded?1.3:.32)*dt) : friction;
  s.forward*=sedan ? Math.exp(-(s.grounded && s.time>.5 ? 1.65 : .34)*dt) : friction;
  s.twist*=friction;
  s.spin*=Math.exp(-(s.grounded?6:.33)*dt);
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
