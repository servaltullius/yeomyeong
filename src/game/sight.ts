// 세계에 붙는 표시. 벌어진 이음매, 떨어진 부품, 가야 할 곳, 이쪽을 노리는 기계를 그것이 있는 자리에 적는다. 맨 위의 방위 띠에도 함께 새긴다.
import { Vector3, type PerspectiveCamera } from 'three';
import { follow } from '../core/math';
import { object } from '../core/words';
import { LORE } from '../lore';
import type { Slot, TearSlot } from '../parts/catalog';
import { LINTEL, LINTEL_EYE } from '../ui/fittings';
import { highOf } from '../ui/forge';
import { cast } from '../ui/foundry';
import { DIM, LINE, LIVE, RED, type Scope, type Spot } from '../ui/scope';
import type { Battle } from './battle';
import { BROW, taken, type Box } from './dials';
import type { Goal } from './mission';
import { incoming, offers, opening } from './readout';
import { METERS, RIM, Ring, type Aimer } from './ring';

/** 화면이 세계를 보는 눈. 자리는 그때그때의 몸에서 읽는다. */
export interface Eyes {
  readonly camera: PerspectiveCamera;
  /** 상대의 이음매와 내 자리가 지금 있는 곳. */
  readonly seam: (slot: TearSlot) => Vector3;
  readonly seat: (slot: Slot) => Vector3;
  /** 연출 시점이 화면을 맡은 정도(0~1). */
  readonly staged: number;
}

/** 화면 밖의 것을 가리키는 표시가 놓이는 타원. 화면의 폭과 높이에 곱한다. */
const EDGE = { x: 0.4, y: 0.33 };
/** 방위 창의 양 끝이 가리키는 각도와, 글자와 표식이 창의 끝에서 떨어진 만큼. */
const COMPASS = { span: 80, keep: 12 };
const CARDINAL: Readonly<Record<number, string>> = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
/** 뜯는 법을 알려 주는 횟수. */
const LESSONS = 4;

/** 이음매의 이름이 놓일 수 있는 쪽. 앞의 것부터 비었는지 본다. 내 몸은 대개 왼쪽에 서므로 오른쪽부터 찾는다. */
interface Side { readonly x: 1 | -1; readonly y: number }
const SIDES: readonly Side[] = [{ x: 1, y: -92 }, { x: 1, y: 66 }, { x: 1, y: -18 }, { x: 1, y: 124 }, { x: -1, y: -92 }, { x: -1, y: 66 }];
const hits = (x: number, y: number, half: number, tall: number, boxes: readonly Box[]): boolean => boxes.some(([l, t, r, b]) => x + half >= l && x - half <= r && y + tall >= t && y - tall <= b);
interface Seen { readonly at: Spot; readonly inside: boolean; /** 화면 밖이면 그것이 있는 쪽(라디안). */ readonly toward: number }

export class Sight {
  readonly ring: Ring;
  private lessons = LESSONS;
  private open: TearSlot | null = null;
  /** 조준 고리를 거둔 정도(0~1). */
  private rest = 0;
  /** 이음매의 이름을 적은 쪽. 비킬 까닭이 없으면 그대로 둔다. */
  private side: Side = SIDES[0]!;
  private clock = 0;
  private readonly v = new Vector3();

  constructor(private readonly c: Scope) {
    this.ring = new Ring(c);
  }

  reset(): void {
    this.open = null;
    this.rest = 0;
    this.ring.reset();
  }

  /** wide는 시간이 벌어진 정도(rift.ts). */
  draw(dt: number, battle: Battle, eyes: Eyes, goal: Goal | null, wide: number): void {
    this.clock += dt;
    const { camera } = eyes;
    const face = camera.getWorldDirection(this.v);
    const yaw = (Math.atan2(face.x, -face.z) * 180) / Math.PI;
    this.compass(battle, camera.position, face.x, face.z, yaw, goal);
    const aimers = this.scatter(battle, camera, goal);
    this.errand(battle, camera, goal);
    this.drops(battle, eyes);
    const { prey } = battle;
    const seen = prey?.exposed ? this.find(prey.core(new Vector3()), camera) : null;
    // 쓰러뜨린 것을 보여 주는 동안에는 겨눌 것이 없는 조준 고리를 거둔다
    this.rest += ((seen ? 0 : eyes.staged) - this.rest) * follow(8, dt);
    this.c.veil = 1 - this.rest;
    this.ring.draw(dt, battle, seen?.inside ? seen.at : null, aimers, yaw, wide);
    this.c.veil = 1;
    this.seam(battle, eyes);
  }

