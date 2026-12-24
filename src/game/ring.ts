// 조준 고리. 겨누는 곳에 세운 황동 천구의다. 위는 상대, 아래는 내 몸, 왼쪽과 오른쪽은 그쪽 손의 무기다.
// 안쪽의 줄은 상대에게 울림이 쌓일수록 소리굽쇠처럼 떨고, 한계에 닿으면 네 토막으로 끊어져 벌어진다.
// 시간이 부러지는 순간에는 고리가 세 벌로 갈라져 서로 다른 때를 가리킨다(rift.ts).
import { RING } from '../ui/fittings';
import { cast } from '../ui/foundry';
import { AMBER, DIM, LINE, LIVE, RED, ROSE, clamp, fade, rad, type Scope, type Spot } from '../ui/scope';
import { TIMELY, type Battle } from './battle';
import { MEMO, SILL } from './dials';
import type { Prey } from './prey';
import { armed, incoming, opening, stake, vitals, type Arm, type ArmState } from './readout';
import { Troop } from './troops';

/** 게임의 거리를 화면에 적는 숫자로. */
export const METERS = 2;
/** 고리의 반지름과, 걸쇠 사이에서 계기가 두 겹으로 앉는 자리. */
const R = RING.r;
const INNER = R + 6;
const OUTER = R + 13.5;
/** 걸쇠까지 품는 반지름. 이 안에는 다른 글을 놓지 않는다. */
export const RIM = RING.scale + 11;
/** 네 쪽의 가운데 각도. 걸쇠가 대각선에 있어 어느 쪽이든 같은 만큼 벌어진다. */
const TOP = -90;
const LOW = 90;
const LEFT = 180;
const RIGHT = 0;
const HALF = 37.5;
/** 갈라진 두 벌. 앞의 것은 조금 전을, 뒤의 것은 아직 오지 않은 때를 가리킨다. 수치는 다 벌어졌을 때의 것이다. */
const ECHOES = [
  { x: -58, y: 20, turn: -0.62, size: 0.12, tilt: 0.46, axis: 0.7, off: 0.3, color: DIM },
  { x: 66, y: -26, turn: 0.74, size: 0.46, tilt: 0.6, axis: -0.55, off: -0.34, color: LIVE },
] as const;
/** 거리를 적는 자리. 오른쪽 아래 걸쇠의 바깥이다. */
const FAR = { x: (RIM + 8) * Math.SQRT1_2, y: (RIM + 8) * Math.SQRT1_2 };
/** 떠는 줄. 반지름, 다 찼을 때 떠는 폭, 1초에 떠는 횟수, 줄을 잇는 점의 수. 쌓일수록 마디가 는다. */
const TONE = { r: R - 18, swing: 8, beat: 5, dots: 48 };
/** 틀의 진하기. 싸움이 잔잔하면 물러나 상대를 비우고, 힘이 걸리면 다 드러난다. */
const FRAME = { calm: 0.85, bezel: 0.6 };
/** 눈금 테의 다른 한 벌은 한 박자 늦은 때를 가리킨다. 몸을 돌리면 뒤처졌다가 멎으면 포개진다. 따라오는 빠르기와, 이만큼(도) 뒤처지면 다 보인다. */
const LATE = { chase: 4.5, full: 9, alpha: 0.5 };
/** 공격 신호가 조여드는 시간과, 맞힌 자국이 남는 시간. */
const WARN = 0.5;
const STRUCK = { light: 0.16, heavy: 0.4 };
/** 칼이 맞물리면 눈금 테가 한 칸 돌았다가 멎는 시간과, 그 한 칸(도). */
export const NOTCH = 0.3;
const TOOTH = 15;
/**
 * 승부수의 원. 닿기까지 남은 1초를 pace만큼 멀리 그려, 고리에 닿는 순간 맞는다. far보다 먼 것은 거기서 기다린다.
 * 고리를 두른 띠는 지금 튀면 간파하는 동안이다. 원이 띠에 들어서면 누른다.
 */
const STAKE = { at: RIM + 6, pace: 120, far: 1.9 };
/**
 * 고리 위아래에 붙는 이름표가 고리에서 떨어진 거리. 곁에 이미 하나가 있거나 승부수의 띠가 돌면 far에 붙는다.
 * 제 쪽에 자리가 없으면 반대쪽의 다음 줄로 옮겨 붙는다. row는 줄 사이, stay는 제 쪽에 자리가 난 뒤에도 옮긴 데 머무는 시간(초)이다.
 * 화면 밖에서 오는 것의 이름은 이름표에 깔리지 않게 그 바깥의 name에 적는다.
 */
