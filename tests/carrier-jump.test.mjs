import test from 'node:test';
import assert from 'node:assert/strict';
import {HighwayRun} from '../src/simulation/HighwayRun.ts';
import {carrierDeck,playerBodies,trafficBodies} from '../src/simulation/vehicles.ts';

const dt=1/120;
function vehicle(kind,z,id=1) {
  return {id,kind,...trafficBodies[kind],x:0,lane:1,z,desiredSpeed:11,speed:11,style:0,passed:false};
}
function approach(speed=27, model='sedan') {
  const run=new HighwayRun(()=>.45);
  run.playerModel=model;
  run.speed=speed;
  run.traffic=[vehicle('carrier',-14)];
  run.addRow=()=>{};
  return run;
}
function until(run,condition,steer=0,pedal=0) {
  for(let i=0;i<1200 && !run.crashed && !condition();i++) run.step(dt,steer,pedal);
  assert.ok(condition());
}
for(const model of ['sedan','trail']) {
  test(model+' 正后方追上拖车会爬坡、腾空、落地并正常计一次超车',()=>{
    function fly(speed) {
      const run=approach(speed,model);
      until(run,()=>run.jump?.phase==='ramp' && run.jump.height>.5);
      assert.ok(run.jump.pitch>0);
      until(run,()=>run.jump?.phase==='air');
      const start=run.distance, takeoff=run.jump.height;
      until(run,()=>run.jump.up<0);
      assert.equal(run.jump.roll,0);
      const peak=run.jump.height;
      assert.ok(peak>takeoff+.4);
      until(run,()=>!run.jump);
      assert.equal(run.crashed,false);
      assert.equal(run.passes,1);
      assert.equal(run.progress.closePasses,0);
      assert.equal(run.stunts.rolls,0);
      assert.equal(run.landings,1);
      assert.equal(run.lastStunt.coins,Math.floor(run.stunts.airtimeMs/500));
      return {peak,range:run.distance-start,coins:run.lastStunt.coins};
    }
    const slow=fly(23), fast=fly(38);
    assert.ok(fast.peak>slow.peak && fast.range>slow.range);
    assert.ok(fast.coins>slow.coins);
  });
}
for(const model of ['sedan','trail']) {
  test(model+' 从左右任一侧单轮搭板都能飞跃，擦过尾角可以正常超车',()=>{
    for(const side of [-1,1]) {
      const run=approach(27,model);
      run.x=side*1.5;
      until(run,()=>run.jump?.phase==='air');
      let angle=-side*run.jump.roll;
      assert.ok(angle>0 && angle<Math.PI/2);
      for(let i=0;i<400 && run.jump && !run.crashed;i++) {
        run.step(dt,0);
        if(run.jump) {
          const next=-side*run.jump.roll;
          assert.ok(next>=angle && next-angle<.2);
          angle=next;
        }
      }
      assert.ok(Math.abs(2*Math.PI-angle)<35*Math.PI/180);
      assert.equal(run.jump,null);
      assert.equal(run.passes,1);
      assert.equal(run.crashed,false);
      assert.equal(run.stunts.rolls,1);
      assert.equal(run.lastStunt.coins,5+Math.floor(run.stunts.airtimeMs/500));
      const skim=approach(27,model);
      skim.x=side*1.85;
      while(!skim.passes && !skim.crashed && skim.distance<80) {
        skim.step(dt,0);
        assert.equal(skim.jump,null);
      }
      assert.equal(skim.passes,1);
    }
  });
}
test('斜切拖车两侧按接触瞬间判定：车尾全长 10% 含边界可上板，界外侧撞',()=>{
  for(const model of ['sedan','trail']) for(const side of [-1,1]) {
    const body=playerBodies[model];
    for(const depth of [.75,.76,.77]) {
      const run=approach(52,model), car=run.traffic[0];
      run.vx=-side*8.6;
      run.x=side*(carrierDeck.halfWidth+body.halfWidth*.70+8.6*dt/2);
      car.z=depth-car.halfLength-body.halfLength-(52-car.speed)*dt/2;
      run.step(dt,-side,1);
      if(depth<=.76) {
        assert.equal(run.jump?.phase,'ramp');
        until(run,()=>run.jump?.phase==='air');
        assert.equal(run.crashed,false);
      } else assert.ok(run.crashed && !run.jump);
    }
    // 壳体刚进入尾端时不能抢先触发翻车，继续切入后车轮可上板。
    const run=approach(18,model),car=run.traffic[0];
    car.z=.1-car.halfLength-body.halfLength;
    run.x=side*(car.halfWidth+body.halfWidth+.02);
    run.vx=-side*8.6;
    until(run,()=>run.jump?.phase==='ramp',-side);
  }
});
test('从两侧横切拖车会触发碰撞，从板上向外驶离会落地',()=>{
  for(const side of [-1,1]) {
    const run=approach(11);
    run.traffic[0].z=0;run.x=side*2.3;
    until(run,()=>run.crashed,-side);
    assert.equal(run.impact.lift,0);
    const exit=approach(23);
    exit.x=side*1.49;
    until(exit,()=>exit.jump?.height>.35);
    until(exit,()=>exit.jump?.phase==='air',side);
    assert.equal(exit.jump.up,0);
    assert.equal(exit.bulletTime,0);
    const bank=Math.abs(exit.jump.roll);
    exit.step(dt,side);
    assert.ok(Math.abs(exit.jump.roll)<bank);
    until(exit,()=>!exit.jump,side);
    assert.equal(exit.crashed,false);
    assert.equal(exit.lastStunt,null);
    assert.deepEqual(exit.stunts,{airtimeMs:0,rolls:0});
  }
});
test('离板触发子弹时间并在空中恢复原速，侧向驶离不触发',()=>{
  const run=approach(32);
  assert.equal(run.bulletTime,0);
  until(run,()=>run.jump?.phase==='air');
  assert.equal(run.bulletTime,1);
  until(run,()=>run.bulletTime<.8);
  assert.ok(run.bulletTime>0);
  until(run,()=>run.bulletTime===0);
  assert.equal(run.jump.phase,'air');
  run.reset();
  assert.equal(run.bulletTime,0);
});
test('落地辅助在不同起跳速度、偏移和转向下的成功率超过八成',t=>{
  for(const model of ['sedan','trail']) {
    let landed=0, attempts=0;
    for(const speed of [20,23,27,32,38,45,52,62]) for(const offset of [.65,1.1,1.5]) {
      for(const side of [-1,1]) for(const input of ['neutral','in','out','correct','reverse']) {
        const run=approach(speed,model);
        run.x=side*offset;
        until(run,()=>run.jump?.phase==='air');
        for(let i=0;i<600 && run.jump;i++){
          const elapsed=run.jump.flight.elapsed;
          const steer=input==='neutral'?0:input==='in'?-1:input==='out'?1:
            input==='correct'?(elapsed<.35?-1:0):(elapsed<.35?1:-1);
          run.step(dt*(1-.58*run.bulletTime),side*steer);
        }
        assert.equal(run.jump,null);
        if(!run.crashed)landed++;
        attempts++;
      }
    }
    t.diagnostic(model+' 安全落地 '+landed+'/'+attempts);
    assert.ok(landed/attempts>.8);
    assert.ok(landed<attempts);
  }
});
test('严重过转仍会翻车，提前松开方向可以正常落地',()=>{
  for(const side of [-1,1]) {
    for(const correct of [false,true]) {
      const run=approach(52);
      run.x=side*1.5;
      until(run,()=>run.jump?.phase==='air');
      for(let i=0;i<400 && run.jump;i++)run.step(dt,correct && i>=42?0:side);
      assert.equal(run.jump,null);
      assert.equal(run.crashed,!correct);
      assert.equal(run.bulletTime,0);
      if(run.crashed) {
        assert.deepEqual(run.stunts,{airtimeMs:0,rolls:0});
        assert.equal(run.landings,0);
        assert.ok(Math.cos(run.impact.roll)<Math.cos(35*Math.PI/180));
        for(let i=0;i<1800 && !run.wreckSettled;i++)run.stepImpact(dt);
        assert.ok(run.wreckSettled);
        run.revive();
        assert.equal(run.impact,null);
        assert.equal(run.landingRoll,0);
      }
    }
  }
});
test('拖车纵向追上玩家不触发侧撞，普通货车追尾仍触发碰撞',()=>{
  const run=approach(3);
  run.traffic[0].z=6;
  until(run,()=>run.traffic[0].z < -7,0,-1);
  assert.equal(run.crashed,false);
  const truck=approach();
  truck.traffic=[vehicle('truck',-14)];
  until(truck,()=>truck.crashed);
});
test('空中足够高可飞过轿车，下降撞上货厢会从空中进入翻车',()=>{
  const run=approach(38);
  until(run,()=>run.jump?.phase==='air' && run.jump.up<0);
  const sedan=vehicle('sedan',-1,2);
  run.traffic.push(sedan);
  run.step(dt,0);
  assert.equal(run.crashed,false);
  until(run,()=>sedan.passed);
  assert.equal(run.passes,2);
  until(run,()=>run.jump.height<2.8);
  run.traffic.push(vehicle('truck',0,3));
  run.step(dt,0);
  assert.ok(run.crashed && run.impact.lift>2);
  assert.deepEqual(run.stunts,{airtimeMs:0,rolls:0});
  assert.equal(run.jump,null);
  run.revive();
  assert.equal(run.impact,null);
  assert.equal(run.jump,null);
});
test('在斜板上减速退回路面，重开时清除空中状态',()=>{
  const run=approach(14);
  until(run,()=>run.jump?.phase==='ramp' && run.jump.height>.1);
  until(run,()=>!run.jump,0,-1);
  assert.equal(run.crashed,false);
  assert.equal(run.passes,0);
  const airborne=approach();
  until(airborne,()=>airborne.jump?.phase==='air');
  airborne.reset();
  assert.equal(airborne.jump,null);
  assert.equal(airborne.distance,0);
});

