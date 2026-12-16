import test from 'node:test';
import assert from 'node:assert/strict';
import {RoadRoute,roadNames,tileLength} from '../src/simulation/RoadRoute.ts';
import {CoastalWeather} from '../src/simulation/CoastalWeather.ts';
import {HighwayRun} from '../src/simulation/HighwayRun.ts';
import {handling,factoryLoadout} from '../src/economy/catalog.ts';

const tick=1/120;
function tour(seed,tutorial=false,count=40) {
  const route=new RoadRoute(seed,tutorial);
  let distance=0;
  return Array.from({length:count},()=>{
    const part=route.at(distance).section;
    distance=part.end;
    return part;
  });
}

test('首驾保留前三段，后续开局换第二段，起步 480 米内必有变化',()=>{
  const intro=tour(26,true,3);
  assert.deepEqual(intro.map(s=>[s.id,s.start]),[['coast',0],['tunnel',480],['bridge',800]]);
  for(let seed=0;seed<100;seed++) {
    assert.deepEqual(tour(seed,true,3),intro);
    const {section,next}=new RoadRoute(seed).at(0);
    assert.equal(section.id,'coast');
    assert.ok([320,480].includes(section.end));
    assert.notEqual(new RoadRoute(seed,false,next.id).at(0).next.id,next.id);
  }
});

test('随机长途里程连续，预告不变，最近三段不重复，按种子可重建',()=>{
  const roads=new Set(),lengths=new Set(),bridgeWeather=new Set(),hours=new Set();
  for(let seed=0;seed<64;seed++) {
    const parts=tour(seed),route=new RoadRoute(seed);
    for(const [i,s] of parts.entries()) {
      assert.ok(!parts.slice(Math.max(0,i-3),i).some(p=>p.id===s.id));
      const at=route.at(s.start);
      assert.deepEqual(at.section,s);
      assert.equal(at.next.start,s.end);
      assert.equal(route.at(s.end-120).next,at.next);
      assert.equal(route.at(s.end-.001).section,at.section);
      assert.equal(route.at(s.end).section,at.next);
      assert.ok([2,3,4].includes((s.end-s.start)/tileLength));
      if(s.id==='tunnel')assert.ok(s.end-s.start<=480);
      if(s.id==='bridge'){bridgeWeather.add(s.weather);hours.add(Math.floor(s.hour));}
      if(s.id==='neon') {
        assert.ok(s.hour>=19.5 || s.hour<3);
        assert.ok(s.endHour<24 && s.endHour>=19.5 || s.endHour%24<=5.5);
      }
      if(s.id==='dawn')assert.ok(s.hour>=4.5 && s.hour<7);
      roads.add(s.id);lengths.add(s.end-s.start);
    }
    assert.deepEqual(route.at(0).section,parts[0]);
    assert.deepEqual(route.at(parts[27].start).section,parts[27]);
  }
  assert.deepEqual(roads,new Set(Object.keys(roadNames)));
  assert.equal(lengths.size,3);
  assert.equal(bridgeWeather.size,4);
  assert.ok(hours.size>12);
});

test('自动时钟、隧道灯光和雨雾跨边界连续，隧道可从晴天驶入暴雨',()=>{
  const w=new CoastalWeather();
  assert.equal(w.clock,'17:30');
  let changed=false;
  for(let seed=0;seed<24;seed++) {
    w.reset(new RoadRoute(seed));
    for(const part of tour(seed)) {
      w.step(.1,part.end-.001);
      const before={minutes:w.minutes,cloud:w.cloud,rain:w.rain,mist:w.mist,tunnel:w.tunnel};
      const toRain=part.id==='tunnel' && part.weather==='clear' && w.road.next.weather==='rain';
      w.step(.1,part.end+.001);
      for(const [field,value] of Object.entries(before)) {
        const delta=Math.abs(w[field]-value);
        assert.ok(delta<.01 || (field==='minutes' && delta>1439.99),part.id+' '+field);
      }
      if(toRain) {
        changed=true;
        w.step(.1,part.start-1);assert.equal(w.rain,0);
        w.step(.1,part.start+100);assert.equal(w.tunnel,1);
        w.step(.1,part.end+10);assert.equal(w.rain,1);assert.equal(w.tunnel,0);
      }
    }
  }
  assert.ok(changed);
});

test('手动时间和天气互相独立，重开保留，恢复自动跟随当前路段',()=>{
  const w=new CoastalWeather();
  w.setTime(12*60);w.choose('fog');
  w.reset(new RoadRoute(26,true));
  const parts=tour(26,true);
  for(const part of parts){
    w.step(5,part.start+100);
    assert.equal(w.clock,'12:00');assert.equal(w.kind,'fog');assert.equal(w.mist,1);
  }
  const storm=parts.find(s=>s.id==='storm');
  w.step(1,storm.start+100);w.choose('auto');
  assert.equal(w.clock,'12:00');assert.equal(w.rain,1);
  w.choose('clear');w.setTime(null);
  assert.equal(w.rain,0);assert.equal(w.autoTime,true);assert.notEqual(w.clock,'12:00');
  w.step(0,0);assert.equal(w.clock,'17:30');
});

