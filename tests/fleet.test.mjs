import assert from 'node:assert/strict';
import test from 'node:test';
import {HighwayRun} from '../src/simulation/HighwayRun.ts';
import {RunChallenges} from '../src/simulation/RunChallenges.ts';
import {playerBodies,trafficBodies} from '../src/simulation/vehicles.ts';
import {factoryLoadout,handling} from '../src/economy/catalog.ts';
import {rewardVersion,rewards} from '../src/economy/rewards.ts';
import {changeEquipment,readProfile,settleRun,ownsCar} from '../src/storage/playerProfile.ts';
import {loadPlayerAsset,disposePlayerModel} from '../src/render/playerAsset.ts';
import {readFile} from 'node:fs/promises';

const tick=1/120;
function car(id,lane,z,kind='sedan') {
  return {...trafficBodies[kind],kind,lane,x:(lane-1)*3.6,z,id,desiredSpeed:11,speed:11,style:0,passed:false};
}
function track(kind) {
  const run=new HighwayRun(()=>.45);
  run.playerModel=kind;
  run.tuning=handling(kind,factoryLoadout());
  run.traffic=[];
  run.addRow=()=>{};
  run.roadEvents=null;
  return run;
}
function step(run,n,pedal=0) {
  for(let i=0;i<n;i++)run.step(tick,0,pedal);
}
test('警笛只移动前方可安全让路的车辆，变道平滑，冷却与复活不重置',()=>{
  const r=track('ambulance');
  const lead=car(1,1,-62),left=car(2,0,-62),ramp=car(3,1,-97,'carrier');
  r.traffic=[lead,left,ramp];
  assert.ok(r.skill.activate(r.playerModel));
  step(r,60);
  assert.ok(lead.x>0 && lead.x<3.6);
  assert.equal(ramp.x,0);
  step(r,60);
  assert.equal(lead.lane,2);
  assert.equal(lead.x,3.6);
  assert.equal(r.skill.yielded,1);
  step(r,480);
  assert.equal(r.skill.cooldown,20);
  assert.ok(!r.skill.activate('ambulance'));
  r.crashed=true;r.revive();
  assert.equal(r.skill.cooldown,20);
  step(r,2400);
  assert.ok(r.skill.activate('ambulance'));
  r.reset();
  assert.equal(r.skill.uses,0);
  assert.equal(r.skill.cooldown,0);
});
test('救护车试驾巡航时能在第 4 秒和第 29 秒两次演示让行',()=>{
  const r=track('ambulance');
  r.prepareTrial('ambulance');
  step(r,4*120);
  assert.ok(r.skill.activate('ambulance'));
  step(r,25*120);
  assert.ok(r.skill.activate('ambulance'));
  step(r,120);
  assert.equal(r.skill.yielded,2);
  assert.equal(r.crashed,false);
});
test('无空位、不足变道距离、双车抢同一空位时不强行并道',()=>{
  const r=track('ambulance');
  const cars=[car(1,0,-45),car(2,1,-45),car(3,2,-45),car(4,1,-9)];
  r.skill.activate('ambulance');
  r.skill.moveAside(cars,0,22,.5);
  assert.ok(cars.every(c=>!c.shift));
  const a=car(1,1,-58),b=car(2,1,-48.5);
  r.skill.moveAside([a,b,car(3,0,-52)],0,22,.3);
  assert.equal(a.shift.to,2);
  assert.ok(!b.shift);
});
test('成功让行后即便横向间距足够近也只计普通超车',()=>{
  const r=track('ambulance');
  r.progress.goldenLeft=10;
  const npc=car(1,1,-37);
  r.traffic=[npc];
  r.skill.activate('ambulance');
  step(r,120);
  r.x=npc.x-2;
  step(r,400);
  assert.equal(r.crashed,false);
  assert.equal(r.passes,1);
  assert.equal(r.progress.closePasses,0);
  assert.equal(r.progress.goldenPasses,0);
});
test('黄金车流按一次惊险超车充能，普通超车不充能，满格释放持续四秒，刹车优先',()=>{
  const r=track('nitro');
  assert.ok(!r.skill.activate('nitro'));
  r.progress.goldenLeft=12;
  for(const gap of [.55,.15,.15,.15,.15]){
    r.x=playerBodies.nitro.halfWidth+trafficBodies.sedan.halfWidth+gap;
    r.traffic=[car(1,1,-5)];
    step(r,110);
    assert.equal(r.skill.charge,r.progress.closePasses*25);
  }
  assert.equal(r.progress.goldenPasses,4);
  assert.ok(r.skill.activate('nitro'));
  assert.ok(!r.skill.activate('nitro'));
  r.traffic=[];
  step(r,360);
  assert.ok(r.speed>r.tuning.topSpeed);
  const v=r.speed;
  step(r,120,-1);
  assert.ok(r.speed<v);
  assert.equal(r.skill.active,0);
  assert.equal(r.skill.charge,0);
});
test('重型防护只抵挡一次轻微侧擦，连续接触和复活不补次数，撞大车仍翻车',()=>{
  const r=track('truck');
  const graze=()=>{
    r.traffic=[car(7,1,0)];
    r.x=1.95;r.vx=-3;r.speed=22;
    r.step(tick,0);
  };
  graze();
  assert.ok(r.skill.shieldUsed && !r.crashed && r.speed<14);
  step(r,20);
  assert.equal(r.skill.uses,1);
  assert.equal(r.progress.closePasses,0);
  r.x=2.4;step(r,1);graze();
  assert.ok(r.crashed);
  r.revive();assert.ok(r.skill.shieldUsed);
  const fast=track('truck');
  fast.traffic=[car(4,1,-8,'truck')];fast.speed=41;
  step(fast,10);
  assert.ok(fast.crashed && !fast.skill.shieldUsed);
});
test('货车撞飞轿车后减速并重置安全距离，轿车翻滚回弹，不计超车或奖励',()=>{
  const r=track('truck');
  const goals=r.progress.challenges=new RunChallenges('endless',0);
  goals.safeMeters=422;
  r.progress.goldenLeft=10;
  const npc=car(4,1,-5.5);
  npc.closePass=true;npc.style=3;
  r.traffic=[npc];r.speed=41;r.x=-.6;
  step(r,1);
  assert.equal(r.crashed,false);
  assert.equal(r.impact,null);
  assert.ok(r.speed>npc.speed && r.speed<35);
  assert.equal(r.skill.shieldUsed,false);
  assert.equal(goals.safeMeters,0);
  assert.equal(r.traffic.length,0);
  const [s]=r.struckSedans;
  assert.equal(s.style,3);
  step(r,60);
  assert.ok(s.z< -6 && s.x>1 && s.lift>2 && Math.abs(s.roll)>1);
  step(r,84);
  assert.ok(s.lift>0 && s.up>0);
  step(r,54);
  assert.ok(s.grounded);
  step(r,60);
  assert.equal(r.struckSedans.length,0);
  assert.equal(r.skill.uses,1);
  assert.deepEqual([r.passes,r.progress.closePasses,r.progress.goldenPasses],[0,0,0]);
});
test('低速追上轿车只顶开，连续撞击各自模拟，重开清理残车',()=>{
  const r=track('truck');
  r.speed=13;r.traffic=[car(2,1,-5.48)];r.x=.3;
  step(r,30);
  const [first]=r.struckSedans;
  assert.ok(first.grounded && first.lift===0 && first.x<0);
  r.speed=37;r.traffic=[car(3,1,-5.6)];
  step(r,12);
  assert.equal(r.skill.uses,2);
  assert.ok(!r.crashed && !r.skill.shieldUsed);
  assert.equal(r.struckSedans.length,2);
  assert.ok(first.time>r.struckSedans[1].time);
  r.reset();
  assert.equal(r.struckSedans.length,0);
});
test('车头撞开只适用于货车在地面追上轿车，被追尾、撞救护车和空中撞击仍会翻车',()=>{
  for(const [vehicle,kind,z,speed,air] of [
    ['sedan','sedan',-3.9,34,false],['truck','sedan',5.48,3,false],
    ['truck','ambulance',-6.45,34,false],['truck','sedan',-5.5,34,true],
  ]){
    const r=track(vehicle);
    r.traffic=[car(4,1,z,kind)];r.speed=speed;
    if(air)r.jump={phase:'air',carrier:car(5,1,12,'carrier'),height:.2,up:-1,roll:0,pitch:0,
      flight:{spin:0,elapsed:.6,duration:.9,launched:true}};
    step(r,8);
    assert.ok(r.crashed && r.impact);
    assert.equal(r.struckSedans.length,0);
  }
});
test('触发重型防护后再拉开到惊险距离，超越这辆车也没有奖励',()=>{
  const r=track('truck');
  r.traffic=[car(7,1,0)];
  r.x=1.95;r.vx=-3;r.speed=22;
  r.step(tick,0);
  assert.ok(r.skill.shieldUsed);
  r.x=2.14;
  step(r,300);
  assert.equal(r.skill.protectedCar,null);
  assert.equal(r.passes,1);
  assert.equal(r.progress.closePasses,0);
});
test('特技车飞得更高，落地增发横滚奖励，氮气只计已完成特技',()=>{
  function jump(kind,x) {
    const r=track(kind);
    r.x=x;r.speed=33;r.traffic=[car(1,1,-12,'carrier')];
    let height=0;
    for(let i=0;i<500 && !r.landings && !r.crashed;i++){
      r.step(tick,0);
      height=Math.max(height,r.jump?.height??0);
      if(!r.landings)assert.equal(r.skill.charge,0);
    }
    assert.equal(r.landings,1);
    return {height,r};
  }
  assert.ok(jump('stunt',0).height>jump('sedan',0).height);
  assert.equal(jump('nitro',1.2).r.skill.charge,55);
  const {r}=jump('stunt',1.2);
  assert.equal(r.stunts.rolls,1);
  const score={vehicle:'stunt',distance:400,mode:'endless',passes:1,stunts:r.stunts};
  const coins=rewards({...score,version:rewardVersion}).stuntBonus;
  assert.equal(coins,r.lastStunt.coins);
  assert.equal(coins,rewards({...score,version:6}).stuntBonus+2);
});
test('六款车满级全速可以完成中道双跳，氮气加速也有足够落地区',()=>{
  for(const vehicle of Object.keys(playerBodies)){
    const r=track(vehicle);
    r.roadEvents={take:()=>{r.roadEvents=null;return 'twinRamp'}};
    const loadout=factoryLoadout();loadout.levels.engine=5;
    r.tuning=handling(vehicle,loadout);
    r.speed=r.tuning.topSpeed;
    if(vehicle==='nitro'){r.skill.charge=100;r.skill.activate(vehicle);r.speed+=15;}
    for(let i=0;i<2400 && !r.crashed && r.landings<2;i++)r.step(tick,0,1);
    assert.equal(r.landings,2,vehicle);
  }
});
test('旧档补开达标车辆，钱包、改装与重复结算保持一致，目标车型不能花币购买',async()=>{
  const key='afterglow.minigame.profile.v1',store=new Map();
  globalThis.wx={getStorageSync:k=>structuredClone(store.get(k)??''),setStorageSync:(k,v)=>store.set(k,structuredClone(v))};
  const old=await readProfile();
  old.loadouts={sedan:old.loadouts.sedan,trail:old.loadouts.trail};
  old.balance=900;old.career.total=4999;old.career.landings=19;
  store.set(key,{profile:old,receipt:null});
  await assert.rejects(changeEquipment('ambulance',{type:'buyCar'}),/目标/);
  const score={runId:'fleet',mode:'endless',version:rewardVersion,vehicle:'sedan',distance:200,landings:1,passes:0};
  const saved=await settleRun(score);
  assert.deepEqual(saved.result.unlockedCars,['ambulance','stunt']);
  assert.deepEqual(await settleRun(score),saved);
  assert.equal(saved.profile.balance,904);
  await changeEquipment('nitro',{type:'buyCar'});
  await changeEquipment('truck',{type:'buyCar'});
  await changeEquipment('stunt',{type:'selectCar'});
  await changeEquipment('stunt',{type:'upgrade',part:'engine',level:0});
  const profile=await readProfile();
  assert.equal(profile.selected,'stunt');assert.equal(profile.balance,1);
  assert.equal(profile.loadouts.stunt.levels.engine,1);
  assert.equal(profile.loadouts.sedan.levels.engine,0);
  old.career.total=5000;old.career.landings=20;
  store.set(key,{profile:old,receipt:null});
  const migrated=await readProfile();
  assert.ok(ownsCar(migrated,'ambulance') && ownsCar(migrated,'stunt'));
  assert.equal(migrated.balance,900);
});
test('模型分包首次下载失败后可重试，四车共享下载，灯位、车轮和喷口可用',async()=>{
  let requests=0;
  globalThis.wx={loadSubpackage:o=>++requests===1?o.fail({errMsg:'中断'}):o.success(),
    getFileSystemManager:()=>({readFile:async o=>{
      const bytes=await readFile(new URL('../'+o.filePath,import.meta.url));
      o.success({data:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)});
    }})};
  await assert.rejects(loadPlayerAsset('ambulance'),/中断/);
  for(const kind of ['ambulance','truck','nitro','stunt']){
    const a=await loadPlayerAsset(kind);
    assert.equal(a.headlights.length,2);
    assert.equal(a.model.children.filter(c=>c.name.includes('_Wheel_')).length,kind==='truck'?6:4);
    a.setPaint('#7ae4ee');a.setWheelTravel(17);a.showSkill(true,.34);
    if(kind==='nitro')assert.equal(a.chassis.children.filter(c=>c.isMesh && c.visible).length,2);
    a.showSkill(false,.34);
    disposePlayerModel(a.model);
  }
  assert.equal(requests,2);
});
