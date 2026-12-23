import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { FOE } from '../src/game/foes';
import { afterParts, afterSword } from '../src/mech/after';
import type { AfterMove } from '../src/mech/foeMotions';
import { TEARS } from './hunting';
import { make } from './ring';

/** 잔광이 내려서서 맞설 때까지 흘린다. 스스로 덤비지 않게 붙잡아 둔다. */
function faceOff(seed = 1) {
  const g = make(seed, rng(seed), 'after');
  g.battle.engage();
  g.run(6, () => ({}), () => g.battle.foe.mode === 'stalk');
  g.hush();
  return g;
}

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

  it('뜯겼을 때 잃을 것이 자리마다 있고, 다 뜯겨도 칼은 남는다', () => {
    const { attacks, arms } = FOE.after;
    const needs = [...Object.values(attacks), ...arms].flatMap((a) => (a.needs ? [a.needs] : []));
    expect([...new Set(needs)].sort()).toEqual([...TEARS].sort());
    const left = Object.values(attacks).filter((a) => !a.needs);
    expect(left.length).toBeGreaterThanOrEqual(3);
    for (const a of left) expect(a.blows.length).toBeGreaterThan(0);
  });
});

describe('잔광의 공격', () => {
  it.each(MOVES)('%s: 가만히 있으면 맞고, 타격마다 제때 피하면 하나도 맞지 않는다', (move) => {
    const gap = move === 'lance' || move === 'dive' ? 26 : 17;
    const lost = (g: ReturnType<typeof faceOff>): number => g.battle.hero.max - g.battle.hero.hp;
    const still = faceOff();
    still.send(move, gap);
    still.run(9, () => ({}), () => still.battle.foe.mode !== 'attack' && still.battle.rounds.live.length === 0);
    expect(lost(still)).toBeGreaterThan(0);

    const g = faceOff();
    g.send(move, gap);
    // 날아오는 것도 닿기 직전에 피한다
    const step = g.sidestep();
    g.run(9, () => (g.battle.alarm < 0.1 ? { dash: true, mx: 1 } : step()), () => g.battle.foe.mode !== 'attack' && g.battle.rounds.live.length === 0);
    expect(lost(g)).toBe(0);
    if (FOE.after.attacks[move]!.blows.length > 0) expect(g.count('evade')).toBeGreaterThan(0);
  });

  it.each(MOVES)('%s: 타격마다 닿기 0.3초보다 먼저 예고한다', (move) => {
    const { blows } = FOE.after.attacks[move]!;
    for (const b of blows) expect(b.hit[0] - b.tell).toBeGreaterThan(0.3);
  });

  it('높이 떠 있는 적에게도 칼을 들고 날아올라 벤다', () => {
    const g = faceOff();
    g.stand(20);
    g.foe.position.y = 26;
    g.run(1.2, (t) => ({ slash: t === 0 }), () => g.count('hit') > 0);
    expect([g.count('chase'), g.count('hit')]).toEqual([1, 1]);
    expect(g.hero.position.y).toBeGreaterThan(10);
  });

  it('모아 베기는 높이 떠 있는 적의 아래로 지나간다', () => {
    const g = faceOff();
    g.run(2, () => ({ charge: true }), () => g.battle.hero.ready);
    g.stand(20);
    g.foe.position.y = 34;
    g.run(0.6);
    expect([g.count('release'), g.count('graze'), g.count('hit')]).toEqual([1, 0, 0]);
  });
});

describe('흘려 피하기와 출력 해방', () => {
  it('흘린 뒤로는 균형이 깎이지 않고, 제때 한 번 피하면 풀린다', () => {
    const g = faceOff();
    const { foe, hero } = g.battle;
    const { poise } = foe;
    g.stand(17);
    g.run(12, (t) => {
      g.battle['foeCool'] = 99;
      hero.hp = hero.max;
      return { slash: Math.floor(t * 60) % 6 === 0 };
    }, () => g.count('hit') >= 4);
    expect(g.count('hit')).toBeGreaterThanOrEqual(4);
    expect(foe).toMatchObject({ reads: true, poise });

    g.run(4, () => ({}), () => foe.mode === 'stalk' && hero.mode === 'free');
    g.send('lance', 26);
    g.run(4, g.sidestep(), () => g.count('evade') > 0);
    expect(foe.reads).toBe(false);
  });

  it('헛친 내리찍기를 되받아쳐도 회피로 끊고 피할 수 있다', () => {
    const g = faceOff();
    g.stand(17);
    g.battle['begin'](2);
    g.run(0.2);
    expect(g.count('slip')).toBe(1);
    g.run(3, g.sidestep(), () => g.battle.foe.mode === 'stalk');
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

describe('빈틈과 몸', () => {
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
