const fullTurn = Math.PI * 2;
const cruiseSpeed = fullTurn / 24;
const pauseMs = 1000;
const rampMs = 1200;

export class GarageRotation {
  angle = 0;
  private resumeAt = -Infinity;
  private lastDragMs: number | null = null;
  private dragSpeed = 0;
  private coast: {startMs: number; durationMs: number; startAngle: number; speed: number} | null = null;

  beginDrag(now: number) {
    this.coast = null;
    this.dragSpeed = 0;
    this.lastDragMs = now;
  }

  rotateBy(radians: number, now: number, pointer: boolean) {
    if (pointer && this.lastDragMs === null) return;
    this.angle = (this.angle + radians) % fullTurn;
    this.coast = null;
    this.resumeAt = now + pauseMs;
    if (!pointer || this.lastDragMs === null || radians === 0) return;

    // 速度以弧度/秒计。按事件间隔做低通滤波；反向拖动时丢弃旧方向的速度。
    const seconds = Math.max(.001, (now - this.lastDragMs) / 1000);
    const speed = radians / seconds;
    if (speed * this.dragSpeed < 0) this.dragSpeed = 0;
    this.dragSpeed += (speed - this.dragSpeed) * -Math.expm1(-seconds / .035);
    this.lastDragMs = now;
  }

  endDrag(now: number, allowCoast: boolean) {
    if (this.lastDragMs === null) return;
    // 松手前已停住时应停在选定角度；短暂的事件间隙只逐渐衰减速度。
    const ageMs = Math.max(0, now - this.lastDragMs);
    const freshness = Math.min(1, Math.max(0, (120 - ageMs) / 90));
    const speed = Math.max(-7, Math.min(7, this.dragSpeed * freshness));
    this.cancel(now);
    if (!allowCoast || Math.abs(speed) < .65) return;
    const durationMs = Math.min(1050, 350 + 100 * Math.abs(speed));
    this.coast = {startMs:now, durationMs, startAngle:this.angle, speed};
    this.resumeAt += durationMs;
  }

  cancel(now: number) {
    this.coast = null;
    this.lastDragMs = null;
    this.dragSpeed = 0;
    this.resumeAt = now + pauseMs;
  }

  step(dt: number, now: number, reducedMotion: boolean) {
    if (reducedMotion && this.coast) this.cancel(now);
    if (reducedMotion || this.lastDragMs !== null) return;
    if (this.coast) {
      const {startMs, durationMs, startAngle, speed} = this.coast;
      const progress = Math.min(1, Math.max(0, (now - startMs) / durationMs));
      // 角速度按 (1-t)² 衰减。直接积分求转角，使不同刷新率下的滑行终点一致。
      const travel = speed * (durationMs / 1000) * (1 - (1 - progress) ** 3) / 3;
      this.angle = (startAngle + travel) % fullTurn;
      if (progress === 1) this.coast = null;
      return;
    }
    if (now < this.resumeAt) return;
    const progress = Math.min(1, (now - this.resumeAt) / rampMs);
    const speedFactor = progress * progress * (3 - 2 * progress);
    this.angle = (this.angle + dt * cruiseSpeed * speedFactor) % fullTurn;
  }
}
