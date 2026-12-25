// 뜯기. 무너진 상대의 어느 쪽에 서서 어떻게 가르느냐가 무엇을 얼마나 온전히 얻는지를 정한다.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { FOE, HURL_FROM } from '../src/game/foes';
import { Habits } from '../src/game/habits';
import { GRAFT } from '../src/game/drops';
import { SEAM } from '../src/game/seams';
import { Terrain } from '../src/game/terrain';
import { FIRST, FOES, type FoeKind, type Trait } from '../src/game/tune';
import type { FoeMove } from '../src/mech/foeMotions';
import { SLOTS, type TearSlot } from '../src/parts/catalog';
import { issued, outfit, shattered, tune } from '../src/parts/part';
import { plain } from '../src/parts/rigging';
import { made, mash, meet, TEARS, type Hunt } from './hunting';
import { make } from './ring';

/** 서는 쪽과, 처음에 그쪽에서 갈리는 자리. */
const SIDES = [[0, 'legs'], [90, 'arms'], [-90, 'shoulders'], [180, 'back']] as const;
const EACH = FOES.flatMap((kind) => SIDES.map(([way, slot]) => [kind, way, slot] as const));
/** 이번 무너짐에서 하나가 뜯길 때까지 칼만 누른다. */
const chop = (g: Hunt): void => {
  const from = g.count('tear');
  g.run(2, mash, () => g.count('tear') > from);
};
const sites = (g: Hunt): string[] => g.of('tear').map((e) => e.site);

describe('가르는 법', () => {
  it.each(EACH)('%s: %d도 쪽에서 모아치면 %s 자리가 온전히 뜯긴다', (kind, way, slot) => {
    const g = meet({ kind });
    g.fell(way);
    g.flash();
    expect(g.of('tear')).toMatchObject([{ site: slot, clean: true }]);
    // 상대가 입고 있던 바로 그것이 떨어진다
    expect(g.of('tear')[0]!.part).toEqual(g.battle.rig[slot]);
    expect([...g.battle.lost]).toEqual([slot]);
  });

  it.each(EACH)('%s: %d도 쪽에서 두 번 잇달아 치면 %s 자리가 한 등급 낮게 깨져 뜯긴다', (kind, way, slot) => {
    const g = meet({ kind });
    g.fell(way);
    chop(g);
    expect([g.count('hit'), g.count('crack')]).toEqual([2, 1]);
    expect(g.of('tear')).toMatchObject([{ site: slot, clean: false, part: shattered(g.battle.rig[slot]) }]);
    expect(g.of('tear')[0]!.part.grade).toBe('tuned');
  });

  it('스스로 울려 무너뜨린 상대를 그대로 몰아쳐도 정면의 다리가 뜯긴다', () => {
    const g = meet();
    g.run(20, mash, () => g.count('tear') > 0);
    // 무너뜨린 다음 칼이 내리찍기면 금이 갈 새 없이 한 번에 갈라진다
    const order = g.events.map((e) => e.type).filter((t) => t === 'stagger' || t === 'tear');
    expect(order).toEqual(['stagger', 'tear']);
    expect(sites(g)).toEqual(['legs']);
  });

  it('깨뜨리면 상대도 최대 내구의 일부를 더 잃고, 온전히 뜯으면 그러지 않는다', () => {
    const lost = (how: (g: Hunt) => void): number => {
      const g = meet();
      g.fell();
      how(g);
      return g.battle.foe.max - g.battle.foe.hp;
    };
    // 무너진 상대는 무엇에 맞아도 1.55배 아프다
    expect(lost(chop)).toBeCloseTo((58 + 72) * 1.55 + FOE.mute.hull * SEAM.smash, 6);
    expect(lost((g) => g.flash())).toBeCloseTo(250 * 1.55, 6);
  });

  it('부품이 아무리 세져도 두 번 쳐야 하고, 한 번에 갈리지 않는다', () => {
    const strong = { attack: 6, crush: 6, drive: 6, traits: new Set<Trait>(['ram', 'wake', 'quake', 'echo']) };
    for (const over of [{}, strong]) for (const dash of [false, true]) {
      const g = meet({ over, threat: { hull: 60 } });
      g.fell();
      if (dash) g.run(0.05, () => ({ dash: true, mz: -1 }));
      chop(g);
      expect(g.count('hit')).toBe(2);
    }
  });

  it('걷어차기도 가르지만, 포와 구체로는 금도 가지 않는다', () => {
    const kick = meet();
    kick.fell(0, 30);
    kick.run(1.5, () => ({ assault: true }), () => kick.count('kick') > 0);
    expect(kick.of('crack')).toMatchObject([{ slot: 'legs' }]);
    const g = meet({ gap: 30 });
    for (let i = 0; i < 4; i++) {
      g.fell(0, 30);
      g.run(1.4, (t) => ({ fire: true, pod: t === 0, cannon: t === 0 }));
    }
    expect(g.of('bite').filter((e) => e.who === 'foe').length).toBeGreaterThan(40);
    expect(g.of('shot').map((e) => e.mount)).toEqual(expect.arrayContaining(['gun', 'pod', 'cannon']));
    expect([g.count('crack'), g.count('tear')]).toEqual([0, 0]);
  });
});

