import test from 'node:test';
import assert from 'node:assert/strict';
import {DriveAnalytics} from '../src/game/DriveAnalytics.ts';

function setup(t){
  t.mock.timers.enable({apis:['Date'],now:12345000});
  const store=new Map(),events=[];
  globalThis.wx={
    getAccountInfoSync:()=>({miniProgram:{version:'1.2.3'}}),
    setStorageSync:(k,v)=>store.set(k,structuredClone(v)),removeStorageSync:k=>store.delete(k),
    getStorageSync:k=>store.get(k)??'',
    reportEvent:(event,data)=>events.push({event,data}),
  };
  const log=new DriveAnalytics('new');
  return {log,store,events,tick:ms=>t.mock.timers.tick(ms)};
}

test('正式驾驶计时按访问累加，排除加载、暂停、后台、复活倒计时、试驾和停车',t=>{
  const {log,events,tick}=setup(t);
  tick(4000);log.event('resource_ready');
  log.begin('r1','endless','sedan','tutorial',0);
  log.moving(true);
  tick(20000);log.once('first_input',{control:'gas'});log.once('first_input',{control:'left'});
  log.hide('running');log.moving(false);
  tick(85000);log.show('paused');tick(3000);log.moving(true);
  tick(10000);log.moving(false);tick(1000);log.event('revive_offer');
  tick(1500);log.event('revive_choice',{choice:'revive'});tick(1000);
  log.moving(true);log.event('drive_resume',{source:'revive'});tick(9000);log.end('crash');
  tick(4000);log.begin('trial1','trial','trail','trial',0);
  log.moving(true);tick(30000);log.end('trial');
  log.begin('r2','timed','sedan','garage',10);
  log.moving(true);tick(161000);log.moving(false);tick(13000);log.end('timeout');
  assert.equal(events.filter(e=>e.event==='first_input').length,1);
  const resume=events.find(e=>e.event==='drive_resume').data;
  assert.equal(resume.run_id,'r1');assert.equal(resume.run_ms,30000);
  assert.equal(resume.drive_ms,30000);assert.equal(resume.fg_ms,40500);
  assert.deepEqual(events.filter(e=>e.event==='game_start').map(e=>e.data.run_no),[1,1,2]);
  assert.deepEqual(events.filter(e=>e.event==='play_duration').map(e=>e.data.seconds),[30,60,120,200]);
  assert.equal(events.at(-1).data.drive_ms,200000);
  assert.ok(events.every(e=>e.data.cohort==='new' && e.data.version==='1.2.3'));
});

test('切后台后恢复不判退出，下次冷启动仅补记一次未完局，重开沿用访问编号',t=>{
  const {log,events,store,tick}=setup(t);
  log.begin('one','timed','sedan','menu',0);log.moving(true);tick(100);
  log.hide('running');log.show('paused');
  assert.equal(store.size,0);
  log.begin('two','timed','sedan','restart',0);
  log.moving(true);tick(6000);log.hide('running');tick(5000);
  new DriveAnalytics('returning');new DriveAnalytics('returning');
  const exits=events.filter(e=>e.event==='run_exit').map(e=>e.data);
  assert.deepEqual(exits.map(e=>[e.run_id,e.reason]),[['one','restart'],['two','cold_start']]);
  assert.equal(exits[0].visit_id,exits[1].visit_id);
  assert.equal(exits[1].run_ms,6000);
  assert.equal(exits[1].cohort,'new');
  assert.notEqual(events.at(-1).data.visit_id,exits[1].visit_id);
});

test('上报接口和缓存不可用时仍可游戏，本地日志有上限，重复结束不多记',()=>{
  globalThis.wx={};
  const log=new DriveAnalytics('unknown');
  wx.reportEvent=wx.setStorageSync=wx.removeStorageSync=()=>{throw Error('offline');};
  log.begin('test','relay','sedan','chase',15);
  for(let i=0;i<180;i++)log.event('close_pass',{count:1,golden:0});
  log.hide('paused');log.show('paused');log.end('timeout');log.end('timeout');
  assert.equal(log.recent.length,160);
  assert.equal(log.recent.filter(e=>e.event==='game_over').length,1);
});
