import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {loadPlayerAsset, disposePlayerModel} from '../src/render/playerAsset.ts';
import {changeEquipment, readProfile, settleRun} from '../src/storage/playerProfile.ts';
import {DrivingInput} from '../src/input/DrivingInput.ts';
import {loadAssetPack} from '../src/platform/subpackages.ts';
import {rewardVersion, rewards, stuntCoins} from '../src/economy/rewards.ts';

test('滞空余量和横滚圈数累计，三种模式均可结算，旧版账单和重试不增发',async()=>{
  const store=new Map();
  globalThis.wx={getStorageSync:k=>structuredClone(store.get(k) ?? ''),setStorageSync:(k,v)=>store.set(k,structuredClone(v))};
  assert.equal(stuntCoins({airtimeMs:499,rolls:0}),0);
  assert.equal(stuntCoins({airtimeMs:500,rolls:0}),1);
  assert.throws(()=>stuntCoins({airtimeMs:10,rolls:-1}),/特技数据无效/);
  const score={runId:'stunt',mode:'relay',vehicle:'sedan',version:rewardVersion,distance:100,passes:1,
    gates:2,stunts:{airtimeMs:1850,rolls:2},finishedAt:1};
  for(const mode of ['endless','timed','relay']) assert.equal(rewards({...score,mode}).stuntBonus,13);
  assert.equal(rewards({...score,version:1}).total,9);
  assert.equal((await settleRun(score)).result.stuntBonus,13);
  assert.equal((await settleRun(score)).profile.balance,19);
});

test('分包合并并发请求，失败后可重试，成功后复用', async () => {
  const requests=[];
  globalThis.wx={loadSubpackage:options=>requests.push(options)};
  const first=loadAssetPack('controls');
  assert.equal(loadAssetPack('controls'),first);
  assert.equal(requests.length,1);
  requests[0].fail({errMsg:'下载中断'});
  await assert.rejects(first,/下载中断/);
  const retry=loadAssetPack('controls');
  requests[1].success();
  await retry;
  await loadAssetPack('controls');
  assert.equal(requests.length,2);
});

test('默认轿车直接读取，已选薄荷越野的存档等待车型分包就绪后再解析', async () => {
  const downloads=[],reads=[];
  globalThis.wx = {getStorageSync:k=>k==='afterglow.vehicle'?'trail':'',
    loadSubpackage:options=>downloads.push(options),
    getFileSystemManager:()=>({readFile:async ({filePath, success})=>{
      reads.push(filePath);
      const bytes=await readFile(new URL('../'+filePath,import.meta.url));
      success({data:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)});
    }})};
  const profile=await readProfile();
  for (const kind of ['sedan',profile.selected]) {
    const loading=loadPlayerAsset(kind);
    assert.deepEqual(reads,['runtime/assets/coastal-sedan.bin']);
    if(kind==='trail') {
      assert.equal(downloads[0].name,'trail');
      downloads[0].success();
    } else assert.equal(downloads.length,0);
    const player=await loading;
    assert.equal(player.kind,kind);
    assert.equal(player.headlights.length,2);
    player.setWheelTravel(10);
    player.setPaint('#587caa');
    player.setReviveOpacity(.5);
    disposePlayerModel(player.model);
  }
  assert.deepEqual(reads,['runtime/assets/coastal-sedan.bin','trail/mint-trail.bin']);
});

test('本局结算可重试，余额、选车、改装与模式纪录可重读', async () => {
  const store=new Map();
  globalThis.wx={getStorageSync:k=>structuredClone(store.get(k) ?? ''),setStorageSync:(k,v)=>store.set(k,structuredClone(v))};
  const score={runId:'first',mode:'timed',vehicle:'sedan',version:1,distance:12000,passes:2,finishedAt:123};
  assert.equal((await settleRun(score)).result.total,246);
  assert.equal((await settleRun(score)).profile.balance,246);
  await changeEquipment('trail',{type:'buyCar'});
  await changeEquipment('trail',{type:'selectCar'});
  await changeEquipment('trail',{type:'upgrade',part:'engine',level:0});
  const profile=await readProfile();
  assert.equal(profile.balance,63);
  assert.equal(profile.selected,'trail');
  assert.equal(profile.loadouts.trail.levels.engine,1);
  assert.deepEqual(profile.best,{timed:12000,endless:0,relay:0});
  wx.setStorageSync=()=>{throw Error('存储已满');};
  await assert.rejects(changeEquipment('trail',{type:'upgrade',part:'engine',level:1}),/存储已满/);
  assert.deepEqual(await readProfile(),profile);
});

test('较早一局的结算重试仍返回原收据', async () => {
  const store=new Map();
  globalThis.wx={getStorageSync:k=>structuredClone(store.get(k) ?? ''),setStorageSync:(k,v)=>store.set(k,structuredClone(v))};
  const score={runId:'one',mode:'endless',vehicle:'sedan',version:1,distance:500,passes:0,finishedAt:1};
  const first=await settleRun(score);
  await settleRun({...score,runId:'two'});
  const replay=await settleRun(score);
  assert.deepEqual(replay.result,first.result);
  assert.equal(replay.profile.balance,20);
});

test('触控按触点独立释放，切换手动后旧体感回调失效', () => {
  let receive, fail, orient;
  globalThis.wx={onAccelerometerChange:cb=>{receive=cb;}, offAccelerometerChange:()=>{},
    startAccelerometer:options=>{fail=options.fail;},stopAccelerometer:()=>{},onDeviceOrientationChange:cb=>{orient=cb;}};
  const input=new DrivingInput();
  input.pointer(1,'left'); input.pointer(2,'gas');
  assert.equal(input.steering,-1); assert.equal(input.pedal,1);
  input.pointer(1); assert.equal(input.pedal,1); assert.equal(input.steering,0);
  input.clear(); assert.equal(input.pedal,0);
  const notices=[];
  input.calibrate(note=>notices.push(note));
  receive({y:-.1}); receive({y:-.5});
  assert.equal(input.mode,'tilt');
  assert.ok(input.steering>0);
  orient({value:'landscapeReverse'});
  receive({y:0}); receive({y:.5});
  assert.ok(input.steering>0);
  input.cancelMotion(); fail();
  assert.equal(input.mode,'manual'); assert.equal(input.steering,0);
  assert.equal(notices.length,1);
});
