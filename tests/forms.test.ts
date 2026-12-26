import { MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { ARENA } from '../src/game/battle';
import { FIRST, PLAIN } from '../src/game/tune';
import { Actor } from '../src/mech/actor';
import { COMBOS, FLASH, HEEL, PLUNGE, Repertoire, THRUST, VEER, type Cut } from '../src/mech/strikes';
import * as FORMS from '../src/mech/forms';
import type { Form } from '../src/mech/forms';
import { BLADE, HERO_BODY, HERO_RIG } from '../src/mech/hero';
import { Rig, SOLE } from '../src/mech/pose';
import { Body, SIDES, type BoneName, type Side } from '../src/mech/skeleton';
import { Swing } from '../src/mech/swing';
import { make, type Ring } from './ring';

const FPS = 240;
/** 큰 상대를 벨 때 두 몸의 한가운데가 떨어져 있는 거리. */
const GAP = 13;
const GIRTH = 4.6;
/** 발목에서 뒤꿈치와 발끝까지. */
const TREAD = [-1.1, 1.9];
/** 발바닥이 이보다 낮으면 땅을 디딘 것이다. */
const DOWN = 0.12;
const JOINTS: readonly BoneName[] = ['hips', 'chest', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'shinL', 'shinR', 'footL', 'footR'];

interface Moment {
  t: number;
  tip: Vector3;
  base: Vector3;
  joints: Vector3[];
  hips: Quaternion;
  /** 가슴이 앞으로 숙은 각도(도). */
  lean: number;
  /** 파고든 거리. */
  way: number;
  slip: Record<Side, number>;
  two: number;
  /** 땅을 디딘 발의 자리. 떠 있거나, 미끄러져 들어가려고 떼어 놓았거나, 발끝으로 끌려오는 중이면 null이다. */
  planted: Record<Side, Vector3 | null>;
  /** 두 발바닥의 네 끝 가운데 가장 낮은 자리의 높이. */
  sole: number;
}

function stand(air: boolean): Actor {
  const body = new Body(HERO_BODY, {}, new MeshBasicMaterial());
  const a = new Actor(body, new Rig(body, HERO_RIG));
  a.place(0, 0, 0, air ? 16 : 0);
  a.flying = air;
  for (let i = 0; i < FPS; i++) a.update(1 / FPS);
  return a;
}

/** 발바닥의 뒤꿈치와 발끝 가운데 낮은 쪽의 높이. */
const lowest = (a: Actor, name: 'footL' | 'footR'): number => Math.min(...TREAD.map((z) => a.spot(name, [0, -SOLE, z], new Vector3()).y)) - a.position.y;

/** 규칙이 정한 대로 파고들며 칼 하나를 until까지 휘두른다. 왼쪽에서 꺼내는 칼이면 첫 칼을 이어서 벤다. */
function swing(form: Form, cut: Cut, { air = false, a = stand(air), until = form.clip.duration, lead = true } = {}): Moment[] {
  const out: Moment[] = [];
  const [from, to, far] = cut.lunge;
  const [first] = COMBOS.dawn;
  if (lead && !form.from.includes(a.sideOf(BLADE.tip))) swing(first.forms[0], first, { air, a, until: first.chain });
  const start = a.position.z;
  a.play(form.clip);
  while (a.clipTime < until - 1e-6) {
    const v = a.clipTime >= from && a.clipTime < to ? far / (to - from) : 0;
    a.velocity.set(0, 0, v);
    a.position.z += v / FPS;
    a.update(1 / FPS);
    const { rig, pose } = a;
    const near = (p: Vector3): Vector3 => p.setZ(p.z - start);
    const at = (name: BoneName): Vector3 => near(a.spot(name, [0, 0, 0], new Vector3()));
    const off = new Vector3(0, HERO_RIG.offGrip, 0).applyQuaternion(rig.held.q).add(rig.held.p);
    const up = new Vector3(0, 1, 0).applyQuaternion(rig.joint('chest').q);
    const foot = (side: Side): Vector3 | null => {
      const name = side === 'L' ? 'footL' : 'footR';
      const flat = new Vector3(0, 0, 1).applyQuaternion(rig.joint(name).q).y > -0.4;
      return !air && flat && a.clipTime < (form.clip as Swing).footed && (side === 'L' ? pose.lf : pose.rf) === 0 && lowest(a, name) < DOWN ? at(name) : null;
    };
    out.push({
      t: a.clipTime,
      tip: near(a.weaponPoint(BLADE.tip, new Vector3())),
      base: near(a.weaponPoint(BLADE.base, new Vector3())),
      joints: JOINTS.map((n) => at(n)),
      hips: rig.joint('hips').q.clone(),
      lean: (Math.atan2(Math.hypot(up.x, up.z), up.y) * 180) / Math.PI,
      way: a.position.z - start,
      slip: { L: rig.joint('handL').p.distanceTo(off), R: rig.joint('handR').p.distanceTo(rig.held.p) },
      two: pose.two,
      planted: { L: foot('L'), R: foot('R') },
      sole: Math.min(lowest(a, 'footL'), lowest(a, 'footR')),
    });
  }
  return out;
}

/** 칼날과 제 몸 사이의 틈(m). 골반, 가슴, 머리 가운데 가장 가까운 것이다. */
function spare({ joints, base, tip }: Moment): number {
  const [hips, chest, head] = joints as [Vector3, Vector3, Vector3];
  const along = tip.clone().sub(base);
  return Math.min(...([[hips, 1], [chest.clone().lerp(head, 0.5), 1.1], [head, 0.9]] as const).map(([at, girth]) => {
    const k = Math.min(Math.max(at.clone().sub(base).dot(along) / along.lengthSq(), 0), 1);
    return base.clone().addScaledVector(along, k).distanceTo(at) - girth;
  }));
}

/** 멈춰 선 자리에서 상대의 몸통에 칼날이 처음 닿는 때. */
function touch(form: Form, cut: Cut): number {
  for (const r of swing(form, cut)) {
    if (r.t < cut.hit[0]) continue;
    for (let i = 0; i <= 16; i++) {
      const p = r.base.clone().lerp(r.tip, i / 16);
      if (p.y > 1 && p.y < 18 && Math.hypot(p.x, p.z - r.way - GAP) < GIRTH) return r.t;
    }
  }
  return Infinity;
}

const peak = (rows: readonly Moment[], speed: (a: Moment, b: Moment) => number): number => {
  let best = 0, at = 0;
  for (let i = 1; i < rows.length; i++) {
    const v = speed(rows[i - 1]!, rows[i]!);
    if (v > best) [best, at] = [v, rows[i]!.t];
  }
  return at;
};

const CUTS: Record<string, Cut> = { rise: COMBOS.dawn[0], sweep: COMBOS.dawn[1], heave: COMBOS.mute[0], crash: COMBOS.dawn[2], veer: VEER, thrust: THRUST, heel: HEEL, plunge: PLUNGE };
const named = new Map(Object.entries(FORMS).filter((e): e is [string, Form] => typeof e[1] === 'object' && 'clip' in e[1]).map(([name, form]) => [form, name]));
const each = Object.entries(CUTS).flatMap(([cut, c]) => c.forms.map((form) => [`${cut} ${named.get(form)}`, form, c] as const));

describe('몸놀림', () => {
  it('적어 둔 몸놀림은 모두 어느 칼에든 쓰인다', () => {
    const used = new Set(each.map(([, form]) => form));
    expect([...named].filter(([form]) => !used.has(form)).map(([, name]) => name)).toEqual([]);
  });

  it.each(['rise', 'sweep', 'heave', 'crash'])('%s: 어떤 몸놀림으로 베어도 규칙이 정한 때 안에서 거의 함께 닿는다', (name) => {
    const cut = CUTS[name]!;
    const times = cut.forms.map((form) => touch(form, cut));
    for (const t of times) {
      expect(t).toBeGreaterThanOrEqual(cut.hit[0]);
      expect(t).toBeLessThanOrEqual(cut.hit[1]);
    }
    expect(Math.max(...times) - Math.min(...times)).toBeLessThan(0.04);
  });

  it.each(['rise', 'sweep', 'heave', 'crash', 'veer'])('%s: 몸놀림마다 닿는 순간의 몸과 칼이 뚜렷이 다르다', (name) => {
    const cut = CUTS[name]!;
    const shape = cut.forms.map((form) => {
      const rows = swing(form, cut);
      // 감는 자세와 닿는 순간과 다 벤 자세를 함께 견준다
      return [cut.hit[0] * 0.6, (cut.hit[0] + cut.hit[1]) / 2, cut.hit[1] + 0.05].flatMap((t) => {
        const r = rows.find((m) => m.t >= t)!;
        const root = r.joints[0]!.clone().setY(0);
        return [...r.joints, r.tip].map((p) => p.clone().sub(root));
      });
    });
    for (let i = 0; i < shape.length; i++) for (let j = 0; j < i; j++) {
      const apart = shape[i]!.reduce((sum, p, k) => sum + p.distanceTo(shape[j]![k]!), 0) / shape[i]!.length;
      expect(apart, `${named.get(cut.forms[i]!)}와 ${named.get(cut.forms[j]!)}`).toBeGreaterThan(1.2);
    }
  });

  it.each(each.filter(([, , c]) => c.hit[0] > 0.2))('%s: 골반이 먼저 돌고 칼끝이 뒤따라 가장 빨라진다', (_, form, cut) => {
    const rows = swing(form, cut).filter((r) => r.t <= cut.hit[1]);
    const hips = peak(rows, (a, b) => a.hips.angleTo(b.hips));
    const tip = peak(rows, (a, b) => a.tip.distanceTo(b.tip));
    expect(tip - hips).toBeGreaterThan(0.015);
    expect(tip).toBeGreaterThanOrEqual(cut.hit[0]);
  });

  it.each(each)('%s: 온몸을 숙여 싣는다', (_, form, cut) => {
    expect(Math.max(...swing(form, cut).map((r) => r.lean))).toBeGreaterThan(30);
  });

  it.each(each)('%s: 두 손이 손잡이를 놓치지 않고, 심은 발이 미끄러지지 않는다', (_, form, cut) => {
    const rows = swing(form, cut);
    for (const r of rows) {
      expect(r.slip.R, `오른손 ${r.t.toFixed(3)}초`).toBeLessThan(1.45);
      if (r.two > 0.95) expect(r.slip.L, `왼손 ${r.t.toFixed(3)}초`).toBeLessThan(1.6);
    }
    for (const side of SIDES) {
      let slid = 0;
      for (let i = 1; i < rows.length; i++) {
        const [a, b] = [rows[i - 1]!.planted[side], rows[i]!.planted[side]];
        if (a && b) slid += Math.hypot(b.x - a.x, b.z - a.z);
      }
      expect(slid, side).toBeLessThan(1.5);
    }
  });

  // 칼이 닿으면 세상이 잠깐 붙들린다. 그때 두 발이 떠 있으면 온몸을 뻗고 날아가는 자세가 가장 오래 보인다
  it.each(each.filter(([, form, c]) => [COMBOS.dawn, COMBOS.mute].some((combo) => (combo as readonly Cut[]).includes(c)) && form !== FORMS.leap))('%s: 칼이 닿는 순간 한 발은 땅을 딛고 있다', (_, form, cut) => {
    const at = touch(form, cut);
    expect(swing(form, cut).find((r) => r.t >= at)!.sole).toBeLessThan(0.3);
  });

  it.each(each)('%s: 칼이 제 몸을 가르지 않고 땅속 깊이 묻히지 않는다', (_, form, cut) => {
    for (const air of [false, true]) for (const r of swing(form, cut, { air })) {
      expect(spare(r), `${air ? '떠서' : '서서'} ${r.t.toFixed(3)}초`).toBeGreaterThan(0);
      if (!air) expect(r.tip.y, `${r.t.toFixed(3)}초`).toBeGreaterThan(-3);
    }
  });

  it('떠서 벨 때의 다리도 몸놀림마다 다르다', () => {
    const legs = [...COMBOS.dawn[0].forms, ...COMBOS.dawn[1].forms, ...COMBOS.dawn[2].forms].map((form) => {
      const cut = COMBOS.dawn.find((c) => (c.forms as readonly Form[]).includes(form))!;
      const r = swing(form, cut, { air: true }).find((m) => m.t >= (cut.hit[0] + cut.hit[1]) / 2)!;
      return r.joints.slice(-4).map((p) => p.clone().sub(r.joints[0]!));
    });
    let alike = 0;
    for (let i = 0; i < legs.length; i++) for (let j = 0; j < i; j++) if (legs[i]!.reduce((s, p, k) => s + p.distanceTo(legs[j]![k]!), 0) / 4 < 0.8) alike++;
    expect(alike).toBeLessThanOrEqual(3);
  });
});

/** 앞의 칼에서 넘어갈 수 있는 다음 칼. 회피와 돌격으로 연 칼과 모아 베기 다음에는 끊었던 차례의 어느 칼이든 온다. */
const CHAIN: readonly Cut[] = [COMBOS.dawn[0], COMBOS.dawn[1], COMBOS.mute[0], COMBOS.dawn[2]];
const LINKS: readonly (readonly [Cut, readonly Cut[]])[] = [
  ...CHAIN.map((cut) => [cut, CHAIN.filter((next) => Object.values(COMBOS).some((combo: readonly Cut[]) => combo.some((c, i) => c === cut && combo[(i + 1) % combo.length] === next)))] as const),
  ...[VEER, THRUST, HEEL, PLUNGE, FLASH].map((cut) => [cut, CHAIN] as const),
];

describe('칼과 칼 사이', () => {
  it.each(LINKS)('$name 다음에 어떤 칼을 이어도 칼날이 제 몸과 땅속을 지나지 않는다', (cut, nexts) => {
    let links = 0;
    for (const next of nexts) for (const was of cut.forms) for (const late of [0, 0.2]) for (const form of next.forms) {
      const a = stand(false);
      swing(was, cut, { a, until: cut.chain + late, lead: false });
      const side = a.sideOf(BLADE.tip);
      if (!form.from.includes(side) && next.forms.some((f) => f.from.includes(side))) continue;
      links++;
      for (const r of swing(form, next, { a, until: next.hit[0], lead: false })) {
        const when = `${named.get(was) ?? 'flash'} 다음 ${named.get(form)}, ${late}초 늦게, ${r.t.toFixed(3)}초`;
        expect(spare(r), when).toBeGreaterThan(0);
        // 앞의 칼에서 넘어온 몸은 조금 더 숙어 있다
        expect(r.tip.y, when).toBeGreaterThan(-3.4);
      }
    }
    expect(links).toBeGreaterThan(0);
  });
});

describe('몸놀림 고르기', () => {
  it('칼이 있는 쪽에서 이어지는 것 가운데 가장 오래 쓰지 않은 것을 고른다', () => {
    const r = new Repertoire();
    const { forms } = COMBOS.dawn[0];
    const first = forms.map(() => r.pick(forms, 'R'));
    expect(new Set(first).size).toBe(forms.length);
    expect(forms.map(() => r.pick(forms, 'R'))).toEqual(first);
  });

  it('차례를 거듭 이어 베어도 같은 칼이 앞선 차례와 같은 몸놀림으로 나오지 않는다', () => {
    const r = make(3);
    r.run(3);
    const seen: Record<string, Form['clip'][]> = {};
    let last: unknown = null;
    r.run(24, () => {
      r.hush();
      r.stand(10);
      r.battle.hero.heat = 0;
      const { clip } = r.hero;
      if (clip instanceof Swing && clip !== last) (seen[r.battle['strike']] ??= []).push(clip);
      last = clip;
      return { slash: r.battle.hero.mode === 'free' || r.battle.hero.mode === 'attack' };
    });
    for (const name of ['rise', 'sweep', 'crash']) {
      const clips = seen[name]!;
      expect(clips.length, name).toBeGreaterThan(5);
      for (let i = 1; i < clips.length; i++) expect(clips[i], `${name} ${i}번째`).not.toBe(clips[i - 1]);
    }
    expect(new Set(Object.values(seen).flat()).size).toBeGreaterThanOrEqual(8);
  });
});

/** 차례대로 적은 때마다 한 번씩 누른다. */
function taps(...times: number[]): (t: number) => boolean {
  return (t) => times.length > 0 && t >= times[0]! && times.shift() !== undefined;
}

/** 결투 자리에 선 두 거신. 상대는 덤비지 않고 쓰러지지도 않는다. */
function facing(edge: keyof typeof COMBOS, gap: number): Ring {
  const r = make(1);
  r.battle.fit({ ...PLAIN, kit: { ...PLAIN.kit, edge } }, FIRST);
  r.battle.reset();
  r.battle.engage();
  r.run(4, () => ({}), () => r.battle.foe.mode === 'stalk');
  r.hush();
  r.stand(gap);
  r.battle.foe.poise = r.battle.foe.guard = r.battle.foe.hp = r.battle.foe.max = 1e6;
  return r;
}

/** 여명의 가슴과 머리가 상대의 가슴 한가운데서 이만큼은 떨어져 있어야 몸속으로 들어가지 않는다(m). */
const TOUCH = { chest: 6, head: 5.5 };

describe('두 몸의 사이', () => {
  it.each([['땅에서', 0], ['떠서', 16]])('%s 붙은 채 이어 베어도 여명의 가슴과 머리가 상대 몸속으로 들어가지 않는다', (_, up) => {
    const r = make(1);
    const { hero, foe } = r;
    r.battle.engage();
    r.run(4, () => ({}), () => r.battle.foe.mode === 'stalk');
    expect(r.battle.foe.mode).toBe('stalk');
    const spot = (a: Actor, name: BoneName): Vector3 => a.spot(name, [0, 0, 0], new Vector3());
    let swings = 0;
    for (let round = 0; round < 4; round++) {
      // 끝 칼이 다 식기를 기다린다
      r.run(1.6);
      r.hush();
      r.stand(9);
      r.battle.foe.poise = r.battle.foe.guard = r.battle.foe.hp = r.battle.foe.max = 1e6;
      hero.position.y = foe.position.y = up;
      hero.flying = up > 0;
      const presses = [0.1, 0.5, 0.95];
      r.run(2.2, (t) => {
        if (r.battle.hero.mode === 'attack') {
          const core = spot(foe, 'chest');
          expect(spot(hero, 'chest').distanceTo(core), `${r.battle['strike']} 가슴`).toBeGreaterThan(TOUCH.chest);
          expect(spot(hero, 'head').distanceTo(core), `${r.battle['strike']} 머리`).toBeGreaterThan(TOUCH.head);
        }
        const slash = presses.length > 0 && t >= presses[0]!;
        if (slash) presses.shift();
        return { slash };
      });
      expect(r.count('swing') - swings, `${round + 1}번째`).toBe(3);
      swings = r.count('swing');
    }
  });

  it.each(['dawn', 'mute', 'after'] as const)('%s: 싸움터 끝에 몰려 물러설 데가 없으면 상대를 밀어내며 벤다', (edge) => {
    const r = facing(edge, 7);
    const { hero, foe } = r;
    hero.position.set(0, 0, -ARENA);
    foe.position.set(0, 0, 7 - ARENA);
    hero.yaw = 0;
    const spot = (a: Actor, name: BoneName): Vector3 => a.spot(name, [0, 0, 0], new Vector3());
    const slash = taps(0, 0.5, 1);
    r.run(2, (t) => {
      const core = spot(foe, 'chest');
      expect(spot(hero, 'chest').distanceTo(core), `${t.toFixed(2)}초 가슴`).toBeGreaterThan(TOUCH.chest);
      expect(spot(hero, 'head').distanceTo(core), `${t.toFixed(2)}초 머리`).toBeGreaterThan(TOUCH.head);
      return { slash: slash(t) };
    });
    expect(r.count('hit')).toBeGreaterThanOrEqual(2);
  });

  it.each(['dawn', 'mute', 'after'] as const)('%s: 물러서며 베어도 땅을 디딘 발은 미끄러지지 않는다. 발을 들어 옮겨 딛는다', (edge) => {
    for (const gap of [7.5, 9, 11, 14]) {
      const r = facing(edge, gap);
      const { hero } = r;
      const slash = taps(0, 0.5, 1);
      const was: Record<Side, Vector3 | null> = { L: null, R: null };
      let slid = { L: 0, R: 0 };
      let clip: unknown = null;
      r.run(2, (t) => {
        if (hero.clip !== clip) slid = { L: 0, R: 0 };
        clip = hero.clip;
        for (const side of SIDES) {
          const name = side === 'L' ? 'footL' : 'footR';
          const on = r.battle.hero.mode === 'attack' && !hero.flying && hero.pose[side === 'L' ? 'lf' : 'rf'] === 0 && lowest(hero, name) < DOWN;
          const now = on ? hero.spot(name, [0, -SOLE, 0], new Vector3()).setY(0) : null;
          if (now && was[side]) slid[side] += now.distanceTo(was[side]);
          was[side] = now;
          expect(slid[side], `${gap}m ${hero.clip?.name} ${side}`).toBeLessThan(1);
        }
        return { slash: slash(t) };
      });
    }
  });

  it.each(['dawn', 'mute', 'after'] as const)('%s: 쉬지 않고 이어 베어도 땅에서 닿는 칼은 한 발의 뒤꿈치까지 디딘 채 닿는다', (edge) => {
    let blows = 0;
    for (const beat of [0.42, 0.5, 0.6, 0.7]) {
      const r = facing(edge, 9);
      const { hero } = r;
      let [hits, presses] = [0, 0];
      r.run(9, (t) => {
        if (r.count('hit') > hits && !hero.flying && hero.clip !== FORMS.leap.clip) {
          blows++;
          const ankle = Math.min(...(['footL', 'footR'] as const).map((name) => hero.rig.joint(name).p.y)) - SOLE;
          expect(ankle, `${beat}초마다 ${t.toFixed(2)}초 ${hero.clip?.name}`).toBeLessThan(0.5);
        }
        hits = r.count('hit');
        r.battle.foe.poise = r.battle.foe.guard = 1e6;
        return { slash: t >= presses * beat && ++presses > 0 };
      });
    }
    expect(blows).toBeGreaterThan(12);
  });

  it.each(['dawn', 'mute', 'after'] as const)('%s: 붙은 채 이어 베느라 물러서도, 딛은 발을 앞에 두고 뒤로 넘어가지 않는다', (edge) => {
    const r = make(1);
    const { hero } = r;
    r.battle.fit({ ...PLAIN, kit: { ...PLAIN.kit, edge } }, FIRST);
    r.battle.reset();
    r.battle.engage();
    r.run(4, () => ({}), () => r.battle.foe.mode === 'stalk');
    const z = (name: BoneName): number => hero.rig.joint(name).p.z;
    for (let round = 0; round < 6; round++) {
      r.run(1.4);
      r.hush();
      r.stand(9);
      r.battle.foe.poise = r.battle.foe.guard = r.battle.foe.hp = r.battle.foe.max = 1e6;
      const presses = [0.1, 0.5, 0.95, 1.35, 1.8].slice(0, edge === 'after' ? 5 : 3);
      let [falling, last] = [0, 0];
      r.run(3, (t) => {
        const clip = hero.clip?.name;
        const down = (['footL', 'footR'] as const).filter((n) => hero.rig.joint(n).p.y < 2.6);
        const heel = Math.min(...down.map(z)) - 1.1;
        const tipped = r.battle.hero.mode === 'attack' && !hero.flying && down.length > 0 && (z('hips') + z('chest')) / 2 < heel - 1.2;
        falling = tipped ? falling + r.battle.time - last : 0;
        last = r.battle.time;
        expect(falling, `${clip} ${hero.clipTime.toFixed(2)}초`).toBeLessThan(0.12);
        const slash = presses.length > 0 && t >= presses[0]!;
        if (slash) presses.shift();
        return { slash };
      });
    }
  });

  it('칼에 맞은 상대는 밀려난다. 바로 걸어 들어와 밀린 만큼을 지우지 않는다', () => {
    const r = make(1);
    const { battle: b, foe, hero } = r;
    b.fit(PLAIN, FIRST);
    b.reset();
    b.engage();
    r.run(4, () => ({}), () => b.foe.mode === 'stalk');
    const pushed = { light: [] as number[], heavy: [] as number[] };
    for (let round = 0; round < 6; round++) {
      r.run(1.4);
      r.hush();
      r.stand(14);
      b.foe.poise = b.foe.guard = b.foe.hp = b.foe.max = 1e6;
      const presses = [0.1, 0.5, 0.95];
      let hits = r.count('hit');
      let blow: { from: typeof foe.position; at: number; heavy: boolean; far: number; own: boolean } | null = null;
      const close = (): void => {
        // 맞은 동안 스스로 덤비거나 비켜난 것은 밀려난 것이 아니다
        if (blow && !blow.own) pushed[blow.heavy ? 'heavy' : 'light'].push(blow.far);
        blow = null;
      };
      r.run(2.6, (t) => {
        if (r.count('hit') > hits) {
          close();
          hits = r.count('hit');
          const last = r.events.findLast((e) => e.type === 'hit')!;
          blow = { from: foe.position.clone(), at: b.time, heavy: last.heavy, far: 0, own: false };
        } else if (blow && b.time - blow.at < 0.7) {
          const away = foe.position.clone().sub(hero.position).setY(0).normalize();
          blow.far = Math.max(blow.far, foe.position.clone().sub(blow.from).dot(away));
          blow.own ||= b.foe.mode !== 'stalk';
        }
        const slash = presses.length > 0 && t >= presses[0]!;
        if (slash) presses.shift();
        return { slash };
      });
      close();
    }
    expect(pushed.light.length).toBeGreaterThan(3);
    expect(pushed.heavy.length).toBeGreaterThan(6);
    expect(Math.min(...pushed.light)).toBeGreaterThan(0.9);
    expect(Math.min(...pushed.heavy)).toBeGreaterThan(3.5);
  });
});

describe('내려앉기', () => {
  const soles = (a: Actor): number[] => (['footL', 'footR'] as const).flatMap((name) => TREAD.map((z) => a.spot(name, [0, -SOLE, z], new Vector3()).y));

  it.each([0.3, 0.6, 1, 1.6])('%f초 떠오르다 제자리에 내려앉으면 두 발의 뒤꿈치와 발끝이 모두 땅에 닿는다', (seconds) => {
    const r = facing('dawn', 60);
    r.run(seconds, () => ({ rise: true }));
    expect(r.hero.flying).toBe(true);
    r.run(5, () => ({}), () => !r.hero.flying);
    r.run(1);
    expect(r.hero.flying).toBe(false);
    for (const y of soles(r.hero)) expect(Math.abs(y - r.hero.position.y)).toBeLessThan(DOWN);
  });
});
