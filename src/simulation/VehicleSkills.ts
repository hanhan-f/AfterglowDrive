import {trafficBodies,type PlayableKind,type TrafficCar} from './vehicles.ts';

export const skills={
  sedan:{name:'均衡操控',detail:'车身轻巧，适合贴车超越'},
  trail:{name:'稳定底盘',detail:'制动更强，落地更易回正'},
  ambulance:{name:'紧急通行',detail:'按警笛让前车避让 5 秒'},
  nitro:{name:'氮气加速',detail:'惊险超车或飞跃蓄能，满格释放'},
  truck:{name:'重型防护',detail:'车头撞开轿车，另挡一次轻微侧擦'},
  stunt:{name:'空中特技',detail:'飞跃更高，横滚落地每圈多 2 币'},
};
export const shiftTime=.95;
const laneX=(lane:number)=>(lane-1)*3.6;
const waves={
  sedan:[],trail:[0,10,20],stunt:[0,10,20],
  ambulance:[2,28],nitro:[1,6,11,16,21,26],truck:[1,9,17,25],
};

export class VehicleSkills {
  active=0;
  cooldown=0;
  charge=0;
  shieldUsed=false;
  protectedCar:number|null=null;
  flash=0;
  elapsed=0;
  uses=0;
  yielded=0;
  trial=false;
  private waves=0;

  activate(kind:PlayableKind) {
    if(this.active || this.cooldown)return false;
    if(kind==='ambulance')this.active=5;
    else if(kind==='nitro' && this.charge===100){this.charge=0;this.active=4;}
    else return false;
    this.uses++;
    return true;
  }
  fill(amount:number) {
    if(!this.active)this.charge=Math.min(100,this.charge+amount);
  }
  advance(dt:number,kind:PlayableKind) {
    this.elapsed+=dt;
    this.flash=Math.max(0,this.flash-dt);
    if(this.active) {
      this.active=this.active<=dt+1e-8?0:this.active-dt;
      if(!this.active && kind==='ambulance')this.cooldown=20;
    } else this.cooldown=this.cooldown<=dt+1e-8?0:this.cooldown-dt;
  }
  // 变道中同时占用原车道和目标车道，其他车辆不可抢同一个空隙。
  moveAside(traffic:TrafficCar[],x:number,speed:number,dt:number) {
    for(const car of traffic) {
      if(this.active && !car.yielded && !car.passed && car.kind!=='carrier' && !car.crashBraking
        && car.z>=-100 && -car.z>car.halfLength+4+Math.max(0,speed-car.speed)*shiftTime
        && Math.abs(car.x-x)<car.halfWidth+1.1) {
        const first=car.x>x?1:car.x<x?-1:car.id%2?1:-1;
        for(const direction of [first,-first]) {
          const to=car.lane+direction;
          if(to<0 || to>2 || Math.abs(laneX(to)-x)<car.halfWidth+1.45)continue;
          const blocked=traffic.some(other=>{
            if(other===car || (other.lane!==to && other.shift?.to!==to))return false;
            const gap=other.z-car.z;
            const closing=Math.max(0,Math.sign(gap)*(other.speed-car.speed));
            return Math.abs(gap)<other.halfLength+car.halfLength+7+closing*(shiftTime+.35);
          });
          if(blocked)continue;
          car.shift={to,elapsed:0};
          car.yielded=true;
          car.closePass=false;
          this.yielded++;
          break;
        }
      }
      if(!car.shift)continue;
      car.shift.elapsed+=dt;
      const u=Math.min(1,car.shift.elapsed/shiftTime);
      car.x=laneX(car.lane)+(car.shift.to-car.lane)*3.6*u*u*(3-2*u);
      if(u>=1){car.lane=car.shift.to;car.shift=undefined;}
    }
  }
  // 按试驾时间排布车流，避免驾驶速度改变演示顺序。
  trialWave(kind:PlayableKind,traffic:TrafficCar[],nextId:number,speed:number) {
    const siren=kind==='ambulance';
    const due=waves[kind];
    if(this.waves>=due.length || this.elapsed<due[this.waves])return nextId;
    const side=this.waves++%2?2:0;
    const add=(lane:number,z:number,model:'sedan'|'carrier'='sedan',cruise=11)=>{
      if(traffic.some(c=>c.lane===lane && Math.abs(c.z-z)<18))return;
      traffic.push({id:nextId++,kind:model,...trafficBodies[model],x:laneX(lane),lane,z,
        desiredSpeed:cruise,speed:cruise,style:2,passed:false});
    };
    if(siren) {
      const d=Math.max(this.waves===1?70:57,Math.min(99,(speed-11)*3.8));
      add(1,-d);add(side,-d+4);
    } else if(kind==='stunt' || kind==='trail')add(1,-78,'carrier');
    else if(kind==='truck' && this.waves===1)add(1,-54,'sedan',9);
    else if(kind==='truck' && this.waves===2)add(0,-19,'sedan',19);
    else {add(side,-80);add(2-side,-131);}
    return nextId;
  }
}