  /** 세계의 한 점을 화면의 자리로. 화면 밖이면 그쪽 가장자리에 놓는다. */
  private find(at: Vector3, camera: PerspectiveCamera): Seen {
    const { c } = this;
    const v = this.v.copy(at).applyMatrix4(camera.matrixWorldInverse);
    const [vx, vy, behind] = [v.x, v.y, v.z >= 0];
    const p = v.applyMatrix4(camera.projectionMatrix);
    const [x, y] = [(p.x * c.wide) / 2, (-p.y * c.high) / 2];
    if (!behind && Math.abs(p.x) < 0.96 && Math.abs(p.y) < 0.92) return { at: [x, y], inside: true, toward: 0 };
    const toward = Math.atan2(-vy, vx);
    return { at: [Math.cos(toward) * c.wide * EDGE.x, Math.sin(toward) * c.high * EDGE.y], inside: false, toward };
  }

  /** 벌어진 이음매. 테 둘레의 호가 간 금이고, 다 돌면 깨진 채로 떨어진다. */
  private seam(battle: Battle, eyes: Eyes): void {
    const now = opening(battle);
    if (!now) {
      this.open = null;
      return;
    }
    const { c } = this;
    const { at: [x, y], inside } = this.find(eyes.seam(now.slot), eyes.camera);
    if (!inside) return;
    if (!now.lit) {
      this.brackets(x, y, 22, 7, LINE, 1.6, 0.7);
      return;
    }
    if (this.open !== now.slot) {
      this.open = now.slot;
      this.side = SIDES[0]!;
      this.lessons--;
    }
    const breath = 1 + Math.sin(this.clock * 9) * 0.06;
    this.brackets(x, y, 34 * breath, 13, LIVE, 4, 1);
    c.arc(x, y, 20, 0, 360, { width: 4, color: DIM, alpha: 0.35 });
    c.arc(x, y, 20, -90, -90 + 360 * now.crack, { width: 5, color: LIVE });

    const loses = `뜯으면 ${object(now.loses)} 잃는다`;
    const lesson = this.lessons >= 0 ? '모아치면 온전하게, 연달아 베면 깨져서 떨어진다' : '';
    const wide = Math.max(c.measure(loses, 20, true), lesson ? c.measure(lesson, 18) : 0);
    const tall = lesson ? 76 : 50;
    const boxes = [...taken(c), ...this.ring.notes];
    /** 이쪽에 적을 때 글이 시작하는 자리. 고리에 걸리면 고리 밖까지 선을 늘인다. */
    const start = ({ x: s, y: up }: Side): number => {
      const { ring } = this;
      const [top, low] = [y + up - 24 - ring.y, y + up + tall - ring.y];
      const near = top > 0 ? top : low < 0 ? -low : 0;
      const half = Math.sqrt(Math.max(RIM ** 2 - near ** 2, 0));
      // 고리에서 글 쪽으로 잰 거리. 글이 고리를 지나친 뒤에 시작하거나 닿기 전에 끝나면 옮기지 않는다
      const from = (x - ring.x) * s + 66;
      return from < half && from + wide > -half ? ring.x + s * half : x + s * 66;
    };
    /** 이쪽에 적으면 제자리를 벗어나거나 다른 글에 걸리는 길이. 벗어난 글은 읽을 수 없으니 네 배로 친다. */
    const cost = (side: Side): number => {
      const nx = start(side);
      const [left, right] = side.x > 0 ? [x + 30, nx + wide] : [nx - wide, x - 30];
      const [top, low] = [y + side.y - 24, y + side.y + tall];
      const out = Math.max(20 - c.wide / 2 - left, 0) + Math.max(right + 20 - c.wide / 2, 0) + Math.max(160 - c.high / 2 - top, 0) + Math.max(low + 115 - c.high / 2, 0);
      return boxes.reduce((sum, [l, t, r, b]) => sum + Math.max(Math.min(right - l, r - left, low - t, b - top), 0), out * 4);
    };
    // 넉넉한 쪽이 하나도 없으면 가장 덜 걸리는 쪽에 적는다. 비슷한 두 쪽을 오가지 않게 뚜렷이 나을 때만 옮긴다
    const kept = cost(this.side);
    if (kept > 0) {
      const best = SIDES.reduce((a, b) => (cost(b) < cost(a) ? b : a));
      if (cost(best) === 0 || cost(best) < kept - 12) this.side = best;
    }
    const { x: s, y: up } = this.side;
    const [nx, ny] = [start(this.side), y + up];
    const base = ny + 20;
    const align = s < 0 ? 'right' : 'left';
    c.line([[x + s * 34, y + (up < 0 ? -34 : 34)], [nx, base], [nx + s * wide, base]], { width: 1.8 });
    c.text(LORE.slots[now.slot], nx, ny, 32, { align, bold: true });
    c.text(loses, nx, base + 20, 20, { align, bold: true });
    if (lesson) c.text(lesson, nx, base + 45, 18, { align, color: DIM });
  }