describe('무너짐 하나에 하나', () => {
  it.each(['모아치기로', '연격으로'])('%s 뜯은 다음에는 남은 동안 아무리 쳐도 더 뜯기지 않는다', (how) => {
    const g = meet({ kind: 'after', threat: { hull: 20, damage: 0.01 } });
    g.fell(90);
    if (how === '연격으로') chop(g);
    else g.flash();
    const from = g.count('hit');
    // 오래 굳혀 두고 넉넉히 친다
    g.run(5, (t) => {
      if (g.battle.foe.mode === 'stagger') g.battle['foeT'] = Math.min(g.battle['foeT'], 1);
      return mash(t);
    });
    expect(g.count('hit')).toBeGreaterThan(from + 3);
    expect(sites(g)).toEqual(['arms']);
    expect(g.battle.seam).toMatchObject({ slot: null, lit: false });
    // 다시 무너뜨리면 또 하나를 뜯는다
    g.recover();
    g.fell(-90);
    g.flash();
    expect(sites(g)).toEqual(['arms', 'shoulders']);
  });

  it('여섯 자리를 차례로 뜯으면 저마다 한 번씩 떨어지고, 그 뒤에는 빛나는 것이 없다', () => {
    for (const kind of FOES) {
      const g = meet({ kind, threat: { hull: 50, damage: 0.01 } });
      for (const way of [180, 180, 0, 90, -90, 0]) {
        g.fell(way);
        g.flash();
        g.recover();
      }
      expect(sites(g).sort()).toEqual([...TEARS].sort());
      for (const e of g.of('tear')) expect(e.part).toEqual(g.battle.rig[e.site as TearSlot]);
      g.events.length = 0;
      g.fell(0);
      g.run(1, mash);
      expect(g.count('hit')).toBeGreaterThan(1);
      expect([g.count('crack'), g.count('tear'), g.battle.seam.slot]).toEqual([0, 0, null]);
    }
  });
});

describe('덜 간 금', () => {
  it('다음 무너짐까지 남아, 한 번만 더 가르면 뜯긴다', () => {
    const g = meet({ gap: 11 });
    g.fell();
    g.run(1, mash, () => g.count('hit') > 0);
    g.recover();
    expect(g.battle.cracks.legs).toBeCloseTo(58 / SEAM.need, 9);
    g.fell(0, 30);
    g.run(1.5, () => ({ assault: true }), () => g.count('kick') > 0);
    expect(g.of('tear')).toMatchObject([{ site: 'legs', clean: false }]);
  });

  it('무너질 때마다 첫 칼 하나씩만 넣어도 두 번째 무너짐에서 뜯긴다', () => {
    const g = meet();
    for (let i = 1; i <= 2; i++) {
      g.fell();
      g.run(1, mash, () => g.count('hit') >= i);
      g.recover();
    }
    expect(g.of('hit').map((e) => e.move)).toEqual(['rise', 'rise']);
    expect(g.of('tear')).toMatchObject([{ site: 'legs', clean: false }]);
  });

  it('다른 자리의 금과 섞이지 않는다', () => {
    const g = meet();
    for (const way of [0, 90, -90, 180]) {
      g.fell(way);
      const from = g.count('hit');
      g.run(1, mash, () => g.count('hit') > from);
      g.recover();
    }
    expect(g.count('tear')).toBe(0);
    expect(g.of('crack').map((e) => e.slot)).toEqual(['legs', 'arms', 'shoulders', 'back']);
  });

  it('다시 싸우면 지워진다', () => {
    const g = meet();
    g.fell();
    g.run(1, mash, () => g.count('hit') > 0);
    g.fell(180);
    g.flash();
    g.battle.reset();
    expect(Object.values(g.battle.cracks)).toEqual(Array(TEARS.length).fill(0));
    expect([g.battle.lost.size, g.battle.drops.list.length]).toEqual([0, 0]);
  });
});

