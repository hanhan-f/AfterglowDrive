import type {GarageKind} from '../simulation/vehicles';

export type ModelAvailability = 'ready' | 'loading' | 'failed';

export class GarageLift {
  displayed: GarageKind;
  private phase: 'parked' | 'lowering' | 'raising' = 'parked';
  private travel = 0;

  constructor(model: GarageKind) { this.displayed = model; }

  get moving() { return this.phase !== 'parked'; }

  get depth() {
    // 行程归一化到 0（地面）至 1（井底），两端速度归零再换向。
    return this.travel * this.travel * (3 - 2 * this.travel);
  }

  get yawOffset() {
    // 在遮挡内重置进场角，使两段都沿同一方向转动，回到地面时恢复用户的观赏角度。
    return this.depth * (this.phase === 'raising' ? -1 : 1) * Math.PI / 3;
  }

  step(dt: number, requested: GarageKind, availability: ModelAvailability, reducedMotion: boolean) {
    if (reducedMotion) {
      if (availability === 'ready') this.displayed = requested;
      this.phase = 'parked';
      this.travel = 0;
      return;
    }
    if (this.phase === 'parked') {
      if (requested === this.displayed || availability !== 'ready') return;
      this.phase = 'lowering';
    }
    if (this.phase === 'lowering') {
      this.travel = Math.min(1, this.travel + dt / .8);
      if (this.travel < 1 || availability === 'loading') return;
      // 连点时只在井底读取最新选择。加载失败则随原车回升，允许在面板重试。
      if (availability === 'ready') this.displayed = requested;
      this.phase = 'raising';
      return;
    }
    this.travel = Math.max(0, this.travel - dt / .95);
    if (this.travel === 0) this.phase = 'parked';
  }
}
