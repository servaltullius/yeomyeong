// 세계에 붙는 표시. 벌어진 이음매, 떨어진 부품, 가야 할 곳, 이쪽을 노리는 기계를 그것이 있는 자리에 적는다. 구역에서는 맨 위의 방위 띠에도 함께 새긴다.
import { Matrix4, Vector3, Vector4, type Object3D, type PerspectiveCamera } from 'three';
import { follow } from '../core/math';
import { tr } from '../core/tongue';
import { object } from '../core/words';
import { LORE } from '../lore';
import type { Slot, TearSlot } from '../parts/catalog';
import { TAPE, TAPE_EYE } from '../ui/fittings';
import { highOf } from '../ui/forge';
import { cast } from '../ui/foundry';
import { DIM, LINE, LIVE, NOTE, RED, type Pen, type Scope, type Spot } from '../ui/scope';
import type { Battle } from './battle';
import { chord } from './caliper';
import { BROW, taken, type Box } from './dials';
import { girth } from './girth';
import type { Goal } from './mission';
import type { Prey } from './prey';
import { incoming, offers, opening, type Offer } from './readout';
import { Ring, type Aimer } from './ring';
import { Troop } from './troops';

/** 화면이 세계를 보는 눈. 자리는 그때그때의 몸에서 읽는다. */
export interface Eyes {
  readonly camera: PerspectiveCamera;
  /** 상대의 이음매와 내 자리가 지금 있는 곳. */
  readonly seam: (slot: TearSlot) => Vector3;
  readonly seat: (slot: Slot) => Vector3;
  /** 여명과 상대의 몸. 든 무기까지 달려 있다. */
  readonly body: (who: 'hero' | 'foe') => Object3D;
  /** 여명이 든 칼. */
  readonly blade: () => Object3D;
  /** 연출 시점이 화면을 맡은 정도(0~1). */
  readonly staged: number;
}

/** 게임의 거리를 화면에 적는 숫자로. */
const METERS = 2;
/** 화면 밖의 것을 가리키는 표시가 놓이는 타원. 화면의 폭과 높이에 곱한다. */
const EDGE = { x: 0.4, y: 0.33 };
/** 상대의 가슴 높이. 화면 밖에 있는지는 발이 아니라 가슴으로 본다. */
const CHEST = 9;
/** 방위 창의 양 끝이 가리키는 각도와, 글자와 표식이 창의 끝에서 떨어진 만큼. */
const COMPASS = { span: 80, keep: 12 };
const CARDINAL: Readonly<Record<number, string>> = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
/** 처음 몇 번의 출격에서 뜯는 법을 알려 주는 횟수. */
const LESSONS = 4;

/**
 * 이음매의 이름이 놓일 수 있는 자리. 앞의 것부터 비었는지 본다. 내 몸은 대개 왼쪽에 서므로 오른쪽부터 찾는다.
 * y는 이음매에서 잰 높이다. at이 있으면 네 턱이 이루는 네모의 위 귀퉁이나 아래 귀퉁이에 맞춘다. 상대가 가까워 온 화면을 채워도 귀퉁이는 비어 있다.
 */