describe('빛나는 이음매', () => {
  it('칼을 시작한 뒤에 다른 쪽으로 밀려나도 고른 자리가 갈리고, 칼을 멈추면 풀린다', () => {
    const g = meet();
    g.fell(90);
    g.run(0.3, (t) => ({ slash: t === 0 }), () => g.battle.hero.mode === 'attack');
    g.post(0);
    g.run(0.6, () => ({}), () => g.count('hit') > 0);
    expect(g.of('crack').map((e) => e.slot)).toEqual(['arms']);
    expect(g.battle.seam).toMatchObject({ slot: 'arms', held: true });
    g.run(1.4, () => ({}), () => g.battle.seam.slot !== 'arms');
    expect(g.battle.seam).toMatchObject({ slot: 'legs', lit: true, held: false });
  });

  it('무너지기 전에 지금 선 쪽이 먼저 어렴풋이 비치지만, 아직 갈리지는 않는다', () => {
    for (const [way, slot] of SIDES) {
      const g = meet();
      g.post(way);
      g.run(1 / 60);
      expect(g.battle.seam.slot).toBeNull();
      g.battle.foe.poise = g.battle.foe.guard * 0.3;
      g.run(1 / 60);
      expect(g.battle.seam).toMatchObject({ slot, lit: false });
      g.run(1, (t) => ({ slash: t === 0 }), () => g.count('hit') > 0);
      expect([g.battle.foe.mode, g.count('hit'), g.count('crack')]).toEqual(['stalk', 1, 0]);
    }
  });

  it('너무 멀면 빛나지 않는다', () => {
    const g = meet();
    g.fell(0, SEAM.reach + 6);
    expect(g.battle.seam.slot).toBeNull();
    g.post(0, SEAM.reach - 6);
    g.run(1 / 60);
    expect(g.battle.seam).toMatchObject({ slot: 'legs', lit: true });
  });

  it('빛나는 만큼 멀리서도 모아치기로 가른다', () => {
    const g = meet();
    g.fell(0, SEAM.reach - 4);
    g.flash();
    expect(g.of('tear')).toMatchObject([{ site: 'legs', clean: true }]);
  });

  it('빛나는 쪽은 그 부품이 실제로 달린 쪽이다', () => {
    for (const kind of FOES) {
      const g = meet({ kind });
      g.fell();
      const from = (bone: 'foreL' | 'pauldronR'): number => {
        const p = g.foe.rig.joint(bone).p.clone().applyAxisAngle(new Vector3(0, 1, 0), g.foe.yaw).setY(0);
        return (Math.atan2(p.x, p.z) - g.foe.yaw) * (180 / Math.PI);
      };
      for (const [bone, slot] of [['foreL', 'arms'], ['pauldronR', 'shoulders']] as const) {
        g.post(Math.sign(Math.sin((from(bone) * Math.PI) / 180)) * 90);
        g.run(1 / 60);
        expect(g.battle.seam.slot).toBe(slot);
      }
    }
  });
});

describe('공격하던 상대', () => {
  it('모아치기로 끊으면 무너지기만 하고, 이어서 베어야 뜯긴다', () => {
    for (const kind of FOES) {
      const g = meet({ kind, threat: { hull: 10, damage: 0.01 } });
      g.stand(24);
      g.run(1.2, () => ({ charge: true }), () => g.battle.hero.ready);
      // 스치고 나서 터질 때까지의 0.44초 동안에도 공격이 이어진다
      g.send(kind === 'mute' ? 'swarm' : 'storm', 24);
      g.run(1.2, () => ({}), () => g.count('hit') > 0);
      expect([g.count('hit'), g.count('stagger'), g.count('tear')]).toEqual([1, 1, 0]);
      expect(g.battle.lost.size).toBe(0);
      g.post(90);
      chop(g);
      expect(g.of('tear')).toMatchObject([{ site: 'arms', clean: false }]);
    }
  });

  it('한 번 끊긴 뒤에는 균형이 바닥나 무너질 때까지 또 끊기지 않는다', () => {
    for (const kind of FOES) {
      const g = meet({ kind, threat: { hull: 100, guard: 100, damage: 0.01 } });
      /** 상대가 공격하는 도중에 모아치기를 넣고, 그것으로 무너졌는지 본다. */
      const cut = (): boolean => {
        g.stand(24);
        g.run(1.2, () => ({ charge: true }), () => g.battle.hero.ready);
        const [hits, falls] = [g.count('hit'), g.count('stagger')];
        g.send(kind === 'mute' ? 'swarm' : 'storm', 24);
        g.run(1.2, () => ({}), () => g.count('hit') > hits);
        expect(g.count('hit')).toBe(hits + 1);
        const fell = g.count('stagger') > falls;
        g.recover();
        return fell;
      };
      expect([cut(), cut(), cut()]).toEqual([true, false, false]);
      g.fell();
      g.recover();
      expect(cut()).toBe(true);
    }
  });

  it('승부수를 읽혀 넘어진 상대도 균형이 바닥날 때까지 끊기지 않는다', () => {
    for (const kind of FOES) {
      const g = meet({ kind, threat: { hull: 100, guard: 100, damage: 0.01 } });
      g.battle['topple'](true);
      g.recover();
      g.stand(24);
      g.run(1.2, () => ({ charge: true }), () => g.battle.hero.ready);
      g.send(kind === 'mute' ? 'swarm' : 'storm', 24);
      g.run(1.2, () => ({}), () => g.count('hit') > 0);
      expect([g.count('hit'), g.count('stagger')], kind).toEqual([1, 1]);
    }
  });
});

