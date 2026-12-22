import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { FOE } from '../src/game/foes';
import { masher, reader, type Pilot } from '../src/game/pilots';
import { FOES, type FoeKind, type Tune } from '../src/game/tune';
import { afterParts, afterSword } from '../src/mech/after';
import type { AfterMove } from '../src/mech/foeMotions';
import { SPOILS } from '../src/parts/catalog';
import { equip, fresh, stow } from '../src/parts/hangar';
import { roll, threat, tune, worth } from '../src/parts/part';
import { IDLE, make } from './ring';

/** 잔광이 내려서서 맞설 때까지 흘린다. 스스로 덤비지 않게 붙잡아 둔다. */
function faceOff(seed = 1) {
  const g = make(seed, rng(seed), 'after');
  g.battle.engage();
  g.run(6, () => ({}), () => g.battle.foe.mode === 'stalk');
  g.battle['foeCool'] = 99;
  return g;
}

/** 여명 앞 gap만큼 떨어진 곳에 세운다. */
function stand(g: ReturnType<typeof faceOff>, gap: number): void {
  const away = g.foe.position.clone().sub(g.hero.position).setY(0).normalize();
  g.foe.position.copy(g.hero.position).addScaledVector(away, gap);
}

/** 여명 앞 gap만큼 떨어진 곳에서 정한 공격을 시킨다. */
function send(g: ReturnType<typeof faceOff>, move: AfterMove, gap: number): void {
  stand(g, gap);
  g.battle['assail'](move);
}

/** 위험 1부터 한 번씩 이기고 올라오며 더 좋은 부품만 골라 단 성능. 위험 1에서는 맨몸이다. */
function climbed(seed: number, danger: number): Tune {
  const random = rng(1000 + seed);
  let stock = fresh();
  for (let d = 1; d < danger; d++) {
    for (const slot of SPOILS) {
      const part = roll(d % 2 ? 'mute' : 'after', slot, d, random() < 0.5, stock.next, random);
      stock = stow(stock, part)[0];
      if (stock.worn[slot].id === 0 || worth(part) > worth(stock.worn[slot])) stock = equip(stock, slot, part.id);
    }
  }
  return tune(stock.worn);
}

/** 그 단계까지 올라오며 얻은 부품을 달고 싸운다. */
function duel(kind: FoeKind, seed: number, pilot: Pilot, danger = 1) {
  const g = make(seed, rng(seed), kind);
  g.battle.fit(climbed(seed, danger), threat(danger));
  g.battle.reset();
  g.battle.engage();
  const seconds = g.run(150, () => pilot(g.battle, 1 / 60), () => !g.battle.foeAlive || g.battle.hero.mode === 'down');
  return { ...g, won: !g.battle.foeAlive, seconds };
}

/** 모아 베기만 되풀이한다. */
function charger(): Pilot {
  let t = 0;
  return (b, dt) => {
    t = t + dt > 1.1 ? 0 : t + dt;
    const to = b.foeActor.position.clone().sub(b.heroActor.position).setY(0).normalize();
    return { ...IDLE, mx: to.x, mz: to.z, charge: t < 1 };
  };
}

const seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const MOVES = Object.keys(FOE.after.attacks) as AfterMove[];

describe('잔광의 등장과 몸', () => {
  it('땅을 부수지 않고 조용히 내려서서 떠 있는다', () => {
    const g = faceOff();
    const lands = g.events.flatMap((e) => (e.type === 'land' ? [e.quakes] : []));
    expect(lands).toEqual([false]);
    expect(g.battle.foe.max).toBe(FOE.after.hull);
  });

  it('모든 덩어리에 깨진 값이 없고, 한 대가 여명만큼 가볍다', () => {
    let points = 0;
    for (const g of [...Object.values(afterParts()), afterSword()]) {
      for (const key of ['position', 'normal', 'color', 'aSurf', 'aFace', 'aSeed']) expect(g.getAttribute(key).array.every(Number.isFinite)).toBe(true);
      points += g.index ? g.index.count : g.getAttribute('position').count;
    }
    expect(points / 3).toBeLessThan(100000);
  });

  it('뜯기는 장갑은 저마다 한 번씩만 적혀 있고 실제로 있는 덩어리다', () => {
    const parts = afterParts();
    const bones = FOE.after.plates.flatMap((p) => p.bones);
    expect(new Set(bones).size).toBe(bones.length);
    expect(bones.filter((b) => !(b in parts))).toEqual([]);
  });
});

