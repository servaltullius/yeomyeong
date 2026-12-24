// 손으로 누르는 그대로를 넣어 보는 시험. 칼을 누르면 slash와 charge가, Shift를 누르면 dash와 assault가 함께 들어온다.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import type { Intent } from '../src/game/battle';
import { FOE } from '../src/game/foes';
import { Habits } from '../src/game/habits';
import { DEEP, deep } from '../src/game/tally';
import { FIRST, PLAIN, type FoeKind } from '../src/game/tune';
import type { FoeMove } from '../src/mech/foeMotions';
import { make, type Ring } from './ring';

const RATES = [30, 60, 120, 144, 240];

type Key = 'fire' | 'blade' | 'pod' | 'cannon' | 'shift' | 'space';
/** 단추마다 누르고 있는 때(초). until이 from과 같으면 한 화면만 누른다. */
type Plan = Partial<Record<Key, readonly [from: number, until: number]>>;

/** 계획대로 누르는 손. */
function hands(plan: Plan): (t: number) => Partial<Intent> {
  const was = new Set<Key>();
  return (t) => {
    const down = (key: Key): boolean => {
      const span = plan[key];
      return span !== undefined && t >= span[0] - 1e-9 && (t <= span[1] + 1e-9 || !was.has(key));
    };
    const edge = (key: Key): boolean => {
      const on = down(key);
      const fresh = on && !was.has(key);
      if (on) was.add(key);
      return fresh;
    };
    const held = { fire: down('fire'), charge: down('blade'), assault: down('shift'), rise: down('space') };
    edge('fire');
    edge('space');
    return { ...held, slash: edge('blade'), dash: edge('shift'), pod: edge('pod'), cannon: edge('cannon') };
  };
}

function calm(gap = 30, kind: FoeKind = 'mute', seed = 1): Ring {
  const g = make(seed, undefined, kind);
  g.battle.engage();
  g.run(6, () => ({}), () => g.battle.foe.mode === 'stalk');
  g.hush();
  g.stand(gap);
  return g;
}
const shots = (g: Ring, mount: string): number => g.events.filter((e) => e.type === 'shot' && e.who === 'hero' && e.mount === mount).length;
/** 서 있다가 적의 타격이 left초 남았을 때부터 plan대로 누른다. */
function answer(g: Ring, left: number, plan: Plan, seconds: number, fps = 60): void {
  g.run(4, () => ({}), () => (g.battle.incoming?.left ?? 9) <= left, fps);
  g.run(seconds, hands(plan), () => false, fps);
}

describe('네 무기를 한꺼번에 누르기', () => {
  it.each([['달리면서', false], ['떠서', true]] as const)('%s 네 단추를 같은 순간에 누르면 1초 안에 넷이 다 나간다', (_, flying) => {
    for (const fps of RATES) {
      const g = calm(42);
      if (flying) g.run(0.6, () => ({ rise: true }), () => false, fps);
      g.events.length = 0;
      const press = hands({ fire: [0, 1], blade: [0, 0.08], pod: [0, 0.08], cannon: [0, 0.08] });
      g.run(1, (t) => ({ mx: 1, ...press(t) }), () => false, fps);
      expect([fps, shots(g, 'gun') > 0, shots(g, 'pod'), shots(g, 'cannon'), g.count('swing')]).toEqual([fps, true, 8, 1, 1]);
    }
  });

  it('칼을 휘두르는 도중에 누른 어깨 포도 나간다', () => {
    const g = calm(9);
    g.run(1.2, hands({ blade: [0, 0.05], cannon: [0.2, 0.25] }));
    expect([g.count('hit'), shots(g, 'cannon')]).toEqual([1, 1]);
  });
});

describe('어깨 포의 장전', () => {
  it('적이 내려서기 전에 누르면 쏠 수 없다고 알리고, 장전을 쓰지 않는다', () => {
    for (const kind of ['mute', 'after'] as const) {
      const g = make(1, undefined, kind);
      g.battle.engage();
      g.run(0.5, hands({ cannon: [0, 0.05] }));
      expect(g.battle.foe.mode).toBe('drop');
      expect([kind, g.count('click'), g.battle.readiness('cannon')]).toEqual([kind, 1, 1]);
    }
  });

  it('쏘기 전에 회피하면 포를 거두고, 장전은 그대로 남는다', () => {
    const g = calm(40);
    g.run(1.2, hands({ cannon: [0, 0.05], shift: [0.1, 0.15] }));
    expect([g.count('dash'), shots(g, 'cannon'), g.battle.readiness('cannon')]).toEqual([1, 0, 1]);
  });
});

