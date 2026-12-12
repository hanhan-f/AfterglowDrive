import test from 'node:test';
import assert from 'node:assert/strict';
import {HighwayRun} from '../src/simulation/HighwayRun.ts';

test('碰撞后复活保留成绩与车型，扶正车辆并腾出起步车道', () => {
  const run = new HighwayRun(() => .45);
  run.playerModel = 'trail';
  run.passes = 3;
  for (let i = 0; i < 1200 && !run.crashed; i++) run.step(1 / 120, 0);
  assert.ok(run.crashed);
  const distance = run.distance;
  for (let i = 0; i < 480; i++) run.stepImpact(1 / 120);
  const otherLane = {...run.traffic[0], id:run.nextId++, lane:0, x:-3.6, z:-14};
  run.traffic.push(otherLane);
  run.revive();
  assert.equal(run.distance, distance);
  assert.equal(run.passes, 3);
  assert.equal(run.playerModel, 'trail');
  assert.equal(run.impact, null);
  assert.equal(run.x, 0);
  assert.ok(run.traffic.includes(otherLane));
  assert.ok(run.traffic.every(car => car.lane !== 1 || car.z < -32 || car.z > 18));
  for (let i = 0; i < 120; i++) run.step(1 / 120, 0);
  assert.equal(run.crashed, false);
  assert.ok(run.distance > distance);
});
