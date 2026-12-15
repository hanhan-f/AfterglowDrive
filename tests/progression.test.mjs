import test from 'node:test';
import assert from 'node:assert/strict';
import {HighwayRun} from '../src/simulation/HighwayRun.ts';
import {DriveProgress} from '../src/simulation/DriveProgress.ts';
import {goldenSeconds} from '../src/simulation/RoadEvents.ts';
import {nextGoal, rewards,rewardVersion} from '../src/economy/rewards.ts';
import {claimFirstDrive,settleRun} from '../src/storage/playerProfile.ts';

const tick=1/120;
function mockStorage() {
  const store=new Map();
  globalThis.wx={getStorageSync:k=>structuredClone(store.get(k) ?? ''),setStorageSync:(k,v)=>store.set(k,structuredClone(v))};
  return store;
}

test('仅空档主动进入首驾，中途退出、已有档、旧版纪录和存储异常都不反复教学',()=>{
  const store=mockStorage();
  assert.equal(claimFirstDrive(),true);
  assert.equal(claimFirstDrive(),false);
  for(const key of ['afterglow.vehicle','afterglow.distance','afterglow.timed.distance','afterglow.minigame.profile.v1']) {
    store.clear();store.set(key,0);
    assert.equal(claimFirstDrive(),false);
  }
  store.clear();
  wx.setStorageSync=()=>{throw new Error('满');};
  assert.equal(claimFirstDrive(),false);
  wx.getStorageSync=()=>{throw new Error('无法读取');};
  assert.equal(claimFirstDrive(),false);
});

test('首驾自动对正跳板，十秒内落地，主动操作和无输入都能过渡到正常车流',()=>{
  for(const active of [true,false]) {
    const run=new HighwayRun(()=>.45);
    run.reset(false,true);
    const seen=new Set();
    let landing;
    for(let i=0;i<25*120 && run.guide;i++) {
      const stage=run.guide.stage;
      seen.add(stage);
      const pedal=!active?0:stage==='brake'?-1:stage==='release'?0:1;
      run.step(tick*(1-.58*run.bulletTime),active && (run.guide.aligning || stage==='steer')?1:0,pedal);
      if(run.stunts.airtimeMs)landing??=i*tick;
      assert.equal(run.crashed,false);
    }
    assert.ok(landing<10);
    assert.equal(run.guide,null);
    assert.equal(run.passes,2);
    assert.equal(run.progress.closePasses,0);
    assert.ok(seen.has('steer') && seen.has('brake') && seen.has('free'));
    assert.equal(seen.has('release'),active);
    assert.ok(run.traffic.some(c=>c.z<=-120));
    run.reset();
    assert.equal(run.guide,null);
    assert.equal(run.progress.closePasses,0);
  }
});

test('惊险超车按车身间隙判定，30 厘米以内完整超过才奖励，撞车不计分',()=>{
  for(const [x,close,crashed] of [[1.62,1,false],[1.61,0,false],[1.85,1,false],[0,0,false],[2.1,0,true]]) {
    const r=new HighwayRun(()=>.05);
    const car=r.traffic[0];
    assert.equal(car.kind,'sedan');
    car.z=-3;
    r.x=-x;
    for(let i=0;i<30;i++)r.step(tick,0);
    assert.equal(r.progress.closePasses,0);
    for(let i=0;i<120;i++)r.step(tick,0);
    assert.equal(r.crashed,crashed);
    assert.equal(r.passes,crashed?0:1);
    assert.equal(r.progress.closePasses,close);
    assert.equal(r.progress.closePassLeft>0,!!close);
    r.progress.advance(1.2,r.distance);
    assert.equal(r.progress.closePassLeft,0);
  }
});

test('撤回未完成的贴身超车后正常超越不奖励，复活只保留已完成的惊险超车',()=>{
  const r=new HighwayRun(()=>.05);
  const car=r.traffic[0];
  car.z=-3;r.x=-1.7;
  r.step(tick,0);
  assert.ok(car.closePass);
  car.z=-5;r.x=0;
  for(let i=0;i<120;i++)r.step(tick,0);
  assert.equal(r.passes,1);
  assert.equal(r.progress.closePasses,0);
  r.progress.recordClosePass();
  car.closePass=true;
  r.crashed=true;r.revive();
  assert.equal(car.closePass,false);
  assert.equal(r.progress.closePassLeft,0);
  assert.equal(r.progress.closePasses,1);
  r.reset();
  assert.equal(r.progress.closePasses,0);
});