describe('뜯길수록', () => {
  it('더 버텨서, 다음에 무너뜨리는 데 힘이 더 든다', () => {
    for (const kind of FOES) {
      const guard = (...lost: readonly TearSlot[]): number => {
        const g = meet({ kind });
        g.strip(...lost);
        g.fell();
        g.recover();
        return g.battle.foe.guard;
      };
      const whole = guard();
      expect(guard('legs') / whole).toBeCloseTo(1 + SEAM.brace, 6);
      expect(guard('legs', 'arms', 'back') / whole).toBeCloseTo(1 + SEAM.brace * 3, 6);
    }
  });

  it('그 자리를 뜯긴 무너짐에서 일어서자마자 더 버틴다', () => {
    for (const kind of FOES) {
      const guard = (tear: boolean): readonly number[] => {
        const g = meet({ kind });
        g.fell();
        if (tear) chop(g);
        g.recover();
        return [g.battle.lost.size, g.battle.foe.guard, g.battle.foe.poise];
      };
      const [, whole] = guard(false);
      const [lost, less, poise] = guard(true);
      expect(lost).toBe(1);
      expect(less! / whole!).toBeCloseTo(1 + SEAM.brace, 6);
      expect(poise).toBeCloseTo(less!, 6);
    }
  });
});

describe('뜯긴 상대가 잃는 것', () => {
  /** docs/hunt.md의 표. */
  const LOST: Readonly<Record<FoeKind, Readonly<Record<TearSlot, readonly FoeMove[]>>>> = {
    mute: { arms: [], shoulders: ['slam', 'heave'], back: ['swarm'], jets: ['leap'], legs: ['rush', 'stomp'], core: ['hush'] },
    after: { arms: [], shoulders: [], back: ['crescent'], jets: ['dive'], legs: ['riposte'], core: ['storm'] },
  };

  it.each(FOES.flatMap((kind) => TEARS.map((slot) => [kind, slot] as const)))('%s의 %s 자리', (kind, slot) => {
    const g = meet({ kind });
    const moves = Object.keys(FOE[kind].attacks) as FoeMove[];
    expect(moves.filter((m) => !g.battle['armed'](m))).toEqual([]);
    g.strip(slot);
    expect(moves.filter((m) => !g.battle['armed'](m))).toEqual(LOST[kind][slot]);
  });

  it('다 뜯겨도 끝까지 남는 공격이 있다', () => {
    const left = (kind: FoeKind): string[] => {
      const g = meet({ kind });
      g.strip(...TEARS);
      return Object.keys(FOE[kind].attacks).filter((m) => g.battle['armed'](m as FoeMove)).sort();
    };
    expect(left('mute')).toEqual(['backhand', 'flail', 'hurl', 'sweep', 'verdict']);
    expect(left('after')).toEqual(['feint', 'lance', 'needle', 'requiem', 'spin', 'twin', 'wheel']);
  });

  it('묵언은 셋을 뜯겨 맨몸이 되거나 등과 추진기를 모두 잃어야 황동을 집어 던진다', () => {
    const throws = (...slots: TearSlot[]): boolean => {
      const g = meet({ over: { hull: 1e6 } });
      g.strip(...slots);
      const picked = [12, 40, 90].flatMap((distance) => [0, 20].flatMap((above) => Array.from({ length: 40 }, (_, i) => FOE.mute.choose({
        distance, above, facing: true, lost: false, last: null, raged: false, since: 0, random: () => i / 40, armed: (m) => g.battle['armed'](m), torn: g.battle.lost.size, waited: 0, walled: false, open: () => true, loft: () => true, held: false, flank: 0, habits: new Habits(),
      }))));
      return picked.includes('hurl');
    };
    expect([throws(), throws('arms'), throws('back'), throws('jets'), throws('arms', 'legs')]).toEqual([false, false, false, false, false]);
    expect([throws('back', 'jets'), throws('arms', 'legs', 'shoulders'), throws(...TEARS)]).toEqual([true, true, true]);
    // 던진 것은 실제로 날아와 맞는다
    const g = meet({ gap: 40, over: { hull: 1e6 } });
    g.strip('arms', 'legs', 'shoulders');
    g.send('hurl', 40);
    g.run(5, () => ({}), () => g.battle.foe.mode === 'stalk' && g.battle.rounds.live.length === 0);
    expect(g.of('shot').filter((e) => e.who === 'foe').length).toBeGreaterThan(0);
    expect(g.battle.hero.hp).toBeLessThan(g.battle.hero.max);
  });

  it('묵언은 던질 길이 벽에 가리면 먼저 다가오고, 그래도 가려 있으면 던진다', () => {
    const picks = (open: boolean, waited: number, above = 0, loft = true): number => Array.from({ length: 40 }, (_, i) => FOE.mute.choose({
      distance: 22, above, facing: true, lost: false, last: 'hurl', raged: false, since: 0, random: () => i / 40, armed: (m) => m === 'hurl' || m === 'sweep', torn: 3, waited, walled: false, open: () => open, loft: () => loft, held: false, flank: 0, habits: new Habits(),
    })).filter((m) => m === 'hurl').length;
    expect([picks(true, 0), picks(false, 0), picks(false, 3)]).toEqual([40, 0, 40]);
    // 지붕 위의 여명에게는 다가갈수록 더 가린다. 바로 하늘로 넘겨 던진다
    expect(picks(false, 0, 20)).toBe(40);
    // 벽 밑이나 다리 밑이라 넘길 길도 없으면 물러날 틈을 두고, 그래도 없으면 던진다
    expect([picks(false, 0, 20, false), picks(false, 3, 20, false)]).toEqual([0, 40]);
  });

  it('길이 트였는지 보는 자리는 황동이 정말로 떠나는 자리다', () => {
    const g = meet({ gap: 40, over: { hull: 1e6 } });
    g.strip('arms', 'legs', 'shoulders');
    g.send('hurl', 40);
    const from: number[] = [];
    g.run(3, () => ({}), () => {
      const e = g.of('shot').filter((s) => s.kind === 'scrap')[from.length];
      if (e) {
        const [dx, dz] = [e.at.x - g.foe.position.x, e.at.z - g.foe.position.z];
        const [s, c] = [Math.sin(g.foe.yaw), Math.cos(g.foe.yaw)];
        from.push(Math.hypot(dx * c - dz * s - HURL_FROM[0], e.at.y - g.foe.position.y - HURL_FROM[1], dx * s + dz * c - HURL_FROM[2]));
      }
      return false;
    });
    expect(from.length).toBeGreaterThan(0);
    expect(Math.max(...from)).toBeLessThan(2.5);
  });

  /** 가만히 서서 3초 동안 맞서며 상대가 움직이며 쏘는 것의 종류를 모은다. */
  const fired = (kind: FoeKind, raged: boolean, ...slots: TearSlot[]): string[] => {
    const g = meet({ kind, gap: 40, over: { hull: 1e6 } });
    g.strip(...slots);
    g.battle.foe.raged = raged;
    g.battle['sideCool'].fill(0);
    g.run(3);
    return [...new Set(g.of('shot').filter((e) => e.who === 'foe').map((e) => e.kind))].sort();
  };

  it('팔을 뜯기면 왼팔의 포가, 등이나 어깨를 뜯기면 거기 실린 포가 멎는다', () => {
    expect(fired('mute', true)).toEqual(['shell', 'slug']);
    expect(fired('mute', true, 'arms')).toEqual(['shell']);
    expect(fired('mute', true, 'back')).toEqual(['slug']);
    expect(fired('after', false)).toEqual(['bolt', 'missile']);
    expect(fired('after', false, 'arms')).toEqual(['missile']);
    expect(fired('after', false, 'shoulders')).toEqual(['bolt']);
  });

  it('추진기를 뜯긴 잔광은 떠오르지 못하고, 묵언은 미끄러져 오지 못한다', () => {
    const high = (...slots: TearSlot[]): number => {
      const g = meet({ kind: 'after', gap: 40 });
      g.strip(...slots);
      let top = 0;
      g.run(4, () => {
        g.hero.position.y = 30;
        g.hero.velocity.y = 0;
        top = Math.max(top, g.foe.position.y);
        return {};
      });
      return top;
    };
    expect(high()).toBeGreaterThan(20);
    expect(high('jets')).toBeLessThan(1);
    const fast = (...slots: TearSlot[]): number => {
      const g = meet({ gap: 90 });
      g.strip(...slots);
      let top = 0;
      g.run(1.2, () => {
        top = Math.max(top, Math.hypot(g.foe.velocity.x, g.foe.velocity.z));
        return {};
      });
      return top;
    };
    expect(fast('jets')).toBeLessThan(fast() * 0.7);
  });

  it('다리를 뜯긴 잔광은 칼을 흘려 피하지 못한다', () => {
    const slips = (...slots: TearSlot[]): number => {
      const g = meet({ kind: 'after' });
      g.strip(...slots);
      g.run(0.5, (t) => ({ slash: t === 0 }));
      return g.count('slip');
    };
    expect([slips(), slips('legs')]).toEqual([1, 0]);
  });

  it('잔광의 왼팔은 단 것의 계열대로 쏜다', () => {
    const g = meet({ kind: 'after', gap: 40, rig: { ...meet({ kind: 'after' }).battle.rig, arms: made('arms', 'dawn', 'proto') } });
    g.battle['sideCool'][0] = 0;
    g.run(1.5);
    expect(new Set(g.of('shot').filter((e) => e.who === 'foe').map((e) => e.kind))).toEqual(new Set(['slug']));
  });
});