test('事件按独立间隔出现，跨多个场景，复活和等待净空不重新抽取',()=>{
  const locations=new Set(),firstDistances=new Set(),firstEvents=new Set();
  for(let seed=0;seed<32;seed++) {
    const r=new HighwayRun(()=>.45),route=new RoadRoute(seed);
    r.reset(false,false,seed);
    const first=r.roadEvents.nextDistance;
    firstEvents.add(r.roadEvents.nextKind);
    firstDistances.add(first);
    assert.ok(first>=420 && first<=760);
    for(let i=0;i<5;i++) {
      const at=r.roadEvents.nextDistance;
      r.distance=at;
      r.traffic=[];r.addRow(-160,true);r.step(tick,0);
      assert.equal(r.roadEvents.nextDistance,at);
      const event=r.roadEvents.nextKind;
      r.traffic=[];r.step(tick,0);
      assert.notEqual(r.roadEvents.nextKind,event);
      assert.equal(r.traffic.filter(c=>c.twinRamp).length,event==='twinRamp'?2:0);
      assert.equal(r.progress.goldenLeft>0,event==='goldenTraffic');
      const next=r.roadEvents.nextDistance;
      assert.ok(next-r.distance>=1100 && next-r.distance<=1900);
      const road=route.at(r.distance);
      locations.add(road.section.id);
      r.crashed=true;r.revive();
      assert.equal(r.roadEvents.nextDistance,next);
      assert.deepEqual(route.at(r.distance),road);
      r.progress.advance(20,r.distance);
    }
    r.reset(false,false,seed);assert.equal(r.roadEvents.nextDistance,first);
    r.reset(false,true,seed);assert.ok(r.roadEvents.nextDistance>=800);
  }
  assert.equal(firstEvents.size,2);
  assert.ok(locations.size>=5);assert.ok(firstDistances.size>=20);
});

function approach(speed,side,model='sedan') {
  const r=new HighwayRun(()=>.45);
  r.distance=r.roadEvents.nextDistance;
  r.traffic=[];
  r.x=side*3.6;
  r.playerModel=model;
  const tune=factoryLoadout();
  if(speed===62)tune.levels.engine=5;
  r.tuning=handling(model,tune);
  r.speed=speed;
  r.step(tick,0);
  return r;
}
test('随机双跳两次都能落地，原厂巡航、满油门、满级引擎和两款车均有足够净空',()=>{
  for(const model of ['sedan','trail'])for(const speed of [22,52,62]) {
    const r=approach(speed,0,model);
    let landings=0,notified=false;
    for(let i=0;i<3600 && landings<2;i++) {
      const before=r.stunts;
      r.step(tick*(1-.58*r.bulletTime),0,speed===22?0:1);
      if(r.rampAhead)notified=true;
      assert.equal(r.crashed,false);
      if(r.stunts!==before) {
        landings++;
        const ahead=r.traffic.filter(c=>c.z<0);
        assert.ok(ahead.every(c=>-c.z>=(landings===1?35:75)));
      }
    }
    assert.equal(landings,2);assert.ok(notified);
    assert.equal(r.landings,2);
    assert.equal(r.passes,2);assert.equal(r.progress.closePasses,0);
    assert.ok(r.traffic.some(c=>!c.twinRamp && c.z<0));
    r.crashed=true;r.revive();
    assert.equal(r.landings,2);
    r.reset();
    assert.equal(r.landings,0);
  }
});

test('可从两侧全程绕行，不重复发放跳板和特技奖励',()=>{
  for(const side of [-1,1]) {
    const r=approach(52,side);
    for(let i=0;i<1500 && r.passes<2;i++)r.step(tick,0,1);
    assert.equal(r.passes,2);assert.equal(r.crashed,false);assert.equal(r.stunts.airtimeMs,0);
  }
  const r=approach(52,0);
  assert.equal(r.traffic.filter(c=>c.twinRamp).length,2);
  r.crashed=true;r.revive();
  r.traffic=[];r.step(tick,0);
  assert.equal(r.traffic.some(c=>c.twinRamp),false);
  r.traffic=[];r.distance=r.roadEvents.nextDistance;r.step(tick,0);
  assert.ok(r.progress.goldenLeft>0);
  r.progress.advance(20,r.distance);
  r.traffic=[];r.distance=r.roadEvents.nextDistance;r.step(tick,0);
  assert.equal(r.traffic.filter(c=>c.twinRamp).length,2);
});

test('双跳只预告第一辆拖车，长时间停车后前方能恢复正常车流',()=>{
  const r=approach(52,0);
  const first=r.traffic.find(car=>car.twinRamp==='first');
  const second=r.traffic.find(car=>car.twinRamp==='second');
  first.z=-23;second.z=-143;
  r.step(tick,0);
  assert.equal(r.rampAhead,23);
  first.z=-19;second.z=-139;
  assert.equal(r.rampAhead,null);
  first.z=-321;second.z=-441;
  r.step(tick,0);
  assert.equal(r.traffic.some(car=>car.twinRamp),false);
  assert.ok(r.traffic.some(car=>car.z<0));
});

test('首驾教学、接力、试驾都不会插入额外跳板',()=>{
  for(const kind of ['first','relay','trial']) {
    const r=new HighwayRun(()=>.05);
    r.reset(kind==='relay',kind==='first');
    if(kind==='trial')r.roadEvents=null;
    r.distance=1200;
    if(kind!=='first')r.traffic=[];
    for(let i=0;i<30;i++)r.step(tick,0);
    assert.equal(r.traffic.some(c=>c.twinRamp),false);
    assert.equal(r.progress.goldenLeft,0);
    assert.equal(r.rampAhead,null);
  }
});