test('三种模式普通超车只计数，惊险超车按辆发奖，不叠加倍率',()=>{
  for(const mode of ['endless','timed','relay']) {
    const score={mode,version:rewardVersion,distance:0,passes:12};
    assert.equal(rewards(score).total,0);
    assert.equal(rewards({...score,closePasses:2}).total,10);
    for(const closePasses of [-1,.5,13])assert.throws(()=>rewards({...score,closePasses}),/惊险超车/);
  }
});

test('黄金车流只翻倍完整惊险超车，倒计时结束时保留已获得的弹字和奖励',()=>{
  for(const [x,remaining,close,golden] of [[0,12,0,0],[1.7,12,1,1],[1.7,.25,1,0],[2.1,12,0,0]]) {
    const r=new HighwayRun(()=>.05);
    r.reset(false,false,1);
    r.distance=r.roadEvents.nextDistance;
    r.traffic=[r.traffic[0]];
    r.traffic[0].z=-20;
    r.step(tick,0);
    assert.equal(r.progress.goldenLeft,goldenSeconds);
    r.progress.goldenLeft=remaining;
    r.traffic[0].z=-3;
    r.x=-x;
    for(let i=0;i<120;i++)r.step(tick,0);
    assert.equal(r.progress.closePasses,close);
    assert.equal(r.progress.goldenPasses,golden);
    assert.equal(r.progress.lastPassGolden,!!golden);
    if(golden) {
      const left=r.progress.goldenLeft;
      r.crashed=true;r.step(1,0);r.revive();
      assert.equal(r.progress.goldenLeft,left);
      assert.equal(r.progress.goldenPasses,1);
      r.progress.goldenLeft=.05;
      r.progress.recordClosePass();r.progress.advance(.1,r.distance);
      assert.ok(r.progress.closePassLeft>0 && r.progress.lastPassGolden);
      r.progress.recordClosePass();
      assert.equal(r.progress.lastPassGolden,false);
      assert.equal(r.progress.goldenPasses,2);
      r.reset();assert.equal(r.progress.goldenPasses,0);assert.equal(r.progress.goldenLeft,0);
    }
  }
});

test('黄金车流收据包含双倍次数，旧版原值复算，存档失败和重复结算不多发',async()=>{
  const store=mockStorage();
  const score={runId:'golden',mode:'endless',vehicle:'sedan',version:rewardVersion,distance:0,
    passes:8,closePasses:3,goldenPasses:2,finishedAt:1};
  assert.equal(rewards(score).total,25);
  assert.equal(rewards({...score,mode:'timed'}).total,25);
  assert.equal(rewards({...score,version:4}).total,15);
  for(const goldenPasses of [-1,.5,4])assert.throws(()=>rewards({...score,goldenPasses}),/黄金车流/);
  assert.throws(()=>rewards({...score,mode:'relay'}),/黄金车流/);
  const write=wx.setStorageSync;
  wx.setStorageSync=()=>{throw Error('存储空间不足');};
  await assert.rejects(settleRun(score));
  assert.equal(store.size,0);
  wx.setStorageSync=write;
  const {result}=await settleRun(score);
  assert.equal(result.goldenPasses,2);assert.equal(result.passBonus,25);
  assert.equal((await settleRun(score)).profile.balance,25);
  await settleRun({...score,runId:'old',version:4});
  assert.equal((await settleRun(score)).profile.balance,40);
});

test('跨里程碑逐档加币，结算重试及旧版本不重复发奖',async()=>{
  mockStorage();
  const score={runId:'progress',vehicle:'sedan',mode:'endless',version:rewardVersion,passes:3,
    closePasses:1,distance:500,finishedAt:1};
  const p=new DriveProgress();
  for(const [distance,bonus,next] of [[299.99,0,300],[300,2,500],[500,5,1000],[1000,10,2000],
    [2000,18,5000],[5000,30,10000],[10000,50,15000],[15000,70,20000]]) {
    p.advance(tick,distance);
    assert.equal(p.goal.target,next);
    assert.equal(rewards({...score,distance}).milestoneBonus,bonus);
    assert.equal(nextGoal(distance).target,next);
  }
  assert.equal(rewards({...score,version:2}).total,19);
  assert.equal(rewards({...score,version:3,passStats:{close:1,bestCombo:3,extraUnits:1}}).total,29);
  assert.equal(rewards(score).total,20);
  assert.equal((await settleRun(score)).profile.balance,20);
  assert.equal((await settleRun(score)).profile.balance,20);
});