describe('등과 추진기를 뜯긴 묵언', () => {
  it('멀리서 쏘기만 하는 상대에게도 황동만 쳐 날리지 않고 다가와 덮친다', () => {
    const g = meet({ gap: 110 });
    const { battle, hero, foe } = g;
    g.strip('back', 'jets');
    Object.assign(battle.hero, { hp: 1e9, max: 1e9 });
    battle['foeCool'] = 0;
    const moves: string[] = [];
    let was = '';
    let near = 0;
    g.run(40, (t) => {
      const [dx, dz] = [foe.position.x - hero.position.x, foe.position.z - hero.position.z];
      const d = Math.hypot(dx, dz) || 1;
      const now = battle.foe.mode === 'attack' ? battle.foe.move! : '';
      if (now && now !== was) moves.push(now);
      was = now;
      if (d < 62) near++;
      // 옆으로 돌면서 110m를 지키려 한다
      const side = Math.sin(t * 0.9) > 0 ? 1 : -1;
      const back = (d - 110) / 15;
      return { mx: (side * dz + back * dx) / d, mz: (-side * dx + back * dz) / d };
    });
    expect(near).toBeGreaterThan(60);
    expect(moves.filter((m) => m !== 'hurl').length).toBeGreaterThanOrEqual(3);
  });

  /** 여명을 move대로 움직이며 seconds초를 보낸다. 큰 공격 사이의 가장 긴 틈과, 가장 가까이 온 거리를 돌려준다. */
  const watch = (g: Hunt, seconds: number, move: (dx: number, dz: number) => { mx?: number; mz?: number }): { gap: number; near: number } => {
    const { battle, hero, foe } = g;
    let [gap, since, near] = [0, 0, Infinity];
    Object.assign(battle.hero, { hp: 1e9, max: 1e9 });
    battle['foeCool'] = 0;
    g.run(seconds, (t) => {
      const [dx, dz] = [foe.position.x - hero.position.x, foe.position.z - hero.position.z];
      const d = Math.hypot(dx, dz) || 1;
      if (battle.foe.mode === 'attack') since = t;
      gap = Math.max(gap, t - since);
      near = Math.min(near, d);
      return move(dx / d, dz / d);
    });
    return { gap, near };
  };

  it.each([[['back', 'jets']], [['back', 'jets', 'arms']]] as const)('달아나며 쏘아도 6초 안에 다시 덤빈다: %s', (slots) => {
    for (const seed of [1, 2, 3]) {
      const g = meet({ gap: 60, seed });
      g.strip(...slots);
      // 곧장 물러나다 벽에 닿으면 옆으로 흐른다
      expect(watch(g, 45, (dx, dz) => ({ mx: -dx + dz * 0.5, mz: -dz - dx * 0.5 })).gap, `씨앗 ${seed}`).toBeLessThan(6);
    }
  });

  it.each([[['back', 'jets', 'legs'], 0], [['back', 'jets'], 20]] as const)('황동밖에 칠 것이 없어도 한자리에 서서 되풀이하지 않고 다가온다: %s 높이 %d', (slots, up) => {
    const g = meet({ gap: 56 });
    g.strip(...slots);
    const { hero } = g;
    const stand = hero.position.clone().setY(up);
    const { near } = watch(g, 40, () => {
      hero.position.copy(stand);
      hero.velocity.set(0, 0, 0);
      return {};
    });
    expect(near).toBeLessThan(32);
  });
});

