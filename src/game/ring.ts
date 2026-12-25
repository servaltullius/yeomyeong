// 조준 고리. 네 턱으로 갈라지는 황동 집게이고, 상대의 몸과 치켜든 무기 바깥에 물린다(caliper.ts). 위는 상대, 아래는 내 몸, 왼쪽과 오른쪽은 그쪽 손의 무기다.
// 몸 위에는 겨눈 자리를 짚는 바늘만 놓는다. 글과 숫자, 피할 때를 재는 줄은 모두 턱의 등 바깥에 있다.
// 턱 안쪽의 줄은 상대에게 울림이 쌓일수록 소리굽쇠처럼 떨고, 한계에 닿으면 끊어지면서 네 턱이 튕겨 벌어진다.
// 시간이 부러지는 순간에는 집게가 세 벌로 갈라져 서로 다른 때의 크기를 잰다(rift.ts).
import { follow } from '../core/math';
import { JAW, seated } from '../ui/fittings';
import { cast } from '../ui/foundry';
import { AMBER, DIM, LINE, LIVE, RED, ROSE, clamp, fade, rad, type Pen, type Scope, type Spot } from '../ui/scope';
import { TIMELY, type Battle } from './battle';
import { BITE, Caliper, type Jaw, type Side } from './caliper';
import { SILL, plates, taken, type Box } from './dials';
import type { Prey } from './prey';
import { armed, incoming, opening, stake, vitals, type Arm, type ArmState } from './readout';
import { Troop } from './troops';

/** 게임의 거리를 화면에 적는 숫자로. */
export const METERS = 2;
/** 턱을 이루는 호의 반지름과, 계기가 두 겹으로 앉는 자리. */
const R = JAW.r;
const INNER = R + 6;
const OUTER = R + 13.5;
/** 잔눈금까지 품는 반지름과, 턱의 안쪽 날에서 등까지의 두께. */
const RIM = JAW.scale + 11;
const DEEP = RIM - BITE;
/** 턱 하나에서 계기가 벌어지는 각도의 절반. */
const HALF = 37.5;
/** 갈라진 두 벌이 원래 것보다 더 벌어진 거리와 기운 각도(도). 앞의 것은 조금 전을, 뒤의 것은 아직 오지 않은 때를 잰다. 수치는 다 벌어졌을 때의 것이다. */
const ECHOES = [
  { out: 34, turn: -13, off: 0.3, color: DIM, alpha: 0.8 },
  { out: 74, turn: 19, off: -0.34, color: LIVE, alpha: 0.6 },
] as const;
/** 떠는 줄. 반지름, 다 찼을 때 떠는 폭, 1초에 떠는 횟수, 턱 하나의 줄을 잇는 점의 수. 쌓일수록 마디가 는다. */
const TONE = { r: R - 11, swing: 5, beat: 5, dots: 36 };
/** 무너지면 네 턱이 튕겨 벌어지는 거리. */
const FLING = 26;
/** 잔눈금은 한 박자 늦은 때를 가리킨다. 턱이 다물 때 이 빠르기로 뒤따라와 겹치고, LAG보다 멀리 처지지는 않는다. 벌어질 때는 턱이 밀고 나간다. */
const LATE = 1.3;
const LAG = 22;
/** 물릴 자리가 없어 상대의 몸 위로 밀려든 턱(jam)과 여명의 몸 위에 얹힌 턱(worn)이 옅어지는 정도. 아래쪽의 추진은 화면의 다른 데에 없어 덜 옅어진다. */
const YIELD: Readonly<Record<'jam' | 'worn', Readonly<Record<Side, number>>>> = { jam: { top: 0.8, right: 0.8, low: 0.35, left: 0.8 }, worn: { top: 1, right: 1, low: 0.35, left: 1 } };
/** 네 턱을 두른 테가 모나는 정도, 테를 잇는 점의 간격(도), 벌어진 턱을 잇고 있는 가는 줄의 진하기, 그 줄이 옅어질 때 나누는 토막(도). 테는 다물렸을 때 원이고, 벌어질수록 네 귀가 서서 상대의 귀퉁이를 비킨다. */
const HOOP = { square: 0.5, step: 6, rail: 0.34, fade: 30 };
/** 턱을 두른 줄이 화면의 끝에서 떨어지는 거리와, 턱의 등에 다가설 수 있는 가장 가까운 거리. */
const EDGE = 12;
const HUG = 5;
/** 공격 신호가 조여드는 시간과 거리, 맞힌 자국이 남는 시간. */
const WARN = { seconds: 0.5, far: 130 };
const STRUCK = { light: 0.16, heavy: 0.4 };
/** 칼이 맞물리면 잔눈금이 한 칸 밀렸다가 멎는 시간과, 그 한 칸(도). */
export const NOTCH = 0.3;
const TOOTH = 7;
/**
 * 승부수를 재는 원. 닿기까지 남은 1초를 pace만큼 멀리 그려, 턱의 등에서 at만큼 떨어진 데에 닿는 순간 맞는다. far보다 먼 것은 거기서 기다린다.
 * 턱의 등을 이어 두른 띠(band)는 지금 튀면 간파하는 동안이다. 붉은 원이 띠에 들어서면 누른다.
 * from초 앞에서 네 턱이 원으로 맞물린다. 여러 번 치는 공격은 그보다 일찍 이름표로만 알린다.
 * tag는 원에서 이름표가 걸리는 쪽(도)이다. 뛰어오른 상대를 잴 때 위쪽에 걸면 상대의 이름을 덮고, 오른쪽 아래에는 무기 창이 있다.
 */