const LABEL = { near: 16, far: 52, row: 42, stay: 1.6, name: 62 };
/** 승부수가 오는 동안 붙는 이름표. */
const DARE = '승부수';
/** 고리가 화면의 가장자리에서 떨어져 있어야 하는 만큼. 이름표와 계기를 덮지 않는다. */
const KEEP = { side: 260, top: 280, low: 250 };
/** 출격할 때 줄이 벌어져 있다가 맞물리는 정도. */
const APART = 3;

/** 잠깐 튀었다 사라지는 것. */
type Beat = Arm | 'energy' | 'mesh' | `fresh-${Arm}`;

type Box = readonly [left: number, top: number, right: number, bottom: number];

/** 화면 밖에서 이쪽을 겨누는 것. */
export interface Aimer { readonly name: string; readonly toward: number; readonly full: number }

export class Ring {
  /** 지금 고리가 선 곳. */
  x = 0;
  y = 0;
  /** 위쪽 계기나 크게 띄운 말이 화면 위에서 내려온 깊이. 이름표는 이 밑에만 붙는다. */
  lid = SILL;
  /** 위쪽 이름표가 고리 아래에, 아래쪽 이름표가 고리 위에 더 머물 시간(초). */
  private sunk = 0;
  private risen = 0;
  /** 위쪽에 붙던 이름표. */
  private crown = '';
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
  /** 틀이 드러난 정도. */
  private roused = 0;
  /** 늦은 눈금 테가 가리키는 쪽(도). */
  private late: number | null = null;

  constructor(private readonly c: Scope) {}

  reset(): void {
    this.beats.clear();
    this.warned = this.struck.left = this.combo.left = this.rung = this.x = this.y = 0;
    this.apart = APART;
    this.roused = 1;
    this.sunk = this.risen = 0;
    this.labels = [];
    this.late = null;
  }

  beat(what: Beat, seconds = 0.35): void {
    this.beats.set(what, seconds);
  }