describe('짧게 누르기', () => {
  it('팔 포를 한 화면만 눌러도 어느 화면 속도에서나 한 발 나간다', () => {
    for (const fps of RATES) {
      const g = calm(30);
      g.run(0.8, hands({ fire: [0, 0] }), () => false, fps);
      expect([fps, shots(g, 'gun')]).toEqual([fps, 1]);
    }
  });

  it('맞은 순간의 멈춤 속에서 누른 상승과 사격도 멈춤이 풀리면 나간다', () => {
    for (const fps of RATES) {
      const g = calm(30);
      g.battle.stop(0.1);
      g.run(0.7, hands({ space: [0.02, 0.05], fire: [0.02, 0.05] }), () => false, fps);
      expect([fps, g.count('leap'), shots(g, 'gun')]).toEqual([fps, 1, 1]);
    }
  });
});

describe('칼을 누르는 길이', () => {
  it.each([9, 35])('%d미터에서 짧게 누르든 덜 모으고 떼든 반드시 한 번 벤다', (gap) => {
    for (const hold of [0.03, 0.1, 0.16, 0.25, 0.4, 0.6]) {
      const g = calm(gap);
      g.run(2.2, hands({ blade: [0, hold] }));
      expect([hold, g.count('hit'), g.count('release')]).toEqual([hold, 1, 0]);
    }
  });

  it.each([9, 35])('%d미터에서 1초 누르고 떼면 모아 벤다', (gap) => {
    for (const fps of RATES) {
      const g = calm(gap);
      g.run(2.4, hands({ blade: [0, 1] }), () => false, fps);
      expect([fps, g.count('release'), g.count('hit')]).toEqual([fps, 1, 1]);
    }
  });
});

describe('취소한 것은 남지 않는다', () => {
  it('칼을 회피로 끊었으면 간파해도 저절로 되받아치지 않는다', () => {
    const g = calm(9);
    g.send('slam', 9);
    answer(g, 0.14, { blade: [0, 0], shift: [0.0166, 0.04] }, 1);
    expect([g.count('evade'), g.count('release')]).toEqual([1, 0]);
  });

  it('돌격하던 기세는 그 베기를 끊으면 사라진다', () => {
    const hit = (rushed: boolean): number => {
      const g = calm(60);
      g.battle.fit({ ...PLAIN, traits: new Set(['ram']) }, FIRST);
      if (rushed) {
        g.run(2, () => ({ assault: true }), () => g.battle.hero.mode === 'assault');
        g.run(0.1, () => ({ assault: true }));
        g.run(1, hands({ blade: [0, 0] }), () => g.battle.hero.mode === 'attack');
        g.run(0.5, hands({ shift: [0, 0] }));
        expect(g.count('hit')).toBe(0);
        g.run(2.5);
      }
      g.stand(12);
      const from = g.battle.foe.hp;
      g.battle['counter'] = 1;
      g.run(1.5, hands({ blade: [0, 0] }));
      expect(g.count('hit')).toBe(1);
      return from - g.battle.foe.hp;
    };
    expect(hit(true)).toBeCloseTo(hit(false), 6);
  });
});

describe('회피와 상승', () => {
  it('간파해서 느려진 동안에도 어느 화면 속도에서나 한 번 박차고 같은 만큼 오른다', () => {
    const rise = RATES.map((fps) => {
      const g = calm(9);
      g.send('slam', 9);
      answer(g, 0.1, { shift: [0, 0.03], space: [0.05, 0.7] }, 0.7, fps);
      expect([fps, g.count('evade'), g.count('leap')]).toEqual([fps, 1, 1]);
      return g.hero.position.y;
    });
    expect(Math.min(...rise)).toBeGreaterThan(1.2);
    expect(Math.max(...rise) - Math.min(...rise)).toBeLessThan(1.5);
  });

  it('회피하는 동안에도 오르면 에너지가 들고, 바닥나면 더 오르지 못한다', () => {
    const spent = (space: boolean): number => {
      const g = calm(60);
      g.run(0.8, () => ({ rise: true }));
      const from = g.battle.energy.left;
      g.run(0.25, hands({ shift: [0, 0], ...(space ? { space: [0, 1] } : {}) }));
      return from - g.battle.energy.left;
    };
    expect(spent(true)).toBeGreaterThan(spent(false) + 1);
    const g = calm(60);
    g.run(0.8, () => ({ rise: true }));
    g.battle.energy.left = 10;
    const high = g.hero.position.y;
    g.run(0.25, hands({ shift: [0, 0], space: [0, 1] }));
    expect([g.count('dry'), g.battle.energy.dry]).toEqual([1, true]);
    expect(g.hero.position.y).toBeLessThan(high + 1);
  });
});