const STAKE = { at: 6, pace: 100, band: TIMELY * 100, far: 1.5, from: 2.3, tag: 138 };
/** 승부수의 띠가 붙박인 계기에 이만큼 다가가면 계기를 아주 지운다. 반쯤 지운 글에 원이 겹치면 얼룩으로 보인다. */
const BERTH = 12;
/**
 * 이름표가 턱의 등에서 떨어진 거리. 곁에 이미 하나가 있거나 승부수의 띠가 두르면 far에 붙는다.
 * 상대가 가까워 위아래에 자리가 없으면 side만큼 비켜 턱 옆의 빈 귀퉁이에 붙는다. drop은 그때 등에서 안으로 들이는 만큼이다.
 * stay는 위아래에 다시 자리가 난 뒤에도 귀퉁이에 머무는 시간(초)이다. 곧바로 돌아오면 이름표가 튀어 읽을 수 없다.
 * 화면 밖에서 오는 것의 이름은 이름표에 깔리지 않게 그 바깥의 name에 적는다. wide는 거리를 적는 데 드는 폭이다.
 */
const LABEL = { near: 16, far: 54, side: 130, drop: 22, stay: 2, name: 62, wide: 62 };
/** 턱의 등이 위쪽 계기와 아래쪽 글, 화면의 양옆에서 떨어지는 만큼. 왼쪽에는 남은 탄이, 오른쪽에는 거리와 연격이 적힌다. */
const KEEP = { left: 62, top: 10, right: 110, low: 10 };
/** 턱 하나가 양옆으로 뻗은 길이와, 네모의 가장자리에서 몸이 비어 있는 몫. */
const WIDE = 86;
const SLIM = 0.16;
/** 출격할 때 턱이 벌어져 있다가 맞물리는 정도. */
const APART = 3;

/** 잠깐 튀었다 사라지는 것. */
type Beat = Arm | 'energy' | 'mesh' | `fresh-${Arm}`;

/** 화면 밖에서 이쪽을 겨누는 것. */
export interface Aimer { readonly name: string; readonly toward: number; readonly full: number }

/** 턱에서 바깥으로 far만큼 나간 자리. */
const beyond = ({ x, y, mid }: Jaw, far: number): Spot => [x + Math.cos(rad(mid)) * far, y + Math.sin(rad(mid)) * far];

/** 몸이 놓인 네모에서 몸이 차 있는 가운데. */
const core = ([l, t, r, b]: Box): Box => [l + (r - l) * SLIM, t + (b - t) * SLIM, r - (r - l) * SLIM, b - (b - t) * SLIM];

export class Ring {
  private readonly caliper = new Caliper();
  private jaws: Record<Side, Jaw>;
  /** 네 턱의 안쪽 날이 이루는 네모. */
  private frame: Box = [-BITE, -BITE, BITE, BITE];
  /** 위쪽 계기나 크게 띄운 말이 화면 위에서 내려온 깊이. 이름표는 이 밑에만 붙는다. */
  lid = SILL;
  /** 아래쪽에 적힌 안내 글이 화면 아래에서 올라온 높이. */
  sill = 0;
  /** 턱이 실제로 지키는 위아래의 한계. 글이 뜨고 질 때 턱이 튀지 않게 천천히 따라간다. */
  private room = { lid: SILL, sill: 0 };
  /** 위쪽 턱과 아래쪽 턱의 이름표가 귀퉁이에 더 머물 시간(초). */
  private aside = { top: 0, low: 0, far: 0 };
  /** 이번에 붙인 이름표들의 네모. */
  private labels: Box[] = [];
  private readonly beats = new Map<Beat, number>();
  private warned = 0;
  private struck = { left: 0, heavy: false };
  private combo = { count: 0, left: 0 };
  private clock = 0;
  /** 떠는 줄에 보이는 울림과, 끊어져 벌어진 정도. 실제 값을 부드럽게 따라간다. */
  private rung = 0;
  private apart = 0;
  /** 겨누는 것이 없는 정도(0~1). 그동안에는 아래쪽 턱만 남아 내 몸을 잰다. */
  private idle = 0;
  /** 승부수를 재는 동안. */
  private staked = false;
  /** 원이 닿아 비켜선 계기와, 비켜선 정도(0~1). 한번 비키면 승부수가 끝날 때까지 돌아오지 않는다. */
  private readonly ceded = { arms: { hit: false, share: 0 }, brow: { hit: false, share: 0 } };
  /** 턱마다 여명의 몸에 얹힌 몫. */
  private readonly worn: Record<Side, number> = { top: 0, right: 0, low: 0, left: 0 };
  /** 잔눈금이 턱보다 뒤처져 바깥에 남은 거리. */
  private readonly late: Record<Side, number> = { top: 0, right: 0, low: 0, left: 0 };

  constructor(private readonly c: Scope) {
    this.jaws = this.stand();
  }

  reset(): void {
    this.beats.clear();
    this.caliper.reset();
    this.warned = this.struck.left = this.combo.left = this.rung = 0;
    this.apart = APART;
    this.idle = 1;
    this.aside = { top: 0, low: 0, far: 0 };
    this.room = { lid: this.lid, sill: this.sill };
    this.labels = [];
    for (const { side } of this.four) this.late[side] = this.worn[side] = 0;
    for (const place of [this.ceded.arms, this.ceded.brow]) Object.assign(place, { hit: false, share: 0 });
    this.jaws = this.stand();
  }

  beat(what: Beat, seconds = 0.35): void {
    this.beats.set(what, seconds);
  }

  /** 피해야 할 공격이 시작됐다. */
  warn(): void {
    this.warned = WARN.seconds;
  }

  /** 쏜 것이 맞았다. */
  mark(heavy: boolean): void {
    this.struck = { left: heavy ? STRUCK.heavy : STRUCK.light, heavy };
  }

  hit(): number {
    const { combo } = this;
    combo.count = combo.left > 0 ? combo.count + 1 : 1;
    combo.left = 2.6;
    return combo.count;
  }

  /** 맞았다. 연격이 끊긴다. */
  hurt(): void {
    this.combo.left = 0;
  }

  /** 승부수를 재려고 원으로 맞물린 정도(0~1). 그동안에는 피할 때를 읽는 데 쓰지 않는 글과 계기가 비켜선다. */
  get round(): number {
    return this.caliper.round;
  }