  /** 피해야 할 공격이 시작됐다. */
  warn(): void {
    this.warned = WARN;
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

  /** target은 겨누는 것이 화면에 있는 자리. 보이지 않으면 null이고, 고리는 가운데로 돌아온다. yaw는 보는 쪽(도), wide는 시간이 벌어진 정도다. */
  draw(dt: number, battle: Battle, target: Spot | null, aimers: readonly Aimer[], yaw: number, wide: number): void {
    this.clock += dt;
    this.warned -= dt;
    this.sunk -= dt;
    this.risen -= dt;
    this.struck.left -= dt;
    this.combo.left -= dt;
    for (const [what, left] of this.beats) if (left <= dt) this.beats.delete(what); else this.beats.set(what, left - dt);

    const { c } = this;
    const [w, h] = [c.wide / 2, c.high / 2];
    const [tx, ty] = target ? [Math.min(Math.max(target[0], KEEP.side - w), w - KEEP.side), Math.min(Math.max(target[1], KEEP.top - h), h - KEEP.low)] : [0, 0];
    const k = 1 - Math.exp(-dt * 16);
    this.x += (tx - this.x) * k;
    this.y += (ty - this.y) * k;

    const prey = target ? battle.prey : null;
    this.labels = [];
    this.rouse(dt, battle, prey, wide);
    this.frame(dt, battle, prey, yaw, wide);
    this.tone(dt, prey?.stunned === true, this.foe(battle, prey));
    this.mine(battle);
    this.threat(battle, aimers);
    // 조여드는 원이 남은 탄의 숫자를 긋고 지나가지 않게 나중에 그린다
    this.arms(battle);
    if (prey) this.pin(battle, prey, target!);
    this.count();
  }

  /** 모아치거나, 상대가 무너지거나, 이쪽이 위태롭거나, 시간이 벌어지면 틀이 짙어진다. */
  private rouse(dt: number, { hero }: Battle, prey: Prey | null, wide: number): void {
    const want = Math.max(hero.mode === 'coil' ? 0.4 + hero.charge * 0.6 : 0, prey?.stunned ? 1 : this.rung * 0.7, this.warned > 0 ? 1 : 0, clamp(wide * 4));
    this.roused += (want - this.roused) * (1 - Math.exp(-dt * (want > this.roused ? 14 : 3)));
  }

  /** 황동 틀. 눈금 테는 나침반처럼 보는 쪽을 따라 돈다. */
  private frame(dt: number, battle: Battle, prey: Prey | null, yaw: number, wide: number): void {
    const { c, x, y } = this;
    const [ring, bezel] = [cast('ring'), cast('bezel')];
    const north = -rad(yaw);
    if (wide > 0.01) {
      const share = prey ? vigor(battle, prey) : 0;
      for (const e of ECHOES) {
        const lay = { alpha: 0.8 * clamp(wide * 3), size: 1 + e.size * wide, tilt: e.tilt * wide, axis: e.axis };
        const [ex, ey] = [x + e.x * wide, y + e.y * wide];
        c.put(ring, ex, ey, { ...lay, turn: e.turn * wide });
        c.put(bezel, ex, ey, { ...lay, turn: north + e.turn * 3 * wide });
        if (prey) c.dial(ex, ey, INNER * lay.size, TOP + e.turn * wide * 57, HALF, share + e.off * wide, { width: 3.6, color: e.color, alpha: lay.alpha });
      }
    }
    const seen = (least: number): number => least + (1 - least) * this.roused;
    // 돌아온 바퀴는 세지 않고 가까운 쪽으로 따라온다
    const lag = this.late === null ? 0 : ((((yaw - this.late) % 360) + 540) % 360) - 180;
    this.late = yaw - lag * Math.exp(-dt * LATE.chase);
    c.put(bezel, x, y, { turn: -rad(this.late), alpha: LATE.alpha * clamp((Math.abs(lag) - 0.5) / LATE.full) });
    const notch = this.pulse('mesh') / NOTCH;
    c.put(bezel, x, y, { turn: north + rad(TOOTH * notch * notch), tilt: wide * 0.3, axis: 1.9, alpha: Math.max(seen(FRAME.bezel), notch) });
    c.put(ring, x, y, { alpha: seen(FRAME.calm) });
  }

  private pulse(what: Beat): number {
    return this.beats.get(what) ?? 0;
  }

  private get blink(): boolean {
    return Math.sin(this.clock * 22) > 0;
  }

  /** 울림에 떠는 줄. */
  private tone(dt: number, broken: boolean, strain: number): void {
    const { c, x, y } = this;
    this.rung += (strain - this.rung) * (1 - Math.exp(-dt * 9));
    this.apart += (Number(broken) - this.apart) * (1 - Math.exp(-dt * (this.apart > 1 ? 7 : 18)));
    const { rung, apart } = this;
    const split = Math.min(apart, 1);
    // 마디의 수는 네 토막이 모두 마디에서 끊어지도록 4의 배수로만 는다
    const nodes = 8 + Math.floor(Math.min(rung, 0.99) * 4) * 4;
    const swing = Math.sin(this.clock * TONE.beat * Math.PI * 2) * rung * TONE.swing;
    const pen = { width: 1.4 + rung * 1.4 + split, color: rung > 0.62 && !broken ? AMBER : LINE, alpha: 0.22 + rung * 0.78 };
    for (let q = 0; q < 4; q++) {
      const mid = rad(q * 90 + 45);
      const [ox, oy] = [Math.cos(mid) * apart * 26, Math.sin(mid) * apart * 26];
      const half = (Math.PI / 4) * (1 - split * 0.3);
      const dots = Array.from({ length: TONE.dots + 1 }, (_, i): Spot => {
        const a = mid - half + (i / TONE.dots) * half * 2;
        const r = TONE.r + Math.sin(a * nodes) * swing;
        return [x + ox + Math.cos(a) * r, y + oy + Math.sin(a) * r];
      });
      c.line(dots, pen);
    }
  }

  /** 잔눈금 위에서 값의 양 끝을 짚는 쐐기 둘. */
  private points(mid: number, share: number, color: string): void {
    const { c, x, y } = this;
    for (const side of [-1, 1]) {
      const a = rad(mid + side * HALF * clamp(share));
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      const dot = (r: number, off: number): Spot => [x + ux * r - uy * off, y + uy * r + ux * off];
      c.fill([dot(OUTER + 4, 0), dot(OUTER + 11, 4), dot(OUTER + 17, 0), dot(OUTER + 11, -4)], { color });
    }
  }

  /**
   * 고리 위에 이름표를 붙인다. 상대가 높이 떠서 위에 자리가 없으면 고리 아래의 셋째 줄에 붙인다. 고리 안으로 내리면 상대의 머리를 가린다.
   * 상대가 오르내릴 때마다 위아래로 튀면 읽을 수 없으니, 한번 옮기면 잠시 머문다. 옮긴 데에도 자리가 없어질 때만 바로 돌아온다. 새로 뜬 이름표는 제 쪽부터 본다.
   * 승부수는 뛰어 찍는 동안 고리가 크게 오르내리므로, 한번 내려가면 닿을 때까지 아래에 둔다.
   */
  private over(line: string, gap: number, size: number, color: string, look?: { bold: boolean }): void {
    if (line !== this.crown) [this.crown, this.sunk] = [line, 0];
    const [at, low] = [this.y - RIM - gap, this.y + RIM + LABEL.far + LABEL.row];
    if (at < this.lid + 22 - this.c.high / 2 || this.pressed) this.sunk = LABEL.stay;
    else if (low > this.floor) this.sunk = 0;
    this.label(line, this.sunk > 0 ? Math.min(low, this.floor) : at, size, color, look);
  }

  /** 이름표를 가장 아래로 내릴 수 있는 높이. 그 밑은 안내 글의 자리다. */
  private get floor(): number {
    return this.c.high / 2 - MEMO - 40;
  }

  /** 승부수의 이름표가 고리 아래에 내려가 있나. */
  private get pressed(): boolean {
    return this.crown === DARE && this.sunk > 0;
  }

  /** 고리 아래에 붙는 이름표의 높이. 상대가 발밑에 있어 안내 글까지 자리가 없으면 고리 위로 옮긴다. 두 줄이 함께 옮겨 서로 겹치지 않는다. */
  private below(gap: number): number {
    const top = this.y - RIM - LABEL.far - LABEL.row;
    if (this.y + RIM + LABEL.far > this.floor - (this.pressed ? LABEL.row : 0)) this.risen = LABEL.stay;
    else if (top - LABEL.row < this.lid + 22 - this.c.high / 2) this.risen = 0;
    return this.risen > 0 ? top - (gap < LABEL.far ? 0 : LABEL.row) : this.y + RIM + gap;
  }

  /** 고리의 위아래 가운데에 붙는 이름표. 세계에 붙는 글이 비켜 서도록 자리를 적어 둔다. look이 없으면 판을 깔고 적는다. */
  private label(line: string, y: number, size: number, color: string, look?: { bold: boolean }): void {
    const { c, x } = this;
    const [half, tall] = [c.measure(line, size, true) / 2 + size * 0.55, size * 0.73];
    this.labels.push([x - half, y - tall, x + half, y + tall]);
    if (look) c.text(line, x, y, size, { align: 'center', color, ...look });
    else c.tag(line, x, y, size, color);
  }

  /** 위쪽. 바깥은 상대에게 쌓인 울림, 안쪽은 남은 내구다. 쌓인 울림을 돌려준다. */
  private foe(battle: Battle, prey: Prey | null): number {
    if (!prey) return 0;
    const { c, x, y } = this;
    const { foe } = battle;
    const troop = prey instanceof Troop ? prey : null;
    c.dial(x, y, INNER, TOP, HALF, vigor(battle, prey), { width: 3.6 });
    this.points(TOP, vigor(battle, prey), LINE);
    if (troop && troop.guard === 0) return 0;
    const strain = prey.stunned ? 1 : 1 - clamp(troop ? troop.poise / troop.guard : foe.poise / foe.guard);
    // 칼을 읽은 상대는 제때 피하거나 모아치기 전까지 울리지 않는다
    const read = !troop && foe.reads && !prey.stunned;
    c.dial(x, y, OUTER, TOP, HALF, strain, { width: prey.stunned ? 3 : 5, color: prey.stunned ? (this.blink ? LIVE : LINE) : AMBER, alpha: read ? 0.4 : 1 });
    if (!troop && foe.stake) return strain;
    if (prey.stunned) this.over(!troop && foe.last ? '끝낼 때' : '무너짐', LABEL.near, 21, LIVE);
    else if (!troop && foe.last) this.over('마지막 숨', LABEL.near, 21, AMBER);
    else if (read) this.over('읽힘', 10, 19, DIM, { bold: false });
    return strain;
  }

  /** 아래쪽. 안쪽은 추진 에너지, 바깥은 내게 쌓인 충격이다. */
  private mine(battle: Battle): void {
    const { c, x, y } = this;
    const v = vitals(battle);
    const bad = v.dry || this.pulse('energy') > 0;
    c.dial(x, y, INNER, LOW, HALF, v.energy, { width: 3.6, color: bad ? (this.blink ? RED : ROSE) : LINE });
    this.points(LOW, v.energy, bad ? RED : LINE);
    if (v.brink > 0) {
      // 심장이 멎기까지. 남은 몫이 가운데로 모이고, 초를 센다
      c.dial(x, y, OUTER, LOW, HALF, v.brink, { width: 8, color: this.blink ? RED : ROSE });
      this.label(`심장 ${Math.ceil(battle.hero.brink)}`, this.below(LABEL.near), 24, RED);
      return;
    }
    if (v.strain > 0.02) c.dial(x, y, OUTER, LOW, HALF, v.strain, { width: 5, color: v.shaken ? (this.blink ? RED : ROSE) : v.tense ? RED : AMBER });
    if (v.shaken) this.label('자세 무너짐', this.below(LABEL.near), 21, RED);
    else if (v.dry) this.label('추진 바닥남', this.below(12), 19, ROSE, { bold: true });
  }

  /** 양옆. 왼쪽은 왼팔과 어깨, 오른쪽은 오른손과 등이다. */
  private arms(battle: Battle): void {
    const { c, x, y } = this;
    const { hero } = battle;
    const tear = opening(battle)?.lit === true;
    const put = (arm: Arm, side: number, r: number, share: number, width: number, color: string): void => {
      const s = armed(battle, arm);
      const from = side === LEFT ? 'start' : 'end';
      const alpha = tear && arm !== 'blade' ? 0.35 : 1;
      if (s.rounds && s.rounds[1] <= 20) {
        const [left, full] = s.rounds;
        const each = (HALF * 2) / full;
        c.bed(x, y, r, side - HALF, side + HALF, width, alpha);
        for (let i = 0; i < left; i++) c.arc(x, y, r, side - HALF + each * i + 0.55, side - HALF + each * (i + 1) - 0.55, { width, color, alpha });
      } else c.dial(x, y, r, side, HALF, share, { width, color, alpha, from });
    };
    for (const [arm, side, r] of [['gun', LEFT, OUTER], ['pod', LEFT, INNER], ['cannon', RIGHT, INNER]] as const) {
      const s = armed(battle, arm);
      put(arm, side, r, s.rounds ? s.rounds[0] / s.rounds[1] : s.ready, 5, this.hue(arm, s));
    }
    // 오른손의 호는 모아치는 동안 모은 만큼 다시 찬다. 다 차면 굵어진다
    const s = armed(battle, 'blade');
    const charge = hero.mode === 'coil' ? hero.charge : battle.counterLeft > 0 ? 1 : 0;
    const full = charge >= 1;
    put('blade', RIGHT, OUTER + (full ? 2 : 0), charge > 0 ? charge : s.ready, full ? 11 : charge > 0 ? 8 : 5, full || (tear && s.ready >= 1) ? LIVE : charge > 0 ? LINE : this.hue('blade', s));
    const gun = armed(battle, 'gun');
    // 숫자는 모두 고리 밖에 적는다. 안쪽은 상대를 보는 자리다. 뜯을 자리를 고르는 동안에는 탄을 세지 않는다
    if (gun.rounds && !tear) {
      c.shade(x - RIM - 20, y, 44, 30, 0.6);
      c.text(`${gun.rounds[0]}`, x - RIM - 6, y, 32, { align: 'right', color: gun.rounds[0] === 0 ? DIM : this.hue('gun', gun) });
    }
  }

  /** 지금 무기의 빛깔. 막 찬 것은 청록, 눌렀지만 쓸 수 없는 것은 붉은빛이다. */
  hue(arm: Arm, s: ArmState): string {
    if (this.pulse(arm) > 0) return RED;
    if (this.pulse(`fresh-${arm}`) > 0) return LIVE;
    return s.ready < 1 && !s.rounds ? DIM : LINE;
  }

  /** 날아오는 것과 겨누는 것. 양옆에서 두 호가 돌아와 닫히면 닿는다. */
  private threat(battle: Battle, aimers: readonly Aimer[]): void {
    const { c, x, y } = this;
    // 승부수가 날아드는 동안에는 제 원만 조여든다. 붉은 원 둘이 다른 때에 닫히면 헷갈린다
    if (this.warned > 0 && !battle.staked) {
      const k = this.warned / WARN;
      c.arc(x, y, R * (1 + k * 1.15), 0, 360, { width: 3 + (1 - k) * 4, color: RED, alpha: 1 - k * 0.35 });
    }
    for (const { name, toward, full } of aimers) {
      const deg = (toward * 180) / Math.PI;
      const half = 5 + full * 9;
      c.arc(x, y, RIM + 15, deg - half, deg + half, { width: 5 + full * 5, color: RED });
      c.text(name, x + Math.cos(toward) * (RIM + 34), y + Math.sin(toward) * (RIM + LABEL.name), 18, { color: ROSE, align: Math.cos(toward) > 0.35 ? 'left' : Math.cos(toward) < -0.35 ? 'right' : 'center', bold: true });
    }
    this.stake(battle);
    const come = incoming(battle);
    if (!come) return;
    const half = 90 * come.near;
    for (const mid of [0, 180]) c.arc(x, y, RIM + 5, mid - half, mid + half, { width: come.close ? 8 : 4, color: RED });
    // 화면 밖에서 오는 것은 그쪽에 이름을 적어 두었다
    const v = vitals(battle);
    const low = this.below(v.brink > 0 || v.shaken || v.dry ? LABEL.far : 28);
    if (come.close) this.label('SHIFT', low, 24, LIVE);
    else if (!aimers.some(({ name }) => name === come.name)) this.label(come.name, low, 21, ROSE, { bold: true });
  }

  /** 온 힘을 실은 한 방. 원이 조여들어 띠에 들어서면 튈 때다. */
  private stake(battle: Battle): void {
    const come = stake(battle);
    if (!come) return;
    const { c, x, y } = this;
    const band = TIMELY * STAKE.pace;
    const near = clamp((STAKE.far - come.left) / 0.3);
    const lit = come.now && come.poised;
    // 참지 못하고 먼저 튀었으면 띠가 사라진다. 비킬 때는 그대로 알린다
    if (come.poised) c.arc(x, y, STAKE.at + band / 2, 0, 360, { width: band, color: LIVE, alpha: lit ? 0.6 : 0.22 * near });
    c.arc(x, y, STAKE.at + Math.min(come.left, STAKE.far) * STAKE.pace, 0, 360, { width: come.now ? 9 : 5, color: lit ? LIVE : RED, alpha: 0.35 + 0.65 * near });
    this.over(DARE, LABEL.far, 24, RED);
    if (come.now) this.label('SHIFT', this.below(LABEL.far), 26, LIVE);
  }

  /** 겨누는 것 위에 놓이는 바늘 넷과 거리. 고리와 달리 늦지 않고 따라간다. */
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
    if (open) return;
    c.shade(this.x + FAR.x + 26, this.y + FAR.y, 58, 28, 0.6);
    c.text(`${Math.round(battle.sightRange * METERS)}M`, this.x + FAR.x, this.y + FAR.y, 25);
  }

