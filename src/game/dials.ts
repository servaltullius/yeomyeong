// 화면에 붙박인 계기. 왼쪽 아래는 내 몸, 오른쪽 아래는 무기를 들여다보는 창 넷, 맨 위는 방위 창과 상대, 왼쪽 위는 할 일이다. 급한 것은 조준 고리(ring.ts)가 맡는다.
import { follow } from '../core/math';
import { GRADE, SLOT, TRAIT, type Slot } from '../parts/catalog';
import { name as called, type Part } from '../parts/part';
import { HULL, LINTEL, LINTEL_EYE, PLAQUE, PORT, YOKE } from '../ui/fittings';
import { cast } from '../ui/foundry';
import type { Look } from '../ui/portrait';
import { AMBER, BRASS, DIM, LINE, LIVE, RED, ROSE, clamp, fade, type Scope } from '../ui/scope';
import { SEAT } from './arms';
import { KITS, type Battle } from './battle';
import type { Goal } from './mission';
import { HANDS, armed, offers, vitals, type Arm } from './readout';
import type { Ring } from './ring';
import type { Trait } from './tune';

/** 화면 가장자리에서 안쪽으로 들인 만큼. */
const EDGE = 72;
/** 맨 위의 계기를 화면 끝에서 내린 만큼. */
export const BROW = 6;
/** 내 몸의 계기. 막대를 바닥에서 띄운 만큼. */
const BODY = { lift: 122 };
/** 무기 창 하나가 차지하는 폭과 높이, 아랫줄 창의 가운데를 바닥에서 띄운 만큼. */
const CELL = { ...YOKE, lift: 92 };
/** 상대의 이름이 적히는 높이. 방위 창의 가운데에서 잰다. */
const TITLE = LINTEL.tone.drop + 26;
/** 상대의 이름과 설명까지, 위쪽 계기가 화면 끝에서 차지하는 깊이. */
export const SILL = BROW + LINTEL_EYE + TITLE + 50;
/** 화면 위에 크게 띄우는 말의 두 선이 화면 위에서 떨어진 거리. */
export const CALL = { top: 174, low: 210 };
/** 안내 글의 마지막 줄이 화면 아래에서 떨어진 거리. */
export const MEMO = 84;
/** 조작 안내, 떨어진 부품을 알리는 한 줄과 명판이 화면 아래에서 올라온 높이. */
const RISE = { guide: 44, slip: 152, plaque: 226 };
/** 처음과 무기가 바뀐 뒤 이만큼(초)은 무기의 이름을 함께 적는다. */
const NAMED = 8;
/** 연출 시점에 자리를 내줄 때 옅어지는 정도. */
const ASIDE = 0.92;
/** 출격하면 이 차례로 켜진다(초). 막대는 켜지면서 자란다. */
const ON = { body: 0.45, arms: 0.65, foe: 0.85, grow: 0.35 };
/** 잃은 내구가 붉게 남아 있는 시간. */
const SORE = 1.1;

/** 무기가 놓이는 칸. 몸에 달린 쪽과 같은 쪽이고, 윗줄은 어깨와 등이다. */
const CELLS: Readonly<Record<Arm, readonly [col: 0 | 1, row: 0 | 1]>> = { pod: [0, 0], cannon: [1, 0], gun: [0, 1], blade: [1, 1] };

/** 창 속에 보이는 부품이 앉은 자리. */
const HELD: Readonly<Record<Arm, Slot>> = { ...SEAT, blade: 'blade' };

/** 창에 맞게 사진을 줄이는 몫. */
const PHOTO = 0.5;

export type Box = readonly [left: number, top: number, right: number, bottom: number];
/** 붙박인 계기가 차지한 네모들. 세계에 붙는 글은 여기를 비켜 선다. */
export const taken = ({ wide, high }: Scope): Box[] => [
  [-wide / 2, high / 2 - 250, -wide / 2 + EDGE + HULL.long + 40, high / 2],
  [wide / 2 - EDGE - CELL.wide * 2 - 20, high / 2 - CELL.lift - CELL.high - 70, wide / 2, high / 2],
  [-LINTEL.half - 80, -high / 2, LINTEL.half + 80, -high / 2 + SILL],
];
/** 무기 창 넷과 위쪽 계기가 실제로 그려진 네모. taken과 달리 둘레의 빈틈을 치지 않는다. */
export const plates = ({ wide, high }: Scope): Readonly<Record<'arms' | 'brow', Box>> => ({
  arms: [wide / 2 - EDGE - CELL.wide * 2, high / 2 - CELL.lift - CELL.high - 40, wide / 2 - EDGE, high / 2],
  brow: [-LINTEL.half - 40, -high / 2, LINTEL.half + 40, -high / 2 + BROW + LINTEL_EYE + TITLE + 16],
});