  /** 붙박인 계기를 지금 얼마나 남길까(0~1). 승부수의 원이 닿는 것만 사라진다. */
  quiet(place: 'arms' | 'brow'): number {
    return 1 - this.ceded[place].share;
  }

  /** target은 겨누는 것이 화면에 있는 자리이고, 보이지 않으면 null이다. body는 재는 몸이, limbs는 여명의 몸을 이루는 조각들이 놓인 네모다. 겨누는 것이 없으면 여명의 몸을 재고 limbs는 비어 있다. wide는 시간이 벌어진 정도다. */
  draw(dt: number, battle: Battle, target: Spot | null, body: Box, limbs: readonly Box[], aimers: readonly Aimer[], wide: number): void {
    this.clock += dt;
    this.warned -= dt;
    this.aside.top -= dt;
    this.aside.low -= dt;
    this.aside.far -= dt;
    this.struck.left -= dt;
    this.combo.left -= dt;
    for (const [what, left] of this.beats) if (left <= dt) this.beats.delete(what); else this.beats.set(what, left - dt);

    const prey = target ? battle.prey : null;
    this.idle += (Number(!prey) - this.idle) * follow(9, dt);
    const strain = this.strained(battle, prey);
    this.rung += (strain - this.rung) * follow(9, dt);
    this.apart += (Number(prey?.stunned === true) - this.apart) * follow(this.apart > 1 ? 7 : 18, dt);
    const was = this.jaws;
    const come = stake(battle);
    this.staked = come !== null && come.left < STAKE.from;
    this.grip(dt, target ?? [(body[0] + body[2]) / 2, (body[1] + body[3]) / 2], body, this.staked);

    this.wear(dt, limbs);
    this.cede(dt);
    this.labels = [];
    // 벌어진 턱이 흩어진 조각으로 보이지 않게 가는 줄로 잇는다. 승부수가 오면 띠가 이 줄을 따라 켜진다
    if (!this.staked) this.hoop(HOOP.rail * clamp(this.spread * 4) * (1 - this.idle));
    this.brass(dt, was, battle, prey, wide);
    this.tone(prey?.stunned === true);
    if (prey) this.foe(battle, prey, strain);
    this.mine(battle);
    this.threat(battle, aimers);
    // 조여드는 호가 남은 탄의 숫자를 긋고 지나가지 않게 나중에 그린다
    this.arms(battle);
    if (prey) this.pin(battle, prey, target!);
    this.count();
  }

  /** 네 턱을 몸에 맞춰 옮긴다. held면 화면 안에 온전히 드는 원으로 맞물린다. */
  private grip(dt: number, at: Spot, body: Box, held: boolean): void {
    const { c, room } = this;
    const [w, h] = [c.wide / 2, c.high / 2];
    room.lid += (this.lid - room.lid) * follow(8, dt);
    room.sill += (this.sill - room.sill) * follow(8, dt);
    const belt = DEEP + STAKE.at + STAKE.band + KEEP.low;
    // 내 몸이 급하면 원 밑에 한 줄을 적는다. 그 자리는 늘 남겨 둔다
    const foot = DEEP + LABEL.far + 22;
    this.caliper.step(dt, at, body, [KEEP.left + DEEP - w, room.lid + KEEP.top + DEEP - h, w - KEEP.right - DEEP, h - room.sill - KEEP.low - DEEP], held ? [belt - w, belt - h, w - belt, h - room.sill - foot] : null);
    this.jaws = this.stand();
    this.frame = this.caliper.frame;
    const [fx, fy] = this.foot(this.jaws.right);
    if (taken(c).some(([l, t, r, b]) => fx + LABEL.wide > l && fx < r && fy + 16 > t && fy - 16 < b)) this.aside.far = LABEL.stay;
  }

  /** 네 턱이 지금 선 자리. */
  private stand(): Record<Side, Jaw> {
    return Object.fromEntries(this.caliper.jaws(this.apart * FLING).map((jaw) => [jaw.side, jaw])) as Record<Side, Jaw>;
  }

  private get four(): readonly Jaw[] {
    const { top, right, low, left } = this.jaws;
    return [top, right, low, left];
  }

  /** 턱마다 여명의 몸에 얹힌 몫을 잰다. 상대가 가까우면 왼쪽 턱이 여명의 몸에 놓여, 상대가 아니라 여명을 겨눈 것처럼 보인다. */
  private wear(dt: number, limbs: readonly Box[]): void {
    for (const jaw of this.four) {
      const [l, t, r, b] = this.bar(jaw);
      const over = limbs.reduce((sum, [x0, y0, x1, y1]) => sum + Math.max(Math.min(r, x1) - Math.max(l, x0), 0) * Math.max(Math.min(b, y1) - Math.max(t, y0), 0), 0);
      this.worn[jaw.side] += (clamp((over * 2) / ((r - l) * (b - t))) - this.worn[jaw.side]) * follow(8, dt);
    }
  }

  /** 승부수의 원이 닿은 계기를 비킨다. */
  private cede(dt: number): void {
    const { arms, brow } = plates(this.c);
    const [left, top, right, low] = this.frame;
    const [x, y] = [(left + right) / 2, (top + low) / 2];
    const out = (right - left) / 2 + DEEP + STAKE.at + STAKE.band + BERTH;
    for (const [place, [l, t, r, b]] of [[this.ceded.arms, arms], [this.ceded.brow, brow]] as const) {
      // 다 맞물리기 전의 네모는 원이 아니다
      if (this.round > 0.9) place.hit ||= Math.hypot(Math.max(l - x, x - r, 0), Math.max(t - y, y - b, 0)) < out;
      place.hit &&= this.staked;
      place.share += (Number(place.hit) - place.share) * follow(14, dt);
    }
  }