describe('쓰러뜨리면', () => {
  /** 마지막 숨까지 몰아 무너뜨리고 마지막 일격을 넣는다. */
  const finish = (how: 'flash' | 'slash' | 'fire'): Hunt => {
    const g = meet();
    g.gasp();
    g.fell();
    g.battle.foe.hp = 5;
    if (how === 'flash') g.flash();
    else g.run(3, (t) => (how === 'fire' ? { fire: true } : mash(t)), () => g.battle.foe.hp <= 0);
    expect(g.battle.foe.mode).toBe('fall');
    return g;
  };

  it.each([['flash', true], ['slash', false], ['fire', false]] as const)('마지막이 %s면 쥐고 있던 무기가 온전한지(%s)가 정해지고, 미리 알려 준 것과 같은 것이 떨어진다', (how, clean) => {
    const g = finish(how);
    const { prize, rig } = g.battle;
    expect(prize).toEqual(clean ? rig.blade : shattered(rig.blade));
    expect(g.count('tear')).toBe(0);
    g.run(5, () => ({}), () => g.battle.foe.mode === 'gone');
    expect(g.of('tear')).toMatchObject([{ site: 'blade', clean }]);
    expect(g.of('tear')[0]!.part).toEqual(prize);
    expect(g.battle.drops.list.map((d) => d.part)).toEqual([prize]);
    expect(g.battle.drops.list[0]!.owner).toBe(g.battle.kind);
    // 한 번 떨어진 것은 다시 떨어지지 않는다
    g.run(3);
    expect(g.count('tear')).toBe(1);
  });

  it('마지막 숨이 무너지면 이음매가 빛나지 않는다. 뜯을 때가 아니라 끝낼 때다', () => {
    const g = meet();
    g.gasp();
    g.fell(90);
    expect(g.battle.seam).toMatchObject({ slot: null, lit: false });
  });
});