/** 줄었다가 천천히 따라 내려오는 막대의 끝. */
interface Trail { share: number; from: number; left: number }
const trail = (): Trail => ({ share: 1, from: 1, left: 0 });
function lose(t: Trail, share: number, dt: number): number {
  if (share < t.share - 0.0005) {
    if (t.left <= 0) t.from = t.share;
    t.left = SORE;
  } else if (share > t.from) t.left = 0;
  t.share = share;
  t.left -= dt;
  return t.left > 0 ? share + (t.from - share) * Math.min(t.left / (SORE * 0.5), 1) : share;
}

export class Dials {
  private readonly names = new Map<Arm, { text: string; left: number }>();
  private hull = trail();
  private theirs = trail();
  /** 방금 잃은 AP. 잇달아 맞으면 더하고 되찾은 몫은 빼어, 막대에 붉게 남은 길이와 맞춘다. */
  private pain = { sum: 0, left: 0 };
  private last = 0;
  /** 앞 장면의 최대 내구. 부품을 박아 이것이 바뀌며 AP가 준 것은 맞은 것이 아니다. */
  private most = 0;
  private foe = { name: '', what: '', left: 0 };
  private perks: { text: string; left: number } = { text: '', left: 0 };
  private loots: { part: Part; left: number }[] = [];
  private keys: readonly (readonly [string, string])[] = [];
  private keysLeft = 0;
  private keysShown = 0;
  /** 맞서는 상대의 이름. 문지기를 보여 준 뒤 되돌아올 때 쓴다. */
  private rival = { name: '', what: '' };
  /** 출격하고 지난 시간. */
  private age = 0;
  /** 무기와 조작 안내가 비켜선 정도(0~1). */
  private aside = 0;
  /** 부품을 한 번 박아 봤다. 그 뒤로는 큰 명판을 누르는 동안에만 낸다. */
  private taught = false;
  /** 무기 창에 비치는 부품들의 사진. */
  private photo: (look: Look) => HTMLCanvasElement | null = () => null;

  constructor(private readonly c: Scope, private readonly ring: Ring) {}

  reset(rival: { name: string; what: string }, keys: readonly (readonly [string, string])[], photo: (look: Look) => HTMLCanvasElement | null): void {
    this.photo = photo;
    this.names.clear();
    this.hull = trail();
    this.theirs = trail();
    this.pain.left = this.last = this.perks.left = this.aside = 0;
    this.rival = rival;
    this.foe = { ...rival, left: NAMED };
    this.loots = [];
    this.keys = keys;
    this.keysLeft = this.keysShown = 1;
    this.age = 0;
  }

  perk(trait: Trait): void {
    this.perks = { text: TRAIT[trait].name, left: 2.2 };
  }

  loot(part: Part): void {
    this.loots = [...this.loots.slice(-3), { part, left: 5 }];
  }

  fadeKeys(on: boolean): void {
    this.keysLeft = on ? 0 : 1;
  }

  /** staged는 연출 시점이 화면을 맡은 정도(0~1). 그동안 무기와 조작 안내는 비켜서, 가르고 쓰러뜨린 상대를 가리지 않는다. */
  draw(dt: number, battle: Battle, goal: Goal | null, staged = 0): void {
    this.age += dt;
    const foe = this.wake(ON.foe);
    this.c.veil *= this.ring.quiet('brow');
    this.header(dt, battle, foe);
    this.body(dt, battle, this.wake(ON.body));
    const arms = this.wake(ON.arms);
    this.aside += (staged - this.aside) * follow(staged > this.aside ? 14 : 7, dt);
    this.c.veil *= (1 - this.aside * ASIDE) * this.ring.quiet('arms');
    this.arms(dt, battle, arms);
    this.c.veil = 1;
    this.errand(goal);
    this.haul(dt);
    this.c.veil = 1 - this.aside * ASIDE;
    this.guide(dt);
    this.c.veil = 1;
  }