describe('적이 쏘는 것과 맞는 것', () => {
  const strip = (g: Ring): void => g.battle['tear']('back', true, g.foe.position.clone(), g.foe.position.clone().set(0, 0, 1));

  it('묵언의 등을 쏘는 도중에 뜯으면 남은 구체가 나오지 않고, 그 뒤로는 고르지 않는다', () => {
    const fired = (torn: boolean): number => {
      const g = calm(70);
      g.send('swarm', 70);
      const shots = (): number => g.events.filter((e) => e.type === 'shot' && e.who === 'foe').length;
      g.run(3, () => ({}), () => shots() >= 4);
      expect(g.count('locked')).toBe(1);
      if (torn) strip(g);
      g.run(2);
      return shots();
    };
    expect(fired(true)).toBe(4);
    expect(fired(false)).toBeGreaterThan(10);
    const g = calm(70);
    strip(g);
    for (const [distance, above] of [[75, 0], [40, 0], [40, 20], [75, 20]] as const) for (const last of [null, 'leap', 'rush'] as const) for (let i = 0; i < 12; i++) {
      const move = FOE.mute.choose({ distance, above, facing: true, lost: false, last, raged: false, since: 0, random: () => i / 12, armed: (m) => g.battle['armed'](m), torn: 1, waited: 1, walled: false, open: () => true, loft: () => true, held: false, flank: 0, habits: new Habits() });
      expect(move).not.toBe('swarm');
    }
  });

  it('잔광의 초승달은 유도탄이라고 알리지 않는다', () => {
    const g = calm(60, 'after');
    g.send('crescent', 60);
    const seen = new Set<string>();
    g.run(2, () => {
      if (g.battle.inbound) seen.add(g.battle.inbound.kind);
      return {};
    });
    expect([...seen]).toEqual(['crescent']);
    expect(g.count('locked')).toBe(0);
  });

  it('파동에 맞은 것도 일어난 일로 알린다', () => {
    const g = calm(30);
    g.battle.rounds.ring(g.foe.position, 48, 110, 5.5, 15, 30);
    g.run(1.2);
    expect(g.battle.hero.hp).toBe(85);
    expect(g.count('scour')).toBe(1);
  });

  it('알린 피해를 더하면 깎인 AP와 같다. 장갑과 무너진 자세까지 셈한 값이고, 한 번 맞은 것은 한 번만 크게 맞은 것으로 적는다', () => {
    /** 상대의 공격 하나를 맞는다. 깎인 AP와 알린 피해, 크게 맞았다고 적을 일의 수를 돌려준다. */
    const take = (kind: FoeKind, move: 'shell' | FoeMove | 'ring', strain: number): readonly [cut: number, told: number, deep: number, shaken: boolean] => {
      const g = calm(30, kind);
      g.battle.fit({ ...PLAIN, hull: 9, armor: 2.5 }, FIRST);
      const { hero } = g.battle;
      hero.hp = hero.max = 900;
      hero.strain = strain;
      const from = g.events.length;
      if (move === 'ring') g.battle.rounds.ring(g.foe.position, 48, 110, 5.5, 300, 30);
      else if (move === 'shell') {
        const at = g.foe.heart(new Vector3());
        const to = g.hero.heart(new Vector3()).sub(at).normalize();
        g.battle.rounds.launch('foe', { kind: 'shell', speed: 150, life: 1.6, damage: 300, impact: 52, girth: 1, blast: 7 }, at, at, to, 1, 1, g.battle['self']);
      } else g.send(move, 9);
      g.run(1.3);
      const events = g.events.slice(from);
      const told = events.reduce((sum, e) => sum + ((e.type === 'hurt' && e.blow) || e.type === 'scour' || (e.type === 'bite' && e.who === 'hero') ? e.damage : 0), 0);
      return [hero.max - hero.hp, told, events.filter((e) => deep(e, hero.max)).length, events.some((e) => e.type === 'hurt' && !e.blow)];
    };
    for (const strain of [0, 95]) for (const move of ['ring', 'shell', 'slam'] as const) {
      const [cut, told, times, shaken] = take('mute', move, strain);
      expect(cut, move).toBeGreaterThan(0);
      expect(told, move).toBeCloseTo(cut);
      expect([move, strain, times, shaken]).toEqual([move, strain, cut > 900 * DEEP ? 1 : 0, strain > 0 && move !== 'slam']);
    }
  });

  it('자세가 무너진 동안 맞은 탄은 더 깎인 만큼 알린다', () => {
    const g = calm(30);
    g.battle.fit({ ...PLAIN, hull: 9, armor: 2 }, FIRST);
    const { hero } = g.battle;
    hero.hp = hero.max = 900;
    hero.strain = 99;
    g.battle.rounds.ring(g.foe.position, 48, 110, 5.5, 20, 30);
    g.run(1.2, () => ({}), () => g.battle.heroShaken);
    expect(g.battle.heroShaken).toBe(true);
    const [left, from] = [hero.hp, g.events.length];
    g.battle.rounds.ring(g.hero.position.clone().setX(g.hero.position.x + 4), 48, 110, 5.5, 20, 30);
    g.run(0.3, () => ({}), () => hero.hp < left);
    expect(g.events.slice(from).flatMap((e) => (e.type === 'scour' ? [e.damage] : []))).toEqual([expect.closeTo(left - hero.hp)]);
    expect(left - hero.hp).toBeGreaterThan(20 / 2);
  });

  it('휘두른 무기에 맞아도 충격이 쌓이고, 가득 차면 크게 굳는다', () => {
    const g = calm(9);
    g.battle.fit({ ...PLAIN, hull: 9 }, FIRST);
    g.battle.hero.hp = g.battle.hero.max = 900;
    g.send('slam', 9);
    g.run(1.3);
    expect(g.count('hurt')).toBe(1);
    expect(g.battle.hero.strain).toBeGreaterThan(20);
    expect(g.battle.heroShaken).toBe(false);
    g.battle.hero.strain = 90;
    g.run(1);
    g.battle.hero.strain = 90;
    g.send('slam', 9);
    g.run(1.3, () => ({}), () => g.count('hurt') === 2);
    expect([g.count('overload'), g.battle.heroShaken]).toEqual([1, true]);
  });
});

