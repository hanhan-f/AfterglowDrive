import assert from 'node:assert/strict';
import test from 'node:test';
import {factoryLoadout, handling, maxLevel} from '../src/economy/catalog.ts';
import {HighwayRun} from '../src/simulation/HighwayRun.ts';

for (const [vehicle,top] of Object.entries({sedan:52,trail:50,ambulance:48.6,truck:42,nitro:61,stunt:55})) {
  test(vehicle+' 各级引擎同时提高加速度与可达到的极速',()=>{
    let previousGain=0, previousTop=0;
    for(let level=0;level<=maxLevel;level++) {
      // 固定车流在左侧两条车道，让右车道有足够长的直线实测极速。
      const run=new HighwayRun(()=>0);
      const loadout=factoryLoadout();
      loadout.levels.engine=level;
      run.playerModel=vehicle;
      run.tuning=handling(vehicle,loadout);
      run.x=3.6;
      const start=run.speed;
      for(let i=0;i<120;i++)run.step(1/120,0,1);
      const gain=run.speed-start;
      assert.ok(Math.abs(gain-run.tuning.acceleration)<1e-9 && gain>previousGain);
      for(let i=0;i<1200;i++)run.step(1/120,0,1);
      assert.equal(run.crashed,false);
      assert.equal(run.speed,top+2*level);
      assert.ok(run.speed>previousTop);
      previousGain=gain;
      previousTop=run.speed;
      run.step(1/120,0,0);
      assert.ok(run.speed<previousTop);
    }
  });
}