  /** 고리 밖에 적은 글들의 네모. 세계에 붙는 글은 여기를 비켜 선다. */
  get notes(): Box[] {
    const { x, y, tally, labels } = this;
    return [[x - RIM - 52, y - 20, x - RIM, y + 20], [x + FAR.x - 6, y + FAR.y - 16, x + FAR.x + 62, y + FAR.y + 16], ...(tally ? [tally] : []), ...labels];
  }

  /** 잇달아 맞힌 수가 적힌 네모. 없으면 null이다. */
  private get tally(): Box | null {
    if (this.combo.left <= 0 || this.combo.count < 2) return null;
    const [x, y] = [this.x + R * 0.86 + 26, this.y - R * 0.86 - 16];
    return [x, y - 28, x + 130, y + 28];
  }

  /** 잇달아 맞힌 수. */
  private count(): void {
    const { combo, c, tally } = this;
    if (!tally) return;
    const press = 1 + clamp((combo.left - 2.48) / 0.12) * 0.3;
    const alpha = fade(combo.left);
    const [x, y] = [tally[0], tally[1] + 28];
    const w = c.text(`${combo.count}`, x, y, 58 * press, { alpha });
    c.text('연격', x + w + 8, y + 12, 21, { alpha, bold: true });
  }
}

/** 겨누는 것에게 남은 AP(0~1). */
function vigor({ foe }: Battle, prey: Prey): number {
  return prey instanceof Troop ? prey.hp / prey.max : foe.hp / foe.max;
}
