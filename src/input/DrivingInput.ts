export const bindings = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  gas: ['ArrowUp', 'KeyW'],
  brake: ['ArrowDown', 'KeyS'],
} as const;

export type Control = keyof typeof bindings;
export type MotionMode = 'manual' | 'waiting' | 'tilt';

export class DrivingInput {
  private keys = new Set<string>();
  private pointers = new Map<number, Control>();
  private listeners = new Set<(pressed?:Control) => void>();
  private neutral: number | null = null;
  private angle = 0;
  private calibration = 0;
  private landscapeSign = -1;
  private timeout = 0;
  mode: MotionMode = 'manual';

  constructor() {
    wx.onDeviceOrientationChange?.(this.orient);
  }
  private orient = ({value}: {value:string}) => {
    if (value !== 'landscape' && value !== 'landscapeReverse') return;
    this.landscapeSign = value === 'landscape' ? -1 : 1;
    this.recenter();
  };

  subscribe = (listener: (pressed?:Control) => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  private notifyControls(pressed?:Control) {
    for (const listener of this.listeners) listener(pressed);
  }

  key(code: string, pressed: boolean) {
    const control=(Object.keys(bindings) as Control[]).find(c=>bindings[c].some(key=>key===code));
    if (!control) return false;
    if (this.keys.has(code) === pressed) return true;
    const down=pressed && !this.held(control);
    if (pressed) this.keys.add(code);
    else this.keys.delete(code);
    this.notifyControls(down?control:undefined);
    return true;
  }

  pointer(id: number, control?: Control) {
    if (this.pointers.get(id) === control) return;
    const down=control && !this.held(control);
    if (control) this.pointers.set(id, control);
    else this.pointers.delete(id);
    this.notifyControls(down?control:undefined);
  }

  held(control: Control) {
    return bindings[control].some(key => this.keys.has(key)) || this.touched(control);
  }

  touched(control: Control) {
    return [...this.pointers.values()].includes(control);
  }

  get steering() {
    const left = this.held('left'), right = this.held('right');
    if (left || right) return Number(right) - Number(left);
    if (this.mode !== 'tilt' || this.neutral === null) return 0;
    const delta = this.angle - this.neutral;
    return Math.sign(delta) * Math.min(1, Math.max(0, Math.abs(delta) - 2) / 18);
  }

  get pedal() {
    return this.held('brake') ? -1 : Number(this.held('gas'));
  }

  clear() {
    if (!this.keys.size && !this.pointers.size) return;
    this.keys.clear();
    this.pointers.clear();
    this.notifyControls();
  }

  recenter = () => { this.neutral = null; };

  private readAcceleration = (sample: WechatMinigame.GeneralCallbackResult | {y:number}) => {
    if (!('y' in sample)) return;
    const {y} = sample;
    if (this.mode === 'manual' || !Number.isFinite(y)) return;
    // 微信报告设备原始坐标，横屏的左右倾斜对应纵轴，反向横屏需要翻转符号。
    this.angle = Math.asin(Math.max(-1, Math.min(1, y*this.landscapeSign))) * 180 / Math.PI;
    this.neutral ??= this.angle;
    if (this.mode === 'waiting') {
      clearTimeout(this.timeout);
      this.mode = 'tilt';
      const complete = this.calibrated;
      this.calibrated = undefined;
      complete?.('体感已校准');
    }
  };
  private calibrated?: (message:string) => void;

  cancelMotion() {
    this.calibration++;
    clearTimeout(this.timeout);
    if (this.mode !== 'manual') {
      wx.offAccelerometerChange(this.readAcceleration);
      wx.stopAccelerometer({});
    }
    this.calibrated = undefined;
    this.mode = 'manual';
    this.recenter();
  }

  calibrate(ready: (message:string) => void) {
    this.cancelMotion();
    if (typeof wx.onAccelerometerChange!=='function' || typeof wx.startAccelerometer!=='function') {
      ready('此设备不支持体感，请使用方向键或触控');
      return;
    }
    const request = this.calibration;
    this.mode = 'waiting';
    const fail = () => {
      if (request !== this.calibration || this.mode !== 'waiting') return;
      this.cancelMotion();
      ready('没有收到体感数据，可用方向键驾驶');
    };
    this.calibrated = ready;
    this.timeout = setTimeout(fail, 2400);
    wx.onAccelerometerChange(this.readAcceleration);
    wx.startAccelerometer({interval:'game', fail});
  }
  dispose() {
    this.cancelMotion();
    wx.offDeviceOrientationChange?.(this.orient);
  }
}