interface Side { readonly x: 1 | -1; readonly y: number; readonly at?: 'top' | 'low' }
const SIDES: readonly Side[] = [{ x: 1, y: -92 }, { x: 1, y: 66 }, { x: 1, y: -18 }, { x: 1, y: 124 }, { x: 1, y: 0, at: 'top' }, { x: 1, y: -46, at: 'low' }, { x: -1, y: -92 }, { x: -1, y: 66 }, { x: -1, y: 0, at: 'top' }, { x: -1, y: -46, at: 'low' }];
/** 아직 아무 점도 담지 않은 네모. */
type Edges = [left: number, top: number, right: number, low: number];
const NOWHERE: Readonly<Edges> = [Infinity, Infinity, -Infinity, -Infinity];
/** 네모를 다른 네모까지 품게 넓힌다. */
function join(box: Edges, [left, top, right, low]: Box): void {
  box[0] = Math.min(box[0], left);
  box[1] = Math.min(box[1], top);
  box[2] = Math.max(box[2], right);
  box[3] = Math.max(box[3], low);
}
/** 이음매에서 이름까지 나간 선의 길이, 글이 화면 끝에서 떨어지는 만큼. 선이 상대의 몸을 bare보다 길게 가로지르면 그 토막은 dim만큼만 보인다. */
const LEAD = { out: 66, keep: 20, bare: 90, dim: 0.22 };
/** 갈 곳의 표시가 화면의 위 끝에서 떨어지는 만큼. 방위 창과 그 밑의 수를 비킨다. */
const CLEAR = 150;
/** 팻말을 밀어낼 수 있는 거리. */
const PUSH = 560;
const hits = (x: number, y: number, half: number, tall: number, boxes: readonly Box[]): boolean => boxes.some(([l, t, r, b]) => x + half >= l && x - half <= r && y + tall >= t && y - tall <= b);
/** 지금 누르고 있어 박히는 중인가. */
const sinks = (o: Offer): boolean => o.on && o.full > 0;
/** 부품을 가리키는 표시가 붙는 자리. 바닥보다 조금 위다. */
const raised = ({ at }: Offer): Vector3 => new Vector3(at.x, at.y + 3, at.z);
interface Seen { readonly at: Spot; readonly inside: boolean; /** 화면 밖이면 그것이 있는 쪽(라디안). */ readonly toward: number }

export class Sight {
  readonly ring: Ring;
  private lessons = LESSONS;
  private green = true;
  private open: TearSlot | null = null;
  /** 조준 고리를 거둔 정도(0~1). */
  private rest = 0;
  /** 갈 곳의 표시를 머리 위로 올린 정도(0~1). */
  private lift = 0;
  /** 이음매의 이름을 적은 쪽. 비킬 까닭이 없으면 그대로 둔다. */
  private side: Side = SIDES[0]!;
  private clock = 0;
  private readonly v = new Vector3();
  private readonly p = new Vector4();
  private readonly whole = new Matrix4();

  constructor(private readonly c: Scope) {
    this.ring = new Ring(c);
  }

  /** green이면 처음 몇 번의 출격이라 배움말을 함께 적는다. */
  reset(green: boolean): void {
    this.open = null;
    this.rest = 0;
    this.lift = 0;
    this.green = green;
    this.ring.reset(green);
  }

  /** wide는 시간이 벌어진 정도(rift.ts), faced는 맨 위를 상대의 막대가 차지한 정도다. */
  draw(dt: number, battle: Battle, eyes: Eyes, goal: Goal | null, wide: number, faced: number): void {
    this.clock += dt;
    const { camera } = eyes;
    const face = camera.getWorldDirection(this.v);
    const yaw = (Math.atan2(face.x, -face.z) * 180) / Math.PI;
    this.c.veil = this.ring.quiet('brow') * (1 - faced);
    if (this.c.veil > 0.01) this.compass(battle, camera.position, face.x, face.z, yaw, goal);
    this.c.veil = 1;
    const aimers = this.scatter(battle, camera, goal);
    const mine = this.limbs(battle, eyes);
    this.errand(dt, battle, camera, goal, mine);
    this.rear(battle, camera);
    const { prey } = battle;
    const seen = prey?.exposed ? this.find(prey.core(new Vector3()), camera) : null;
    // 쓰러뜨린 것을 보여 주는 동안에는 겨눌 것이 없는 조준 고리와 부품의 팻말을 거둔다
    this.rest += ((seen ? 0 : eyes.staged) - this.rest) * follow(8, dt);
    // 승부수를 재는 동안 띄우는 글은 누를 때를 알리는 하나다
    this.c.veil = 1 - Math.max(this.ring.round, this.rest);
    this.drops(battle, eyes, mine);
    this.c.veil = 1;
    this.sinking(battle, eyes);
    this.c.veil = 1 - this.rest;
    const target = seen?.inside ? seen.at : null;
    this.ring.draw(dt, battle, target, this.outline(battle, target ? prey : null, eyes), target ? mine : [], aimers, wide);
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

  /** 겨누는 것의 몸이 화면에 놓인 네모. 치켜든 무기까지 넣는다. 겨누는 것이 없으면 여명의 몸을 잰다. */
  private outline(battle: Battle, prey: Prey | null, eyes: Eyes): Box {
    const box: Edges = [...NOWHERE];
    if (prey instanceof Troop) {
      this.aim(eyes);
      for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [prey.lo, prey.hi]) this.widen(box, this.v.set(prey.at.x + x * prey.girth, prey.at.y + y, prey.at.z + z * prey.girth));
    } else this.pieces(battle, prey ? 'foe' : 'hero', eyes, (_, piece) => join(box, piece));
    // 상대가 카메라 옆을 스치면 몸의 끝이 화면 밖 수천 픽셀에 놓인다. 보이지 않는 데까지 재면 턱이 한참 뒤에야 돌아온다
    const [w, h] = [this.c.wide / 2, this.c.high / 2];
    const [left, top, right, low] = [Math.max(box[0], -w), Math.max(box[1], -h), Math.min(box[2], w), Math.min(box[3], h)];
    return left <= right && top <= low ? [left, top, right, low] : [0, 0, 0, 0];
  }

