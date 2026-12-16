import { carrierDeck, deckHeight, deckSlope, playerBodies, trafficBodies, struckLifetime, type PlayableKind, type TrafficCar, type VehicleKind, type Impact, type StruckSedan } from './vehicles.ts';
import { advanceWreck, strikeSedan, wreckAxes, wreckContact, wreckObstacles } from './collision.ts';
import {factoryLoadout, handling} from '../economy/catalog.ts';
import {RelayChallenge} from './RelayChallenge.ts';
import {DriveProgress} from './DriveProgress.ts';
import {VehicleSkills} from './VehicleSkills.ts';
import {FirstDrive} from './FirstDrive.ts';
import {RoadEvents,goldenSeconds} from './RoadEvents.ts';
import {stuntCoins, type StuntStats} from '../economy/rewards.ts';

interface RampJump {
  phase:'ramp' | 'air';
  carrier:TrafficCar;
  height:number;
  pitch:number;
  up:number;
  roll:number;
  flight:{spin:number;elapsed:number;duration:number;launched:boolean}|null;
}

const jumpGravity=16;
const closePassGap=.30;
// 即使满级引擎全速飞跃，落地前也不会追上下一辆拖车。
const rampSpacing=120;
// 横向进入边界时，返回玩家车头自拖车尾端向前的深度，单位为米。
function sideEntryDepth(startX:number,endX:number,edge:number,depth:number,advance:number) {
  const side=Math.sign(startX), start=startX*side, end=endX*side;
  if (end>=start || start<edge || end>edge) return null;
  return depth-advance*(edge-end)/(start-end);
}
function leaveDeck(jump:RampJump,up:number,spin:number) {
  jump.phase='air';
  jump.up=up;
  const duration=(up+Math.sqrt(up*up+2*jumpGravity*jump.height))/jumpGravity;
  jump.flight={spin,elapsed:0,duration,launched:up>0};
}

export class HighwayRun {
  readonly random: () => number;
  distance = 0;
  speed = 22;
  braking = false;
  playerModel: PlayableKind = 'sedan';
  tuning = handling('sedan', factoryLoadout());
  bodyPitch = 0;
  private pitchVelocity = 0;
  x = 0;
  vx = 0;
  passes = 0;
  progress=new DriveProgress();
  skill=new VehicleSkills();
  guide:FirstDrive|null=null;
  roadEvents:RoadEvents|null=null;
  get rampAhead() {
    const ramp=this.traffic.find(c=>c.twinRamp==='first' && c.z<-20 && c.z>=-145);
    return ramp ? Math.ceil(-ramp.z) : null;
  }
  relay:RelayChallenge|null=null;
  crashed = false;
  impact: Impact | null = null;
  struckSedans:StruckSedan[]=[];
  jump: RampJump | null = null;
  stunts: StuntStats = {airtimeMs:0, rolls:0};
  landings = 0;
  lastStunt: (StuntStats & {coins:number; remaining:number}) | null = null;
  landingRoll = 0;
  get bulletTime() {
    const flight=this.jump?.flight;
    if (!flight?.launched) return 0;
    const fade=Math.min(1,Math.max(0,(flight.elapsed-.15)/.35));
    return 1-fade*fade*(3-2*fade);
  }
  nextId = 0;
  traffic: TrafficCar[] = [];
  vehicleBag: VehicleKind[] = [];
  cruiseSpeed = 0;
  leaders: (TrafficCar | null)[] = [];