describe('잔광의 공격', () => {
  it.each(MOVES)('%s: 가만히 있으면 맞고, 타격마다 제때 피하면 하나도 맞지 않는다', (move) => {
    const gap = move === 'lance' || move === 'dive' ? 26 : 17;
    const still = faceOff();
    still.battle.hero.hp = still.battle.hero.max = 1e6;
    send(still, move, gap);
    still.run(9, () => ({}), () => still.battle.foe.mode !== 'attack');
    expect(still.count('hurt')).toBeGreaterThan(0);

    const g = faceOff();
    const dodge = reader(rng(9), 0);
    send(g, move, gap);
    g.run(9, () => ({ ...dodge(g.battle, 1 / 60), slash: false, charge: false }), () => g.battle.foe.mode !== 'attack');
    expect(g.count('hurt')).toBe(0);
    expect(g.count('evade')).toBeGreaterThan(0);
  });

  it.each(MOVES)('%s: 타격마다 닿기 0.3초보다 먼저 예고한다', (move) => {
    const { blows } = FOE.after.attacks[move]!;
    for (const b of blows) expect(b.hit[0] - b.tell).toBeGreaterThan(0.3);
  });

  it('하늘에 떠오른 동안에는 칼이 닿지 않는다', () => {
    const g = faceOff();
    send(g, 'dive', 11);
    let high = false;
    let hit = false;
    g.run(4, () => ({ slash: g.foe.pose.py > 7 }), () => {
      const before = high;
      high = g.foe.pose.py > 7;
      if (before && high && g.count('hit') > 0) hit = true;
      return g.battle.foe.mode !== 'attack';
    });
    expect(g.count('tell')).toBeGreaterThan(0);
    expect(hit).toBe(false);
  });

  it('하늘에 떠오른 동안에는 모아 베기도 아래로 지나간다', () => {
    const g = faceOff();
    g.run(2, () => ({ charge: true }), () => g.battle.hero.ready);
    send(g, 'dive', 14);
    g.run(1, () => ({ charge: true }), () => g.foe.pose.py > 7);
    g.run(0.6);
    expect([g.count('release'), g.count('graze'), g.count('hit'), g.count('stagger')]).toEqual([1, 0, 0, 0]);
  });
});

describe('흘려 피하기와 출력 해방', () => {
  it('흘린 뒤로는 균형이 깎이지 않고, 제때 한 번 피하면 풀린다', () => {
    const g = faceOff();
    const { foe, hero } = g.battle;
    const { poise } = foe;
    stand(g, 17);
    g.run(12, (t) => {
      g.battle['foeCool'] = 99;
      hero.hp = hero.max;
      return { slash: Math.floor(t * 60) % 6 === 0 };
    }, () => g.count('hit') >= 4);
    expect(g.count('hit')).toBeGreaterThanOrEqual(4);
    expect(foe).toMatchObject({ reads: true, poise });

    const dodge = reader(rng(9), 0);
    g.run(4, () => ({}), () => foe.mode === 'stalk' && hero.mode === 'free');
    send(g, 'lance', 26);
    g.run(4, () => ({ ...dodge(g.battle, 1 / 60), slash: false, charge: false }), () => g.count('evade') > 0);
    expect(foe.reads).toBe(false);
  });

  it('헛친 내리찍기를 되받아쳐도 회피로 끊고 피할 수 있다', () => {
    const g = faceOff();
    stand(g, 17);
    g.battle['begin'](2);
    expect(g.count('slip')).toBe(1);
    const dodge = reader(rng(9), 0);
    g.run(3, () => ({ ...dodge(g.battle, 1 / 60), slash: false, charge: false }), () => g.battle.foe.mode === 'stalk');
    expect([g.count('hurt'), g.count('evade')]).toEqual([0, 1]);
  });

  it('칼을 휘두르면 흘려 피하고 되받아친다. 잇달아서는 못 한다', () => {
    const g = faceOff();
    g.run(12, (t) => {
      g.battle['foeCool'] = 99;
      g.battle.hero.hp = g.battle.hero.max;
      return { slash: Math.floor(t * 60) % 6 === 0 };
    }, () => g.count('slip') >= 2);
    const at = g.events.findIndex((e) => e.type === 'slip');
    const next = g.events.slice(at).find((e) => e.type === 'tell');
    expect(next).toMatchObject({ move: 'riposte' });
    // 두 번 흘리는 사이에 칼이 들어갈 틈이 있다
    const second = g.events.findLastIndex((e) => e.type === 'slip');
    expect(g.count('slip')).toBe(2);
    expect(g.events.slice(at, second).filter((e) => e.type === 'hit').length).toBeGreaterThan(0);
  });

  it('절반 아래로 깎이면 숨을 고를 때 한 번만 힘을 풀고, 가장 큰 공격부터 한다', () => {
    const g = faceOff();
    g.battle.hero.hp = g.battle.hero.max = 1e6;
    g.battle['foeCool'] = 0;
    g.run(20, () => ({}), () => g.count('tell') > 0);
    expect(g.count('ignite')).toBe(0);
    g.battle.foe.hp = g.battle.foe.max * 0.45;
    g.run(12, () => ({}), () => g.count('ignite') > 0);
    expect(g.battle.foe.raged).toBe(true);
    const from = g.events.length;
    g.run(40);
    expect(g.count('ignite')).toBe(1);
    expect(g.events.slice(from).find((e) => e.type === 'tell')).toMatchObject({ move: 'storm' });
    g.battle.reset();
    expect(g.battle.foe.raged).toBe(false);
  });
});