  /** 턱 하나와 거기 앉은 것을 긋는다. 물릴 자리가 없거나 여명의 몸에 얹혔으면 옅게, 겨누는 것이 없으면 아래쪽만 긋는다. */
  private on(jaw: Jaw, draw: (jaw: Jaw) => void): void {
    const { c } = this;
    const veil = c.veil;
    c.veil *= (1 - Math.max(jaw.jam * YIELD.jam[jaw.side], this.worn[jaw.side] * YIELD.worn[jaw.side])) * (jaw.side === 'low' ? 1 : 1 - this.idle);
    if (c.veil > 0.01) draw(jaw);
    c.veil = veil;
  }

  /** 황동 턱과, 그 등에서 한 박자 늦게 따라오는 잔눈금. */
  private brass(dt: number, was: Record<Side, Jaw>, battle: Battle, prey: Prey | null, wide: number): void {
    const { c, late } = this;
    const notch = this.pulse('mesh') / NOTCH;
    for (const jaw of this.four) {
      // 턱이 안쪽으로 다문 만큼 뒤처지고, 바깥으로 벌어지면 밀려 나간다. 옆으로 움직인 것은 세지 않는다
      const [ux, uy] = [Math.cos(rad(jaw.mid)), Math.sin(rad(jaw.mid))];
      const other = this.jaws[jaw.side === 'top' ? 'low' : jaw.side === 'low' ? 'top' : jaw.side === 'left' ? 'right' : 'left'];
      const before = was[jaw.side];
      const mate = was[other.side];
      const shut = ((before.x - mate.x - (jaw.x - other.x)) * ux + (before.y - mate.y - (jaw.y - other.y)) * uy) / 2;
      late[jaw.side] = Math.min(Math.max(late[jaw.side] + shut, 0) * Math.exp(-LATE * dt), LAG);
      this.on(jaw, () => {
        const [cx, cy] = [jaw.x, jaw.y];
        if (wide > 0.01) for (const e of ECHOES) {
          const [ex, ey] = beyond(jaw, e.out * wide);
          const lay = { alpha: e.alpha * clamp(wide * 3), turn: rad(e.turn) * wide, hub: seated(jaw.mid) };
          c.put(cast(`jaw/${jaw.mid}`), ex, ey, lay);
          c.put(cast(`rule/${jaw.mid}`), ex, ey, lay);
          if (jaw.side === 'top' && prey) c.dial(ex, ey, INNER, jaw.mid + e.turn * wide, HALF, vigor(battle, prey) + e.off * wide, { width: 3.6, color: e.color, alpha: lay.alpha });
        }
        const [rx, ry] = beyond(jaw, late[jaw.side]);
        c.put(cast(`rule/${jaw.mid}`), rx, ry, { turn: rad(TOOTH * notch * notch), hub: seated(jaw.mid), alpha: 0.9 });
        c.put(cast(`jaw/${jaw.mid}`), cx, cy, { hub: seated(jaw.mid) });
      });
    }
  }

  private pulse(what: Beat): number {
    return this.beats.get(what) ?? 0;
  }

  private get blink(): boolean {
    return Math.sin(this.clock * 22) > 0;
  }