  /** 여명의 몸을 이루는 조각마다 화면에 놓인 네모. 든 칼은 뺀다. 비스듬한 칼의 네모는 거의 비어 있다. */
  private limbs(battle: Battle, eyes: Eyes): Box[] {
    const out: Box[] = [];
    const blade = new Set<Object3D>();
    eyes.blade().traverse((o) => void blade.add(o));
    this.pieces(battle, 'hero', eyes, (piece, box) => void (blade.has(piece) || out.push(box)));
    return out;
  }

  /** 몸과 무기의 조각이 화면에 놓인 네모들. 휘두른 무기의 끝은 땅에 묻히므로, 바닥 밑의 점은 바닥으로 올린다. */
  private pieces({ terrain }: Battle, who: 'hero' | 'foe', eyes: Eyes, each: (piece: Object3D, box: Box) => void): void {
    const root = eyes.body(who);
    const { x, y, z } = root.position;
    const [w, h] = [this.c.wide / 2, this.c.high / 2];
    this.aim(eyes);
    girth(root, this.whole, terrain.floor(x, z, y, 0), (piece, left, top, right, low) => each(piece, [left * w, -top * h, right * w, -low * h]));
  }

  private aim({ camera }: Eyes): void {
    this.whole.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  }

  /** 세계의 한 점이 화면에 놓인 자리까지 네모를 넓힌다. */
  private widen(box: Edges, at: Vector3): void {
    const { x, y, z, w } = this.p.set(at.x, at.y, at.z, 1).applyMatrix4(this.whole);
    // 카메라의 뒤에 있는 끝은 화면에 자리가 없다
    if (z < -w) return;
    const [sx, sy] = [(x / w) * (this.c.wide / 2), (-y / w) * (this.c.high / 2)];
    join(box, [sx, sy, sx, sy]);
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

    // 무엇을 잃는지와 뜯는 법은 배우는 동안에만 적는다. 그 뒤에는 자리의 이름만 남는다
    const learning = this.lessons >= 0 && this.green;
    const rows = learning ? [tr(`뜯으면 ${object(now.loses)} 잃는다`, `Tear it off and it loses ${now.loses}`), tr('모아치면 온전하게, 연달아 베면 깨져서 떨어진다', 'A charged strike takes it intact. Chained cuts damage it')] : [];
    const wide = Math.max(c.measure(LORE.slots[now.slot], 30, 'bold'), ...rows.map((row) => c.measure(row, NOTE)));
    const tall = 24 + rows.length * 26;
    const boxes = [...taken(c), ...this.ring.full];
    const [hl, ht, hr, hb] = this.ring.hold;
    const line = (side: Side): number => (side.at === 'top' ? ht : side.at === 'low' ? hb : y) + side.y;
    /** 이쪽에 적을 때 글이 시작하는 자리. 상대의 몸 위에 얹히지 않게 턱의 네모 밖까지 선을 늘이되, 글이 화면을 벗어나지는 않는다. */
    const start = (side: Side): number => {
      const s = side.x;
      const free = x + s * LEAD.out;
      const [top, low] = [line(side) - 24, line(side) + tall];
      const [near, far] = s > 0 ? [hl, hr] : [-hr, -hl];
      const from = free * s;
      const over = low > ht && top < hb && from < far && from + wide > near;
      return s * Math.min(over ? far + 10 : from, Math.max(c.wide / 2 - LEAD.keep - wide, x * s + 40));
    };
    /** 이쪽에 적으면 제자리를 벗어나거나 다른 것에 걸리는 길이. 벗어난 글은 읽을 수 없으니 네 배로 친다. */
    const cost = (side: Side): number => {
      const nx = start(side);
      const [left, right] = side.x > 0 ? [nx, nx + wide] : [nx - wide, nx];
      const [top, low] = [line(side) - 24, line(side) + tall];
      const out = Math.max(LEAD.keep - c.wide / 2 - left, 0) + Math.max(right + LEAD.keep - c.wide / 2, 0) + Math.max(160 - c.high / 2 - top, 0) + Math.max(low + 115 - c.high / 2, 0);
      return boxes.reduce((sum, [l, t, r, b]) => sum + Math.max(Math.min(right - l, r - left, low - t, b - top), 0), out * 4);
    };
    // 넉넉한 쪽이 하나도 없으면 가장 덜 걸리는 쪽에 적는다. 비슷한 두 쪽을 오가지 않게 뚜렷이 나을 때만 옮긴다
    const kept = cost(this.side);
    if (kept > 0) {
      const best = SIDES.reduce((a, b) => (cost(b) < cost(a) ? b : a));
      if (cost(best) === 0 || cost(best) < kept - 12) this.side = best;
    }
    const s = this.side.x;
    const [nx, ny] = [start(this.side), line(this.side)];
    const base = ny + 20;
    const align = s < 0 ? 'right' : 'left';
    this.lead([x + s * 34, y + (base < y ? -34 : 34)], [nx, base], { width: 1.8 });
    c.line([[nx, base], [nx + s * wide, base]], { width: 1.8 });
    c.text(LORE.slots[now.slot], nx, ny - 2, 30, { align, bold: true });
    rows.forEach((row, i) => c.text(row, nx, base + 20 + i * 26, NOTE, { align, bold: i === 0, color: i === 0 ? LINE : DIM }));
  }