  constructor(random = Math.random) {
    this.random = random;
    this.reset();
  }
  reset(relay=false,firstDrive=false,seed=0) {
    this.distance = 0;
    this.restoreCar(22);
    this.passes = 0;
    this.progress=new DriveProgress();
    this.skill=new VehicleSkills();
    this.guide=firstDrive && !relay ? new FirstDrive() : null;
    this.roadEvents=relay?null:new RoadEvents(seed,firstDrive);
    this.stunts = {airtimeMs:0, rolls:0};
    this.landings = 0;
    this.nextId = 0;
    this.traffic = [];
    this.vehicleBag = [];
    this.cruiseSpeed = 10 + this.random() * 3;
    this.leaders = [null, null, null];
    if(this.guide) {
      this.relay=null;
      this.traffic=this.guide.traffic();
      this.nextId=this.traffic.length;
      return;
    }
    this.addRow(-48, true);
    this.addRow(-98);
    this.addRow(-150);
    this.addRow(32);
    this.relay=relay ? new RelayChallenge(this) : null;
  }
  prepareTrial(kind:PlayableKind) {
    this.playerModel=kind;
    this.roadEvents=null;
    this.skill.trial=true;
    if(kind==='nitro')this.skill.charge=100;
    this.traffic=[];
  }
  private extendRoad() {
    if(this.skill.trial) {
      this.nextId=this.skill.trialWave(this.playerModel,this.traffic,this.nextId,this.speed);
      return;
    }
    let lead=this.traffic[0];
    for(const car of this.traffic)if(car.z<lead.z)lead=car;
    const farthest=Math.min(0,lead?.z ?? 0);
    if(farthest<=-145)return;
    if(lead?.twinRamp) {
      // 第二跳的落地区也留空，等下一排进入可见范围再生成。
      if(farthest>-30)this.addRow(farthest-165,true);
      return;
    }
    const available=!this.guide && !this.jump && !this.progress.goldenLeft && !this.traffic.some(car=>car.twinRamp);
    const event=available?this.roadEvents?.take(this.distance):null;
    if(event==='goldenTraffic')this.progress.goldenLeft=goldenSeconds;
    if(event==='twinRamp') {
      // 若上一排已有随机跳板，也给它留足落地空间。
      let first=-194;
      const spacing=this.playerModel==='nitro'?155:rampSpacing;
      for(const car of this.traffic)if(car.kind==='carrier')first=Math.min(first,car.z-spacing);
      for(const z of [first,first-spacing]) {
        this.traffic.push({id:this.nextId++,kind:'carrier',...trafficBodies.carrier,lane:1,x:0,z,
          speed:this.cruiseSpeed,desiredSpeed:this.cruiseSpeed,style:0,passed:false,twinRamp:z===first?'first':'second'});
      }
    } else this.addRow(farthest-(46+this.random()*15));
  }
  private restoreCar(speed: number) {
    this.speed = speed;
    this.braking = false;
    this.bodyPitch = this.pitchVelocity = 0;
    this.x = this.vx = 0;
    this.crashed = false;
    this.impact = null;
    this.struckSedans.length=0;
    this.jump = null;
    this.lastStunt = null;
    this.landingRoll = 0;
  }
  revive() {
    if (!this.crashed) return;
    this.progress.closePassLeft=0;
    for(const car of this.traffic)car.closePass=false;
    if (this.relay) {
      this.relay.streak=0;
      this.relay.feedbackLeft=0;
    }
    this.restoreCar(this.cruiseSpeed);
    // 原里程对应 z=0，负 z 为前方。仅腾出中央车道的起步空间，不把移走的车计入超车。
    this.traffic = this.traffic.filter(car => (car.lane !== 1 && car.shift?.to!==1) || car.z < -32 || car.z > 18);
  }
  addRow(z: number, first = false) {
    const lanes = [0, 1, 2];
    const count = !first && this.random() < Math.min(.68, .23 + this.distance / 4600) ? 2 : 1;
    const centerSpeed = this.cruiseSpeed + (this.random() - .5) * .6;
    const halfSpread = count === 2 ? (.55 + this.random() * .4) / 2 : 0;
    for (let n = 0; n < count; n++) {
      const index = Math.floor(this.random() * lanes.length);
      const lane = lanes.splice(index, 1)[0];
      const desiredSpeed = centerSpeed + (n === 0 ? halfSpread : -halfSpread);
      if (!this.vehicleBag.length) this.vehicleBag.push('sedan','sedan','truck','ambulance','carrier');
      const pick = Math.floor(this.random() * this.vehicleBag.length);
      const kind = this.vehicleBag.splice(pick, 1)[0];
      this.traffic.push({
        id:this.nextId++, kind, ...trafficBodies[kind], lane, x:(lane - 1) * 3.6, z, desiredSpeed, speed:desiredSpeed,
        style: Math.floor(this.random() * 5), passed:z>0
      });
    }
  }
  moveTraffic(dt: number, frameSpeed: number) {
    for(let i=this.struckSedans.length-1;i>=0;i--) {
      const car=this.struckSedans[i];
      advanceWreck(car,dt,frameSpeed);
      if(car.time>=struckLifetime || car.z>24 || car.z< -120)this.struckSedans.splice(i,1);
    }
    // Rows can enter from either end. Visit leaders before their followers.
    this.leaders.fill(null);
    this.traffic.sort((a,b)=>a.z-b.z);
    for (const car of this.traffic) {
      car.speed = car.crashBraking ? Math.max(0,car.speed-8*dt) : car.desiredSpeed;
      for(let i=0;i<(car.shift?2:1);i++) {
        const lane=i===0?car.lane:car.shift!.to;
        const leader=this.leaders[lane];
        this.leaders[lane]=car;
        if(!leader)continue;
        // 前车的 z 已推进到本步末尾，先扣除它本步的相对位移，按步初间距计算跟车速度。
        const gap = car.z - leader.z - (frameSpeed - leader.speed) * dt;
        const spacing = car.halfLength + leader.halfLength + 5.15;
        car.speed = Math.min(car.speed, leader.speed + .65 * Math.max(0, gap - spacing));
      }
      car.z += (frameSpeed - car.speed) * dt;
    }
  }
  private stepSuspension(dt: number, acceleration: number) {
    // 固定物理步内推进阻尼弹簧。车头朝 −Z，正俯仰角抬头；限幅给轮拱留出悬挂行程。
    const targetPitch = Math.max(-.052, Math.min(.040, acceleration * .0045));
    this.pitchVelocity += (90 * (targetPitch - this.bodyPitch) - 13 * this.pitchVelocity) * dt;
    this.bodyPitch += this.pitchVelocity * dt;
  }
  private stepJump(dt:number, previousX:number, steer:number) {
    const body=playerBodies[this.playerModel];
    // 任一侧轮胎搭上坡面即可承托车辆；车壳擦过尾角不算上板。
    const wheelReach=carrierDeck.halfWidth+body.halfWidth*.70;
    if (!this.jump) {
      for (const car of this.traffic) {
        if (car.kind!=='carrier') continue;
        const advance=(this.speed-car.speed)*dt;
        const pastLip=car.z+carrierDeck.rearZ+body.halfLength;
        const rearEntry=advance>0 && pastLip>=0 && pastLip<=advance+1e-8
          && Math.abs(this.x+(previousX-this.x)*Math.min(1,pastLip/advance)-car.x)<=wheelReach;
        if (!rearEntry) {
          const depth=sideEntryDepth(previousX-car.x,this.x-car.x,wheelReach,pastLip,advance);
          if (depth===null || depth<0 || depth>carrierDeck.entryDepth+1e-8) continue;
        }
        this.jump={phase:'ramp',carrier:car,height:0,pitch:0,up:0,roll:0,flight:null};
        break;
      }
    }
    const jump=this.jump;
    if (!jump) return;
    if (jump.phase==='ramp') {
      const z=-jump.carrier.z;
      if (z-body.halfLength>=carrierDeck.rearZ && this.speed<=jump.carrier.speed) {
        this.jump=null;
        return;
      }
      if (Math.abs(this.x-jump.carrier.x)>wheelReach) {
        // 主动驶离板边时从当前高度下落，不能继续沿坡面爬升。
        if (jump.height>0) leaveDeck(jump,0,0);
        else this.jump=null;
        return;
      }
      // 前后轮依次上板；前轮越过板尖后，后轮继续支撑，直到重心越过前沿。
      const axle=body.halfLength*.65;
      const front=Math.max(0,deckHeight(z-axle)), rear=Math.max(0,deckHeight(z+axle));
      jump.height=(front+rear)*.5;
      jump.pitch=Math.atan2(front-rear,2*axle);
      const offset=this.x-jump.carrier.x;
      const oneSide=Math.abs(offset)+body.halfWidth*.70>carrierDeck.halfWidth;
      const direction=oneSide ? -Math.sign(offset) : 0;
      const bank=direction*Math.min(.48,Math.atan2(jump.height,body.halfWidth*2));
      jump.roll+=(bank-jump.roll)*(1-Math.exp(-10*dt));
      if (z<=carrierDeck.frontZ) {
        const up=Math.max(4,Math.min(11,(this.speed-jump.carrier.speed)*deckSlope));
        const stunt=this.playerModel==='stunt';
        leaveDeck(jump,stunt?up*1.14:up,direction*(stunt?6.15:5)+direction*Math.min(1,Math.abs(offset)/wheelReach)*.8);
      }
      return;
    }
    jump.height+=jump.up*dt-.5*jumpGravity*dt*dt;
    jump.up-=jumpGravity*dt;
    const flight=jump.flight!;
    flight.elapsed+=dt;
    let spin=0;
    if (flight.spin) {
      spin=flight.spin-(this.playerModel==='stunt'?3.4:2.4)*Math.max(-1,Math.min(1,steer));
      // 保留起跳时的手感，后半程按剩余滞空时间补转或减速；修正力有限，触地仍按实际姿态判定。
      const progress=flight.elapsed/flight.duration;
      const stable=this.playerModel==='trail';
      const assist=Math.max(0,Math.min(1,(progress-(stable?.307:.32))/.25));
      const remaining=Math.max(dt,flight.duration-flight.elapsed+dt);
      const toUpright=Math.sign(flight.spin)*2*Math.PI-jump.roll;
      const limit=stable?5.8:this.playerModel==='stunt'?7:5.7;
      spin+=assist*Math.max(-limit,Math.min(limit,toUpright/remaining-spin));
      jump.roll+=spin*dt;
    } else jump.roll*=Math.exp(-8*dt);
    const flightPitch=Math.max(-.20,Math.atan2(jump.up,Math.max(12,this.speed)));
    jump.pitch+=(flightPitch*Math.max(0,Math.min(1,jump.height))-jump.pitch)*(1-Math.exp(-7*dt));
    const [width,height]=body.wreckSize;
    const bottom=jump.height+height-height*Math.abs(Math.cos(jump.roll))-width*Math.abs(Math.sin(jump.roll));
    if (jump.up<0 && bottom<=0) {
      const angle=Math.atan2(Math.sin(jump.roll),Math.cos(jump.roll));
      if (Math.abs(angle)>(this.playerModel==='trail'?45:35)*Math.PI/180) {
        this.crashed=true;
        this.impact={
          time:0,x:this.x,z:0,lift:0,vx:this.vx,forward:this.speed,up:-jump.up*.22,
          yaw:-this.vx*.021,roll:jump.roll,pitch:jump.pitch,spin:spin*.7,twist:-this.vx*.12,
          hitX:this.x-Math.sign(Math.sin(angle))*width,hitZ:0,grounded:false,
          lastHit:0,hitCount:1,contacts:new Set()
        };
      } else this.landingRoll=angle;
      this.jump=null;
    }
  }
  private recordLanding(jump:RampJump) {
    this.landings++;
    const flight=jump.flight!;
    // 滞空按物理时间计算，扣除落地帧多推进的时间。安全落地的姿态已在回正容差内。
    const airtimeMs=Math.floor(Math.min(flight.elapsed,flight.duration)*1000);
    const rolls=Math.round(Math.abs(jump.roll)/(2*Math.PI));
    if(this.playerModel==='nitro')this.skill.fill(15+rolls*40);
    if(this.playerModel==='trail' || this.playerModel==='stunt')this.skill.uses++;
    const previous=this.stunts;
    this.stunts={airtimeMs:previous.airtimeMs+airtimeMs,rolls:previous.rolls+rolls};
    this.lastStunt={airtimeMs,rolls,coins:stuntCoins(this.stunts,this.playerModel)-stuntCoins(previous,this.playerModel),remaining:1.6};
  }
  private hitsCarrierSide(car:TrafficCar, previousX:number, dt:number) {
    const body=playerBodies[this.playerModel];
    const travel=(this.speed-car.speed)*dt;
    const contactLength=car.halfLength+body.halfLength;
    const depthAtEnd=car.z+contactLength;
    // 壳体和轮胎都按接触瞬间划分尾端宽容区，避免高速斜切一帧内越过分界。
    for (const edge of [car.halfWidth+body.halfWidth,carrierDeck.halfWidth+body.halfWidth*.70]) {
      const depth=sideEntryDepth(previousX-car.x,this.x-car.x,edge,depthAtEnd,travel);
      if (depth!==null && depth>carrierDeck.entryDepth+1e-8 && depth<2*contactLength) return true;
    }
    return false;
  }
  private jumpClears(car:TrafficCar, halfLength:number) {
    const jump=this.jump;
    if (!jump) return false;
    if (car===jump.carrier) {
      if (jump.phase==='ramp' || jump.up>0) return true;
    }
    // 只检查纵向真正重叠的车厢或驾驶室。车头朝 −Z，抬头时后端的底盘最低。
    const slope=Math.tan(jump.pitch);
    const [width,height]=playerBodies[this.playerModel].wreckSize;
    const bottom=jump.height+height-height*Math.abs(Math.cos(jump.roll))-width*Math.abs(Math.sin(jump.roll));
    return wreckObstacles[car.kind].every(([center,extent,,roof])=>{
      const near=Math.max(-halfLength,car.z+center-extent);
      const far=Math.min(halfLength,car.z+center+extent);
      return near>far || bottom-slope*(slope>=0?far:near)>roof;
    });
  }
  step(dt: number, steer: number, pedal=0,realTime=dt) {
    if (this.crashed) return;
    if(this.guide?.aligning) {
      steer=0;
      pedal=Math.max(0,pedal);
    }
    const cruise = 22 + 19 * (1 - Math.exp(-this.distance / 1900));
    const boost=this.playerModel==='nitro' && this.skill.active>0;
    const target = pedal < 0 ? 0 : boost?this.tuning.topSpeed+15:pedal > 0 ? this.tuning.topSpeed : cruise;
    const rate = pedal < 0 ? this.tuning.braking : boost?21:this.speed>this.tuning.topSpeed?9:pedal > 0 ? this.tuning.acceleration : 2.5;
    const speedChange = Math.sign(target-this.speed)*Math.min(Math.abs(target-this.speed), rate*dt);
    // 松油回落到巡航速度也会减速；踩住刹车停稳时，即使速度变化为零也保持亮灯。
    this.braking = pedal < 0 || speedChange < 0;
    this.speed += speedChange;
    if (dt > 0) this.stepSuspension(dt, speedChange / dt);
    this.distance += this.speed * dt;
    this.progress.advance(dt,this.distance);
    this.vx += (Math.max(-1, Math.min(1, steer)) * Math.min(8.6,this.speed*.65) - this.vx) * (1 - Math.exp(-this.tuning.steering * dt));
    const previousX=this.x;
    const edgeLimit=Math.min(4.45,5.44-playerBodies[this.playerModel].halfWidth);
    this.x = Math.max(-edgeLimit, Math.min(edgeLimit, this.x + this.vx * dt));
    if(this.playerModel==='ambulance')this.skill.moveAside(this.traffic,this.x,this.speed,dt);
    this.skill.advance(realTime,this.playerModel);
    this.moveTraffic(dt, this.speed);
    this.landingRoll*=Math.exp(-14*dt);
    if (this.lastStunt && (this.lastStunt.remaining-=dt)<=0) this.lastStunt=null;
    const beforeJump=this.jump;
    this.stepJump(dt,previousX,steer);
    if (this.crashed) return;
    for (let i=0;i<this.traffic.length;i++) {
      const car=this.traffic[i];
      const body = playerBodies[this.playerModel];
      const contactLength = body.halfLength + car.halfLength;
      const contactWidth = body.halfWidth + car.halfWidth;
      if(car.id===this.skill.protectedCar) {
        if(Math.abs(car.z)>=contactLength || Math.abs(car.x-this.x)>contactWidth+.12)this.skill.protectedCar=null;
        else {
          if(Math.abs(car.x-this.x)<contactWidth){
            this.x=car.x+Math.sign(this.x-car.x)*contactWidth;
            this.vx=0;
          }
          continue;
        }
      }
      if (Math.abs(car.z) < contactLength && Math.abs(car.x - this.x) < contactWidth
        && (car.kind!=='carrier' || this.hitsCarrierSide(car,previousX,dt))
        && !this.jumpClears(car,body.halfLength)) {
        const offset = this.x - car.x;
        const side = Math.sign(offset) || Math.sign(this.vx) || (car.id % 2 ? -1 : 1);
        const impactSpeed = Math.abs(this.speed - car.speed);
        // 只有车头从后方追上轿车才转移冲量。移出正常车流，不再跟车、计分或重复碰撞。
        if(this.playerModel==='truck' && car.kind==='sedan' && !beforeJump && !this.jump &&
          car.z<=-body.halfLength && this.speed>car.speed) {
          const struck=strikeSedan(car,this.traffic,this.x,this.speed);
          this.struckSedans.push(struck);
          this.traffic.splice(i,1);
          i--;
          this.speed-=impactSpeed*.44;
          this.pitchVelocity-=.25+struck.strength*.8;
          this.skill.uses++;
          this.progress.challenges?.resetSafety();
          continue;
        }
        // 横向擦入才消耗独立的一次防护。
        if(this.playerModel==='truck' && !this.skill.shieldUsed && car.kind!=='carrier' &&
          !beforeJump && !this.jump && Math.abs(previousX-car.x)>=contactWidth-1e-6 &&
          Math.abs(car.z)<contactLength-.25 && Math.hypot(impactSpeed,this.vx)<=18) {
          this.skill.shieldUsed=true;
          this.skill.protectedCar=car.id;
          this.skill.flash=1.6;
          this.skill.uses++;
          car.grazed=true;
          car.closePass=false;
          this.x=car.x+side*contactWidth;
          this.vx=0;
          this.speed*=.55;
          this.progress.challenges?.resetSafety();
          continue;
        }
        this.crashed = true;
        const edge = Math.min(1, Math.abs(offset) / contactWidth);
        const kick = side * (2.6 + edge * 3.8);
        this.impact = {
          time:0, x:this.x, z:0, lift:this.jump?.height ?? 0, vx:this.vx * .62 + kick,
          forward:this.speed * .68 + (car.z>0 ? impactSpeed*.60 : 0), up:5.6 + impactSpeed * .07,
          yaw:-this.vx * .021, roll:(this.jump?.roll ?? 0)-this.vx * .009, pitch:this.jump?.pitch ?? 0,
          spin:-side * (4 + edge * 2.1), twist:-side * (1.35 + edge),
          hitX:this.x+(car.x-this.x)*body.halfWidth/contactWidth,
          hitZ:car.z*body.halfLength/contactLength, grounded:false, lastHit:0, hitCount:1, contacts:new Set([car.id])
        };
        this.jump=null;
        car.lastWreckHit=0;car.crashBraking=true;
        return;
      }
    }
    // 先确认本步没有撞到任何车辆。仅地面并排行驶时测量两车外沿间隙。
    const body=playerBodies[this.playerModel];
    for(const car of this.traffic) {
      if(car.passed)continue;
      const length=body.halfLength+car.halfLength;
      if(this.jump || beforeJump || car.yielded || car.grazed || car.z<=-length)car.closePass=false;
      else if(car.z<length && this.speed>car.speed) {
        const gap=Math.abs(car.x-this.x)-(body.halfWidth+car.halfWidth);
        if(gap>=0 && gap<=closePassGap+1e-8)car.closePass=true;
      }
      if (car.z >= length) {
        car.passed = true;
        this.passes++;
        if(car.closePass){
          this.progress.recordClosePass();
          if(this.playerModel==='nitro')this.skill.fill(25);
        }
      }
    }
    // 过完本步所有车流碰撞检查再计分，避免落地同时撞车也能得到奖励。
    if (beforeJump?.flight?.launched && !this.jump) this.recordLanding(beforeJump);
    if(this.guide) {
      this.traffic=this.traffic.filter(car=>car.z<12);
      if(!this.guide.advance(dt,pedal,this.x,this.stunts.airtimeMs>0))return;
      this.guide=null;
      this.addRow(-125,true);
      this.addRow(-177);
    }
    // 长时间刹停后让远去的双跳一起离场，避免车流被远处的拖车一直阻塞。
    this.traffic = this.traffic.filter(car => {
      const limit=car.twinRamp ? 320+(car.twinRamp==='second'?(this.playerModel==='nitro'?155:rampSpacing):0) : 200;
      return car.z<70 && car.z> -limit;
    });
    this.extendRoad();
    if (!this.skill.trial && !this.traffic.some(car=>car.z>16)) this.addRow(42+this.random()*12);
  }
  resolveWreckContacts(){
    const s=this.impact;
    if (!s) return;
    const axes=wreckAxes(s),touching=new Set<number>();
    // 推离一处车身可能又碰到另一处，最多校正四轮，以限制单步的碰撞计算量。
    for(let pass=0;pass<4;pass++){
      let corrected=false;
      for(const car of this.traffic){
        if(Math.abs(s.x-car.x)>5.4 || Math.abs(s.z-car.z)>car.halfLength+4.3)continue;
        for(const part of wreckObstacles[car.kind]){
          const contact=wreckContact(s,axes,car,part,playerBodies[this.playerModel].wreckSize);
          if(!contact)continue;
          const [nx,ny,nz]=contact.normal, separation=contact.depth+.0001;
          // 上一步和本步已碰过的同一辆车仍需分离，但持续接触只计一次撞击。
          const isNew=!s.contacts.has(car.id)&&!touching.has(car.id);
          touching.add(car.id);corrected=true;
          s.x+=nx*separation;s.lift=Math.max(0,s.lift+ny*separation);s.z+=nz*separation;
          const closing=-(s.vx*nx+s.up*ny+(car.speed-s.forward)*nz);
          if(closing<=0)continue;
          const strike=isNew && closing>2 && s.time-(car.lastWreckHit??-10)>.25;
          const impulse=closing*(strike?1.22:1);
          s.vx+=impulse*nx;s.forward-=impulse*nz;s.up+=impulse*ny;
          if(ny>.7 && s.up<.4){s.up=0;s.grounded=true;}
          if(strike){
            car.lastWreckHit=s.time;car.crashBraking=true;
            const side=Math.sign(s.x-car.x)||Math.sign(nx)||Math.sign(s.spin)||1;
            s.grounded=false;s.up=Math.max(0,s.up)+Math.min(3.8,closing*.22);
            s.spin-=side*Math.min(4,closing*.32);s.twist-=side*Math.min(1.6,closing*.13);
            s.lastHit=s.time;s.hitCount++;
            s.hitX=Math.max(car.x-car.halfWidth,Math.min(s.x,car.x+car.halfWidth));
            s.hitZ=Math.max(car.z-car.halfLength,Math.min(s.z,car.z+car.halfLength));
          }
        }
      }
      if(!corrected)break;
    }
    s.contacts=touching;
  }
  get wreckSettled(){
    const s=this.impact;
    if(!s || s.time<2.65 || s.time-s.lastHit<1.45 || !s.grounded ||
        Math.hypot(s.vx,s.forward)>.35 || Math.abs(s.spin)>.35)return false;
    // 残车停稳后，若后方来车约六秒内仍可能追撞，就继续模拟再结算。
    return !this.traffic.some(car=>{
      const gap=car.z-s.z-car.halfLength;
      return Math.abs(car.x-s.x)<car.halfWidth+1.6 && gap>0 && gap<car.speed*6+2 && car.speed>2;
    });
  }
  stepImpact(dt: number) {
    const s = this.impact;
    if (!s) return;
    this.stepSuspension(dt, 0);
    this.moveTraffic(dt, 0);
    advanceWreck(s,dt,0);
    this.resolveWreckContacts();
  }
}