test('子弹时间按飞行物理时长计分，落地只发一次，复活保留，重开清零',()=>{
  const run=approach(27);
  run.x=1.2;
  until(run,()=>run.jump?.flight?.launched);
  const expected=Math.floor(run.jump.flight.duration*1000);
  let ticks=0;
  while(run.jump && ticks++<400) {
    assert.equal(run.stunts.airtimeMs,0);
    run.step(dt*(1-.58*run.bulletTime),0);
  }
  assert.ok(ticks*dt*1000>expected+200);
  assert.deepEqual(run.stunts,{airtimeMs:expected,rolls:1});
  for(let i=0;i<210;i++) run.step(dt,0);
  assert.equal(run.lastStunt,null);
  assert.deepEqual(run.stunts,{airtimeMs:expected,rolls:1});
  run.traffic.push(vehicle('truck',0,2));
  run.step(dt,0);
  assert.equal(run.crashed,true);
  run.revive();
  assert.deepEqual(run.stunts,{airtimeMs:expected,rolls:1});
  run.reset();
  assert.deepEqual(run.stunts,{airtimeMs:0,rolls:0});
});

test('落地同一步撞上其他车辆不计特技',()=>{
  const run=approach(27);
  until(run,()=>run.jump?.phase==='air' && run.jump.up<0 && run.jump.height+run.jump.up*dt<=0);
  run.traffic.push(vehicle('sedan',0,2));
  run.step(dt,0);
  assert.ok(run.crashed);
  assert.equal(run.lastStunt,null);
  assert.deepEqual(run.stunts,{airtimeMs:0,rolls:0});
});