  /** 짚은 자리와 글을 잇는 선. 상대의 몸을 길게 가로지르는 토막은 옅게 긋는다. */
  private lead(from: Spot, to: Spot, pen: Pen): void {
    const { c } = this;
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    const at = (k: number): Spot => [from[0] + dx * k, from[1] + dy * k];
    const [a, b] = chord(from, to, this.ring.hold);
    if ((b - a) * Math.hypot(dx, dy) < LEAD.bare) return c.line([from, to], pen);
    c.lines([[from, at(a)], [at(b), to]], pen);
    c.line([at(a), at(b)], { ...pen, alpha: LEAD.dim });
  }

  /** 네 귀퉁이만 남긴 네모. */
  private brackets(x: number, y: number, half: number, long: number, color: string, width: number, alpha: number): void {
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) this.c.line([[x + sx * (half - long), y + sy * half], [x + sx * half, y + sy * half], [x + sx * half, y + sy * (half - long)]], { width, color, alpha });
  }

  /** 떨어진 부품의 팻말. 박고 있는 것은 줄이 대신한다. 여명의 몸(mine)에 걸리면 내 부위의 이름으로 읽히므로 비켜설 때까지 달지 않는다. */
  private drops(battle: Battle, eyes: Eyes, mine: readonly Box[]): void {
    const { c } = this;
    const shown = offers(battle).filter((o) => !sinks(o));
    if (!shown.length) return;
    const full: Box[] = this.ring.full;
    for (const o of shown) {
      const { at: [x, y], inside, toward } = this.find(raised(o), eyes.camera);
      const color = o.near ? LIVE : LINE;
      if (!inside) {
        this.arrow([x, y], toward, color);
        continue;
      }
      // 손이 닿는 것은 화면 아래의 명판이 이름을 적는다
      if (o.near) {
        c.gem(x, y - 6, 9, { color });
        continue;
      }
      const name = LORE.slots[o.part.slot];
      const half = c.measure(name, NOTE, 'bold') / 2 + 12;
      if (hits(x, y - 6, 9, 9, mine) || hits(x, y - 58, half, 15, mine)) continue;
      const [tx, ty] = this.beside([x, y - 58], half, 15, full);
      full.push([tx - half, ty - 15, tx + half, ty + 15]);
      const [dx, dy] = [x - tx, y - 6 - ty];
      const edge = Math.min(half / Math.abs(dx || 1e-6), 15 / Math.abs(dy || 1e-6), 1);
      this.lead([tx + dx * edge, ty + dy * edge], [x, y - 6], { width: 1.6, color });
      c.box(tx - half, ty - 15, half * 2, 30, { color });
      c.text(name, tx, ty + 1, NOTE, { align: 'center', bold: true, color });
    }
  }

  /** 박고 있는 부품에서 박힐 자리까지 이어지는 줄. 누른 만큼 차오른다. 승부수를 재는 동안 누른 정도를 알리는 것은 이 줄뿐이라, 팻말이 물러나도 남는다. */
  private sinking(battle: Battle, eyes: Eyes): void {
    const { c } = this;
    for (const o of offers(battle).filter(sinks)) {
      const [x, y] = this.find(raised(o), eyes.camera).at;
      const [sx, sy] = this.find(eyes.seat(o.part.slot), eyes.camera).at;
      c.line([[x, y], [sx, sy]], { width: 1.6, alpha: 0.7 });
      c.line([[x, y], [x + (sx - x) * o.full, y + (sy - y) * o.full]], { width: 5, color: LIVE });
      c.arc(sx, sy, 15, 0, 360, { width: 2, color: LIVE });
    }
  }

  /** 팻말이 턱이나 상대의 몸, 다른 글에 걸리면 턱의 한가운데에서 먼 쪽으로 밀어낸 자리. 걸리지 않으면 그대로다. 붙박이 계기는 화면의 끝에 있어 밀어낼수록 깊이 들어가므로, 거기 걸리면 상하좌우에서 가장 가까운 빈자리로 옮긴다. */
  private beside([x, y]: Spot, half: number, tall: number, full: readonly Box[]): Spot {
    const [l, t, r, b] = this.ring.hold;
    const [dx, dy] = [x - (l + r) / 2, y - (t + b) / 2];
    const far = Math.hypot(dx, dy);
    const { c } = this;
    const boxes = [...full, ...taken(c)];
    const push = (ways: readonly Spot[]): Spot | null => {
      for (let out = 0; out <= PUSH; out += 10) for (const [ux, uy] of ways) {
        const [nx, ny] = [x + ux * out, y + uy * out];
        if (Math.abs(nx) + half <= c.wide / 2 && Math.abs(ny) + tall <= c.high / 2 && !hits(nx, ny, half, tall, boxes)) return [nx, ny];
      }
      return null;
    };
    return push([far > 1 ? [dx / far, dy / far] : [0, -1]]) ?? push([[0, -1], [0, 1], [1, 0], [-1, 0]]) ?? [x, y];
  }

  /** 갈 곳. 그쪽으로 달리면 여명의 몸(mine)이 앞을 가리므로, 겹칠 때는 머리 위로 올린다. */
  private errand(dt: number, battle: Battle, camera: PerspectiveCamera, goal: Goal | null, mine: readonly Box[]): void {
    const to = goal?.to;
    if (!to) return;
    const { c } = this;
    const from = battle.heroActor.position;
    const { at: [x, on], inside, toward } = this.find(to, camera);
    const over = inside && hits(x, on - 17, 34, 30, mine);
    this.lift += (Number(over) - this.lift) * follow(12, dt);
    const head = Math.max(Math.min(on, ...mine.map(([, top]) => top - 20)), CLEAR - c.high / 2);
    const y = inside ? on + (head - on) * this.lift : on;
    const far = `${Math.round(Math.hypot(to.x - from.x, to.z - from.z) * METERS)}M`;
    if (inside) {
      c.line([[x, y - 13], [x + 13, y], [x, y + 13], [x - 13, y], [x, y - 13], [x + 13, y]], { width: 2.4 });
      c.text(far, x, y - 34, 25, { align: 'center' });
      return;
    }
    this.arrow([x, y], toward, LINE);
    c.text(far, x - Math.cos(toward) * 54, y - Math.sin(toward) * 36, 25, { align: 'center' });
  }

  /** 맞붙은 상대가 화면 밖에 있으면 그쪽을 가리킨다. 그동안에는 방위 창이 없다. */
  private rear({ foeAlive, foe, foeActor, troops }: Battle, camera: PerspectiveCamera): void {
    const chief = troops.list.find((t) => t.great && t.exposed);
    const at = chief ? this.v.copy(chief.at) : foeAlive && foe.mode !== 'drop' ? this.v.copy(foeActor.position) : null;
    if (!at) return;
    const { at: edge, inside, toward } = this.find(at.setY(at.y + CHEST), camera);
    if (!inside) this.arrow(edge, toward, RED);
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
        if (aims) out.push({ toward, full: t.laser?.full ?? 1 });
        continue;
      }
      const want = goal?.target === t.kind;
      const [w, h] = want ? [9, 9] : [6, 6];
      c.line([[x - w, y - h], [x, y], [x + w, y - h]], { width: want ? 3 : 2, color: aims ? RED : LINE, alpha: aims || want ? 1 : 0.7 });
    }
    const come = incoming(battle);
    const from = come && this.find(come.at, camera);
    if (from && !from.inside) out.push({ toward: from.toward, full: come.near });
    return out;
  }

  /** 맨 위의 방위 창과, 그 밑에 적는 부순 수. 등 뒤의 것도 어느 쪽인지 여기서 읽는다. 여명이 아니라 카메라에서 재야 가까이 붙은 상대도 화면에서 보이는 쪽에 찍힌다. */
  private compass(battle: Battle, eye: Vector3, fx: number, fz: number, yaw: number, goal: Goal | null): void {
    const { c } = this;
    const { span, keep } = COMPASS;
    const half = TAPE.half - keep;
    const y = -c.high / 2 + BROW + TAPE_EYE;
    const tape = cast('tape');
    if (tape) c.put(tape, 0, y - TAPE_EYE + highOf(tape) / 2);
    const low = y + TAPE.open / 2;
    for (let deg = Math.ceil((yaw - span) / 5) * 5; deg <= yaw + span; deg += 5) {
      const x = ((deg - yaw) / span) * half;
      const turn = ((deg % 360) + 360) % 360;
      const name = CARDINAL[turn];
      if (name) c.text(name, x, y + 1, NOTE, { align: 'center', color: DIM });
      else if (turn % 15 === 0) c.line([[x, low], [x, low - 6]], { width: 1.4, color: DIM, alpha: 0.7 });
    }
    const at = (p: Vector3): number => {
      const [dx, dz] = [p.x - eye.x, p.z - eye.z];
      const deg = (Math.atan2(fx * dz - fz * dx, fx * dx + fz * dz) * 180) / Math.PI;
      return Math.min(Math.max(deg / span, -1), 1) * half;
    };
    const chip = (x: number, size: number, color: string): void => c.gem(x, y, size, { color });
    for (const t of battle.troops.list) if (t.exposed) chip(at(t.at), goal?.target === t.kind ? 6 : 4, RED);
    if (goal?.to) chip(at(goal.to), 8, LINE);
    for (const o of offers(battle)) chip(at(o.at), 7, LIVE);
    if (!goal?.count) return;
    const [done, all] = goal.count;
    const told = `${done} / ${all}`;
    const long = c.measure(told, 26, 'bold');
    c.gem(-long / 2 - 16, y + 36, 6, { color: RED });
    c.text(told, 0, y + 37, 26, { align: 'center', bold: true });
  }
}