describe('상대마다 통하는 법이 다르다', () => {
  // 부품이 좋아진 뒤에도 통하지 않아야 한다. 맨몸으로만 재면 맞고 버티는 부품이 붙었을 때를 놓친다
  it.each([1, 2, 3, 4].flatMap((d) => [[d, true], [d, false]] as const))('위험 %i: 얻은 부품을 달고도 베기만 눌러서는 스무 판에 한두 번밖에 이기지 못한다(쫓아가며: %s)', (danger, chases) => {
    const twenty = Array.from({ length: 20 }, (_, i) => i + 1);
    expect(twenty.filter((s) => duel('after', s, masher(chases), danger).won).length).toBeLessThanOrEqual(2);
  });

  it('모아 베기만 되풀이하는 수는 묵언에게는 통하고 잔광에게는 통하지 않는다', () => {
    expect(seeds.filter((s) => duel('mute', s, charger()).won).length).toBeGreaterThanOrEqual(8);
    expect(seeds.filter((s) => duel('after', s, charger()).won)).toEqual([]);
  });

  it.each(FOES)('%s: 예고를 보고 정확히 피하면 어느 단계에서도 한 번도 맞지 않는다', (kind) => {
    for (const s of seeds) {
      const g = duel(kind, s, reader(rng(s + 999), 0), 1 + (s % 4));
      expect([s, g.won, g.count('hurt')]).toEqual([s, true, 0]);
      expect(g.seconds).toBeLessThan(70);
    }
  });

  it('0.1초쯤 빗나가게 피해도 잔광을 이긴다', () => {
    expect(seeds.filter((s) => !duel('after', s, reader(rng(s + 50), 0.1)).won)).toEqual([]);
  });

  it('모아 베기로 스쳐 지나간 뒤에는 회피로 뒷동작을 끊을 수 있다', () => {
    const g = faceOff();
    g.run(2, () => ({ charge: true }), () => g.battle.hero.ready);
    g.run(0.4);
    expect(g.battle.flashing).toBe(true);
    g.run(0.02, () => ({ dash: true }));
    expect(g.battle.flashing).toBe(true);
    // 스쳐 지나가는 동안은 맞지 않으니 끊지도 못한다. 끝나면 곧바로 먹힌다
    g.run(1, () => ({ dash: g.battle.heroAttackTime >= 0.6 }), () => g.battle.hero.mode === 'dash');
    expect(g.battle.hero.mode).toBe('dash');
  });

  it('쓰러질 때까지 숫자가 깨지지 않고, 오른손이 손잡이에서 벗어나지 않는다', () => {
    const g = faceOff(4);
    g.battle['foeCool'] = 0;
    g.battle.hero.hp = g.battle.hero.max = 1e6;
    const palm = new Vector3();
    let worst = 0;
    g.run(25, (t) => {
      const w = g.foe.rig.weapon.position;
      const h = g.foe.rig.joint('handR');
      palm.set(0, -0.9, 0).applyQuaternion(h.q).add(h.p);
      worst = Math.max(worst, palm.distanceTo(w));
      expect(Number.isFinite(w.x + w.y + w.z)).toBe(true);
      return { slash: Math.floor(t * 60) % 40 === 0 };
    });
    expect(worst).toBeLessThan(1.6);
  });
});