  /** from초에 켜지는 계기를 지금 얼마나 켤까. */
  private wake(from: number): number {
    const on = clamp((this.age - from) / ON.grow);
    this.c.veil = on;
    return 1 - (1 - on) ** 3;
  }

  /** 내구와 수리. */
  private body(dt: number, battle: Battle, grown: number): void {
    const { c } = this;
    const v = vitals(battle);
    const x0 = -c.wide / 2 + EDGE;
    const wide = HULL.long * grown;
    const x1 = x0 + HULL.long;
    const y = c.high / 2 - BODY.lift;
    const { max } = battle.hero;
    const { pain } = this;
    const lost = this.most === max ? this.last - v.left : 0;
    if (lost > 0) this.pain = { sum: (pain.left > 0 ? pain.sum : 0) + lost, left: 1.4 };
    else if ((pain.sum += lost) <= 0) pain.left = 0;
    this.last = v.left;
    this.most = max;
    this.pain.left -= dt;

    const at = (share: number): number => x0 + wide * clamp(share);
    const sore = lose(this.hull, v.share, dt);
    const color = v.low ? RED : LINE;
    c.shade(x0 + HULL.long / 2, y - 12, HULL.long * 0.95, 150, 0.5);
    c.put(cast('hull'), x0 + HULL.long / 2, y);
    c.text('AP', x0, y - 32, 30, { color: v.low ? ROSE : BRASS });
    c.text(`${v.left}`, x1, y - 37, 54, { color, align: 'right' });
    c.part(x0, at(v.share), y, HULL.deep, color);
    c.part(at(v.share), at(sore), y, HULL.deep, RED);
    // 하얗게 바랜 몫은 상대를 무너뜨리면 되찾는다
    if (v.pale > 0) {
      c.part(at(v.share), at(v.share + v.pale), y, HULL.deep, LINE, 0.38);
      c.line([[at(v.share + v.pale), y - 8], [at(v.share + v.pale), y + 8]], { width: 1.6, alpha: 0.9 });
    }
    if (this.pain.left > 0) c.text(`-${this.pain.sum}`, x1, y - 80, 30, { color: RED, align: 'right', alpha: fade(this.pain.left) });

    // 급하면 누를 것만 청록으로 알린다. 듣지 않을 때는 누르라고 하지 않는다. 남은 수리는 불이 든 보석으로 센다
    const urge = v.low && v.heals;
    const low = y + 44;
    const alpha = v.heals ? 1 : 0.45;
    if (urge) c.tag('R', x0 + 14, low, 24, LIVE);
    else c.text('R', x0, low, 24, { alpha });
    c.text('수리', x0 + (urge ? 38 : 22), low, 21, { alpha, color: urge ? LIVE : LINE, bold: urge });
    for (let i = 0; i < KITS.count; i++) {
      const at = x1 - 14 - (KITS.count - 1 - i) * 34;
      c.put(cast('socket'), at, low);
      if (i < v.kits) c.gem(at, low, 6.5, { color: LIVE });
    }
    if (this.perks.left > 0) c.text(this.perks.text, x0, y - 74, 25, { bold: true, color: LIVE, alpha: fade(this.perks.left) });
    this.perks.left -= dt;
  }

