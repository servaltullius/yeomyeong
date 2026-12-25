import { IDLE, type Intent } from '../game/battle';
import type { Game } from '../game/game';
import { raider, reader, type Pilot } from '../game/pilots';

/** 확인용 도구. 시간을 손으로 흘리고, 연속 장면을 한 장으로 모은다. 게임에는 실리지 않는다. */
export class Lab {
  private readonly sheetCanvas = document.createElement('canvas');

  constructor(
    readonly game: Game,
    private readonly setManual: (v: boolean) => void,
  ) {
    Object.assign(this.sheetCanvas.style, { position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh', zIndex: '9', display: 'none' });
    document.body.append(this.sheetCanvas);
  }

  manual(on: boolean): void {
    this.setManual(on);
    this.sheetCanvas.style.display = 'none';
  }

  /** seconds만큼 게임을 흘린다. until이 참이 되면 멈춘다. */
  skip(seconds: number, until: () => boolean = () => false): number {
    let t = 0;
    while (t < seconds && !until()) {
      this.game.tick(1 / 60);
      t += 1 / 60;
    }
    return t;
  }

  /** count장을 every프레임마다 찍어 표로 모은다. */
  film(count: number, every: number, cols = 3): string {
    const src = this.game.view.canvas;
    const c = this.sheetCanvas;
    const rows = Math.ceil(count / cols);
    c.width = src.width;
    c.height = src.height;
    c.style.display = 'block';
    const g = c.getContext('2d')!;
    g.fillStyle = '#000';
    g.fillRect(0, 0, c.width, c.height);
    const w = c.width / cols;
    const h = c.height / rows;
    const scale = Math.max(w / src.width, h / src.height);
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < every; k++) this.game.tick(1 / 60);
      const sw = w / scale;
      const sh = h / scale;
      g.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, (i % cols) * w, Math.floor(i / cols) * h, w - 2, h - 2);
    }
    return `${count}장, ${every}프레임 간격`;
  }

  /** 정해진 입력만 되풀이하는 조종사. */
  hold(intent: Partial<Intent>): void {
    this.game.pilot = () => ({ ...IDLE, ...intent });
  }

  /** 예고를 보고 피하는 조종사에게 맡긴다. */
  autopilot(on: boolean): void {
    const { game } = this;
    const duel = reader(Math.random, 0.04);
    let raid: { of: unknown; pilot: Pilot } | null = null;
    const pilot: Pilot = (battle, dt, look) => {
      const { mission } = game;
      if (!mission) return duel(battle, dt);
      if (raid?.of !== mission) raid = { of: mission, pilot: raider(() => mission, Math.random, 0.04) };
      return raid.pilot(battle, dt, look);
    };
    game.pilot = on ? pilot : null;
  }
}