it('깨뜨리는 힘에 내구가 바닥나도 가른 것은 떨어지고, 상대는 한 번 더 일어선다', () => {
  const g = meet();
  g.fell();
  g.run(1, mash, () => g.count('hit') > 0);
  // 칼만으로는 남고, 최대 내구의 3%까지 더해야 바닥나는 만큼 남긴다
  g.battle.foe.hp = 72 * 1.55 + g.battle.foe.max * 0.02;
  chop(g);
  expect(sites(g)).toEqual(['legs']);
  expect([g.battle.foe.last, g.count('defy'), g.count('fall')]).toEqual([true, 1, 0]);
});

describe('떨어지는 자리', () => {
  it('내 쪽으로 날아와 한 걸음이면 손이 닿는 곳에 떨어지고, 떨어졌다고 알린다', () => {
    for (const kind of FOES) for (const [way] of SIDES) for (const how of ['flash', 'chop'] as const) {
      const g = meet({ kind });
      g.fell(way);
      if (how === 'flash') g.flash();
      else chop(g);
      const [drop] = g.battle.drops.list;
      g.run(3, () => ({}), () => g.count('settle') > 0);
      expect(g.of('settle')).toMatchObject([{ id: drop!.part.id }]);
      expect(drop!.at.y).toBe(0);
      const away = drop!.at.distanceTo(g.hero.position);
      expect(away).toBeLessThan(GRAFT.reach + 5);
      expect(away).toBeLessThan(drop!.at.distanceTo(g.foe.position));
    }
  });

  it('벽이 막으면 벽 너머가 아니라 발밑에 떨어진다', () => {
    const g = meet();
    g.battle.enter(new Terrain({ blocks: [{ x: 0, z: 0, w: 60, d: 2, yaw: 0, low: 0, top: 40 }], gates: [], rooms: [{ after: 0, how: 'disc', x: 0, z: 0, r: 200 }] }));
    g.hero.position.set(0, 0, -6);
    g.foe.position.set(0, 0, 40);
    g.battle['tear']('legs', true, g.foe.position.clone().setY(10), g.foe.position.clone().normalize());
    g.run(3, () => ({}), () => g.count('settle') > 0);
    const [drop] = g.battle.drops.list;
    expect(drop!.at.distanceTo(g.hero.position)).toBeLessThan(1);
  });
});

