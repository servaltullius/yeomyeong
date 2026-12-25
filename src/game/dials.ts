// 화면에 붙박인 계기. 왼쪽 아래는 내 몸, 오른쪽 아래는 무기를 들여다보는 창 넷, 맨 위는 맞붙은 상대다. 급한 것은 조준 고리(ring.ts)가 맡는다.
// 한 가지 값은 한 자리에만 적는다. 늘 보이는 글은 AP와 남은 탄, 상대의 이름뿐이고, 누를 키는 배우는 동안에만 곁들인다.
import { follow } from '../core/math';
import { tr } from '../core/tongue';
import { GRADE, SLOT, TRAIT, type Slot } from '../parts/catalog';
import { name as called } from '../parts/part';
import { CREST, CREST_EYE, HULL, PLAQUE, PORT } from '../ui/fittings';
import { highOf } from '../ui/forge';
import { cast } from '../ui/foundry';
import type { Look } from '../ui/portrait';
import { AMBER, BRASS, DIM, LINE, LIVE, NOTE, RED, clamp, fade, type Scope } from '../ui/scope';
import { SEAT } from './arms';
import { KITS, type Battle } from './battle';
import { HANDS, armed, offers, vitals, type Arm } from './readout';
import type { Ring } from './ring';
import type { Trait } from './tune';

/** 화면 가장자리에서 안쪽으로 들인 만큼. */
const EDGE = 72;
/** 맨 위의 계기를 화면 끝에서 내린 만큼. */
export const BROW = 6;
/** 내 몸의 계기. 막대를 바닥에서 띄운 만큼. */
const BODY = { lift: 64 };
/** 한 줄로 늘어선 무기 창 하나가 차지하는 폭, 창의 가운데를 바닥에서 띄운 만큼, 창의 가운데에서 남은 탄과 누를 키까지의 거리. */
const CELL = { wide: 94, lift: 106, count: 60, key: 60 };
/** 상대의 이름이 적히는 높이. 내구 막대에서 잰다. */
const TITLE = CREST.tone.drop + 24;
/** 상대의 이름까지, 위쪽 계기가 화면 끝에서 차지하는 깊이. 구역의 방위 창과 부순 수(sight.ts)도 이 안에 든다. */
export const SILL = BROW + CREST_EYE + TITLE + 21;
/** 화면 위에 크게 띄우는 말의 두 선이 화면 위에서 떨어진 거리. more는 그 밑에 한 줄을 덧붙일 때 더 내려오는 만큼이다. */
export const CALL = { top: 104, low: 142, more: 34 };
/** 안내 글의 마지막 줄이 화면 아래에서 떨어진 거리. */
export const MEMO = 84;
/** 조작 안내, 떨어진 부품을 알리는 한 줄과 명판이 화면 아래에서 올라온 높이. */
const RISE = { guide: 44, slip: 152, plaque: 226 };
/** 싸우다 무기가 바뀌면 이만큼(초) 그 이름을 적는다. */
const NAMED = 4;
/** 연출 시점에 자리를 내줄 때 옅어지는 정도. */
const ASIDE = 0.92;
/** 출격하면 이 차례로 켜진다(초). 막대는 켜지면서 자란다. */
const ON = { body: 0.45, arms: 0.65, foe: 0.85, grow: 0.35 };
/** 잃은 내구가 붉게 남아 있는 시간. */
const SORE = 1.1;

/** 무기가 놓이는 차례. 왼손의 Q부터 마우스의 두 단추, E까지 손이 놓인 차례와 같다. */
const CELLS: readonly Arm[] = ['pod', 'gun', 'blade', 'cannon'];

/** 창 속에 보이는 부품이 앉은 자리. */
const HELD: Readonly<Record<Arm, Slot>> = { ...SEAT, blade: 'blade' };

/** 창에 맞게 사진을 줄이는 몫. */
const PHOTO = 0.43;

