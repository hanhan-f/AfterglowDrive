import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {loadPlayerAsset, disposePlayerModel} from '../src/render/playerAsset.ts';
import {changeEquipment, readProfile, settleRun} from '../src/storage/playerProfile.ts';
import {DrivingInput} from '../src/input/DrivingInput.ts';

test('两辆可驾驶车辆可直接从小游戏本地文件解析', async () => {
  globalThis.wx = {getFileSystemManager:()=>({readFile:async ({filePath, success})=>{
    const bytes=await readFile(new URL('../'+filePath,import.meta.url));
    success({data:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)});
  }})};
  for (const kind of ['sedan','trail']) {
    const player=await loadPlayerAsset(kind);
    assert.equal(player.kind,kind);
    assert.equal(player.headlights.length,2);
    player.setWheelTravel(10);
    player.setPaint('#587caa');
    player.setReviveOpacity(.5);
    disposePlayerModel(player.model);
  }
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
  assert.deepEqual(profile.best,{timed:12000,endless:0});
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
