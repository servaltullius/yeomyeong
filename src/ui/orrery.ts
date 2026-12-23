// 싸우지 않는 동안의 화면을 붙드는 큰 고리. 화면 왼쪽에 걸쳐 있고, 바늘이 홈을 따라 미끄러지며 고른 것을 가리킨다.
// 결과에서는 바늘이 싸운 시간을 훑으며 AP의 오르내림을 고리 안쪽에 새긴다.
// 고리는 맞출 때만 돈다. 저절로 돌지 않는다.
import { calm } from '../core/calm';
import { ORBIT, VEIN, orbitHub } from './casts';
import { wideOf } from './forge';
import { cast, lettering, orbit } from './foundry';
import { pile, seat, type Box } from './labels';
import { Rift } from './rift';
import { AMBER, BRASS, LINE, LIVE, RED, Scope, clamp, rad, type Spot } from './scope';

export type Page = 'title' | 'pause' | 'result' | 'notice';

/** 주조한 글자의 크기. */
export const LETTER = { title: 176, page: 92 };

/** 결과에 새길 것. */
export interface Record {
  readonly seconds: number;
  /** 고르게 나눈 때마다의 AP(0~1). 처음과 끝이 들어 있다. */
  readonly life: readonly number[];
  /** 이보다 적으면 위험한 것이다. */
  readonly low: number;
  readonly beats: readonly { readonly at: number; readonly kind: 'hurt' | 'mark' | 'haul'; readonly text?: string }[];
}

export interface Leaf {
  readonly page: Page;
  /** 주조해 둔 큰 글자. 여럿이면 앞의 것이 참이고, 나머지는 겹쳐 비치는 다른 결말이다. */
  readonly heads: readonly string[];
  readonly nav: HTMLElement;
  readonly record?: Record;
  /** 기록에 줄을 이어 옆에 놓을 것들. at은 얻은 때다. */
  readonly haul?: readonly { readonly at: number; readonly row: HTMLElement }[];
  /** 다 놓지 못해 접은 수를 적을 곳. */
  readonly more?: HTMLElement | null;
  /** 줄들이 넘지 말아야 할 아래쪽의 글. */
  readonly foot?: HTMLElement | null;
}

/** 고리의 가운데가 화면 왼쪽 끝에서 떨어진 만큼. */
const HUB = -150;
/** 글이 시작하는 자리. */
const EDGE = 72;
/** 고르는 줄이 놓이는 반지름과 첫 줄의 높이, 줄 사이. */
const MENU: Readonly<{ r: number; gap: number; from: Readonly<{ [page in Page]: number }> }> = { r: 722, gap: 66, from: { title: 70, pause: -66, notice: 96, result: 0 } };
/** 한 줄 옮길 때 고리가 도는 각도. */
const NOTCH = 7.5;
/** 기록이 새겨지는 각도와 반지름, 훑는 데 걸리는 시간(초). */
const TRACE = { from: -40, to: 29, full: ORBIT.inner - 6, none: ORBIT.inner - 84, sweep: 1.9 };
/** 얻은 것이 놓이는 자리. 위아래로 비워 둘 만큼. */
const HAUL = { x: 612, top: 64, bottom: 136 };
/** 고비의 이름표. 제자리가 막혔으면 step씩 위아래로 reach까지 비켜 앉는다. */
const TAG = { size: 20, high: 24, step: 6, reach: 90 };
/** 갈라진 두 벌. 다 벌어졌을 때 어긋난 만큼이다. */
const ECHOES = [{ x: -40, y: 20, turn: -0.055, size: -0.02, alpha: 0.6 }, { x: 54, y: -26, turn: 0.075, size: 0.05, alpha: 0.5 }] as const;
/** 다른 결말들이 비치는 자리와, 바늘이 싸움을 다 훑은 뒤 물러나기 시작하는 때(초). 남긴 결말 하나만 또렷이 남는다. */
const GHOSTS = [{ x: 52, y: -34, turn: 0.05, size: 0.94 }, { x: 96, y: 38, turn: -0.06, size: 0.88 }] as const;
const GHOSTS_GO = 2.2;
/** 첫 화면에서 시간이 부러지는 간격(초). */
const CYCLE = 11;

export class Orrery {
  private readonly scope: Scope;
  private readonly rift = new Rift();
  private leaf: Leaf | null = null;
  private age = 0;
  private due = 0;
  /** 바늘의 각도와 고리가 돈 각도. 앞의 것이 지금, 뒤의 것이 가려는 곳이다. */
  private hand = [0, 0];
  private dial = [0, 0];
  /** 얻은 것마다 줄이 놓인 높이. 접은 것은 null이다. */
  private spots: (number | null)[] = [];
  private gap = 0;
  /** 줄을 놓은 때의 화면 높이. */
  private placed = 0;
  private last = 0;
  private ticking = false;

