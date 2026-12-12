import test from 'node:test';
import assert from 'node:assert/strict';
import {GarageLift} from '../src/game/GarageLift.ts';

test('下降沿用旧车，井底等到最后选择的车型就绪，升起后恢复观赏角', () => {
  const lift = new GarageLift('sedan');
  lift.step(.4, 'truck', 'ready', false);
  assert.equal(lift.depth, .5);
  assert.equal(lift.displayed, 'sedan');
  assert.ok(lift.yawOffset > 0);
  lift.step(.4, 'trail', 'loading', false);
  lift.step(.2, 'trail', 'loading', false);
  assert.equal(lift.depth, 1);
  assert.equal(lift.displayed, 'sedan');
  lift.step(.01, 'trail', 'ready', false);
  assert.equal(lift.displayed, 'trail');
  assert.equal(lift.depth, 1);
  lift.step(.475, 'ambulance', 'ready', false);
  assert.equal(lift.depth, .5);
  assert.ok(lift.yawOffset < 0);
  lift.step(.475, 'carrier', 'ready', false);
  assert.equal(lift.displayed, 'trail');
  assert.equal(lift.depth, 0);
  assert.equal(lift.yawOffset, 0);
  lift.step(.8, 'carrier', 'ready', false);
  assert.equal(lift.displayed, 'carrier');
});

test('加载失败时原车回到地面，重试可再次升降', () => {
  const lift = new GarageLift('sedan');
  lift.step(.2, 'trail', 'loading', false);
  assert.equal(lift.moving, false);
  lift.step(.2, 'truck', 'ready', false);
  lift.step(.8, 'trail', 'failed', false);
  lift.step(1, 'trail', 'failed', false);
  assert.equal(lift.displayed, 'sedan');
  assert.equal(lift.moving, false);
  lift.step(.8, 'trail', 'ready', false);
  assert.equal(lift.displayed, 'trail');
});

test('减少动态效果可在途中恢复地面，直接展示已就绪的车型', () => {
  const lift = new GarageLift('truck');
  lift.step(.25, 'carrier', 'ready', false);
  lift.step(.01, 'trail', 'loading', true);
  assert.equal(lift.depth, 0);
  assert.equal(lift.displayed, 'truck');
  lift.step(.01, 'trail', 'ready', true);
  assert.equal(lift.moving, false);
  assert.equal(lift.displayed, 'trail');
});