export type Box = readonly [left: number, top: number, right: number, bottom: number];
/** 붙박인 계기가 차지한 네모들. 세계에 붙는 글은 여기를 비켜 선다. */
export const taken = ({ wide, high }: Scope): Box[] => [
  [-wide / 2, high / 2 - 150, -wide / 2 + EDGE + HULL.long + 40, high / 2],
  [wide / 2 - EDGE - CELL.wide * 4 - 10, high / 2 - CELL.lift - CELL.key - 16, wide / 2, high / 2],
  [-CREST.half - 60, -high / 2, CREST.half + 60, -high / 2 + SILL],
];
/** 무기 창 넷과 위쪽 계기가 실제로 그려진 네모. taken과 달리 둘레의 빈틈을 치지 않는다. */
export const plates = ({ wide, high }: Scope): Readonly<Record<'arms' | 'brow', Box>> => ({
  arms: [wide / 2 - EDGE - CELL.wide * 4, high / 2 - CELL.lift - 50, wide / 2 - EDGE, high / 2 - CELL.lift + CELL.count + 14],
  brow: [-CREST.half - 40, -high / 2, CREST.half + 40, -high / 2 + SILL - 6],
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
  /** 지금 단 무기의 이름과, 바뀐 이름을 더 띄울 시간. */
  private readonly names = new Map<Arm, string>();
  private fresh: { text: string; relic: boolean; left: number } = { text: '', relic: false, left: 0 };
  private hull = trail();
  private theirs = trail();
  private foe = '';
  private perks: { text: string; left: number } = { text: '', left: 0 };
  private keys: readonly (readonly [string, string])[] = [];
  private keysLeft = 0;
  private keysShown = 0;
  /** 맞서는 상대의 이름. 문지기를 보여 준 뒤 되돌아올 때 쓴다. */
  private rival = '';
  /** 맨 위를 상대의 막대가 차지한 정도(0~1). 그동안 방위 창은 물러난다. */
  faced = 0;
  /** 출격하고 지난 시간. */
  private age = 0;
  /** 무기와 조작 안내가 비켜선 정도(0~1). */
  private aside = 0;
  /** 처음 몇 번의 출격이라, 누를 키를 창 위에 적는다. */
  private green = false;
  /** 부품을 한 번 박아 봤다. 그 뒤로는 큰 명판을 누르는 동안에만 낸다. */
  private taught = false;
  /** 무기 창에 비치는 부품들의 사진. */
  private photo: (look: Look) => HTMLCanvasElement | null = () => null;

  constructor(private readonly c: Scope, private readonly ring: Ring) {}

  /** green이면 처음 몇 번의 출격이다. */
  reset(rival: string, keys: readonly (readonly [string, string])[], photo: (look: Look) => HTMLCanvasElement | null, green: boolean): void {
    this.photo = photo;
    this.names.clear();
    this.hull = trail();
    this.theirs = trail();
    this.fresh.left = this.perks.left = this.aside = this.faced = 0;
    this.rival = this.foe = rival;
    this.green = green;
    this.taught = !green;
    this.keys = keys;
    this.keysLeft = this.keysShown = Number(green);
    this.age = 0;
  }

  perk(trait: Trait): void {
    this.perks = { text: TRAIT[trait].name, left: 2.2 };
  }

  fadeKeys(on: boolean): void {
    this.keysLeft = on || !this.green ? 0 : 1;
  }

  /** staged는 연출 시점이 화면을 맡은 정도(0~1). 그동안 무기와 조작 안내는 비켜서, 가르고 쓰러뜨린 상대를 가리지 않는다. */
  draw(dt: number, battle: Battle, staged = 0): void {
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

    const at = (share: number): number => x0 + wide * clamp(share);
    const sore = lose(this.hull, v.share, dt);
    const color = v.low ? RED : LINE;
    c.shade(x0 + HULL.long / 2, y - 14, HULL.long * 0.85, 92, 0.45);
    c.put(cast('hull'), x0 + HULL.long / 2, y);
    c.text(`${v.left}`, x0, y - 38, 46, { color });
    c.part(x0, at(v.share), y, HULL.deep, color);
    c.part(at(v.share), at(sore), y, HULL.deep, RED);
    // 하얗게 바랜 몫은 상대를 무너뜨리면 되찾는다
    if (v.pale > 0) {
      c.part(at(v.share), at(v.share + v.pale), y, HULL.deep, LINE, 0.38);
      c.line([[at(v.share + v.pale), y - 8], [at(v.share + v.pale), y + 8]], { width: 1.6, alpha: 0.9 });
    }

    // 남은 수리는 불이 든 보석으로 센다. 누를 키는 배우는 동안과 급할 때만 적고, 듣지 않을 때는 누르라고 하지 않는다
    const urge = v.low && v.heals;
    const high = y - 36;
    for (let i = 0; i < KITS.count; i++) {
      const at = x1 - 12 - (KITS.count - 1 - i) * 32;
      c.put(cast('socket'), at, high, { alpha: v.heals ? 1 : 0.6 });
      if (i < v.kits) c.gem(at, high, 6.5, { color: LIVE, alpha: v.heals ? 1 : 0.6 });
    }
    const key = x1 - 12 - KITS.count * 32 - 6;
    if (urge) c.tag('R', key, high, 26, LIVE);
    else if (this.green) c.text('R', key, high, 22, { align: 'center', alpha: v.heals ? 1 : 0.45 });
    if (this.perks.left > 0) c.text(this.perks.text, x0, y - 82, 24, { bold: true, color: LIVE, alpha: fade(this.perks.left) });
    this.perks.left -= dt;
  }

  /** 무기 넷. 창 속에 지금 단 무기가 보이고, 테의 홈은 다시 찰 때까지 돈다. 창 밑에는 남은 탄만 적는다. */
  private arms(dt: number, battle: Battle, grown: number): void {
    const { c, fresh } = this;
    const right = c.wide / 2 - EDGE;
    const y = c.high / 2 - CELL.lift;
    c.shade(right - CELL.wide * 2, y + 8, CELL.wide * 2.6, 104, 0.38);
    CELLS.forEach((arm, i) => {
      const s = armed(battle, arm);
      const x = right - (CELLS.length - 0.5 - i) * CELL.wide;
      const known = this.names.get(arm);
      if (known !== undefined && known !== s.name) Object.assign(fresh, { text: s.name, relic: s.relic, left: NAMED });
      this.names.set(arm, s.name);
      const color = this.ring.hue(arm, s);
      const lit = s.ready >= 1 && s.rounds?.[0] !== 0;
      c.put(cast('port'), x, y, { size: 0.9 + grown * 0.1 });
      const photo = this.photo(battle.worn[HELD[arm]]);
      c.lamp(x, y, PORT.groove - 4, lit ? 0.5 : 0.28);
      if (photo) c.put(photo, x, y, { size: PHOTO, alpha: lit ? 1 : 0.7 });
      c.arc(x, y, PORT.groove, -90, -90 + 360 * Math.min(s.ready, 1) * grown, { width: PORT.deep - 1, color: s.ready < 1 ? AMBER : color });
      if (s.rounds) c.text(`${s.rounds[0]}`, x, y + CELL.count, 30, { align: 'center', color, bold: true });
      if (this.green) c.text(HANDS[arm], x, y - CELL.key, NOTE, { align: 'center', color: lit ? LINE : DIM });
    });
    if (fresh.left > 0) c.text(fresh.text, right, y - CELL.key - (this.green ? 28 : 0), NOTE, { align: 'right', bold: true, color: fresh.relic ? LIVE : BRASS, alpha: fade(fresh.left) });
    fresh.left -= dt;
  }

  /** 맨 위의 상대. 내구는 양 끝에서 가운데로 줄고, 울림은 그 밑에서 가운데부터 벌어진다. 맞붙은 상대가 없으면 자리를 방위 창에 내준다. */
  private header(dt: number, battle: Battle, grown: number): void {
    const { c } = this;
    const { foe } = battle;
    const seen = chief(battle) ?? (faces(battle) ? { name: this.rival, share: foe.hp / foe.max, strain: foe.mode === 'stagger' ? 1 : 1 - clamp(foe.poise / foe.guard), stunned: foe.mode === 'stagger' } : null);
    this.faced += (Number(seen !== null) - this.faced) * follow(6, dt);
    if (!seen) return;
    if (seen.name !== this.foe) {
      this.foe = seen.name;
      this.theirs = trail();
    }
    c.veil *= this.faced;
    const y = -c.high / 2 + BROW + CREST_EYE;
    const crest = cast('crest');
    if (crest) c.put(crest, 0, y - CREST_EYE + highOf(crest) / 2);
    const { half, deep, tone } = CREST;
    const long = half * grown;
    const sore = lose(this.theirs, seen.share, dt);
    c.part(-long * sore, long * sore, y, deep, RED);
    c.part(-long * seen.share, long * seen.share, y, deep, LINE);
    c.part(-long * seen.strain, long * seen.strain, y + tone.drop, tone.deep, seen.stunned ? LIVE : AMBER);
    c.text(seen.name, 0, y + TITLE, 25, { align: 'center', bold: true });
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
    const size = NOTE;
    const gap = 26;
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
    const worth = better ? tr('지금 것보다 좋음', 'Better than yours') : tr('지금 것이 더 좋음', 'Yours is better');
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
    c.text(what, x + 68, y + 9, NOTE, { color: better ? LINE : DIM });
    c.part(-well.long / 2, -well.long / 2 + well.long * full, y + well.drop, well.deep, LIVE);
    if (full <= 0.01) c.text(tr('누르고 있으면 박는다', 'Hold to fit it'), 0, y - 62, 24, { align: 'center' });
    return RISE.plaque;
  }

  /** 박는 법을 익힌 뒤의 한 줄. 싸우는 동안 눈길을 빼앗지 않는다. */
  private slip(name: string, worth: string, better: boolean): void {
    const { c } = this;
    const [y, pad] = [c.high / 2 - 128, 14];
    const [n, w] = [c.measure(name, 25, 'bold'), c.measure(worth, NOTE)];
    const long = pad + 34 + n + 12 + w + pad;
    const x = -long / 2;
    c.box(x, y - 18, long, 36, { color: better ? LIVE : BRASS, alpha: 0.9 });
    c.text('F', x + pad, y + 1, 24, { bold: true, color: LIVE });
    c.text(name, x + pad + 30, y + 1, 25, { bold: true });
    c.text(worth, x + pad + 30 + n + 12, y + 2, NOTE, { color: better ? LINE : DIM });
  }
}

/** 맞붙은 상대가 서 있나. */
const faces = ({ foeAlive, foe }: Battle): boolean => foeAlive && foe.mode !== 'drop';

/** 살아 있는 문지기. 상대보다 먼저 보여 준다. */
function chief(battle: Battle): { name: string; share: number; strain: number; stunned: boolean } | null {
  const t = battle.troops.list.find((one) => one.great && !one.gone);
  return t ? { name: t.spec.name, share: t.hp / t.max, strain: t.stunned ? 1 : t.guard ? 1 - clamp(t.poise / t.guard) : 0, stunned: t.stunned } : null;
}