describe('문지기 거상의 짐', () => {
  /** 상대가 오기 전의 전장에서 짐을 진 문지기 거상과 마주 선다. */
  const laden = () => {
    const cargo = made('jets', 'dawn', 'custom', 1, 200);
    const g = make();
    const worn = outfit(issued);
    g.battle.fit(tune(worn), FIRST, { worn, rig: plain('mute'), cargo });
    g.battle.reset();
    const beast = g.battle.troops.deploy('bastion', 0, -16, Math.PI);
    g.run(1.2);
    beast.cools.fill(1e6);
    const tumble = (): void => void g.battle.troops.wound(beast, { damage: 0, impact: 1e4, at: beast.at.clone(), dir: new Vector3(0, 0, 1), clean: false, open: 1 });
    const torn = () => g.events.filter((e) => e.type === 'tear');
    return { ...g, beast, cargo, tumble, torn };
  };

  it('무너졌을 때 모아치면 온전히 떨어지고, 한 번뿐이다', () => {
    const g = laden();
    g.tumble();
    g.run(1.2, () => ({ charge: true }), () => g.battle.hero.ready);
    g.run(1.2, () => ({}), () => g.count('hit') > 0);
    expect(g.torn()).toMatchObject([{ site: 'cargo', clean: true, part: g.cargo }]);
    g.tumble();
    g.run(3, mash);
    expect(g.count('hit')).toBeGreaterThan(2);
    expect(g.torn()).toHaveLength(1);
    // 상대의 이음매와는 상관이 없다
    expect([g.battle.lost.size, g.battle.cargo]).toEqual([0, null]);
  });

  it('무너졌을 때 두 번 잇달아 치면 깨져 떨어진다', () => {
    const g = laden();
    g.tumble();
    g.run(2, mash, () => g.torn().length > 0);
    expect(g.count('hit')).toBe(2);
    expect(g.torn()).toMatchObject([{ site: 'cargo', clean: false, part: shattered(g.cargo) }]);
  });

  it('무너뜨리지 않고 쳐서는 떨어지지 않다가, 부서질 때 떨어진다', () => {
    for (const how of ['slash', 'flash'] as const) {
      const g = laden();
      g.beast.poise = 1e6;
      g.run(4, mash, () => g.count('hit') >= 3);
      expect([g.count('hit'), g.torn().length]).toEqual([3, 0]);
      g.run(1);
      g.beast.hp = 1;
      g.run(3, (t) => (how === 'slash' ? mash(t) : { charge: !g.battle.hero.ready }), () => g.count('wreck') > 0);
      expect(g.torn()).toMatchObject([{ site: 'cargo', clean: how === 'flash' }]);
    }
  });

  it('모아치기로 가른 뒤 그것이 터지기 전에 총알이 부숴도 온전히 떨어진다', () => {
    const g = laden();
    g.tumble();
    g.run(1.2, () => ({ charge: true }), () => g.battle.hero.ready);
    g.run(1.2, () => ({}), () => g.count('graze') > 0);
    expect(g.torn()).toHaveLength(0);
    g.battle.troops.wound(g.beast, { damage: 1e6, impact: 0, at: g.beast.at.clone(), dir: new Vector3(0, 0, 1), clean: false, open: 1 });
    expect(g.count('wreck')).toBe(1);
    expect(g.torn()).toMatchObject([{ site: 'cargo', clean: true, part: g.cargo }]);
    // 부서진 것을 겨누던 소리와 그림은 더 기다리지 않는다
    expect(g.battle.omen).toBeNull();
  });
});

describe('시운전', () => {
  it('상대는 덤비지 않고 쓰러지지 않으며, 뜯긴 자리는 다시 붙어 또 뜯을 수 있다', () => {
    const g = meet({ drill: true, threat: { hull: 0.01 } });
    g.battle['foeCool'] = 0;
    g.run(8);
    expect([g.battle.foe.mode, g.battle.hero.hp]).toEqual(['stalk', g.battle.hero.max]);
    for (let i = 0; i < 2; i++) {
      g.fell(90);
      if (i === 0) g.flash();
      else chop(g);
      expect([...g.battle.lost]).toEqual(['arms']);
      expect(g.battle.foe.hp).toBeGreaterThan(0);
      g.run(9, () => ({}), () => g.battle.lost.size === 0);
      // 다시 붙으면 땅에 있던 것도 사라진다
      expect([g.battle.lost.size, g.battle.drops.list.length, g.battle.foe.hp]).toEqual([0, 0, g.battle.foe.max]);
    }
    expect(sites(g)).toEqual(['arms', 'arms']);
    expect(g.count('regrow')).toBe(2);
  });

  it('뜯겼던 자리가 다시 붙은 상대는 처음부터 멀쩡했던 상대만큼만 버틴다', () => {
    const firm = (tears: boolean): number => {
      const g = meet({ drill: true });
      g.fell(90);
      if (tears) g.flash();
      g.run(12, () => ({}), () => g.battle.foe.mode === 'stalk' && g.battle.lost.size === 0 && g.count('regrow') === Number(tears));
      expect(g.count('regrow')).toBe(Number(tears));
      return g.battle.foe.guard;
    };
    expect(firm(true)).toBeCloseTo(firm(false), 6);
  });
});

describe('화면 빠르기', () => {
  it('같은 손이면 1초에 몇 번을 그려도 같은 자리가 같은 등급으로 뜯긴다', () => {
    for (const kind of FOES) for (const [way] of SIDES) {
      const got = [30, 60, 144].map((fps) => {
        const g = meet({ kind });
        g.fell(way);
        g.run(1.6, (t) => ({ charge: t < 0.9 }), () => false, fps);
        g.recover();
        g.fell(way === 180 ? 90 : 180);
        let held = 0;
        g.run(1.5, () => ({ slash: held++ % Math.round(fps / 8) === 0 }), () => false, fps);
        return g.of('tear').map((e) => [e.site, e.clean, e.part.grade]);
      });
      expect(got[0]).toHaveLength(2);
      expect(got[1]).toEqual(got[0]);
      expect(got[2]).toEqual(got[0]);
    }
  });
});

it('자리의 이름은 부품을 다는 일곱 자리에서 무기만 뺀 것이다', () => {
  expect([...TEARS, 'blade'].sort()).toEqual([...SLOTS].sort());
});