  constructor(private readonly plate: HTMLCanvasElement) {
    this.scope = new Scope(plate);
  }

  /** 시간이 벌어진 정도. 첫 화면에서는 세계도 함께 갈라진다. */
  get rent(): number {
    return this.leaf?.page === 'title' ? this.rift.wide : 0;
  }

  open(leaf: Leaf): void {
    const from = this.leaf;
    this.leaf = leaf;
    this.plate.hidden = false;
    this.plate.dataset.page = leaf.page;
    this.age = calm() ? 60 : 0;
    this.due = CYCLE;
    this.scope.begin();
    this.place(leaf);
    this.hand[0] = leaf.record ? TRACE.from : from ? this.hand[0]! : -62;
    this.hand[1] = leaf.record ? TRACE.to : this.angle(0);
    if (!calm()) this.rift.open(leaf.page === 'title' ? 1 : 0.6, leaf.page === 'title' ? 1.3 : 0.7);
    if (this.ticking) return;
    // 게임이 멈췄거나 시작하지 못했어도 이 화면은 움직인다
    this.ticking = true;
    this.last = performance.now();
    const loop = (now: number): void => {
      this.ticking = this.leaf !== null;
      if (!this.ticking) return;
      this.step(Math.min(Math.max(now - this.last, 0) / 1000, 0.1));
      this.last = now;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  close(): void {
    this.leaf = null;
    this.plate.hidden = true;
    this.rift.reset();
  }

  /** at번째 줄을 가리킨다. */
  aim(at: number): void {
    if (!this.leaf || this.leaf.record) return;
    this.hand[1] = this.angle(at);
    this.dial[1] = -at * NOTCH;
  }

  private angle(at: number): number {
    return (Math.asin(this.line(at) / MENU.r) * 180) / Math.PI;
  }

  private line(at: number): number {
    return MENU.from[this.leaf!.page] + at * MENU.gap;
  }

  /** 줄과 얻은 것들을 고리에 맞춰 놓는다. 자리는 1rem이 자의 16인 것에 맞춘다. */
  private place({ page, nav, haul = [], more, foot, record }: Leaf): void {
    const { high } = this.scope;
    this.placed = high;
    const put = (e: HTMLElement, x: number, y: number): void => {
      e.style.left = `${x / 16}rem`;
      e.style.top = `calc(50% + ${y / 16}rem)`;
    };
    if (page !== 'result') [...nav.children].forEach((b, i) => put(b as HTMLElement, HUB + Math.sqrt(MENU.r ** 2 - this.line(i) ** 2), this.line(i)));
    const top = -high / 2 + HAUL.top;
    const low = high / 2 - HAUL.bottom - (foot ? (foot.offsetHeight / this.plate.clientHeight) * high + 24 : 0);
    const { tight, folded, gap } = pile(haul.length, low - top);
    // 언제 얻었는지는 고리에서 뻗은 줄이 말한다. 이름들은 한 묶음으로 고르게 놓아 읽기 쉽게 한다
    const mid = haul.reduce((sum, { at }) => sum + Math.sin(rad(this.when(at, record))) * ORBIT.outer, 0) / Math.max(haul.length, 1);
    const lines = haul.length - folded + Math.sign(folded);
    const first = Math.min(Math.max(mid - (gap * lines) / 2, top), low - gap * lines);
    this.gap = gap;
    this.spots = haul.map((_, i) => (i < folded ? null : first + gap * (i - folded + Math.sign(folded) + 0.5)));
    haul.forEach(({ row }, i) => {
      const y = this.spots[i]!;
      row.classList.toggle('tight', tight);
      row.hidden = y === null;
      if (y !== null) put(row, HAUL.x, y);
    });
    if (!more) return;
    more.hidden = folded === 0;
    more.textContent = `먼저 얻은 부품이 ${folded}개 더 있습니다.`;
    put(more, HAUL.x, first + gap / 2);
  }

  private when(at: number, record = this.leaf?.record): number {
    return TRACE.from + (TRACE.to - TRACE.from) * clamp(at / Math.max(record?.seconds ?? 1, 0.01));
  }

  private step(dt: number): void {
    const { leaf, scope: c, rift, hand, dial } = this;
    if (!leaf) return;
    this.age += dt;
    rift.step(dt);
    if (leaf.page === 'title' && !calm() && this.age > this.due) {
      this.due += CYCLE;
      rift.open(0.55, 0.9);
    }
    c.begin();
    // 창의 크기가 바뀌면 줄도 다시 맞춘다. 조금씩 바뀌어도 놓치지 않게, 줄을 놓은 때와 견준다
    if (Math.abs(c.high - this.placed) > 1) this.place(leaf);
    const k = calm() ? 1 : 1 - Math.exp(-dt * 13);
    dial[0]! += (dial[1]! - dial[0]!) * k;
    const swept = leaf.record ? 1 - (1 - clamp((this.age - 0.35) / TRACE.sweep)) ** 2 : 1;
    if (leaf.record) hand[0] = TRACE.from + (TRACE.to - TRACE.from) * swept;
    else hand[0]! += (hand[1]! - hand[0]!) * k;

    const [x, y] = [HUB - c.wide / 2, 0];
    const { wide } = rift;
    c.glass(x, y, ORBIT.inner);
    const art = orbit(c.high);
    if (art) {
      const hub: Spot = [orbitHub(art), 0];
      if (wide > 0.01) for (const e of ECHOES) c.put(art, x + e.x * wide, y + e.y * wide, { hub, turn: e.turn * wide, size: 1 + e.size * wide, alpha: e.alpha * clamp(wide * 3) });
      c.put(art, x, y, { hub });
    }
    this.ticks(x, y);
    if (leaf.page !== 'result' && leaf.nav.children.length > 0) {
      const [from, to] = [this.line(0), this.line(leaf.nav.children.length - 1)];
      c.shade(x + MENU.r + 60, (from + to) / 2, 250, (to - from) / 2 + 96, 0.8);
    }
    if (leaf.record) this.trace(leaf.record, x, y, swept);
    this.needle(x, y, wide);
    this.heads(leaf, wide);
  }

  /** 홈 속의 눈금. 바늘 가까이만 밝다. */
  private ticks(x: number, y: number): void {
    const { c, dial, hand } = { c: this.scope, dial: this.dial[0]!, hand: this.hand[0]! };
    const [dim, lit]: [(readonly [Spot, Spot])[], (readonly [Spot, Spot])[]] = [[], []];
    const reach = (Math.asin(Math.min(c.high / 2 / ORBIT.groove, 1)) * 180) / Math.PI + 1;
    for (let i = Math.ceil(-reach - dial); i + dial < reach; i++) {
      const a = rad(i + dial);
      const half = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 3.5;
      const at = (r: number): Spot => [x + Math.cos(a) * r, y + Math.sin(a) * r];
      (Math.abs(i + dial - hand) < 6 ? lit : dim).push([at(ORBIT.groove - half), at(ORBIT.groove + half)]);
    }
    c.lines(dim, { width: 1.4, color: BRASS, alpha: 0.5 });
    c.lines(lit, { width: 1.8, color: LINE });
  }

  private needle(x: number, y: number, wide: number): void {
    const { scope: c } = this;
    const art = cast('pointer');
    if (!art) return;
    const one = (deg: number, alpha: number): void => {
      const a = rad(deg);
      c.put(art, x + Math.cos(a) * (ORBIT.groove + 26), y + Math.sin(a) * (ORBIT.groove + 26), { turn: a, alpha });
    };
    if (wide > 0.01) for (const [i, e] of ECHOES.entries()) one(this.hand[0]! + (i ? 1 : -1) * 9 * wide, e.alpha * clamp(wide * 3));
    one(this.hand[0]!, 1);
    const a = rad(this.hand[0]!);
    c.gem(x + Math.cos(a) * (ORBIT.groove + 12), y + Math.sin(a) * (ORBIT.groove + 12), 6.5, { color: LIVE });
  }

  /** 주조한 큰 글자. 시간이 벌어지면 획의 홈에서 빛이 샌다. */
  private heads({ page, heads }: Leaf, wide: number): void {
    const { scope: c } = this;
    const size = page === 'title' ? LETTER.title : LETTER.page;
    // 고리의 가운데에서 잰다. 세로로 긴 화면에서도 글이 고리 안쪽의 넓은 자리에 남는다
    const top = page === 'title' ? -128 : -332;
    const at = (text: string): readonly [ImageBitmap, number] | null => {
      const art = cast(lettering(text, size));
      return art && [art, EDGE - c.wide / 2 + wideOf(art) / 2 - size * 0.1 - 12];
    };
    const [first, ...rest] = heads;
    if (first === undefined) return;
    // 다른 결말도 참이었다. 흐리게 어긋난 채로 함께 있다가 물러난다
    const drift = calm() ? 0 : Math.sin(this.age * 0.5) * 3;
    rest.forEach((text, i) => {
      const [art, x] = at(text) ?? [null, 0];
      const g = GHOSTS[i % GHOSTS.length]!;
      const come = clamp((this.age - 0.2) / 0.5);
      const stay = 1 - clamp((this.age - GHOSTS_GO) / 0.8);
      c.put(art, x + g.x * come + (i ? -drift : drift), top + g.y * come, { turn: g.turn * come, size: g.size, alpha: 0.34 * come * stay });
    });
    const [art, x] = at(first) ?? [null, 0];
    // 글자 뒤의 고리와 건물을 가라앉혀 획이 엉키지 않게 한다. 첫 화면의 큰 글자는 고리를 가로지른다
    if (art) c.shade(x, top, wideOf(art) * 0.64, size * (page === 'title' ? 0.86 : 1.2), 0.88);
    if (wide > 0.01) for (const e of ECHOES) c.put(art, x + e.x * 0.7 * wide, top + e.y * wide, { turn: e.turn * 0.6 * wide, size: 1 + e.size * wide, alpha: e.alpha * 0.8 * clamp(wide * 3) });
    c.put(art, x, top);
    c.put(cast(VEIN + lettering(first, size)), x, top, { alpha: clamp(wide * 1.6) });
  }

  /** 싸운 기록. 위에서 아래로 시간이 흐르고, 고리에 가까울수록 AP가 많다. */
  private trace({ life, low, beats, seconds }: Record, x: number, y: number, swept: number): void {
    const { scope: c, spots, leaf } = this;
    const at = (deg: number, r: number): Spot => [x + Math.cos(rad(deg)) * r, y + Math.sin(rad(deg)) * r];
    const reach = (share: number): number => TRACE.none + (TRACE.full - TRACE.none) * share;
    const left = (k: number): number => {
      const i = clamp(k) * (life.length - 1);
      const [a, b] = [life[Math.floor(i)]!, life[Math.min(Math.floor(i) + 1, life.length - 1)]!];
      return a + (b - a) * (i % 1);
    };
    const steps = Math.max(2, Math.ceil(140 * swept));
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const k = (i / steps) * swept;
      const share = left(k);
      return { share, dot: at(this.when(k * seconds), reach(share)), foot: at(this.when(k * seconds), TRACE.none) };
    });
    c.wash([...points.map((p) => p.dot), ...points.map((p) => p.foot).reverse()], BRASS, 0.2);
    c.arc(x, y, TRACE.none, TRACE.from, this.when(swept * seconds), { width: 1.4, color: BRASS, alpha: 0.8 });
    c.line(points.map((p) => p.dot), { width: 2.6 });
    points.forEach((p, i) => i && p.share < low && c.line([points[i - 1]!.dot, p.dot], { width: 2.6, color: RED }));
    const rim = (y1: number): Spot => [x + Math.sqrt((ORBIT.outer + 8) ** 2 - (y1 - y) ** 2), y1];
    const edge = HAUL.x - c.wide / 2 - 10;
    const threads = beats.filter((b) => b.kind === 'haul').map(({ at: when }, i): readonly Spot[] => {
      const [ox, oy] = at(this.when(when), ORBIT.outer + 8);
      const y = spots[i];
      return y === null || y === undefined ? [] : [[ox, oy], [Math.max(ox + 10, edge - 22), y], [edge, y]];
    });
    // 바늘이 아직 닿지 않은 줄까지 미리 피해 앉는다. 나중에 뻗은 줄이 글을 가로지르지 않고, 글이 자리를 옮기지도 않는다
    const taken: Box[] = spots.flatMap((s) => (s === null ? [] : [{ left: edge, right: Infinity, top: s - this.gap / 2, bottom: s + this.gap / 2 }]));
    const words = beats.map(({ at: when, kind, text }) => {
      if (kind !== 'mark' || !text) return null;
      const wide = c.measure(text, TAG.size);
      const [, oy] = at(this.when(when), ORBIT.outer + 8);
      const places = Array.from({ length: (TAG.reach / TAG.step) * 2 + 1 }, (_, i) => {
        const [left, mid] = rim(oy + Math.ceil(i / 2) * TAG.step * (i % 2 ? 1 : -1));
        return { left: left + 6, right: left + 6 + wide, top: mid - TAG.high / 2, bottom: mid + TAG.high / 2 };
      });
      const box = seat(places, threads, taken);
      if (box) taken.push(box);
      return box;
    });
    let row = 0;
    for (const [i, { at: when, kind, text }] of beats.entries()) {
      const index = kind === 'haul' ? row++ : -1;
      if (when > swept * seconds + 0.001) continue;
      const deg = this.when(when);
      const share = left(when / Math.max(seconds, 0.01));
      if (kind === 'hurt') {
        c.line([at(deg, TRACE.none), at(deg, reach(share) - 3)], { width: 2.4, color: RED, alpha: 0.9 });
        continue;
      }
      c.gem(...at(deg, reach(share)), 5.5, { color: kind === 'haul' ? BRASS : AMBER });
      const word = words[i];
      if (word) c.text(text!, word.left, (word.top + word.bottom) / 2, TAG.size);
      const thread = threads[index];
      if (thread?.length) {
        c.line(thread, { width: 5, color: '#0b0f10', alpha: 0.55 });
        c.line(thread, { width: 2, color: BRASS });
        leaf?.haul?.[index]?.row.classList.add('come');
      }
    }
  }
}
