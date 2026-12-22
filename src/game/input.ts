import type { Intent } from './battle';

type Tap = 'dash' | 'rise' | 'blade' | 'fire' | 'pod' | 'cannon' | 'mend';
const KEYS: Readonly<Record<string, Tap>> = { Space: 'rise', ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'fire', KeyK: 'blade', KeyQ: 'pod', KeyE: 'cannon', KeyR: 'mend' };
const BUTTONS: Readonly<Record<number, Tap>> = { 0: 'fire', 2: 'blade' };

/** 자판과 마우스. 마우스는 화면을 누르면 게임이 붙잡는다. */
export class Input {
  private readonly keys = new Set<string>();
  /** 눌린 순간의 입력. 읽으면 지워진다. 한 프레임 안에 눌렀다 떼도 한 번은 전한다. */
  private readonly taps = new Set<Tap>();
  /** 누르고 있는 마우스 단추. */
  private readonly buttons = new Set<number>();
  /** 이번 프레임에 움직인 거리(라디안). */
  lookX = 0;
  lookY = 0;
  restart = false;
  /** 마우스를 붙잡지 못하는 환경에서는 누른 채 끌어 둘러본다. */
  captured = false;
  /** 손을 뗐다: Esc를 눌렀거나, 붙잡은 마우스가 풀렸거나, 다른 창으로 갔다. */
  onRelease: () => void = () => {};

  /** playing은 지금 싸우는 중인지 알려 준다. 싸우지 않을 때 장면을 눌러도 마우스를 붙잡지 않는다. */
  constructor(
    private readonly target: HTMLElement,
    playing: () => boolean,
  ) {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      const tap = KEYS[e.code];
      if (tap) this.taps.add(tap);
      // 단추에 초점이 있으면 스페이스로 누를 수 있어야 한다
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) e.preventDefault();
      if (e.code === 'KeyR') this.restart = true;
      // 붙잡은 동안의 Esc는 브라우저가 가져가고 pointerlockchange로 온다
      if (e.code === 'Escape') this.letGo();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.letGo());
    target.addEventListener('contextmenu', (e) => e.preventDefault());
    target.addEventListener('mousedown', (e) => {
      if (!playing()) return;
      // 방금 Esc로 풀었으면 브라우저가 잠시 붙잡기를 거절하므로, 싸우다 누를 때 다시 청한다
      if (!this.captured) void this.capture();
      this.buttons.add(e.button);
      const tap = BUTTONS[e.button];
      if (tap) this.taps.add(tap);
    });
    window.addEventListener('mouseup', (e) => this.buttons.delete(e.button));
    window.addEventListener('mousemove', (e) => {
      if (!this.captured && e.buttons === 0) return;
      this.lookX += e.movementX * 0.0024;
      this.lookY += e.movementY * 0.0019;
    });
    document.addEventListener('pointerlockchange', () => {
      // 붙잡기를 거절당할 때도 이 신호가 온다. 붙잡고 있다가 풀렸을 때만 손을 뗀 것이다
      const had = this.captured;
      this.captured = document.pointerLockElement === this.target;
      if (had && !this.captured) this.letGo();
    });
  }

  private letGo(): void {
    this.release();
    this.onRelease();
  }

  /** 붙잡기를 거절당해도 게임은 자판으로 할 수 있다. */
  async capture(): Promise<void> {
    try {
      await this.target.requestPointerLock();
    } catch {
      this.captured = false;
    }
  }

  private release(): void {
    this.keys.clear();
    this.drop();
  }

  /** 싸우는 손만 내려놓는다. 누르고 있는 이동은 그대로 둔다. */
  drop(): void {
    for (const code of Object.keys(KEYS)) this.keys.delete(code);
    this.buttons.clear();
    this.taps.clear();
  }

  /** yaw는 카메라가 보는 방향. 눌린 순간의 입력은 읽으면 지워진다. */
  read(yaw: number): Intent {
    const k = this.keys;
    const x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    const z = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    const n = Math.hypot(x, z) || 1;
    const s = Math.sin(yaw);
    const c = Math.cos(yaw);
    const out: Intent = {
      mx: (s * z - c * x) / n,
      mz: (c * z + s * x) / n,
      dash: this.taps.has('dash'),
      assault: k.has('ShiftLeft') || k.has('ShiftRight'),
      rise: this.taps.has('rise') || k.has('Space'),
      slash: this.taps.has('blade'),
      charge: this.taps.has('blade') || this.buttons.has(2) || k.has('KeyK'),
      fire: this.taps.has('fire') || this.buttons.has(0) || k.has('KeyJ'),
      pod: this.taps.has('pod'),
      cannon: this.taps.has('cannon'),
      mend: this.taps.has('mend'),
    };
    this.taps.clear();
    return out;
  }

  takeLook(): [number, number] {
    const out: [number, number] = [this.lookX, this.lookY];
    this.lookX = 0;
    this.lookY = 0;
    return out;
  }
}
