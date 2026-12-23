import type { Intent } from './battle';

type Tap = 'dash' | 'rise' | 'blade' | 'fire' | 'pod' | 'cannon' | 'mend' | 'hold';
const KEYS: Readonly<Record<string, Tap>> = { Space: 'rise', ShiftLeft: 'dash', ShiftRight: 'dash', KeyJ: 'fire', KeyK: 'blade', KeyQ: 'pod', KeyE: 'cannon', KeyR: 'mend', Tab: 'hold' };
const BUTTONS: Readonly<Record<number, Tap>> = { 0: 'fire', 1: 'hold', 2: 'blade' };

/** 휠을 한 칸 굴린 것으로 치는 양. */
const NOTCH = 40;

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
  /** 휠을 굴린 양. 한 칸이 넘으면 옆 표적으로 넘긴다. */
  private rolled = 0;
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
      // 단추에 초점이 있으면 스페이스로 누를 수 있어야 한다
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) e.preventDefault();
      // 싸우는 동안에는 Tab이 초점을 옮기지 않는다. 누르고 있으면 되풀이해서 오므로 그때도 막는다
      if (e.code === 'Tab' && playing()) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      const tap = KEYS[e.code];
      if (tap) this.taps.add(tap);
      // Ctrl+R은 새로 고침이다
      if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) this.restart = true;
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
      // 가운데 단추로 화면이 스스로 흐르는 것을 막는다
      if (e.button === 1) e.preventDefault();
      this.buttons.add(e.button);
      const tap = BUTTONS[e.button];
      if (tap) this.taps.add(tap);
    });
    target.addEventListener('wheel', (e) => {
      if (!playing()) return;
      e.preventDefault();
      this.rolled += e.deltaY;
    }, { passive: false });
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
    for (const code of [...Object.keys(KEYS), 'KeyF']) this.keys.delete(code);
    this.buttons.clear();
    this.taps.clear();
    this.rolled = 0;
  }

  /** yaw는 앞으로 갈 때 나아갈 방향, look은 카메라가 보는 방향. 눌린 순간의 입력은 읽으면 지워진다. */
  read(yaw: number, look: number): Intent {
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
      graft: k.has('KeyF'),
      look,
      hold: this.taps.has('hold'),
      swap: this.rolled > NOTCH ? 1 : this.rolled < -NOTCH ? -1 : 0,
    };
    this.taps.clear();
    if (out.swap) this.rolled = 0;
    return out;
  }

  takeLook(): [number, number] {
    const out: [number, number] = [this.lookX, this.lookY];
    this.lookX = 0;
    this.lookY = 0;
    return out;
  }
}