  /** 울림에 떠는 줄. 턱마다 한 토막씩 걸려 있다. */
  private tone(broken: boolean): void {
    const { rung } = this;
    const split = Math.min(this.apart, 1);
    if (rung < 0.02 && split < 0.02) return;
    // 마디의 수는 네 토막이 모두 마디에서 끊어지도록 4의 배수로만 는다
    const nodes = 8 + Math.floor(Math.min(rung, 0.99) * 4) * 4;
    const swing = Math.sin(this.clock * TONE.beat * Math.PI * 2) * rung * TONE.swing;
    const pen = { width: 1.4 + rung * 1.2, color: rung > 0.62 && !broken ? AMBER : LINE, alpha: 0.2 + rung * 0.8 };
    const half = (Math.PI / 4) * (1 - split * 0.3);
    for (const jaw of this.four) this.on(jaw, ({ x, y, mid }) => {
      this.c.line(Array.from({ length: TONE.dots + 1 }, (_, i): Spot => {
        const a = rad(mid) - half + (i / TONE.dots) * half * 2;
        const r = TONE.r + Math.sin(a * nodes) * swing;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r];
      }), pen);
    });
  }

  /** 잔눈금 위에서 값의 양 끝을 짚는 쐐기 둘. */
  private points({ x, y, mid }: Jaw, share: number, color: string): void {
    for (const side of [-1, 1]) {
      const a = rad(mid + side * HALF * clamp(share));
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      const dot = (r: number, off: number): Spot => [x + ux * r - uy * off, y + uy * r + ux * off];
      this.c.fill([dot(OUTER + 4, 0), dot(OUTER + 11, 4), dot(OUTER + 17, 0), dot(OUTER + 11, -4)], { color });
    }
  }

  /** 위쪽 턱의 등과 아래쪽 턱의 등. */
  private get brow(): number {
    return beyond(this.jaws.top, RIM + this.late.top)[1];
  }
  private get sole(): number {
    return beyond(this.jaws.low, RIM + this.late.low)[1];
  }

  /** 위쪽 턱 위에 이름표를 붙인다. 위쪽 계기에 닿으면 턱의 왼쪽 귀퉁이로 비킨다. 턱 안으로 내리면 상대의 머리를 가린다. */
  private over(line: string, gap: number, size: number, color: string, look?: { bold: boolean }): void {
    const { top } = this.jaws;
    if (this.brow - LABEL.far < this.lid + 22 - this.c.high / 2) this.aside.top = LABEL.stay;
    if (this.aside.top > 0) this.corner(line, top, -1, this.brow + LABEL.drop, size, color, look);
    else this.label(line, top.x, this.brow - gap, size, color, look);
  }

  /** 아래쪽 턱 밑에 이름표를 붙인다. 안내 글에 닿으면 내 몸의 것은 왼쪽 귀퉁이로, 날아오는 것은 오른쪽 귀퉁이로 비킨다. 승부수를 재는 동안에는 띠 밑에 붙는다. */
  private under(line: string, side: 1 | -1, gap: number, size: number, color: string, look?: { bold: boolean }): void {
    const { low } = this.jaws;
    if (this.round > 0.5) return this.label(line, low.x, this.sole + LABEL.far, size, color, look);
    if (this.sole + LABEL.far + 22 > this.c.high / 2 - Math.max(this.sill, LABEL.near)) this.aside.low = LABEL.stay;
    if (this.aside.low > 0) this.corner(line, low, side, this.sole - LABEL.drop, size, color, look);
    else this.label(line, low.x, this.sole + gap, size, color, look);
  }

  /** 턱 옆의 귀퉁이에 붙인다. 오른쪽에 적힌 거리에 걸리면 그 너머에 붙는다. */
  private corner(line: string, jaw: Jaw, side: 1 | -1, y: number, size: number, color: string, look?: { bold: boolean }): void {
    const { c } = this;
    const half = c.measure(line, size, true) / 2 + size * 0.55;
    const most = c.wide / 2 - 20 - half;
    const [fx, fy] = this.far;
    let x = jaw.x + side * (LABEL.side + half);
    if (x + half > fx - 6 && x - half < fx + LABEL.wide && Math.abs(y - fy) < 34) x = fx + 70 + half;
    this.label(line, Math.min(Math.max(x, -most), most), y, size, color, look);
  }

  /** 턱에 딸린 이름표. 세계에 붙는 글이 비켜 서도록 자리를 적어 둔다. look이 없으면 판을 깔고 적는다. */
  private label(line: string, x: number, y: number, size: number, color: string, look?: { bold: boolean }): void {
    const { c } = this;
    const [half, tall] = [c.measure(line, size, true) / 2 + size * 0.55, size * 0.73];
    this.labels.push([x - half, y - tall, x + half, y + tall]);
    if (look) c.text(line, x, y, size, { align: 'center', color, ...look });
    else c.tag(line, x, y, size, color);
  }

  /** 상대에게 쌓인 울림(0~1). */
  private strained({ foe }: Battle, prey: Prey | null): number {
    if (!prey) return 0;
    if (prey instanceof Troop) return prey.guard === 0 ? 0 : prey.stunned ? 1 : 1 - clamp(prey.poise / prey.guard);
    return prey.stunned ? 1 : 1 - clamp(foe.poise / foe.guard);
  }

  /** 위쪽. 바깥은 상대에게 쌓인 울림, 안쪽은 남은 내구다. */
  private foe(battle: Battle, prey: Prey, strain: number): void {
    const { c } = this;
    const { foe } = battle;
    const troop = prey instanceof Troop;
    // 칼을 읽은 상대는 제때 피하거나 모아치기 전까지 울리지 않는다
    const read = !troop && foe.reads && !prey.stunned;
    this.on(this.jaws.top, (jaw) => {
      const { x, y, mid } = jaw;
      c.dial(x, y, INNER, mid, HALF, vigor(battle, prey), { width: 3.6 });
      this.points(jaw, vigor(battle, prey), LINE);
      if (!troop || prey.guard > 0) c.dial(x, y, OUTER, mid, HALF, strain, { width: prey.stunned ? 3 : 5, color: prey.stunned ? (this.blink ? LIVE : LINE) : AMBER, alpha: read ? 0.4 : 1 });
    });
    if ((troop && prey.guard === 0) || (!troop && foe.stake)) return;
    if (prey.stunned) this.over(!troop && foe.last ? '끝낼 때' : '무너짐', LABEL.near, 21, LIVE);
    else if (!troop && foe.last) this.over('마지막 숨', LABEL.near, 21, AMBER);
    else if (read) this.over('읽힘', 10, 19, DIM, { bold: false });
  }

  /** 아래쪽. 안쪽은 추진 에너지, 바깥은 내게 쌓인 충격이다. */
  private mine(battle: Battle): void {
    const { c } = this;
    const { low } = this.jaws;
    const { x, y, mid } = low;
    const v = vitals(battle);
    const bad = v.dry || this.pulse('energy') > 0;
    // 내 몸이 급한 것은 자리가 없어도 또렷이 알린다
    const urgent = v.brink > 0 || v.shaken || bad;
    this.on(urgent ? { ...low, jam: 0 } : low, () => {
      c.dial(x, y, INNER, mid, HALF, v.energy, { width: 3.6, color: bad ? (this.blink ? RED : ROSE) : LINE });
      this.points(low, v.energy, bad ? RED : LINE);
      // 심장이 멎기까지. 남은 몫이 가운데로 모이고, 초를 센다
      if (v.brink > 0) c.dial(x, y, OUTER, mid, HALF, v.brink, { width: 8, color: this.blink ? RED : ROSE });
      else if (v.strain > 0.02) c.dial(x, y, OUTER, mid, HALF, v.strain, { width: 5, color: v.shaken ? (this.blink ? RED : ROSE) : v.tense ? RED : AMBER });
    });
    if (v.brink > 0) this.under(`심장 ${Math.ceil(battle.hero.brink)}`, -1, LABEL.near, 24, RED);
    else if (v.shaken) this.under('자세 무너짐', -1, LABEL.near, 21, RED);
    else if (v.dry) this.under('추진 바닥남', -1, 12, 19, ROSE, { bold: true });
  }

  /** 양옆. 왼쪽은 왼팔과 어깨, 오른쪽은 오른손과 등이다. */
  private arms(battle: Battle): void {
    const { c } = this;
    const { hero } = battle;
    const tear = opening(battle)?.lit === true;
    const put = (arm: Arm, r: number, share: number, width: number, color: string): void => this.on(this.jaws[arm === 'gun' || arm === 'pod' ? 'left' : 'right'], ({ side, mid, x, y }) => {
      const s = armed(battle, arm);
      const alpha = tear && arm !== 'blade' ? 0.35 : 1;
      if (s.rounds && s.rounds[1] <= 20) {
        const [left, full] = s.rounds;
        const each = (HALF * 2) / full;
        c.bed(x, y, r, mid - HALF, mid + HALF, width, alpha);
        for (let i = 0; i < left; i++) c.arc(x, y, r, mid - HALF + each * i + 0.55, mid - HALF + each * (i + 1) - 0.55, { width, color, alpha });
      } else c.dial(x, y, r, mid, HALF, share, { width, color, alpha, from: side === 'left' ? 'start' : 'end' });
    });
    for (const [arm, r] of [['gun', OUTER], ['pod', INNER], ['cannon', INNER]] as const) {
      const s = armed(battle, arm);
      put(arm, r, s.rounds ? s.rounds[0] / s.rounds[1] : s.ready, 5, this.hue(arm, s));
    }
    // 오른손의 호는 모아치는 동안 모은 만큼 다시 찬다. 다 차면 굵어진다
    const s = armed(battle, 'blade');
    const charge = hero.mode === 'coil' ? hero.charge : battle.counterLeft > 0 ? 1 : 0;
    const full = charge >= 1;
    put('blade', OUTER + (full ? 2 : 0), charge > 0 ? charge : s.ready, full ? 11 : charge > 0 ? 8 : 5, full || (tear && s.ready >= 1) ? LIVE : charge > 0 ? LINE : this.hue('blade', s));
    const gun = armed(battle, 'gun');
    const alpha = 1 - this.round;
    // 뜯을 자리를 고르거나 승부수를 재는 동안에는 탄을 세지 않는다
    if (gun.rounds && !tear && alpha > 0.01) this.on(this.jaws.left, ({ x, y }) => {
      const at = x - RIM - this.late.left - 6;
      c.shade(at - 14, y, 44, 30, 0.6 * alpha);
      c.text(`${gun.rounds![0]}`, at, y, 32, { align: 'right', alpha, color: gun.rounds![0] === 0 ? DIM : this.hue('gun', gun) });
    });
  }

  /** 지금 무기의 빛깔. 막 찬 것은 청록, 눌렀지만 쓸 수 없는 것은 붉은빛이다. */
  hue(arm: Arm, s: ArmState): string {
    if (this.pulse(arm) > 0) return RED;
    if (this.pulse(`fresh-${arm}`) > 0) return LIVE;
    return s.ready < 1 && !s.rounds ? DIM : LINE;
  }

  /** 날아오는 것과 겨누는 것. 턱마다 가운데에서 호가 자라, 턱의 양 끝에 이르면 닿는다. */
  private threat(battle: Battle, aimers: readonly Aimer[]): void {
    // 승부수가 날아드는 동안에는 제 원만 조여든다. 붉은 것 둘이 다른 때에 닫히면 헷갈린다
    if (this.warned > 0 && !battle.staked) {
      const k = this.warned / WARN.seconds;
      for (const jaw of this.four) this.claw(jaw, k * WARN.far, 1, { width: 3 + (1 - k) * 4, color: RED, alpha: 1 - k * 0.35 });
    }
    for (const { name, toward, full } of aimers) this.aimer(name, toward, full);
    this.stake(battle);
    const come = incoming(battle);
    if (!come) return;
    for (const jaw of this.four) this.claw(jaw, HUG, come.near, { width: come.close ? 8 : 4, color: RED });
    // 승부수를 재는 동안에는 이름표도 승부수의 것뿐이다. 누르라는 글이 둘이면 때를 헷갈린다
    if (this.round > 0.5) return;
    // 화면 밖에서 오는 것은 그쪽에 이름을 적어 두었다
    const v = vitals(battle);
    const gap = v.brink > 0 || v.shaken || v.dry ? LABEL.far : 28;
    if (come.close) this.under('SHIFT', 1, gap, 24, LIVE);
    else if (!aimers.some(({ name }) => name === come.name)) this.under(come.name, 1, gap, 21, ROSE, { bold: true });
  }

  /** 화면 밖에서 겨누는 것. 네 턱을 두른 테에서 그쪽을 짚는다. */
  private aimer(name: string, toward: number, full: number): void {
    const { c } = this;
    const deg = (toward * 180) / Math.PI;
    const [ux, uy] = [Math.cos(toward), Math.sin(toward)];
    const [x] = this.rim(deg, 34);
    const [, y] = this.rim(deg, LABEL.name);
    // 멀리 두른 테에서도 길이는 같다
    const half = ((5 + full * 9) * RIM) / this.span(ux, uy, 15);
    c.line(this.trace(15, deg - half, deg + half), { width: 5 + full * 5, color: RED });
    c.text(name, x, y, 18, { color: ROSE, align: ux > 0.35 ? 'left' : ux < -0.35 ? 'right' : 'center', bold: true });
  }

  /** 네 턱이 벌어진 정도. 다물려 있으면 0이고, 고리의 두 배로 벌어지면 1이다. */
  private get spread(): number {
    const [left, top, right, low] = this.frame;
    return clamp((right - left + low - top + DEEP * 4) / (4 * RIM) - 1);
  }

  /** 네 턱을 두른 테가 (ux, uy) 쪽으로 가운데에서 떨어진 거리. out은 턱의 등에서 더 나간 만큼이다. */
  private span(ux: number, uy: number, out: number): number {
    const [left, top, right, low] = this.frame;
    const [a, b] = [(right - left) / 2 + DEEP, (low - top) / 2 + DEEP];
    const bend = 2 + this.spread * HOOP.square * (1 - this.round);
    return (Math.abs(ux / (a + out)) ** bend + Math.abs(uy / (b + out)) ** bend) ** (-1 / bend);
  }

  /** 테에서 deg 쪽에 있는 점. */
  private rim(deg: number, out: number): Spot {
    const [left, top, right, low] = this.frame;
    const [ux, uy] = [Math.cos(rad(deg)), Math.sin(rad(deg))];
    const r = this.span(ux, uy, out);
    return [(left + right) / 2 + ux * r, (top + low) / 2 + uy * r];
  }

  /** 테의 한 토막. 화면을 벗어나거나 위쪽 계기를 덮을 쪽은 그 가장자리에 닿을 만큼 눌러 긋는다. 점마다 자르면 한쪽이 자로 자른 듯 평평해진다. 승부수의 원은 위쪽 계기를 지우고 그 자리까지 오르므로, 턱의 등보다 안으로는 누르지 않는다. */
  private trace(out: number, from: number, to: number, edge = 0): Spot[] {
    const { c, room } = this;
    const [w, h] = [c.wide / 2 - EDGE - edge, c.high / 2 - EDGE - edge];
    const lid = room.lid + 6 + edge - c.high / 2;
    const [left, top, right, low] = this.frame;
    const [cx, cy] = [(left + right) / 2, (top + low) / 2];
    // 가운데에서 네 끝까지 나간 거리를, 갈 수 있는 거리에 맞춰 줄이는 몫
    const press = (free: number, far: number): number => clamp(free / far);
    const [east, south, west, north] = [press(w - cx, this.span(1, 0, out)), press(h - cy, this.span(0, 1, out)), press(cx + w, this.span(1, 0, out)), press(Math.max(cy - lid, this.span(0, 1, 0)), this.span(0, 1, out))];
    const count = Math.max(Math.ceil((to - from) / HOOP.step), 1);
    return Array.from({ length: count + 1 }, (_, i): Spot => {
      const [x, y] = this.rim(from + ((to - from) * i) / count, out);
      return [cx + (x - cx) * (x < cx ? west : east), cy + (y - cy) * (y < cy ? north : south)];
    });
  }

  /** 턱의 등에서 out만큼 떨어져 턱 하나를 무는 호. 턱과 같은 중심으로 휘고, full이 1이면 턱의 양 끝에 이른다. 네 호는 잇지 않는다. 벌어진 턱을 한 줄로 두르면 승부수의 원이 찌그러진 것으로 보인다. */
  private claw(jaw: Jaw, out: number, full: number, pen: Pen): void {
    const { c, room } = this;
    const { side, x, y, mid } = jaw;
    const [w, h] = [c.wide / 2 - EDGE, c.high / 2 - EDGE];
    // 화면 끝이나 위쪽 계기에 막히면 그 앞에서 기다린다. 턱이 벌써 그 너머에 서 있으면 턱의 등에서 기다린다. 더 줄이면 상대의 몸 위에 작은 고리가 생긴다
    const free = { top: y - (room.lid + 6 - c.high / 2), right: w - x, low: h - y, left: x + w }[side] - (pen.width ?? 0) / 2;
    const r = Math.max(Math.min(RIM + out, free), RIM + Math.min(out, HUG));
    const half = (WIDE / r) * (180 / Math.PI) * full;
    c.arc(x, y, r, mid - half, mid + half, { ...pen, alpha: (pen.alpha ?? 1) * this.clear(jaw) });
  }

  /** 상대나 여명의 몸에 얹힌 턱 둘레에 긋는 줄이 옅어지고 남는 몫. 자리가 가장 넉넉한 쪽은 언제나 또렷하게 남긴다. */
  private clear(jaw: Jaw): number {
    const laid = ({ side, jam }: Jaw): number => Math.max(jam * YIELD.jam.top, this.worn[side] * YIELD.worn.top);
    return 1 - laid(jaw) + Math.min(...this.four.map(laid));
  }

  /** 네 턱을 잇는 가는 줄. 몸에 얹힌 쪽으로 갈수록 옅게 긋는다. */
  private hoop(alpha: number): void {
    if (alpha < 0.01) return;
    const { c, jaws } = this;
    const width = 1.4;
    const [top, right, low, left] = [this.clear(jaws.top), this.clear(jaws.right), this.clear(jaws.low), this.clear(jaws.left)];
    const points = this.trace(0, 0, 360, width / 2);
    if (Math.min(top, right, low, left) > 0.98) return c.line(points, { width, alpha }, true);
    const each = HOOP.fade / HOOP.step;
    for (let i = 0; i < points.length - 1; i += each) {
      // 이웃한 두 턱의 진하기를 사이에서 풀어, 줄이 뚝 끊겨 보이지 않는다
      const mid = rad((i + each / 2) * HOOP.step);
      const [ux, uy] = [Math.cos(mid), Math.sin(mid)];
      const veil = ux * ux * (ux > 0 ? right : left) + uy * uy * (uy > 0 ? low : top);
      if (alpha * veil > 0.02) c.line(points.slice(i, i + each + 1), { width, alpha: alpha * veil });
    }
  }

  /** 승부수를 재는 원. 찌그러지거나 끊기면 같은 신호로 읽히지 않아, 몸이 크거나 계기에 걸려도 온전히 긋는다. */
  private whole(out: number, pen: Pen): void {
    const [left, top, right, low] = this.frame;
    this.c.arc((left + right) / 2, (top + low) / 2, Math.max(right - left, low - top) / 2 + DEEP + out, 0, 360, pen);
  }

  /** 온 힘을 실은 한 방. 붉은 원이 바깥에서 조여들어 띠에 들어서면 튈 때다. */
  private stake(battle: Battle): void {
    const come = stake(battle);
    if (!come) return;
    const { at, band, far, pace } = STAKE;
    const near = clamp((far - come.left) / 0.3);
    const lit = come.now && come.poised;
    // 참지 못하고 먼저 튀었으면 띠가 사라진다. 비킬 때는 그대로 알린다
    if (come.poised && come.left < STAKE.from) this.whole(at + band / 2, { width: band, color: LIVE, alpha: lit ? 0.7 : 0.26 * near });
    if (come.left < STAKE.from) this.whole(at + Math.min(come.left, far) * pace, { width: come.now ? 9 : 6, color: lit ? LIVE : RED, alpha: 0.35 + 0.65 * near });
    // 이름표는 원의 왼쪽 아래에 걸려 함께 움직이고, 누를 때가 되면 그 자리에서 글만 바뀐다. 급한 순간에 새 글을 찾아 눈을 옮기지 않는다
    const [tx, ty] = this.rim(STAKE.tag, at + band);
    this.label(come.now ? 'SHIFT' : '승부수', tx, ty, 26, come.now ? LIVE : RED);
  }

  /** 겨누는 것 위에 놓이는 바늘 넷과, 오른쪽 턱 밑에 적는 거리. 바늘은 턱과 달리 늦지 않고 따라간다. */
  private pin(battle: Battle, prey: Prey, [x, y]: Spot): void {
    const { c } = this;
    const { held } = battle.aim;
    const open = opening(battle)?.lit === true;
    // 이음매가 열리면 노릴 것은 그 틈이다. 바늘은 물러난다
    if (!open) for (const deg of [45, 135, 225, 315]) {
      const [dx, dy] = [Math.cos(rad(deg)), Math.sin(rad(deg))];
      const near = held ? 9 : 15;
      const dot = (out: number, side: number): Spot => [x + dx * (near + out) - dy * side, y + dy * (near + out) + dx * side];
      c.fill([dot(0, 0), dot(13, 3.4), dot(19, 0), dot(13, -3.4)], { color: prey.stunned ? LIVE : held ? RED : LINE });
    }
    if (this.struck.left > 0) {
      const k = this.struck.left / (this.struck.heavy ? STRUCK.heavy : STRUCK.light);
      const [near, far] = this.struck.heavy ? [34, 58] : [34, 45];
      for (const deg of [45, 135, 225, 315]) {
        const [dx, dy] = [Math.cos(rad(deg)), Math.sin(rad(deg))];
        const out = (1 - k) * 8;
        c.line([[x + dx * (near + out), y + dy * (near + out)], [x + dx * (far + out), y + dy * (far + out)]], { width: this.struck.heavy ? 5 : 3, alpha: k });
      }
    }
    const alpha = 1 - this.round;
    if (open || alpha < 0.01) return;
    const [fx, fy] = this.far;
    c.shade(fx + 26, fy, 58, 28, 0.6 * alpha);
    c.text(`${Math.round(battle.sightRange * METERS)}M`, fx, fy, 25, { alpha });
  }

  /** 오른쪽 턱의 아래 끝. */
  private foot({ x, y }: Jaw): Spot {
    return [x + BITE + 2, y + R * 0.72 + 30];
  }

  /** 거리를 적는 자리. 오른쪽 턱의 아래 끝이고, 붙박인 계기에 걸리면 턱의 등 옆이다. */
  private get far(): Spot {
    const { x, y } = this.jaws.right;
    if (this.aside.far <= 0) return this.foot(this.jaws.right);
    const at = x + RIM + this.late.right + 8;
    return [at, Math.min(y, ...taken(this.c).filter(([l, t, r]) => t > 0 && at + LABEL.wide > l && at < r).map(([, t]) => t - 18))];
  }

  /** 세계에 붙는 글이 비켜 설 네모들. 턱 밖에 적은 글, 네 턱, 그 사이에 선 상대의 몸이다. 몸은 네모의 귀퉁이를 채우지 않으므로 가운데만 친다. */
  get full(): Box[] {
    const { left } = this.jaws;
    const [fx, fy] = this.far;
    const [l, t, r, b] = this.frame;
    const edge = left.x - RIM - this.late.left;
    // 승부수를 재는 동안에는 띠의 안쪽에 아무 글도 들이지 않는다
    const out = DEEP + STAKE.at + STAKE.band;
    const belt: Box[] = this.staked ? [[l - out, t - out, r + out, b + out]] : [];
    return [...belt, [edge - 60, left.y - 38, edge + 8, left.y + 38], [fx - 18, fy - 24, fx + LABEL.wide + 18, fy + 24], ...(this.tally ? [this.tally] : []), ...this.labels, ...this.four.map((jaw) => this.bar(jaw)), core(this.frame)];
  }

  /** 턱 하나가 차지한 네모. */
  private bar(jaw: Jaw): Box {
    const [[nx, ny], [ox, oy]] = [beyond(jaw, BITE - 10), beyond(jaw, RIM)];
    const [hx, hy] = jaw.mid === 90 || jaw.mid === -90 ? [WIDE, 0] : [0, WIDE];
    return [Math.min(nx, ox) - hx, Math.min(ny, oy) - hy, Math.max(nx, ox) + hx, Math.max(ny, oy) + hy];
  }

  /** 네 턱의 안쪽 날이 이루는 네모. */
  get hold(): Box {
    return this.frame;
  }

  /** 잇달아 맞힌 수가 적힌 네모. 없으면 null이다. */
  private get tally(): Box | null {
    if (this.combo.left <= 0 || this.combo.count < 2) return null;
    const { x: jx, y: jy } = this.jaws.right;
    const [x, y] = [jx + BITE + 2, jy - R * 0.72 - 40];
    return [x, y - 28, x + 130, y + 28];
  }

  /** 잇달아 맞힌 수. */
  private count(): void {
    const { combo, c, tally } = this;
    if (!tally) return;
    const press = 1 + clamp((combo.left - 2.48) / 0.12) * 0.3;
    const alpha = fade(combo.left) * (1 - this.round);
    const [x, y] = [tally[0], tally[1] + 28];
    const w = c.text(`${combo.count}`, x, y, 58 * press, { alpha });
    c.text('연격', x + w + 8, y + 12, 21, { alpha, bold: true });
  }
}

/** 겨누는 것에게 남은 AP(0~1). */
function vigor({ foe }: Battle, prey: Prey): number {
  return prey instanceof Troop ? prey.hp / prey.max : foe.hp / foe.max;
}
