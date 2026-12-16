import test from 'node:test';
import assert from 'node:assert/strict';
import {readProfile, settleRun, changeEquipment, migrateProfile} from '../src/storage/playerProfile.ts';
import {rewardVersion} from '../src/economy/rewards.ts';

const key='afterglow.minigame.profile.v1';
const score={runId:'first',version:rewardVersion,mode:'endless',vehicle:'sedan',distance:500,passes:0,finishedAt:1};
const paint=color=>changeEquipment('sedan',{type:'paint',color});
function setup() {
  const store=new Map();
  globalThis.wx={getStorageSync:k=>structuredClone(store.get(k)??''),setStorageSync:(k,v)=>store.set(k,structuredClone(v))};
  return store;
}

test('单局 500 米与累计里程分开，解锁不改变余额、付费等级或已装车漆',async()=>{
  setup();
  await settleRun({...score,runId:'short',distance:499.99});
  const short=await settleRun({...score,runId:'shorter',distance:300});
  assert.equal(short.profile.career.total,799);
  await assert.rejects(paint('aurora'),/尚未解锁/);
  const {profile,result}=await settleRun(score);
  assert.deepEqual(result.unlocked,['first500']);
  assert.equal(profile.loadouts.sedan.paint,null);
  assert.equal(result.total,20); // 里程 10 + 里程碑 5 + 首破 5
  const applied=await paint('aurora');
  assert.equal(applied.balance,profile.balance);
  assert.equal(applied.loadouts.sedan.levels.paintwork,0);
  await assert.rejects(paint('gold'),/尚未解锁/);
  await paint(null);
  await paint('aurora');
  assert.equal((await readProfile()).balance,profile.balance);
  assert.deepEqual((await settleRun({...score,runId:'again'})).result.unlocked,[]);
});

test('接力按实际米数成长，黄金车流只算一次，存档失败、最新与历史收据重放不重复累计',async()=>{
  setup();
  const save=wx.setStorageSync;
  const a={...score,mode:'relay',distance:400,gates:2,landings:9,passes:35,closePasses:19};
  const b={...score,runId:'next',mode:'timed',distance:9600,passes:2,closePasses:1,goldenPasses:1,landings:1};
  const first=await settleRun(a);
  assert.deepEqual(first.result.unlocked,[]);
  wx.setStorageSync=(k,v)=>{if(k===key)throw Error('写入失败');save(k,v);};
  await assert.rejects(settleRun(b),/写入失败/);
  assert.deepEqual(await readProfile(),first.profile);
  wx.setStorageSync=save;
  const next=await settleRun(b);
  const {career}=next.profile;
  assert.deepEqual(career,{best:9600,total:10000,close:20,landings:10,earned:['first500','air10','close20','total10k']});
  assert.deepEqual(next.result.unlocked,career.earned);
  assert.deepEqual(await settleRun(b),next);
  assert.deepEqual((await settleRun(a)).profile,next.profile);
  await changeEquipment('trail',{type:'buyCar'});
  const p=await changeEquipment('trail',{type:'paint',color:'lagoon'});
  assert.equal(p.loadouts.trail.paint,'lagoon');
  assert.equal(p.loadouts.sedan.paint,null);
  await assert.rejects(settleRun({...score,runId:'bad',landings:-1}),/成就次数无效/);
});

test('旧档按两种距离纪录与最近收据保守补记，接力门数不充当米数',async()=>{
  const store=setup();
  const profile=migrateProfile(k=>k==='afterglow.distance'?'500':null);
  assert.deepEqual(profile.career.earned,['first500']);
  delete profile.career;
  profile.best={endless:300,timed:450,relay:600};
  store.set(key,{profile,receipt:{...score,mode:'timed',distance:450}});
  assert.deepEqual((await readProfile()).career,{best:450,total:750,close:0,landings:0,earned:[]});
  store.get(key).receipt={...score,mode:'relay',distance:530};
  const migrated=await paint('aurora');
  assert.deepEqual(migrated.career,{best:530,total:1280,close:0,landings:0,earned:['first500']});
  assert.deepEqual(await readProfile(),migrated);
  assert.equal(migrated.balance,0);
});
