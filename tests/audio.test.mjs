import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DrivingAudio} from '../src/game/DrivingAudio.ts';
import {DrivingInput} from '../src/input/DrivingInput.ts';

function setup() {
  const played=[],voices=new Set(),storage=new Map(),sources=new Set();
  globalThis.wx={
    getStorageSync:k=>storage.get(k),setStorageSync:(k,v)=>storage.set(k,v),
    loadSubpackage:args=>{args.success();args.complete();},
    createInnerAudioContext(){
      const voice={
        play(){
          assert.ok(voices.has(this));
          assert.ok(this.volume>=0 && this.volume<=1);
          sources.add(this.src);
          played.push(this.src.split('/').at(-1));
          this.running=true;
        },
        stop(){this.running=false;},
        destroy(){voices.delete(this);},
      };
      voices.add(voice);
      return voice;
    },
  };
  const audio=new DrivingAudio(()=>{});
  const get=name=>[...voices].find(v=>v.src.endsWith(name));
  return {audio,played,voices,get,sources};
}

test('触控滑动、键盘长按和多个按键映射只在操作从松开变为按下时发声',()=>{
  globalThis.wx={};
  const input=new DrivingInput(), presses=[];
  input.subscribe(down=>{if(down)presses.push(down);});
  input.key('KeyW',true);input.key('KeyW',true);input.key('ArrowUp',true);
  input.pointer(1,'gas');input.key('ArrowUp',false);input.key('KeyW',false);
  input.pointer(1,'left');input.pointer(1,'left');input.pointer(2,'left');
  input.pointer(1,'right');input.pointer(2);input.clear();
  input.pointer(3,'gas');input.pointer(3,'brake');input.pointer(3);
  assert.deepEqual(presses,['gas','left','right','gas','brake']);
});

test('同帧过门、落地、奖励各用独立声道，连续触发限频，切后台与静音停止播放',()=>{
  const {audio,played,voices,get}=setup();
  audio.ui('tap');assert.equal(played.length,0);
  audio.activate();audio.ui('tap');audio.ui('tap');
  assert.equal(played.filter(s=>s==='tap.wav').length,1);
  audio.enter('running');audio.gate(6);audio.land(true,true);
  for(const name of ['combo','land','trick']) assert.ok(get(name+'.wav').running);
  assert.equal(get('coast-at-dusk.mp3').running,false);
  audio.setForeground(false);
  assert.ok([...voices].every(v=>!v.running));
  const count=played.length;
  audio.roll();audio.enter('paused');assert.equal(played.length,count);
  audio.setForeground(true);audio.toggle();audio.ui('select');audio.enter('garage');
  assert.equal(played.length,count);
  assert.equal(new DrivingAudio(()=>{}).on,false);
  audio.toggle();assert.ok(get('garage-after-hours.mp3').running);
  audio.dispose();assert.equal(voices.size,0);
});

test('起飞后胎噪降低、子弹时间引擎降调，试驾落地不发奖励音',t=>{
  t.mock.timers.enable({apis:['Date'],now:5000});
  const {audio,get,played}=setup();
  const run={playerModel:'sedan',speed:38,traffic:[],bulletTime:0,jump:null};
  audio.activate();audio.enter('running');audio.update(run,1,.2);
  const rate=get('motor.wav').playbackRate, road=get('asphalt.wav').volume;
  t.mock.timers.tick(50);
  audio.update({...run,jump:{phase:'air'},bulletTime:1},1,.2);
  assert.ok(get('motor.wav').playbackRate<rate && get('motor.wav').playbackRate>rate*.8);
  assert.ok(get('asphalt.wav').volume<road*.1);
  audio.launch(22);
  const launch=get('launch.wav'),lowRate=launch.playbackRate,lowVolume=launch.volume;
  t.mock.timers.tick(2000);
  audio.launch(48);
  assert.ok(launch.playbackRate>lowRate && launch.volume>lowVolume);
  audio.land(true,false);
  assert.ok(played.includes('land.wav') && !played.includes('trick.wav'));
  audio.dispose();
});

test('制动摩擦随车速变化，松开淡出，滑行、腾空、停稳和暂停时无拖音',t=>{
  t.mock.timers.enable({apis:['Date'],now:5000});
  const {audio,get,played}=setup();
  audio.activate();audio.enter('running');
  function drive(speed,pedal,jump=null) {
    t.mock.timers.tick(50);
    audio.update({speed,playerModel:'sedan',traffic:[],jump,bulletTime:0},pedal,0);
  }
  drive(42,0);
  assert.equal(get('skid.wav'),undefined);
  audio.control('brake');
  drive(42,-1);drive(40,-1);
  const skid=get('skid.wav'),loud=skid.volume,fast=skid.playbackRate;
  assert.ok(skid.loop && skid.running && loud>0);
  for(let speed=39;speed>=14;speed--)drive(speed,-1);
  assert.ok(skid.volume<loud && skid.playbackRate<fast);
  assert.equal(played.filter(s=>s==='skid.wav').length,1);
  const held=skid.volume;
  drive(14,0);
  assert.ok(skid.volume>0 && skid.volume<held);
  drive(14,0);drive(14,0);
  assert.equal(skid.running,false);
  drive(28,-1);drive(27,-1,{phase:'air'});
  assert.equal(skid.running,false);
  drive(24,-1);
  assert.ok(skid.running);
  drive(0,-1);
  assert.equal(skid.running,false);
  drive(30,-1);audio.enter('paused');
  assert.equal(skid.running,false);
  audio.dispose();
});

test('资源可读取，音效缓存有上限，倒计时与车库操作都可以正常播放',()=>{
  const {audio,played,voices,sources}=setup();
  audio.activate();
  for(const key of ['select','tap','switch','back'])audio.ui(key);
  audio.enter('garage');audio.garageLift();audio.purchase(true);audio.purchase(false);
  audio.enter('countdown');audio.enter('running');audio.control('gas');audio.control('brake');audio.horn();
  audio.update({speed:30,traffic:[],bulletTime:0},-1,0);
  audio.launch(35);audio.roll();audio.land(true,true);audio.gate(4);audio.gate(6);
  audio.closePass();audio.closePass();
  audio.record();
  assert.ok(played.includes('record.wav'));
  assert.equal(played.filter(s=>s==='close-pass.wav').length,1);
  audio.enter('impact');audio.impact(true);audio.enter('over');
  assert.ok(voices.size<=13);
  assert.ok(played.includes('count.wav') && played.includes('upgrade.wav') && played.includes('finish.wav'));
  const wav=[...sources].filter(s=>s.endsWith('.wav'));
  assert.equal(wav.length,26);
  for(const name of wav){
    const b=readFileSync(new URL('../'+name,import.meta.url));
    assert.equal(b.toString('ascii',0,4),'RIFF');
    assert.equal(b.readUInt32LE(40),b.length-44);
    assert.equal(b.readUInt16LE(22),1);
    assert.equal(b.readUInt16LE(34),16);
  }
  audio.dispose();
});