describe('다시 시작하기', () => {
  it('식는 칼을 누르면 칼을 쓸 수 없다고 알린다', () => {
    const g = calm(30);
    g.battle.hero.heat = 2;
    g.run(0.3, hands({ blade: [0, 0.03] }));
    expect(g.events.filter((e) => e.type === 'click').map((e) => e.type === 'click' && e.mount)).toEqual(['blade']);
  });

  it('지난 판의 고개와 반동이 남지 않는다', () => {
    const pose = (g: Ring): number[] => {
      g.battle.engage();
      g.run(1 / 60);
      return [g.hero, g.foe].flatMap((a) => [...a.rig.joint('head').q.toArray(), ...a.rig.joint('chest').q.toArray()]);
    };
    const first = pose(make());
    const g = calm(30);
    g.run(1.5, () => ({ rise: true, fire: true }));
    g.hero.rig.jolt(200, 200, 200, 9);
    g.foe.rig.jolt(200, 200, 200, 9);
    g.battle.reset();
    pose(g).forEach((v, i) => expect(v).toBeCloseTo(first[i]!, 6));
  });
});

describe('쓰러진 뒤', () => {
  it('유도탄을 내보내다 쓰러져도 남은 것이 끝나 결과를 정할 수 있다', () => {
    const g = calm(60);
    g.run(2, hands({ pod: [0, 0] }), () => shots(g, 'pod') === 2);
    g.battle.hero.hp = 1;
    g.battle['spared'] = true;
    g.battle['rattle'](5, 0, g.hero.position.clone(), g.hero.position.clone().set(0, 0, 1), 'slug');
    expect(g.battle.hero.hp).toBe(0);
    g.run(8, () => ({}), () => !g.battle.unsettled);
    expect(g.battle.unsettled).toBe(false);
    g.run(3);
    expect(shots(g, 'pod')).toBe(2);
  });

  it('쓰러지기 전에 쏜 것이 적의 내구를 바닥내면, 적은 다시 일어서지 않고 쓰러진다', () => {
    const g = calm(60);
    g.run(2, hands({ pod: [0, 0] }), () => shots(g, 'pod') === 2);
    g.battle.hero.hp = g.battle.foe.hp = 1;
    g.battle['spared'] = true;
    g.battle['rattle'](5, 0, g.hero.position.clone(), g.hero.position.clone().set(0, 0, 1), 'slug');
    expect(g.battle.hero.mode).toBe('down');
    g.run(8, () => ({}), () => !g.battle.unsettled);
    expect(g.battle.foe.hp).toBe(0);
    expect(['fall', 'gone']).toContain(g.battle.foe.mode);
    expect(g.events.filter((e) => e.type === 'defy')).toEqual([]);
  });
});