  /** 무기 넷. 창 속에 지금 단 무기가 보이고, 테의 홈은 다시 찰 때까지 돈다. */
  private arms(dt: number, battle: Battle, grown: number): void {
    const { c } = this;
    c.shade(c.wide / 2 - EDGE - CELL.wide + 20, c.high / 2 - CELL.lift - CELL.high / 2, CELL.wide * 1.7, CELL.high * 1.75, 0.42);
    c.put(cast('yoke'), c.wide / 2 - EDGE - CELL.wide * 1.5 + PORT.r + 14, c.high / 2 - CELL.lift - CELL.high / 2, { alpha: grown });
    for (const [arm, [col, row]] of Object.entries(CELLS) as [Arm, readonly [0 | 1, 0 | 1]][]) {
      const s = armed(battle, arm);
      const x = c.wide / 2 - EDGE - (2 - col) * CELL.wide + PORT.r + 14;
      const y = c.high / 2 - CELL.lift - (1 - row) * CELL.high;
      const known = this.names.get(arm);
      const label = known?.text === s.name ? { text: s.name, left: known.left - dt } : { text: s.name, left: NAMED };
      this.names.set(arm, label);
      const color = this.ring.hue(arm, s);
      const lit = s.ready >= 1 && s.rounds?.[0] !== 0;
      c.put(cast('port'), x, y, { size: 0.9 + grown * 0.1 });
      const photo = this.photo(battle.worn[HELD[arm]]);
      c.lamp(x, y, PORT.groove - 4, lit ? 0.5 : 0.28);
      if (photo) c.put(photo, x, y, { size: PHOTO, alpha: lit ? 1 : 0.7 });
      c.arc(x, y, PORT.groove, -90, -90 + 360 * Math.min(s.ready, 1) * grown, { width: PORT.deep - 1, color: s.ready < 1 ? AMBER : color });
      const side = x + PORT.groove + 14;
      const count = s.rounds ? `${s.rounds[0]}` : s.volley ? `${s.volley}` : '';
      if (count && (s.rounds || s.ready >= 1)) c.text(count, side, y - 13, 40, { color });
      const under = y + (count ? 17 : -8);
      c.text(HANDS[arm], side, under, 21, { color: lit ? LINE : DIM });
      c.text(s.name, side, under + 23, 19, { color: s.relic ? LIVE : BRASS, alpha: fade(label.left) });
    }
  }

  /** 맨 위의 상대. 내구는 양 끝에서 가운데로 줄고, 울림은 그 밑에서 가운데부터 벌어진다. */
  private header(dt: number, battle: Battle, grown: number): void {
    const { c } = this;
    const { foe } = battle;
    const seen = chief(battle) ?? (battle.foeAlive && foe.mode !== 'drop' ? { ...this.rival, share: foe.hp / foe.max, strain: foe.mode === 'stagger' ? 1 : 1 - clamp(foe.poise / foe.guard), stunned: foe.mode === 'stagger' } : null);
    if (!seen) return;
    if (seen.name !== this.foe.name) {
      this.foe = { name: seen.name, what: seen.what, left: NAMED };
      this.theirs = trail();
    }
    this.foe.left -= dt;
    const eye = -c.high / 2 + BROW + LINTEL_EYE;
    const { foe: bar, tone } = LINTEL;
    const long = bar.half * grown;
    const sore = lose(this.theirs, seen.share, dt);
    const y = eye + bar.drop;
    c.part(-long * sore, long * sore, y, bar.deep, RED);
    c.part(-long * seen.share, long * seen.share, y, bar.deep, LINE);
    c.part(-long * seen.strain, long * seen.strain, eye + tone.drop, tone.deep, seen.stunned ? LIVE : AMBER);
    c.text(seen.name, 0, eye + TITLE, 29, { align: 'center', bold: true });
    c.text(seen.what, 0, eye + TITLE + 28, 20, { align: 'center', alpha: fade(this.foe.left) });
  }

  /** 할 일과, 부술 것이 남은 수. */
  private errand(goal: Goal | null): void {
    if (!goal?.text) return;
    const { c } = this;
    const [x, y] = [-c.wide / 2 + EDGE, -c.high / 2 + 148];
    const w = c.text(goal.text, x, y, 26, { bold: true });
    c.line([[x, y + 21], [x + w, y + 21]], { width: 1.5, color: BRASS, alpha: 0.85 });
    if (goal.count) {
      const [done, all] = goal.count;
      const n = c.text(`${done}`, x, y + 48, 38);
      c.text(`/ ${all}`, x + n + 8, y + 52, 24, { color: DIM });
    }
  }

  /** 얻은 부품. 내 몸의 계기 위에 쌓인다. */
  private haul(dt: number): void {
    const { c } = this;
    const x = -c.wide / 2 + EDGE;
    this.loots = this.loots.filter((l) => (l.left -= dt) > 0);
    this.loots.forEach(({ part, left }, i) => {
      const y = c.high / 2 - BODY.lift - 128 - (this.loots.length - 1 - i) * 42;
      const alpha = fade(left);
      c.shade(x + 140, y, 260, 34, 0.5 * alpha);
      c.gem(x + 7, y, 7, { color: LIVE, alpha });
      const w = c.text(called(part), x + 24, y, 25, { bold: true, alpha });
      c.text(`${GRADE[part.grade].name} ${SLOT[part.slot].name}`, x + 24 + w + 12, y + 2, 20, { alpha: alpha * 0.85 });
    });
  }

