import test from 'node:test';
import assert from 'node:assert/strict';
import {GarageRotation} from '../src/game/GarageRotation.ts';

function swipe(speed, {releaseMs = 100, allowCoast = true} = {}) {
  const rotation = new GarageRotation();
  rotation.beginDrag(0);
  for (let ms = 10; ms <= 100; ms += 10) rotation.rotateBy(speed * .01, ms, true);
  rotation.endDrag(releaseMs, allowCoast);
  return rotation;
}

test('左右快甩沿原方向减速，停留后平滑接回巡展', () => {
  for (const direction of [-1, 1]) {
    const rotation = swipe(direction * 5);
    let previousTravel = Infinity;
    for (let ms = 200; ms <= 900; ms += 100) {
      const previousAngle = rotation.angle;
      rotation.step(.1, ms, false);
      const travel = direction * (rotation.angle - previousAngle);
      assert.ok(travel > 0 && travel < previousTravel);
      previousTravel = travel;
    }
    rotation.step(.1, 1000, false);
    const parked = rotation.angle;
    rotation.step(.1, 1800, false);
    assert.equal(rotation.angle, parked);
    rotation.step(.1, 2100, false);
    assert.ok(rotation.angle > parked && rotation.angle - parked < .1 * Math.PI / 12);
    const beforeCruise = rotation.angle;
    rotation.step(.1, 3300, false);
    assert.ok(Math.abs(rotation.angle - beforeCruise - .1 * Math.PI / 12) < 1e-10);
  }
});

test('慢拖、停稳、取消和减少动态效果均可保持松手角度', () => {
  for (const rotation of [swipe(.3), swipe(5, {releaseMs:250}), swipe(5, {allowCoast:false})]) {
    const released = rotation.angle;
    rotation.step(.1, 400, false);
    assert.equal(rotation.angle, released);
  }
  const rotation = swipe(5);
  const released = rotation.angle;
  rotation.step(.1, 250, true);
  rotation.step(.1, 400, false);
  assert.equal(rotation.angle, released);
});

test('滑行终点与刷新率无关，再次按住可立即接管和反向甩动', () => {
  const a = swipe(6), b = swipe(6);
  for (let ms = 110; ms <= 1100; ms += 10) a.step(.01, ms, false);
  for (let ms = 200; ms <= 1100; ms += 100) b.step(.1, ms, false);
  assert.equal(a.angle, b.angle);
  const rotation = swipe(6);
  rotation.step(.1, 200, false);
  const held = rotation.angle;
  rotation.beginDrag(200);
  rotation.step(.1, 400, false);
  assert.equal(rotation.angle, held);
  rotation.rotateBy(.2, 450, true);
  rotation.rotateBy(-.15, 470, true);
  rotation.endDrag(470, true);
  const released = rotation.angle;
  rotation.step(.1, 570, false);
  assert.ok(rotation.angle < released);
});
