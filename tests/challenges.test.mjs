import test from 'node:test';
import assert from 'node:assert/strict';
import {RunChallenges} from '../src/simulation/RunChallenges.ts';
import {HighwayRun} from '../src/simulation/HighwayRun.ts';
import {settleRun,readProfile} from '../src/storage/playerProfile.ts';
import {rewardVersion,rewards} from '../src/economy/rewards.ts';

test('无纪录隐藏，追平不庆祝，过线后等特技让位，复活不重复播报',()=>{
  const first=new RunChallenges('endless',0,true);
  first.step(.1,42,1,30,0,false);
  assert.equal(first.chasing,false);assert.equal(first.broken,false);
  const run=new HighwayRun(()=>.5);
  const c=run.progress.challenges=new RunChallenges('endless',100,true);
  c.step(.1,100.99,1,30,0,false);
  assert.equal(c.broken,false);assert.equal(c.remaining,1);
  c.step(.1,101,1,30,0,false);
  assert.ok(c.broken);assert.equal(c.showRecord(.1,true),false);
  assert.ok(c.showRecord(.1,false));assert.equal(c.showRecord(2,false),false);
  run.crashed=true;run.revive();
  assert.equal(run.progress.challenges,c);
  c.step(.1,151,2,25,0,false);assert.equal(c.showRecord(.1,false),false);
  assert.equal(c.celebration,0);
  run.reset();assert.equal(run.progress.challenges,null);
});

test('限时按米，接力仅按成功过门次数，计时门占用时保留庆祝',()=>{
  const timed=new RunChallenges('timed',80);
  const relay=new RunChallenges('relay',2,true);
  timed.step(.1,98,1,30,0,false);relay.step(.1,900,1,30,2,false);
  assert.ok(timed.broken);assert.ok(!relay.broken);assert.equal(relay.remaining,1);
  relay.step(.1,901,1,30,3,false);
  assert.equal(relay.score,3);assert.ok(relay.broken);
  for(let i=0;i<15;i++)assert.ok(!relay.showRecord(.1,true));
  assert.equal(relay.celebration,0);
  assert.ok(relay.showRecord(.1,false));
});

test('连续高速低于阈值清零，碰撞重置两项进行中的挑战，已达成条件保留',()=>{
  const c=new RunChallenges('endless',10,false,0,{speedKmh:108,seconds:2,safeMeters:100});
  c.step(1,30,30,30,0,false);
  c.step(.1,32,2,29,0,false);
  assert.equal(c.highSeconds,0);assert.equal(c.safeMeters,32);
  c.step(1,62,30,30,0,false);c.step(1,92,30,30,0,true);
  assert.equal(c.highSeconds,0);assert.equal(c.safeMeters,0);assert.ok(!c.highDone);
  c.step(2,152,60,30,0,false);assert.ok(c.highDone);assert.ok(!c.safeDone);
  c.step(2,192,40,20,0,false);assert.ok(c.safeDone);
  c.step(.1,194,2,20,0,true);assert.ok(c.highDone && c.safeDone);
});

test('破纪录奖每种模式只发一次，失败重试、重复结算、旧版收据均不会增发',async()=>{
  const store=new Map();
  let full=false;
  globalThis.wx={getStorageSync:k=>structuredClone(store.get(k)??''),setStorageSync:(k,v)=>{
    if(full)throw Error('full');
    store.set(k,structuredClone(v));
  }};
  const score=(mode,distance,id)=>({mode,vehicle:'sedan',distance,passes:0,version:rewardVersion,
    gates:mode==='relay'?distance:0,finishedAt:1,runId:mode+id});
  for(const mode of ['endless','timed','relay']) {
    const initial=score(mode,10,'a');
    assert.equal((await settleRun(initial)).result.recordBonus,0);
    assert.equal((await settleRun(score(mode,10,'b'))).result.recordBonus,0);
    const improved=score(mode,11,'c');
    full=true;await assert.rejects(settleRun(improved));full=false;
    assert.equal((await readProfile()).best[mode],10);
    const {profile,result}=await settleRun(improved);
    assert.equal(result.recordBonus,5);
    assert.equal(result.total,rewards(result).total);
    assert.equal((await settleRun(improved)).profile.balance,profile.balance);
    assert.equal((await settleRun(score(mode,12,'d'))).result.recordBonus,0);
    assert.equal((await settleRun(improved)).result.balance,result.balance);
    assert.equal(rewards({...result,version:5}).recordBonus,0);
  }
});
