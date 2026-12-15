import assert from 'node:assert/strict';
import test from 'node:test';
import {HighwayRun} from '../src/simulation/HighwayRun.ts';
import {readProfile,settleRun} from '../src/storage/playerProfile.ts';
import {rewards} from '../src/economy/rewards.ts';

function cross(run,offset=0) {
  const gate=run.relay;
  run.distance=gate.nextDistance+.25;
  run.x=gate.gateX+offset;
  return gate.advance(run,run.distance-.5,run.x,1/120);
}

test('追时接力避开第一排车，连续过门每第三道多加两秒，漏门清空连击',()=>{
  const run=new HighwayRun(()=>.05);
  run.reset(true);
  const gate=run.relay;
  assert.equal(run.traffic[0].lane,0);
  assert.equal(gate.lane,1);
  run.traffic=[];
  assert.equal(cross(run),4);
  assert.notEqual(gate.lane,1);
  assert.equal(cross(run),4);
  assert.equal(gate.bonus,6);
  assert.equal(cross(run),6);
  assert.equal(cross(run,1.8),0);
  assert.equal(gate.streak,0);
  assert.equal(gate.passed,3);
  assert.equal(gate.bestStreak,3);
  assert.equal(cross(run),4);
  run.crashed=true;
  run.revive();
  assert.equal(gate.streak,0);
  assert.equal(gate.passed,4);
  run.reset();
  assert.equal(run.relay,null);
});

test('按跨过门线瞬间的车身位置计分，同一道门只发一次奖励，撞车时不发',()=>{
  const run=new HighwayRun(()=>.05);
  run.reset(true);
  const gate=run.relay;
  run.distance=gate.nextDistance+.25;
  run.x=gate.gateX+1.7;
  assert.equal(gate.advance(run,run.distance-.5,gate.gateX+1.5,1/120),4);
  assert.equal(gate.advance(run,run.distance,run.x,1/120),0);
  run.crashed=true;
  assert.equal(cross(run),0);
  assert.equal(gate.passed,1);
});

test('旧档保留里程和余额，接力按过门数记录，结算重试只发一次里程币',async()=>{
  const store=new Map();
  globalThis.wx={getStorageSync:k=>structuredClone(store.get(k) ?? ''),setStorageSync:(k,v)=>store.set(k,structuredClone(v))};
  const old={runId:'old',mode:'timed',vehicle:'sedan',version:1,distance:500,passes:0,finishedAt:1};
  await settleRun(old);
  delete store.get('afterglow.minigame.profile.v1').profile.best.relay;
  assert.deepEqual((await readProfile()).best,{timed:500,endless:0,relay:0});
  const score={...old,mode:'relay',runId:'relay',gates:3,passes:1};
  assert.equal((await settleRun(score)).result.gateBonus,6);
  assert.equal((await settleRun(score)).profile.balance,29);
  await settleRun({...score,runId:'relay2',distance:800,gates:2});
  assert.deepEqual((await readProfile()).best,{timed:500,endless:0,relay:3});
  assert.equal(rewards({...old,gates:3}).gateBonus,0);
  assert.throws(()=>rewards({...score,gates:-1}),/过门次数无效/);
});