  /** 조작 안내가 화면 아래에서 차지한 높이. */
  get guided(): number {
    return this.keysShown < 0.02 ? 0 : RISE.guide;
  }

  /** 처음에만 나오는 조작 안내. */
  private guide(dt: number): void {
    const { c } = this;
    this.keysShown += (this.keysLeft - this.keysShown) * Math.min(dt * 4, 1);
    if (this.keysShown < 0.02) return;
    const size = 19;
    const gap = 30;
    const y = c.high / 2 - 22;
    // 길이를 먼저 재고 가운데에 놓는다
    const wide = this.keys.map(([key, what]) => c.measure(key, size) + 8 + c.measure(what, size));
    const whole = wide.reduce((a, b) => a + b, 0) + gap * (wide.length - 1);
    let at = -whole / 2;
    // 밝은 눈바닥과 붉은 신호 위에서도 읽힌다
    c.shade(0, y, whole * 0.72, 42, 0.8 * this.keysShown);
    this.keys.forEach(([key, what], i) => {
      const w = c.text(key, at, y, size, { color: BRASS, alpha: this.keysShown });
      c.text(what, at + w + 8, y, size, { alpha: this.keysShown });
      at += wide[i]! + gap;
    });
  }

  /** 손이 닿는 곳에 떨어진 부품. 화면 아래에서 차지한 높이를 돌려준다. hushed면 다른 안내가 떠 있는 것이라, 박기 시작했을 때만 적는다. */
  offer(battle: Battle, hushed: boolean): number {
    const { c } = this;
    const near = offers(battle).find((o) => o.near);
    if (!near || (hushed && near.full <= 0.01)) return 0;
    const { part, full, better } = near;
    const name = called(part);
    const worth = better ? '지금 것보다 좋음' : '지금 것이 더 좋음';
    if (full > 0.9) this.taught = true;
    // 승부수가 오는 동안에는 상대만 본다. 이 자리로 이름표가 내려오기도 한다. 누른 정도는 부품에서 박힐 자리로 이어지는 선이 보여 준다
    if (battle.stake) return 0;
    if (this.taught && full <= 0.01) {
      this.slip(name, worth, better);
      return RISE.slip;
    }
    const what = `${GRADE[part.grade].name} ${SLOT[part.slot].name}, ${worth}`;
    const { wide, well } = PLAQUE;
    const [x, y] = [-wide / 2, c.high / 2 - 150];
    c.put(cast('plaque'), 0, y);
    c.tag('F', x + 34, y - 8, 30, LIVE);
    c.text(name, x + 68, y - 20, 28, { bold: true });
    c.text(what, x + 68, y + 8, 21, { color: better ? LINE : DIM });
    c.part(-well.long / 2, -well.long / 2 + well.long * full, y + well.drop, well.deep, LIVE);
    if (full <= 0.01) c.text('누르고 있으면 박는다', 0, y - 60, 22, { align: 'center' });
    return RISE.plaque;
  }

  /** 박는 법을 익힌 뒤의 한 줄. 싸우는 동안 눈길을 빼앗지 않는다. */
  private slip(name: string, worth: string, better: boolean): void {
    const { c } = this;
    const [y, pad] = [c.high / 2 - 128, 14];
    const [n, w] = [c.measure(name, 23, true), c.measure(worth, 20)];
    const long = pad + 34 + n + 12 + w + pad;
    const x = -long / 2;
    c.box(x, y - 18, long, 36, { color: better ? LIVE : BRASS, alpha: 0.9 });
    c.text('F', x + pad, y + 1, 24, { bold: true, color: LIVE });
    c.text(name, x + pad + 30, y + 1, 23, { bold: true });
    c.text(worth, x + pad + 30 + n + 12, y + 2, 20, { color: better ? LINE : DIM });
  }
}

/** 살아 있는 문지기. 상대보다 먼저 보여 준다. */
function chief(battle: Battle): { name: string; what: string; share: number; strain: number; stunned: boolean } | null {
  const t = battle.troops.list.find((one) => one.great && !one.gone);
  return t ? { name: t.spec.name, what: t.spec.what ?? '', share: t.hp / t.max, strain: t.stunned ? 1 : t.guard ? 1 - clamp(t.poise / t.guard) : 0, stunned: t.stunned } : null;
}