  /** 네 귀퉁이만 남긴 네모. */
  private brackets(x: number, y: number, half: number, long: number, color: string, width: number, alpha: number): void {
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) this.c.line([[x + sx * (half - long), y + sy * half], [x + sx * half, y + sy * half], [x + sx * half, y + sy * (half - long)]], { width, color, alpha });
  }

  /** 떨어진 부품. 누르는 동안에는 부품에서 박힐 자리까지 선이 이어진다. */
  private drops(battle: Battle, eyes: Eyes): void {
    const { c } = this;
    // 화면 구석의 계기는 고리의 바깥쪽에 있어 밀어낼수록 깊이 들어간다. 그래서 비킬 것은 고리에 딸린 글과 먼저 놓은 팻말뿐이다
    const full: Box[] = this.ring.notes;
    for (const o of offers(battle)) {
      const { at, inside, toward } = this.find(new Vector3(o.at.x, o.at.y + 3, o.at.z), eyes.camera);
      const [x, y] = at;
      const color = o.near ? LIVE : LINE;
      const name = LORE.slots[o.part.slot];
      if (!inside) {
        this.arrow(at, toward, color);
        c.text(name, x - Math.cos(toward) * 44, y - Math.sin(toward) * 30, 19, { align: 'center', bold: true });
        continue;
      }
      if (o.on && o.full > 0) {
        const [sx, sy] = this.find(eyes.seat(o.part.slot), eyes.camera).at;
        c.line([at, [sx, sy]], { width: 1.6, alpha: 0.7 });
        c.line([at, [x + (sx - x) * o.full, y + (sy - y) * o.full]], { width: 5, color: LIVE });
        c.arc(sx, sy, 15, 0, 360, { width: 2, color: LIVE });
        continue;
      }
      const half = c.measure(name, 19, true) / 2 + 12;
      const [tx, ty] = this.beside([x, y - 58], half, 15, full);
      full.push([tx - half, ty - 15, tx + half, ty + 15]);
      const [dx, dy] = [x - tx, y - 6 - ty];
      const edge = Math.min(half / Math.abs(dx || 1e-6), 15 / Math.abs(dy || 1e-6), 1);
      c.line([[tx + dx * edge, ty + dy * edge], [x, y - 6]], { width: 1.6, color });
      c.box(tx - half, ty - 15, half * 2, 30, { color });
      c.text(name, tx, ty + 1, 19, { align: 'center', bold: true, color });
    }
  }

  /** 팻말이 고리나 다른 글에 걸리면 고리의 한가운데에서 먼 쪽으로 밀어낸 자리. 걸리지 않으면 그대로다. */
  private beside([x, y]: Spot, half: number, tall: number, full: readonly Box[]): Spot {
    const { ring } = this;
    const [dx, dy] = [x - ring.x, y - ring.y];
    const far = Math.hypot(dx, dy);
    const [ux, uy] = far > 1 ? [dx / far, dy / far] : [0, -1];
    const clear = RIM + Math.abs(ux) * half + Math.abs(uy) * tall;
    if (far >= clear && !hits(x, y, half, tall, full)) return [x, y];
    for (let r = Math.max(far, clear); r < clear + 200; r += 10) {
      const [nx, ny] = [ring.x + ux * r, ring.y + uy * r];
      if (!hits(nx, ny, half, tall, full)) return [nx, ny];
    }
    return [ring.x + ux * Math.max(far, clear), ring.y + uy * Math.max(far, clear)];
  }

  /** 갈 곳. */
  private errand(battle: Battle, camera: PerspectiveCamera, goal: Goal | null): void {
    const to = goal?.to;
    if (!to) return;
    const { c } = this;
    const from = battle.heroActor.position;
    const { at: [x, y], inside, toward } = this.find(to, camera);
    const far = `${Math.round(Math.hypot(to.x - from.x, to.z - from.z) * METERS)}M`;
    if (inside) {
      c.line([[x, y - 13], [x + 13, y], [x, y + 13], [x - 13, y], [x, y - 13], [x + 13, y]], { width: 2.4 });
      c.text(far, x, y - 32, 21, { align: 'center' });
      return;
    }
    this.arrow([x, y], toward, LINE);
    c.text(far, x - Math.cos(toward) * 54, y - Math.sin(toward) * 34, 21, { align: 'center' });
  }

  /** 끝이 toward 쪽을 가리키는 꺾쇠. */
  private arrow([x, y]: Spot, toward: number, color: string): void {
    const at = (a: number, r: number): Spot => [x + Math.cos(toward + a) * r, y + Math.sin(toward + a) * r];
    this.c.line([at(2.3, 20), at(0, 13), at(-2.3, 20)], { width: 4, color });
  }

  /** 기계의 머리 위에 짧은 표시를 단다. 화면 밖에서 겨누는 것들과 날아오는 것을 돌려준다. */
  private scatter(battle: Battle, camera: PerspectiveCamera, goal: Goal | null): Aimer[] {
    const { c } = this;
    const out: Aimer[] = [];
    for (const t of battle.troops.list) {
      if (!t.exposed || t === battle.prey) continue;
      const aims = t.mode === 'aim' || t.mode === 'burst' || t.mode === 'swoop';
      const { at: [x, y], inside, toward } = this.find(new Vector3(t.at.x, t.at.y + t.hi + 2.4, t.at.z), camera);
      if (!inside) {
        if (aims) out.push({ name: t.spec.name, toward, full: t.laser?.full ?? 1 });
        continue;
      }
      const want = goal?.target === t.kind;
      const [w, h] = want ? [9, 9] : [6, 6];
      c.line([[x - w, y - h], [x, y], [x + w, y - h]], { width: want ? 3 : 2, color: aims ? RED : LINE, alpha: aims || want ? 1 : 0.7 });
    }
    const come = incoming(battle);
    const from = come && this.find(come.at, camera);
    if (from && !from.inside) out.push({ name: come.name, toward: from.toward, full: come.near });
    return out;
  }

  /** 맨 위의 방위 창. 등 뒤의 것도 어느 쪽인지 여기서 읽는다. 여명이 아니라 카메라에서 재야 가까이 붙은 상대도 화면에서 보이는 쪽에 찍힌다. */
  private compass(battle: Battle, eye: Vector3, fx: number, fz: number, yaw: number, goal: Goal | null): void {
    const { c } = this;
    const { span, keep } = COMPASS;
    const half = LINTEL.half - keep;
    const y = -c.high / 2 + BROW + LINTEL_EYE;
    const lintel = cast('lintel');
    if (lintel) c.put(lintel, 0, y - LINTEL_EYE + highOf(lintel) / 2);
    const low = y + LINTEL.open / 2;
    for (let deg = Math.ceil((yaw - span) / 5) * 5; deg <= yaw + span; deg += 5) {
      const x = ((deg - yaw) / span) * half;
      const turn = ((deg % 360) + 360) % 360;
      const name = CARDINAL[turn];
      if (name) c.text(name, x, y + 1, 22, { align: 'center' });
      else c.line([[x, low], [x, low - (turn % 15 === 0 ? 10 : 5)]], { width: 1.4, color: DIM, alpha: 0.8 });
    }
    const at = (p: Vector3): number => {
      const [dx, dz] = [p.x - eye.x, p.z - eye.z];
      const deg = (Math.atan2(fx * dz - fz * dx, fx * dx + fz * dz) * 180) / Math.PI;
      return Math.min(Math.max(deg / span, -1), 1) * half;
    };
    const chip = (x: number, size: number, color: string): void => c.gem(x, y, size, { color });
    for (const t of battle.troops.list) if (t.exposed) chip(at(t.at), goal?.target === t.kind ? 6 : 4, RED);
    if (battle.foeAlive && battle.foe.mode !== 'drop') chip(at(battle.foeActor.position), 8, RED);
    if (goal?.to) chip(at(goal.to), 8, LINE);
    for (const o of offers(battle)) chip(at(o.at), 7, LIVE);
  }
}
