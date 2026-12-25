// 판의 고비. 온 힘을 실은 승부수, 상대의 마지막 숨, 여명의 궁지가 약속한 대로 뒤집히는지 본다.
import { BoxGeometry, Mesh, Object3D, PerspectiveCamera, Scene, Texture, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Synth } from '../src/audio/synth';
import { BRINK, TIMELY, type Battle, type BattleEvent } from '../src/game/battle';
import { CALL, Dials, MEMO, SILL, taken } from '../src/game/dials';
import { FOE } from '../src/game/foes';
import { HANDS, armed, blame, incoming, slip, stake, vitals, type Arm } from '../src/game/readout';
import { Ring, type Aimer } from '../src/game/ring';
import { Sight, type Eyes } from '../src/game/sight';
import { LORE } from '../src/lore';
import { JAW } from '../src/ui/fittings';
import { LIVE, RED, type Scope } from '../src/ui/scope';
import { FOES, type FoeKind } from '../src/game/tune';
import type { FoeMove } from '../src/mech/foeMotions';
import { made, meet, type Hunt } from './hunting';
import { make } from './ring';

/** 상대마다 한 번에 끝나는 공격과, 그것이 닿는 거리. */
const BLOW: Readonly<Record<FoeKind, readonly [FoeMove, number]>> = { mute: ['slam', 11], after: ['dive', 24] };
/** 온 힘을 실은 공격 하나만 시킨다. */
const dare = (g: Hunt, [move, gap]: readonly [FoeMove, number]): void => {
  g.stand(gap);
  g.battle['dare'](move);
};
/** 닿기 직전에 옆으로 튀어 간파한다. */
const read = (g: Hunt): number => g.run(6, g.sidestep(), () => g.count('evade') > 0);
/** 가만히 서서 맞는다. */
const take = (g: Hunt): number => g.run(6, () => ({}), () => g.count('hurt') > 0);
/** 맞서는 상대에게 쓰러질 만큼 맞는다. */
const doom = (g: Hunt): void => {
  g.battle.hero.hp = 1;
  g.battle['rattle'](50, 0, g.hero.position.clone(), new Vector3(0, 0, 1), 'slug');
};

describe('승부수', () => {
  it('내려선 상대의 첫 공격은 언제나 온 힘을 실은 것이고, 그 앞에 멈춰 서서 모은다', () => {
    for (const kind of FOES) for (let seed = 1; seed <= 4; seed++) {
      const g = make(seed, undefined, kind);
      g.battle.engage();
      g.run(12, () => ({}), () => g.count('stake') > 0);
      expect(g.count('tell'), `${kind} ${seed}`).toBe(0);
      const from = g.battle.time;
      g.run(2, () => ({}), () => g.battle.foe.mode === 'attack');
      expect(g.battle.time - from).toBeGreaterThan(0.55);
      expect(Math.hypot(g.foe.velocity.x, g.foe.velocity.z)).toBeLessThan(4);
      expect(g.battle.foe.stake).toBe(true);
    }
  });

  it('간파하면 균형이 얼마나 남았든 무너지고, 다른 때보다 오래 굳는다', () => {
    for (const kind of FOES) {
      const g = meet({ kind });
      dare(g, BLOW[kind]);
      read(g);
      expect(g.of('evade'), kind).toMatchObject([{ stake: true }]);
      expect([g.count('stagger'), g.battle.foe.mode]).toEqual([1, 'stagger']);
      const long = g.battle['reeling'];
      const h = meet({ kind });
      h.battle['topple']();
      expect(long).toBeGreaterThan(h.battle['reeling'] + 0.5);
    }
  });

  it('힘을 싣지 않은 공격은 간파해도 무너지지 않는다', () => {
    const g = meet();
    g.send('slam', 11);
    read(g);
    expect(g.of('evade')).toMatchObject([{ stake: false }]);
    expect(g.count('stagger')).toBe(0);
  });

  it('맞으면 더 아프고, 상대에게 쌓아 둔 울림이 사라진다', () => {
    const lost = (daring: boolean): number => {
      const g = meet();
      g.battle.foe.poise = 20;
      if (daring) dare(g, ['slam', 11]);
      else g.send('slam', 11);
      take(g);
      expect(g.of('hurt')).toMatchObject([{ stake: daring }]);
      if (daring) expect(g.battle.foe.poise).toBe(g.battle.foe.guard);
      else expect(g.battle.foe.poise).toBeLessThan(g.battle.foe.guard / 2);
      return g.of('hurt')[0]!.damage;
    };
    expect(lost(true) / lost(false)).toBeCloseTo(1.5, 1);
  });

  it('몰려서 사나워진 상대의 승부수도 두 배율을 곱하지 않고 큰 쪽만 친다', () => {
    const lost = (daring: boolean): number => {
      const g = meet();
      Object.assign(g.battle.foe, { raged: true, hp: 1 });
      if (daring) dare(g, ['slam', 11]);
      else g.send('slam', 11);
      take(g);
      return g.of('hurt')[0]!.damage;
    };
    expect(lost(true)).toBe(lost(false));
  });

  it('힘을 모으는 동안 누가 보아도 웅크린다. 머리가 2m 넘게 내려가고 무기는 땅 위에 있다', () => {
    for (const kind of FOES) for (const raged of [false, true]) {
      const g = meet({ kind, gap: 30 });
      const at = (): [number, number] => [g.foe.spot('head', [0, 0, 0], new Vector3()).y, g.foe.weaponPoint(FOE[kind].weapon.tip, new Vector3()).y];
      g.battle.foe.raged = raged;
      g.run(1);
      const [before] = at();
      g.battle['dare'](BLOW[kind][0]);
      g.run(0.5);
      const [head, tip] = at();
      expect(before - head, `${kind} ${raged}`).toBeGreaterThan(2);
      expect(tip).toBeGreaterThan(2);
    }
  });

  it('여러 번 치는 공격은 마지막 타격에만 힘이 실린다', () => {
    const move = 'storm';
    const last = FOE.after.attacks[move]!.blows.length;
    expect(last).toBeGreaterThan(1);
    const g = meet({ kind: 'after' });
    dare(g, [move, 20]);
    g.run(10, g.sidestep(), () => g.count('stagger') > 0);
    const evades = g.of('evade').map((e) => e.stake);
    expect(evades.length).toBeGreaterThan(1);
    expect(evades.indexOf(true)).toBe(evades.length - 1);
  });

  it('Shift만 빠르게 두드려서는 간파하지 못한다. 먼저 튀면 비켜도 상대가 무너지지 않는다', () => {
    for (const kind of FOES) for (const every of [0.43, 0.55, 0.7]) for (const from of [0, 0.15, 0.3]) {
      const g = meet({ kind });
      g.battle.hero.hp = g.battle.hero.max = 1e6;
      dare(g, BLOW[kind]);
      let next = from;
      g.run(3, (t) => {
        if (t < next) return {};
        next += every;
        const { x, z } = g.foe.position.clone().sub(g.hero.position).normalize();
        return { dash: true, mx: z, mz: -x };
      }, () => g.battle.foe.mode === 'attack' && !g.battle.stake);
      expect([kind, every, from, g.of('evade').some((e) => e.stake), g.count('stagger')]).toEqual([kind, every, from, false, 0]);
    }
  });

  it.each([30, 60, 144, 240])('조여드는 원이 띠에 들어선 동안에는 1초에 %d번 그려도 언제든 튀면 간파한다', (fps) => {
    const blows = [['mute', 'slam', 11], ['mute', 'sweep', 11], ['mute', 'rush', 40], ['mute', 'leap', 45], ['after', 'dive', 24], ['after', 'dive', 45], ['after', 'lance', 30]] as const;
    for (const [kind, move, gap] of blows) for (const after of [0, 0.07, 0.14]) {
      const g = meet({ kind });
      dare(g, [move, gap]);
      g.run(6, () => ({}), () => stake(g.battle)?.now === true, fps);
      expect(stake(g.battle)!.left).toBeCloseTo(TIMELY, 1);
      g.run(after, () => ({}), () => false, fps);
      const { x, z } = g.foe.position.clone().sub(g.hero.position).normalize();
      g.run(0.7, (t) => (t === 0 ? { dash: true, mx: z, mz: -x } : {}), () => false, fps);
      expect([move, gap, after, g.count('evade'), g.count('hurt')]).toEqual([move, gap, after, 1, 0]);
    }
  });

  it('너무 일찍 튀었다가 맞으면 얼마나 일렀는지 알린다', () => {
    const g = meet();
    dare(g, ['slam', 11]);
    g.run(6, () => ({}), () => (stake(g.battle)?.left ?? 9) < 0.6);
    // 상대를 향해 튀면 자리에서 거의 벗어나지 않는다
    const { x, z } = g.foe.position.clone().sub(g.hero.position).normalize();
    g.run(3, (t) => (t === 0 ? { dash: true, mx: x, mz: z } : {}), () => g.count('hurt') > 0);
    const { fault } = g.of('hurt')[0]!;
    expect(fault).toBeGreaterThan(0.4);
    expect(slip(fault)).toMatch(/^0\.[2-5]초 일렀다$/);
    expect(slip(null)).toBe('원이 닫힐 때 Shift');
  });

  it('에너지가 없어 튀지 못했으면 때를 탓하지 않고 추진이 바닥났다고 알린다', () => {
    const g = meet();
    dare(g, ['slam', 11]);
    g.run(6, () => ({}), () => stake(g.battle)?.now === true);
    g.battle.energy.spend(g.battle.energy.left);
    g.run(3, (t) => ({ dash: t === 0 }), () => g.count('hurt') > 0);
    expect([g.count('dash'), g.count('dry')]).toEqual([0, 1]);
    const { fault } = g.of('hurt')[0]!;
    expect(fault).toBe('dry');
    expect(slip(fault)).toBe('추진이 바닥났다');
  });

  it('승부수가 오는 동안에는 헛친 칼도 거두고 튈 수 있다', () => {
    const free = (daring: boolean): boolean => {
      const g = meet();
      if (daring) dare(g, ['slam', 40]);
      else g.stand(40);
      g.battle['begin'](2);
      g.run(0.2);
      expect([g.battle.hero.mode, g.count('hit')]).toEqual(['attack', 0]);
      g.run(0.05, (t) => ({ dash: t === 0, mx: 1 }));
      return g.count('dash') > 0;
    };
    expect([free(true), free(false)]).toEqual([true, false]);
  });

  it('승부수는 빗나가도 다른 공격으로 이어지지 않고, 웅크린 잔광은 칼을 흘려 피하지 않는다', () => {
    for (const kind of FOES) for (let seed = 1; seed <= 6; seed++) {
      const g = meet({ kind, seed, over: { hull: 1e6 } });
      dare(g, BLOW[kind]);
      // 먼저 튀어 비키면 상대가 무너지지 않고 끝까지 휘두른다
      g.run(8, (t) => ({ dash: t === 0, mx: 1 }), () => g.battle.foe.mode === 'stalk' && !g.battle.foe.stake);
      expect([kind, seed, g.count('stake'), g.count('link')]).toEqual([kind, seed, 1, 0]);
    }
    const slips = (daring: boolean): number => {
      const g = meet({ kind: 'after' });
      if (daring) dare(g, ['dive', 12]);
      else g.stand(12);
      g.run(0.4, (t) => ({ slash: t === 0 }));
      return g.count('slip');
    };
    expect([slips(false), slips(true)]).toEqual([1, 0]);
  });

  it('모아치기가 박혀 세상이 멎은 사이에 누른 회피도 묻히지 않는다', () => {
    const g = meet({ over: { hull: 1e6 } });
    g.stand(24);
    g.run(1.2, () => ({ charge: true }), () => g.battle.hero.ready);
    g.run(1.2, () => ({}), () => g.count('hit') > 0);
    expect(g.battle.freeze).toBeGreaterThan(0);
    g.run(1, (t) => ({ dash: t === 0, mx: 1 }));
    expect(g.count('dash')).toBe(1);
  });

  it('부품을 뜯긴 채 일어서면 다음 공격으로 되갚는다. 승부수를 읽혀 넘어졌거나 뜯기지 않았으면 그러지 않는다', () => {
    const next = (kind: FoeKind, emptied: boolean, torn: boolean): number => {
      const g = meet({ kind, gap: 24, over: { hull: 1e6 } });
      g.battle['due'] = false;
      g.battle['topple'](emptied);
      if (torn) g.battle['tear']('arms', true, g.foe.position.clone().setY(8), new Vector3(0, 0, 1));
      g.run(12, () => ({}), () => g.count('stake') + g.count('tell') > 0);
      return g.count('stake');
    };
    for (const kind of FOES) expect([next(kind, false, true), next(kind, true, true), next(kind, false, false)], kind).toEqual([1, 0, 0]);
  });
});

describe('상대의 마지막 숨', () => {
  it('내구가 바닥나면 무너져 있었어도 한 번은 일어서고, 서 있는 동안에는 쓰러지지 않는다', () => {
    for (const kind of FOES) for (const down of [false, true]) {
      const g = meet({ kind });
      if (down) g.fell();
      g.battle['wound']({ damage: 1e6, impact: 0, clean: false, by: 'crash' });
      expect([kind, down, g.battle.foe.last, g.battle.foe.mode, g.count('fall')]).toEqual([kind, down, true, 'ignite', 0]);
      g.run(6, () => ({}), () => g.battle.foe.mode === 'stalk');
      g.hush();
      const { hp } = g.battle.foe;
      g.battle['wound']({ damage: 1e6, impact: 0, clean: false, by: 'crash' });
      expect(g.battle.foe).toMatchObject({ hp, mode: 'stalk' });
    }
  });

  it('무너졌을 때 무거운 것은 한 번에 끊고, 잔총알은 남은 내구를 깎아 끊는다', () => {
    const strike = (by: 'crash' | 'slug', damage: number): number => {
      const g = meet();
      g.gasp();
      g.fell();
      let n = 0;
      while (g.battle.foe.mode === 'stagger' && n < 999) {
        g.battle['wound']({ damage, impact: 0, clean: false, by });
        n++;
      }
      expect(g.of('fall')).toMatchObject([{ who: 'foe', by }]);
      return n;
    };
    expect(strike('crash', 1)).toBe(1);
    expect(strike('slug', 20)).toBeGreaterThan(5);
  });

  it('건드리지 않아도 덤빌 때마다 제 몸을 태워 셋을 넘기지 못하고 무너진다', () => {
    for (const kind of FOES) {
      const g = meet({ kind });
      g.battle['defy']();
      g.battle.hero.hp = g.battle.hero.max = 1e6;
      g.run(40, () => ({}), () => g.count('stagger') > 0);
      expect(g.count('stagger'), kind).toBe(1);
      expect(g.events.filter((e) => e.type === 'stake').length, kind).toBeLessThanOrEqual(3);
    }
  });

  it('시운전의 상대는 쓰러지지 않으므로 마지막 숨도 없다', () => {
    const g = meet({ drill: true });
    g.battle['wound']({ damage: 1e6, impact: 0, clean: false, by: 'crash' });
    expect([g.battle.foe.hp, g.battle.foe.last]).toEqual([1, false]);
  });
});

describe('여명의 궁지', () => {
  it('맞서는 상대에게 쓰러질 만큼 맞아도 한 판에 한 번은 버티고, 다음은 쓰러진다', () => {
    const g = meet();
    doom(g);
    expect(g.battle.hero).toMatchObject({ hp: 1, brink: BRINK.seconds });
    expect(vitals(g.battle).brink).toBe(1);
    g.battle['rekindle']();
    doom(g);
    expect(g.battle.hero).toMatchObject({ hp: 0, mode: 'down', brink: 0 });
    expect(g.of('fall')).toEqual([{ type: 'fall', who: 'hero', by: 'slug' }]);
  });

  it('상대는 끝내려고 승부수를 던지고, 그것을 간파하면 되살아나며 상대가 무너진다', () => {
    for (const kind of FOES) {
      const g = meet({ kind, gap: 24 });
      doom(g);
      const dodge = g.sidestep();
      g.run(BRINK.seconds + 4, dodge, () => g.count('rekindle') > 0 || g.battle.hero.mode === 'down');
      expect([kind, g.count('stake'), g.count('rekindle'), g.count('stagger')]).toEqual([kind, 1, 1, 1]);
      expect(g.battle.hero.hp).toBeCloseTo(g.battle.hero.max * 0.35, 0);
      expect(g.battle.hero.brink).toBe(0);
    }
  });

  it.each([30, 60, 144])('아무것도 하지 않으면 1초에 %d번 그려도 같은 때에 심장이 멎는다', (fps) => {
    const g = meet();
    doom(g);
    const from = g.battle.time;
    // 상대가 다가오지 못하게 멀리 세운다
    g.run(30, () => {
      g.stand(150);
      return {};
    }, () => g.battle.hero.mode === 'down', fps);
    expect(g.battle.time - from).toBeCloseTo(BRINK.seconds, 1);
    expect(g.of('fall')).toMatchObject([{ who: 'hero', by: 'heart' }]);
  });

  it('그동안 총알은 끝내지 못하고, 수리도 듣지 않는다', () => {
    const g = meet();
    doom(g);
    g.hush();
    const { kits } = g.battle.hero;
    // 듣지 않는 수리를 누르라고 켜 두지 않고, 눌러도 듣지 않았다고 알린다
    expect(vitals(g.battle)).toMatchObject({ low: true, kits, heals: false });
    g.run(1.5, (t) => ({ mend: t === 0 }));
    expect(g.battle.hero).toMatchObject({ hp: 1, kits });
    expect(g.count('numb')).toBe(1);
    expect(g.battle['self'].gone).toBeFalsy();
  });
});

describe('쓰러진 까닭', () => {
  it('무엇에 쓰러졌는지 이름을 대고, 일찍 튀었으면 얼마나 일렀는지 붙인다', () => {
    expect(blame('mute', 'slam', null)).toMatch(/의 내려찍기에 쓰러졌다$/);
    expect(blame('after', 'lance', 0.54)).toMatch(/의 찌르기에 쓰러졌다\. 0\.3초 일렀다$/);
    expect(blame('mute', 'rush', 'dry')).toMatch(/의 돌진에 쓰러졌다\. 추진이 바닥났다$/);
    expect(blame('mute', 'slug', 0.5)).toBe('포탄에 쓰러졌다');
    expect(blame('mute', 'heart', null)).toBe('심장이 멎었다');
  });

  it('상대가 하는 공격마다 이름이 있다', () => {
    for (const kind of FOES) for (const move of Object.keys(FOE[kind].attacks) as FoeMove[]) expect(blame(kind, move, null), move).not.toContain('undefined');
  });
});

describe('고비의 계기', () => {
  /** 그린 글자, 온전한 테의 색과 오른쪽 끝, 끊긴 호의 점과 진하기를 적는 붓. */
  const brush = () => {
    const tags: string[] = [];
    const hoops: { far: number; color: string }[] = [];
    const claws: { points: readonly (readonly [number, number])[]; alpha: number }[] = [];
    const arc = (x: number, y: number, r: number, from: number, to: number, { color = '', alpha = 1 }: { color?: string; alpha?: number }): void => {
      if (to - from >= 360) return void hoops.push({ far: x + r, color });
      const turn = (i: number): number => ((from + ((to - from) * i) / 20) * Math.PI) / 180;
      claws.push({ points: Array.from({ length: 21 }, (_, i) => [x + Math.cos(turn(i)) * r, y + Math.sin(turn(i)) * r] as const), alpha });
    };
    const c = new Proxy({ wide: 1600, high: 900, arc } as Record<string, unknown>, {
      get: (own, key: string) => own[key] ?? (key === 'tag' ? (text: string) => void tags.push(text) : () => 0),
    });
    return { c: c as unknown as Scope, tags, hoops, claws };
  };

  it('승부수의 원은 끊기지 않고 닿을 때까지 줄곧 조여들고, 띠에 들어선 동안에만 누르라고 한다', () => {
    const g = meet();
    dare(g, ['slam', 11]);
    let last = Infinity;
    let gap = 0;
    let pressed = 0;
    g.run(4, () => {
      const { c, tags, hoops } = brush();
      new Ring(c)['stake'](g.battle);
      const now = stake(g.battle);
      if (!now) return {};
      // 이름표는 하나뿐이고, 누를 때가 되면 글이 바뀐다
      expect(tags).toEqual([now.now ? 'SHIFT' : '승부수']);
      if (now.now) pressed++;
      // 먼저 그은 것이 띠이고 나중 것이 조여드는 원이다
      const [belt, red] = hoops;
      expect(red!.far).toBeLessThanOrEqual(last);
      last = red!.far;
      gap = red!.far - belt!.far;
      return {};
    }, () => g.count('hurt') > 0);
    expect(pressed).toBeGreaterThan(8);
    // 닿는 순간에는 띠의 안쪽 가장자리에 선다
    expect(gap).toBeGreaterThan(-TIMELY * 60 - 1);
    expect(gap).toBeLessThan(-TIMELY * 60 + 5);
  });

  it('승부수의 이름표는 상대가 다가와 몸이 커지는 동안에도 자리를 건너뛰지 않는다', () => {
    const g = meet();
    dare(g, ['slam', 11]);
    const over = <T extends object>(own: T, more: Record<string, unknown>): T => Object.create(own, Object.fromEntries(Object.entries(more).map(([k, value]) => [k, { value }]))) as T;
    for (const [x, y] of [[120, 0], [-300, -60], [420, 160]] as const) for (const sill of [0, MEMO + 24]) {
      const at: [number, number][] = [];
      const c = new Proxy({ wide: 1600, high: 900, measure: () => 60, veil: 1 } as Record<string, unknown>, { get: (own, key: string) => own[key] ?? (key === 'tag' ? (_: string, tx: number, ty: number) => void at.push([tx, ty]) : () => 0) });
      const ring = new Ring(c as unknown as Scope);
      [ring.lid, ring.sill] = [SILL, sill];
      ring['grip'](9, [x, y], [x - 70, y - 90, x + 80, y + 70], false);
      for (let i = 0; i <= 60; i++) {
        // 1초 동안 상대가 달려들어 몸이 세 배로 커진다
        const big = 1 + (i / 60) * 2;
        ring['grip'](1 / 60, [x, y], [x - 70 * big, y - 90 * big, x + 80 * big, y + 70 * big], true);
        const left = 1 - i / 60;
        ring['stake'](over(g.battle, { foe: over(g.battle.foe, { stake: { left } }), stake: { left }, poised: true }));
      }
      expect(at).toHaveLength(61);
      const step = Math.max(...at.slice(1).map(([ax, ay], i) => Math.hypot(ax - at[i]![0], ay - at[i]![1])));
      expect(step, `${x},${y} ${sill}`).toBeLessThan(30);
    }
  });

  it('승부수가 날아드는 동안에는 여느 공격의 붉은 호가 함께 조여들지 않는다', () => {
    const drawn = (daring: boolean, hasty = false): readonly [hoops: number, claws: number] => {
      const g = meet();
      if (daring) dare(g, ['slam', 11]);
      g.run(1 / 60, () => ({ dash: hasty }));
      if (!daring) g.send('slam', 11);
      g.run(3, () => ({}), () => g.count('tell') > 0);
      const { c, hoops, claws } = brush();
      const ring = new Ring(c);
      ring.warn();
      ring['threat'](g.battle, []);
      return [hoops.length, claws.length];
    };
    expect(drawn(false)).toEqual([0, 4]);
    // 띠와 원뿐이다. 참지 못하고 먼저 튀었으면 띠도 사라진다
    expect(drawn(true)).toEqual([2, 0]);
    expect(drawn(true, true)).toEqual([1, 0]);
  });

  it.each([['멀리 있는', 40, 50], ['옆으로 벌린', 330, 120], ['바로 앞의', 260, 230]])('여느 공격은 %s 상대의 네 턱을 하나씩 문다. 한 줄로 이으면 승부수의 원이 찌그러진 것으로 보인다', (_, hx, hy) => {
    const { battle } = meet();
    const { c, claws } = brush();
    const ring = new Ring(c);
    ring.lid = SILL;
    ring['grip'](9, [0, 40], [-hx, 40 - hy, hx, 40 + hy], false);
    ring.warn();
    const swept = Array.from({ length: 6 }, (_, i) => {
      ring['warned'] = 0.5 - i * 0.1 + 1e-6;
      claws.length = 0;
      ring['threat'](battle, []);
      return claws.map(({ points }) => points);
    });
    const [l, t, r, b] = ring['frame'];
    const [x, y] = [(l + r) / 2, (t + b) / 2];
    for (const four of swept) {
      expect(four).toHaveLength(4);
      for (const [i, points] of four.entries()) {
        const [[ax, ay], [bx, by]] = [points[0]!, points.at(-1)!];
        expect(Math.hypot(ax - bx, ay - by), '턱의 길이').toBeLessThan(180);
        expect(Math.hypot(ax - bx, ay - by), '턱의 길이').toBeGreaterThan(150);
        for (const [px, py] of points) expect(Math.abs(px) < 800 && py < 450 && py > SILL - 450, `화면 안 ${px},${py}`).toBe(true);
        for (const other of four.slice(i + 1)) for (const [px, py] of points) for (const [qx, qy] of other) expect(Math.hypot(px - qx, py - qy), '사이').toBeGreaterThan(30);
      }
    }
    // 바깥에서 턱의 등까지 줄곧 다가든다
    const far = swept.map((four) => Math.max(...four.flat().map(([px, py]) => Math.hypot(px - x, py - y))));
    for (const [i, now] of far.entries()) if (i > 0) expect(now).toBeLessThanOrEqual(far[i - 1]!);
  });

  it.each([['위쪽 계기까지 오른', SILL], ['큰 말 밑으로 오른', CALL.low]])('승부수의 원이 %s 동안에도, 여느 공격의 호와 화면 밖을 짚는 줄은 턱의 등보다 안으로 들어오지 않는다', (_, lid) => {
    const { battle } = meet();
    const { c, claws } = brush();
    const lines: (readonly (readonly [number, number])[])[] = [];
    Object.assign(c, { line: (points: readonly (readonly [number, number])[]) => void lines.push(points) });
    const ring = new Ring(c);
    ring.lid = lid;
    // 높이 뛴 상대에게 원이 맞물려, 위쪽 턱이 방위 창의 자리에 선다
    for (let i = 0; i < 120; i++) ring['grip'](1 / 60, [0, -260], [-120, -380, 120, -140], true);
    const [l, t, r, b] = ring['frame'];
    // 턱의 등은 턱의 중심에서 rim만큼, 원의 중심에서 back만큼 떨어져 있다
    const rim = JAW.scale + 11;
    const [x, y, back] = [(l + r) / 2, (t + b) / 2, (b - t) / 2 + rim - JAW.bite];
    expect(y - back).toBeLessThan(lid - 450);
    ring.warn();
    for (const left of [0.5, 0.25, 1e-6]) {
      ring['warned'] = left;
      claws.length = lines.length = 0;
      ring['threat'](battle, [{ toward: -Math.PI / 2, full: 1 }]);
      expect(claws).toHaveLength(4);
      expect(lines).toHaveLength(1);
      for (const [i, jaw] of ring['four'].entries()) for (const [px, py] of claws[i]!.points) expect(Math.hypot(px - jaw.x, py - jaw.y), `${left}초 앞 ${jaw.side}`).toBeGreaterThan(rim - 1);
      for (const [px, py] of lines[0]!) expect(Math.hypot(px - x, py - y), `${left}초 앞 화면 밖`).toBeGreaterThan(back - 1);
    }
  });

  it('공격을 알리는 호는 여명이나 상대의 몸에 얹힌 쪽에서 옅어지고, 자리가 가장 넉넉한 쪽은 언제나 또렷하다', () => {
    const { battle } = meet();
    const { c, claws } = brush();
    const ring = new Ring(c);
    ring['grip'](9, [0, 0], [-120, -120, 120, 120], false);
    const shown = (left: number, rest: number): number[] => {
      Object.assign(ring['worn'], { top: rest, right: rest, low: rest, left });
      ring['warned'] = 1e-6;
      claws.length = 0;
      ring['threat'](battle, []);
      return claws.map(({ alpha }) => alpha);
    };
    expect(Math.min(...shown(0, 0))).toBeGreaterThan(0.99);
    const [low, ...rest] = shown(1, 0).sort((a, b) => a - b);
    expect(low).toBeLessThan(0.01);
    expect(Math.min(...rest)).toBeGreaterThan(0.99);
    expect(Math.max(...shown(1, 0.6))).toBeGreaterThan(0.99);
  });

  it('화면 밖에서 날아오는 것은 방향을 알리고, 보이는 것은 되풀이하지 않는다', () => {
    const g = meet({ gap: 40 });
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const hero = g.hero.position;
    const from = hero.clone().add(new Vector3(30, 8, 0));
    g.battle.rounds.launch('foe', { kind: 'shell', speed: 60, life: 2, damage: 10, impact: 10, girth: 1, blast: 3 }, from, from, new Vector3(-1, 0, 0), 1, 1, g.battle['self']);
    const seen = incoming(g.battle)!;
    const look = (at: Vector3): Aimer[] => {
      eye.position.copy(hero).setY(8);
      eye.lookAt(at);
      eye.updateMatrixWorld();
      return new Sight(brush().c)['scatter'](g.battle, eye, null);
    };
    expect(look(seen.at)).toEqual([]);
    const [side] = look(hero.clone().add(new Vector3(0, 8, 60)));
    // 여명의 +z를 보고 있으면 +x는 화면의 왼쪽이다
    expect(Math.cos(side!.toward)).toBeLessThan(-0.7);
  });

  it('고리에 붙는 이름표는 고리가 화면 어디에 있어도 고리 속의 상대와 위쪽 계기, 크게 띄운 말, 안내 글을 덮지 않고, 서로 겹치지 않는다', () => {
    const bad = new Set<string>();
    const seen = new Set<string>();
    const g = meet({ kind: 'mute' });
    dare(g, BLOW.mute);
    expect(stake(g.battle)?.now).toBe(false);
    /** 진짜 싸움 위에 볼 것만 덮어쓴다. */
    const over = <T extends object>(own: T, more: Record<string, unknown>): T => Object.create(own, Object.fromEntries(Object.entries(more).map(([k, value]) => [k, { value }]))) as T;
    const HERO = { 멀쩡함: {}, 궁지: { brink: 5 }, 무너짐: { shaken: true }, 바닥남: { dry: true } } as const;
    const FOE_IS = { 멀쩡함: {}, 무너짐: { stunned: true }, '끝낼 때': { stunned: true, last: true }, '마지막 숨': { last: true }, 읽힘: { reads: true } } as const;
    /** 겨눈 자리에서 양옆, 위, 아래로 뻗은 만큼. 먼 상대, 보통 거리에서 무기를 치켜든 상대, 코앞의 상대다. */
    const BODIES = [[30, 40, 60], [150, 240, 170], [290, 250, 320]] as const;
    const COMES = { 없음: null, 승부수: { stake: 1 }, '닿는 승부수': { stake: 0.1 }, 날아옴: { inbound: 1.5 }, '닿는 포탄': { inbound: 0.1 } } as const;
    for (const [mine, h] of Object.entries(HERO)) for (const [its, f] of Object.entries(FOE_IS)) for (const [comes, way] of Object.entries(COMES)) {
      const { battle } = g;
      const left = way && 'stake' in way ? way.stake : null;
      const flies = way && 'inbound' in way ? { kind: 'shell', left: way.inbound, at: g.foe.position } : null;
      const now = over(battle, {
        hero: over(battle.hero, { brink: 'brink' in h ? h.brink : 0 }), heroShaken: 'shaken' in h, energy: over(battle.energy, { dry: 'dry' in h }),
        foe: over(battle.foe, { last: 'last' in f, reads: 'reads' in f, stake: left === null ? null : { left } }), stake: left === null ? null : { left }, poised: true, inbound: flies,
      });
      const prey = over(battle.prey!, { stunned: 'stunned' in f });
      for (const [wide, high] of [[1600, 900], [1600, 1000], [1600, 2844]] as const) for (const [lid, sill] of [[SILL, 0], [CALL.low, 0], [SILL, MEMO + 24]] as const) for (const [half, up, down] of BODIES) {
        const put: (readonly [name: string, left: number, top: number, right: number, low: number])[] = [];
        const measure = (line: string, size: number): number => line.length * size * 0.9;
        const c = new Proxy({ wide, high, measure, veil: 1 } as Record<string, unknown>, {
          get: (own, key: string) => own[key] ?? (key === 'tag' || key === 'text' ? (name: string, x: number, at: number, size: number) => {
            const [w, h] = [measure(name, size) / 2 + (key === 'tag' ? size * 0.55 : 0), size * (key === 'tag' ? 0.72 : 0.5)];
            put.push([name, x - w, at - h, x + w, at + h]);
          } : () => 0),
        }) as unknown as Scope;
        const ring = new Ring(c);
        [ring.lid, ring.sill] = [lid, sill];
        ring.reset();
        // 무너진 상대의 턱은 튕겨 벌어져 있다
        ring['apart'] = 'stunned' in f ? 1 : 0;
        // 상대가 화면의 위 끝에서 아래 끝까지 오르내린다. 자리를 바꾸는 동안에도 지켜야 한다
        const steps = Array.from({ length: 21 }, (_, i) => ((i / 20 - 0.5) * high) * 0.92);
        for (const y of [...steps, ...steps.toReversed()]) {
          put.length = 0;
          ring['labels'] = [];
          ring['grip'](1, [60, y], [60 - half, y - up, 60 + half, y + down], left !== null);
          ring['foe'](now, prey, 0);
          ring['mine'](now);
          ring['threat'](now, []);
          const [hl, ht, hr, hb] = ring.hold;
          for (const [i, [name, l, t, r, b]] of put.entries()) {
            seen.add(name);
            const say = (what: string): void => void bad.add(`${mine}, ${its}, ${comes}, ${high}, ${lid}, ${sill}, ${half}: ${name} ${what}`);
            if (t < lid - high / 2) say('위쪽 글');
            if (b > high / 2 - sill) say('안내 글');
            if (r > hl && l < hr && b > ht && t < hb) {
              // 귀퉁이로 비킨 것은 턱 안에 조금 걸칠 수 있지만, 몸이 선 가운데는 비운다
              const [ix, iy] = [(hr - hl) * 0.16, (hb - ht) * 0.16];
              if (r > hl + ix && l < hr - ix && b > ht + iy && t < hb - iy) say('상대의 몸');
            }
            for (const [other, ol, ot, or, ob] of put.slice(i + 1)) if (ol < r && or > l && ot < b && ob > t) say(other);
          }
        }
      }
    }
    expect([...seen].sort()).toEqual(['SHIFT', '끝낼 때', '승부수', '심장 5', '추진 바닥남'].sort());
    expect([...bad]).toEqual([]);
  });

  // 위쪽 끝을 잘게 넘나들 때와, 뛰어오르는 상대를 따라 화면을 크게 오르내릴 때
  it.each([[-20, -160, 12], [60, -160, 60], [200, -190, 45]])('고리가 %i와 %i 사이를 오르내려도 위쪽 턱의 이름표는 한 번만 자리를 옮긴다', (low, top, each) => {
    const g = meet({ kind: 'mute' });
    const battle: Battle = Object.create(g.battle, { foe: { value: Object.create(g.battle.foe, { last: { value: true }, stake: { value: null } }) }, prey: { value: Object.create(g.battle.prey!, { stunned: { value: true } }) } });
    let x = NaN;
    const c = new Proxy({ wide: 1600, high: 900 } as Record<string, unknown>, {
      get: (own, key: string) => own[key] ?? (key === 'tag' ? (name: string, where: number) => void (name === '끝낼 때' && (x = where)) : () => 0),
    }) as unknown as Scope;
    const ring = new Ring(c);
    const sides = Array.from({ length: 480 }, (_, i) => {
      const y = i % (each * 2) < each ? low : top;
      ring.draw(1 / 60, battle, [0, y], [-60, y - 80, 60, y + 80], [], [], 0);
      return x < 0;
    });
    expect(new Set(sides).size).toBe(2);
    expect(sides.filter((side, i) => i > 0 && side !== sides[i - 1])).toHaveLength(1);
  });

  it('승부수가 오는 동안에는 발밑의 부품을 박으라는 글을 내지 않는다', () => {
    const g = meet({ kind: 'mute', gap: 60 });
    const { battle, hero } = g;
    battle.drops.launch(made('blade', 'mute'), true, hero.position.clone().setY(2), hero.position.clone().add(new Vector3(0, 0, 3)));
    g.run(2, () => ({}), () => g.count('settle') === 1);
    const put: string[] = [];
    const c = new Proxy({ wide: 1600, high: 900 } as Record<string, unknown>, { get: (own, key: string) => own[key] ?? (key === 'text' ? (line: string) => void put.push(line) : () => 0) }) as unknown as Scope;
    const dials = new Dials(c, new Ring(c));
    // 박는 법을 익힌 뒤의 한 줄까지 없어야 한다
    dials['taught'] = true;
    const look = (now: Battle): string[] => {
      put.length = 0;
      dials.offer(now, false);
      return [...put];
    };
    expect(look(battle)).toContain('F');
    expect(look(Object.create(battle, { stake: { value: { left: 1 } } }) as Battle)).toEqual([]);
    // 다른 안내가 떠 있으면 기다리고, 그동안에도 화면 아래를 차지했다고 하지 않는다
    put.length = 0;
    expect(dials.offer(battle, true)).toBe(0);
    expect(put).toEqual([]);
  });

  it('뜯을 자리의 이름과 설명은 자리가 화면 어디에 있어도 잘리지 않는다', () => {
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    eye.updateMatrixWorld();
    const [wide, high] = [1920, 1080];
    const cut: string[] = [];
    for (const x of [-0.8, -0.4, 0, 0.25, 0.5, 0.8]) for (const y of [-0.85, -0.7, -0.4, 0, 0.4, 0.75]) for (const drop of [0, 150]) {
      const c = new Proxy({ wide, high } as Record<string, unknown>, {
        get: (own, key: string) => own[key] ?? (key === 'measure' ? (line: string, size: number) => line.length * size * 0.8 : key === 'text' ? (line: string, left: number, top: number, size: number, { align }: { align: string }) => {
          const far = left + line.length * size * 0.8 * (align === 'right' ? -1 : 1);
          if (Math.max(Math.abs(left), Math.abs(far)) > wide / 2 || Math.abs(top) + size / 2 > high / 2) cut.push(`${x} ${y} ${drop}: ${line}`);
        } : () => 0),
      });
      const sight = new Sight(c as unknown as Scope);
      // 고리는 상대의 가슴에 있고, 뜯을 자리는 그 언저리에 있다
      const [cx, cy] = [(x * wide) / 2, (-y * high) / 2 - drop];
      sight.ring['grip'](9, [cx, cy], [cx - drop - 60, cy - drop - 80, cx + drop + 60, cy + drop + 80], false);
      const at = new Vector3(x, y, 0.9).unproject(eye);
      sight['seam']({ seam: { slot: 'shoulders', lit: true }, cracks: { shoulders: 0.5 }, kind: 'mute' } as unknown as Battle, { camera: eye, seam: () => at, seat: () => at, body: () => new Object3D(), blade: () => new Object3D(), staged: 0 });
    }
    expect(cut).toEqual([]);
  });

  it.each([[1600, 900], [1920, 1080], [1600, 2200]])('떨어진 부품의 팻말은 %i×%i인 화면에서 상대의 몸, 턱, 승부수의 띠와 붙박인 계기를 피해 선다', (wide, high) => {
    const over: string[] = [];
    for (const staked of [false, true]) for (const [cx, cy] of [[0, 0], [260, -120], [-300, 60]] as const) {
      const c = { wide, high, measure: () => 0 } as unknown as Scope;
      const sight = new Sight(c);
      sight.ring['staked'] = staked;
      sight.ring['grip'](9, [cx, cy], [cx - 120, cy - 180, cx + 120, cy + 180], false);
      const full = sight.ring.full;
      for (let x = -wide / 2 + 60; x < wide / 2; x += 70) for (let y = -high / 2 + 130; y < high / 2 - 30; y += 60) {
        const [tx, ty] = sight['beside']([x, y], 34, 15, full);
        const inside = Math.abs(tx) + 34 <= wide / 2 && Math.abs(ty) + 15 <= high / 2;
        const clear = [...full, ...taken(c)].every(([l, t, r, b]) => tx + 34 < l || tx - 34 > r || ty + 15 < t || ty - 15 > b);
        if (!inside || !clear) over.push(`${staked} ${cx},${cy}: ${x},${y} → ${Math.round(tx)},${Math.round(ty)}`);
      }
    }
    expect(over).toEqual([]);
  });

  it.each([[1600, 900], [1920, 1080], [1600, 2200]])('공격을 알리는 테는 %i×%i인 화면에서 상대의 몸 바깥을 두르고, 화면 끝과 위쪽 계기를 넘지 않는다', (wide, high) => {
    const bad: string[] = [];
    const c = { wide, high } as unknown as Scope;
    for (const [hx, hy] of [[30, 45], [130, 180], [260, 230]] as const) for (let x = -wide / 2; x <= wide / 2; x += 100) for (let y = -high / 2; y <= high / 2; y += 75) {
      const ring = new Ring(c);
      ring.lid = SILL;
      ring['grip'](9, [x, y], [x - hx, y - hy, x + hx, y + hy], false);
      for (const out of [0, 24, 130]) {
        const points = ring['trace'](out, 0, 360, 4);
        if (points.some(([px, py]) => Math.abs(px) + 4 > wide / 2 || py + 4 > high / 2 || py - 4 < SILL - high / 2)) bad.push(`${hx} ${x},${y} ${out}: 화면 밖`);
        // 넷이 모두 제자리에 물렸으면 테가 몸의 네 변 가운데를 건드리지 않는다
        if (ring['four'].every(({ jam }) => jam === 0) && points.some(([px, py]) => Math.abs(px - x) < hx * 0.7 && Math.abs(py - y) < hy * 0.7)) bad.push(`${hx} ${x},${y} ${out}: 몸 위`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('테가 위쪽 계기에 막히면 그쪽을 눌러 긋는다. 자로 자른 듯 평평해지지 않는다', () => {
    const ring = new Ring({ wide: 1600, high: 900 } as unknown as Scope);
    ring.lid = SILL;
    ring['grip'](9, [100, -120], [-160, -330, 360, 160], false);
    const ys = ring['trace'](60, 180, 360, 4).map(([, y]) => y);
    const top = Math.min(...ys);
    expect(top).toBeLessThan(SILL - 450 + 12);
    expect(ys.filter((y) => y < top + 0.5).length).toBeLessThan(ys.length * 0.15);
  });

  it.each([[1600, 900], [1920, 1080], [1600, 2200]])('승부수를 재는 띠와 이름표는 %i×%i인 화면에서 상대가 어디에 얼마나 크게 있든 안내 글 위에 온전히 들고, 띠는 네 턱을 고르게 두른 원이다', (wide, high) => {
    const bad: string[] = [];
    const g = meet();
    dare(g, ['slam', 11]);
    g.run(3, () => ({}), () => stake(g.battle)?.now === true);
    for (const sill of [0, MEMO + 24]) for (const [hx, hy] of [[30, 45], [130, 180], [190, 60], [420, 330]] as const) for (let x = -wide / 2; x <= wide / 2; x += 200) for (let y = -high / 2; y <= high / 2; y += 150) {
      const [rings, tags]: [number[][], number[][]] = [[], []];
      const c = { wide, high, measure: () => 60, arc: (...at: number[]) => void rings.push(at), tag: (_: string, ...at: number[]) => void tags.push(at) } as unknown as Scope;
      const ring = new Ring(c);
      ring['room'] = { lid: SILL, sill };
      ring.sill = sill;
      ring['grip'](9, [x, y], [x - hx, y - hy, x + hx, y + hy], true);
      ring['stake'](g.battle);
      const [cx, cy, far, from, to] = rings[0]!;
      const [l, r, t, b] = [cx! - far!, cx! + far!, cy! - far!, cy! + far!];
      const half = TIMELY * 50;
      if (to! - from! < 360) bad.push(`${hx} ${x},${y}: 끊겼다`);
      // 띠는 네 턱의 등에 고르게 붙는다
      const back = ring['four'].map((jaw) => Math.hypot(jaw.x - cx!, jaw.y - cy!));
      if (Math.max(...back) - Math.min(...back) > 0.5) bad.push(`${hx} ${x},${y}: 턱과 어긋난다`);
      if (l - half < -wide / 2 || r + half > wide / 2 || t - half < -high / 2 || b + half > high / 2 - sill) bad.push(`${hx} ${x},${y} ${sill}: 화면 밖`);
      const [tx, ty] = tags[0]!;
      if (Math.abs(tx!) + 45 > wide / 2 || Math.abs(ty!) + 19 > high / 2) bad.push(`${hx} ${x},${y}: 이름표가 잘린다`);
    }
    expect(bad).toEqual([]);
  });

  it('승부수를 재는 동안에는 연격의 수가 물러나고, 끝나면 돌아온다', () => {
    const g = meet();
    const texts: { text: string; alpha: number }[] = [];
    const c = new Proxy({ wide: 1600, high: 900, veil: 1, measure: () => 60 } as Record<string, unknown>, {
      get: (own, key: string) => own[key] ?? (key === 'text' ? (text: string, _x: number, _y: number, _size: number, look?: { alpha?: number }) => { texts.push({ text, alpha: look?.alpha ?? 1 }); return 20; } : () => 0),
    });
    const ring = new Ring(c as unknown as Scope);
    const body = [-90, -110, 90, 110] as const;
    for (let i = 0; i < 3; i++) ring.hit();
    const shown = (seconds: number): string[] => {
      for (let t = 0; t < seconds; t += 1 / 60) {
        texts.length = 0;
        ring.draw(1 / 60, g.battle, [0, 0], body, [], [], 0);
      }
      return texts.filter(({ alpha }) => alpha > 0.1).map(({ text }) => text);
    };
    expect(shown(0.5)).toEqual(['3', '연격']);
    const count = shown(0.1).length;
    dare(g, ['slam', 11]);
    expect(stake(g.battle)).not.toBeNull();
    expect(shown(0.4)).toEqual([]);
    g.run(4, () => ({}), () => stake(g.battle) === null);
    for (let i = 0; i < 3; i++) ring.hit();
    expect(shown(1.5)).toHaveLength(count);
  });

  it('승부수를 재는 동안에는 다른 공격이 날아와도 이름표를 내지 않는다. 누르라는 글은 하나다', () => {
    const g = meet();
    const hero = g.hero.position;
    const from = hero.clone().add(new Vector3(8, 6, 0));
    g.battle.rounds.launch('foe', { kind: 'shell', speed: 60, life: 2, damage: 10, impact: 10, girth: 1, blast: 3 }, from, from, new Vector3(-1, 0, 0), 1, 1, g.battle['self']);
    expect(incoming(g.battle)).not.toBeNull();
    const written = (round: number): number => {
      let count = 0;
      const c = new Proxy({ wide: 1600, high: 900, veil: 1, measure: () => 60 } as Record<string, unknown>, { get: (own, key: string) => own[key] ?? (key === 'text' || key === 'tag' ? () => void count++ : () => 0) });
      const ring = new Ring(c as unknown as Scope);
      ring['caliper'].round = round;
      ring['threat'](g.battle, []);
      return count;
    };
    expect(written(0)).toBe(1);
    expect(written(1)).toBe(0);
  });

  it.each<[string, readonly [number, number], string[]]>([['가운데', [0, 60], []], ['무기 창 곁', [170, 50], []], ['위쪽', [0, -260], ['상대']], ['오른쪽 아래', [520, 200], ['Q']]])('승부수의 원이 화면의 %s에 있으면 원이 닿는 계기만 지워지고 나머지는 그대로다. 끝나면 돌아온다', (_, [x, y], gone) => {
    const { battle } = meet();
    const seen = new Map<string, number>();
    const c = new Proxy({ wide: 1600, high: 900, veil: 1, measure: () => 60, wrap: (text: string) => [text] } as Record<string, unknown>, {
      get: (own, key: string) => own[key] ?? (key === 'text' ? (text: string) => { seen.set(text, own['veil'] as number); return 20; } : () => 0),
    }) as unknown as Scope;
    const ring = new Ring(c);
    const dials = new Dials(c, ring);
    dials.reset('상대', [['Shift', '회피']], () => null, true);
    const ap = `${vitals(battle).left}`;
    /** 승부수를 재거나 재지 않으며 초만큼 흘린 뒤, 계기에 적힌 글마다의 진하기. */
    const after = (staked: boolean, seconds: number, [ax, ay] = [x, y]): (text: string) => number => {
      for (let t = 0; t < seconds; t += 1 / 60) {
        ring['grip'](1 / 60, [ax, ay], [ax - 120, ay - 120, ax + 120, ay + 120], staked);
        ring['staked'] = staked;
        ring['cede'](1 / 60);
        seen.clear();
        dials.draw(1 / 60, battle);
      }
      const now = new Map(seen);
      return (text) => now.get(text) ?? NaN;
    };
    const usual = after(false, 3);
    for (const text of ['상대', 'Q', ap]) expect(usual(text), text).toBeGreaterThan(0.99);
    const during = after(true, 1);
    expect(during(ap)).toBe(1);
    for (const text of ['상대', 'Q']) {
      if (gone.includes(text)) expect(during(text), text).toBeLessThan(0.01);
      else expect(during(text), text).toBeGreaterThan(0.99);
    }
    const later = after(false, 2);
    for (const text of ['상대', 'Q', ap]) expect(later(text), text).toBeGreaterThan(0.99);
    // 다음 승부수가 가운데에서 오면 앞서 지웠던 것도 그대로 있다
    const next = after(true, 1, [0, 60]);
    for (const text of ['상대', 'Q']) expect(next(text), text).toBeGreaterThan(0.99);
    // 지운 채로 판이 끝나도 새 판에는 이어지지 않는다
    after(true, 1);
    ring.reset();
    expect([ring.quiet('arms'), ring.quiet('brow')]).toEqual([1, 1]);
  });

  it('승부수의 원이 위쪽에 닿으면 방위 창도 함께 지워진다', () => {
    const { battle, hero } = meet();
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    eye.position.copy(hero.position).setY(8);
    eye.lookAt(eye.position.clone().add(new Vector3(0, 0, 10)));
    eye.updateMatrixWorld();
    const seen = new Map<string, number>();
    const c = new Proxy({ wide: 1600, high: 900, veil: 1 } as Record<string, unknown>, { get: (own, key: string) => own[key] ?? (key === 'text' ? (text: string) => void seen.set(text, own['veil'] as number) : () => 0) });
    const sight = new Sight(c as unknown as Scope);
    const shown = (share: number): number => {
      seen.clear();
      sight.ring['ceded'].brow.share = share;
      sight.draw(1 / 60, battle, { camera: eye, seam: () => new Vector3(), seat: () => new Vector3(), body: () => new Object3D(), blade: () => new Object3D(), staged: 0 }, null, 0, 0);
      return seen.get('S') ?? 0;
    };
    expect(shown(0)).toBe(1);
    expect(shown(1)).toBe(0);
  });

  it('맞붙는 동안에는 방위 창이 물러나고, 상대가 화면 밖에 있으면 그쪽을 붉은 꺾쇠로 가리킨다', () => {
    const { battle, hero, foe } = meet({ kind: 'mute', gap: 60 });
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const look = (turn: 1 | -1, faced: number): { north: boolean; arrows: number[] } => {
      eye.position.copy(hero.position).setY(8);
      eye.lookAt(eye.position.clone().addScaledVector(foe.position.clone().sub(hero.position).setY(0), turn));
      eye.updateMatrixWorld();
      let north = false;
      const arrows: number[] = [];
      const c = new Proxy({ wide: 1600, high: 900, veil: 1, measure: () => 60 } as Record<string, unknown>, {
        get: (own, key: string) => own[key] ?? (key === 'text' ? (text: string) => void (north ||= /^[NESW]$/.test(text)) : key === 'line' ? (points: readonly (readonly [number, number])[], { color, width }: { color?: string; width?: number } = {}) => void (color === RED && width === 4 && arrows.push(points[1]![1])) : () => 0),
      });
      new Sight(c as unknown as Scope).draw(1 / 60, battle, { camera: eye, seam: () => new Vector3(), seat: () => new Vector3(), body: () => new Object3D(), blade: () => new Object3D(), staged: 0 }, null, 0, faced);
      return { north, arrows };
    };
    expect(look(1, 1)).toEqual({ north: false, arrows: [] });
    expect(look(-1, 1)).toMatchObject({ north: false, arrows: [expect.any(Number)] });
    expect(look(1, 0).north).toBe(true);
  });

  it('익숙해진 뒤에 화면에 붙박인 글은 AP와 남은 탄, 상대의 이름뿐이다. 배우는 동안에는 누를 키를 곁들인다', () => {
    const { battle } = meet({ kind: 'mute' });
    const written = (green: boolean): string[] => {
      const put = new Set<string>();
      const c = new Proxy({ wide: 1600, high: 900, veil: 1, measure: () => 60 } as Record<string, unknown>, {
        get: (own, key: string) => own[key] ?? (key === 'text' || key === 'tag' ? (text: string) => { put.add(text); return 20; } : () => 0),
      }) as unknown as Scope;
      const dials = new Dials(c, new Ring(c));
      dials.reset('상대', [['Shift', '회피']], () => null, green);
      for (let t = 0; t < 3; t += 1 / 60) {
        put.clear();
        dials.draw(1 / 60, battle);
      }
      return [...put];
    };
    const ammo = Object.keys(HANDS).flatMap((arm) => armed(battle, arm as Arm).rounds?.[0] ?? []).map(String);
    const bare = [`${vitals(battle).left}`, '상대', ...ammo];
    expect(written(false).sort()).toEqual([...new Set(bare)].sort());
    expect(written(true)).toEqual(expect.arrayContaining([...bare, ...Object.values(HANDS), 'R', 'Shift', '회피']));
  });

  it('카메라 옆을 스치는 상대는 화면에 보이는 데까지만 잰다. 그러지 않으면 테가 두 거신을 함께 두른다', () => {
    const { battle } = meet();
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    eye.position.set(0, 10, 60);
    eye.updateMatrixWorld();
    const body = new Object3D();
    const arm = new Mesh(new BoxGeometry(2, 4, 59));
    // 한쪽 끝은 화면 가운데 멀리 있고, 다른 끝은 카메라 바로 옆에 있다
    arm.position.set(2, 10, 30);
    body.add(arm);
    const [left, top, right, low] = new Sight(brush().c)['outline'](battle, battle.foe as never, { camera: eye, body: () => body, blade: () => new Object3D() } as unknown as Eyes);
    expect(right - left).toBeGreaterThan(300);
    for (const [at, most] of [[left, 800], [right, 800], [top, 450], [low, 450]] as const) expect(Math.abs(at)).toBeLessThanOrEqual(most);
  });

  it('여명의 몸에 걸리는 글은 적지 않는다. 떨어진 부품의 이름은 비켜설 때까지 거두고, 갈 곳의 표시는 머리 위로 올린다', () => {
    const g = meet({ kind: 'mute', gap: 60 });
    const { battle, hero } = g;
    const far = hero.position.clone().add(new Vector3(0, 0, 30));
    battle.drops.launch(made('legs', 'mute'), true, far.clone().setY(2), far);
    g.run(2, () => ({}), () => g.count('settle') === 1);
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    eye.position.copy(hero.position).add(new Vector3(0, 9, -40));
    eye.lookAt(hero.position.clone().setY(9));
    eye.updateMatrixWorld();
    const body = new Object3D();
    const trunk = new Mesh(new BoxGeometry(8, 18, 4));
    trunk.position.y = 9;
    body.add(trunk);
    const put = new Map<string, number>();
    const own: Record<string, unknown> = { wide: 1600, high: 900, veil: 1, measure: () => 60 };
    const c = new Proxy(own, { get: (_, key: string) => own[key] ?? (key === 'text' ? (text: string, _x: number, y: number) => void put.set(text, y) : () => 0) });
    const sight = new Sight(c as unknown as Scope);
    /** 몸을 옆으로 side만큼 비켜 세우고 적힌 글의 높이를 본다. */
    const shown = (side: number): Map<string, number> => {
      put.clear();
      body.position.copy(hero.position).setX(hero.position.x + side);
      body.updateMatrixWorld(true);
      for (let i = 0; i < 60; i++) sight.draw(1 / 60, battle, { camera: eye, seam: () => new Vector3(), seat: () => new Vector3(), body: (who) => (who === 'hero' ? body : new Object3D()), blade: () => new Object3D(), staged: 0 }, { text: '', count: null, to: far.clone().setY(9), target: null }, 0, 0);
      return new Map(put);
    };
    const { legs } = LORE.slots;
    const [clear, hidden] = [shown(22), shown(0)];
    const way = [...clear.keys()].find((text) => /^\d+M$/.test(text))!;
    expect(clear.has(legs)).toBe(true);
    expect(hidden.has(legs)).toBe(false);
    const [, top] = sight['outline'](battle, null, { camera: eye, body: () => body, blade: () => new Object3D() } as unknown as Eyes);
    expect(clear.get(way)).toBeGreaterThan(top);
    expect(hidden.get(way)).toBeLessThan(top);
  });

  it('승부수를 재는 동안과 쓰러뜨린 상대를 보여 주는 동안에는 떨어진 부품의 팻말을 내지 않고, 박고 있는 부품의 줄은 남긴다', () => {
    const g = meet({ kind: 'mute', gap: 60 });
    const { battle, hero } = g;
    battle.drops.launch(made('blade', 'mute'), true, hero.position.clone().setY(2), hero.position.clone().add(new Vector3(0, 0, 3)));
    g.run(2, () => ({}), () => g.count('settle') === 1);
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const seen = new Map<string, number>();
    const own: Record<string, unknown> = { wide: 1600, high: 900, veil: 1, measure: () => 60 };
    const c = new Proxy(own, {
      get: (_, key: string) => own[key] ?? ((...args: unknown[]) => {
        const pen = args.at(-1) as { color?: string; width?: number } | undefined;
        if (key === 'gem' && args[2] === 9) seen.set('표시', own.veil as number);
        if (key === 'line' && pen?.width === 5 && pen.color === LIVE) seen.set('줄', own.veil as number);
        return 0;
      }),
    });
    const sight = new Sight(c as unknown as Scope);
    const shown = (round: number, away = false, staged = 0): Record<string, number> => {
      seen.clear();
      eye.position.copy(hero.position).add(new Vector3(0, 8, away ? 40 : -20));
      eye.lookAt(hero.position.clone().add(new Vector3(0, 8, away ? 80 : 20)));
      eye.updateMatrixWorld();
      sight.ring['caliper'].round = round;
      sight.draw(1 / 60, battle, { camera: eye, seam: () => new Vector3(), seat: () => hero.position.clone().setY(9), body: () => new Object3D(), blade: () => new Object3D(), staged }, null, 0, 0);
      return Object.fromEntries(seen);
    };
    expect(shown(0)).toEqual({ 표시: 1 });
    expect(shown(1)).toEqual({ 표시: 0 });
    g.walk(0.3, () => ({ graft: true }));
    expect(battle.hero.graft).toMatchObject({ on: true });
    // 누른 정도를 알리는 것은 이 줄뿐이다. 부품이 화면 밖에 있어도 그쪽에서 이어진다
    for (const away of [false, true]) for (const round of [0, 1]) expect(shown(round, away), `${round} ${away}`).toEqual({ 줄: 1 });
    // 쓰러뜨린 상대를 다 보여 주고 나면 팻말이 돌아온다
    battle.hero.graft = null;
    battle.foe.mode = 'fall';
    for (let i = 0; i < 60; i++) shown(0, false, 1);
    expect(shown(0, false, 1).표시).toBeLessThan(0.01);
    battle.foe.mode = 'gone';
    for (let i = 0; i < 60; i++) shown(0);
    expect(shown(0).표시).toBeGreaterThan(0.99);
  });

  it('여명의 몸에 얹힌 턱은 옅어지고, 비켜나면 돌아온다', () => {
    const c = { wide: 1600, high: 900, veil: 1 } as unknown as Scope;
    const ring = new Ring(c);
    ring['idle'] = 0;
    ring['grip'](9, [200, 0], [50, -200, 350, 200], false);
    const seen = (): Record<string, number> => {
      const out: Record<string, number> = {};
      for (const jaw of ring['four']) ring['on'](jaw, ({ side }) => void (out[side] = c.veil));
      return out;
    };
    ring['wear'](9, [[-160, -250, 0, -20], [-150, -20, 40, 250]]);
    expect(seen().left ?? 0).toBeLessThan(0.1);
    expect(seen().right).toBe(1);
    // 추진은 화면의 다른 데에 없어 몸에 얹혀도 읽힌다
    ring['wear'](9, [[50, 180, 350, 400]]);
    expect(seen().low).toBeGreaterThan(0.6);
    ring['wear'](9, [[-700, -250, -500, 250]]);
    expect(seen().left).toBeGreaterThan(0.99);
  });

  it('여명의 몸은 조각마다 재고, 비스듬히 든 칼은 치지 않는다', () => {
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    eye.position.set(0, 0, 60);
    eye.updateMatrixWorld();
    const block = (x: number, y: number, turn = 0): Mesh => {
      const m = new Mesh(new BoxGeometry(4, turn ? 30 : 8, 4));
      m.position.set(x, y, 0);
      m.rotation.z = turn;
      return m;
    };
    const [body, blade] = [new Object3D(), new Object3D()];
    blade.add(block(12, 8, 0.8));
    body.add(block(-10, 0), block(-10, -10), blade);
    const limbs = new Sight(brush().c)['limbs'](meet().battle, { camera: eye, body: () => body, blade: () => blade } as unknown as Eyes);
    expect(limbs).toHaveLength(2);
    // 두 조각 모두 화면의 왼쪽에 있고, 칼이 뻗은 오른쪽은 비어 있다
    expect(Math.max(...limbs.map(([, , right]) => right))).toBeLessThan(0);
  });

  it('땅에 묻힌 칼끝은 재지 않는다. 턱은 상대의 발 밑에 물린다', () => {
    const { battle } = meet();
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    eye.position.set(0, 10, 60);
    eye.updateMatrixWorld();
    const low = (foot: number, tip: number): number => {
      const body = new Object3D();
      body.position.y = foot;
      for (const [y, tall] of [[foot + 8, 16], [tip / 2 + 4, 8 - tip]] as const) {
        const m = new Mesh(new BoxGeometry(2, tall, 2));
        m.position.set(0, y - foot, 0);
        body.add(m);
      }
      return new Sight(brush().c)['outline'](battle, battle.foe as never, { camera: eye, body: () => body, blade: () => new Object3D() } as unknown as Eyes)[3];
    };
    // 바닥에 선 몸은 칼끝이 얼마나 묻혔든 발에서 끝난다
    expect(low(0, -12)).toBeCloseTo(low(0, 0));
    // 떠 있는 몸이 아래로 뻗은 칼은 바닥까지 다 잰다
    expect(low(6, 2)).toBeLessThan(low(6, 0));
    expect(low(6, 0)).toBeCloseTo(low(0, 0));
  });

  it('추진을 알리는 아래쪽 턱은 겨눌 것이 없어도, 물릴 자리가 없어도 읽히게 남는다', () => {
    const c = { wide: 1600, high: 900, veil: 1 } as unknown as Scope;
    const ring = new Ring(c);
    const seen: Partial<Record<string, number>> = {};
    ring['idle'] = 1;
    for (const jaw of ring['four']) ring['on']({ ...jaw, jam: 1 }, ({ side }) => void (seen[side] = c.veil));
    expect(seen.low).toBeGreaterThan(0.6);
    expect(Object.keys(seen)).toEqual(['low']);
  });

  it('방위 창의 표시는 가리킬 것이 바로 앞에 붙어 있어도 화면에서 보이는 쪽에 찍힌다', () => {
    for (const [side, ahead] of [[6, 4], [-6, 4], [0.5, 9], [-3, -6], [14, 20], [-40, 60]] as const) {
      const g = meet({ kind: 'mute', gap: 60 });
      const { position } = g.hero;
      // 카메라는 여명의 뒤, 오른쪽 위에서 앞을 본다
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      camera.position.set(position.x + 5, position.y + 14, position.z - 24);
      camera.lookAt(position.x + 5, position.y + 8, position.z + 40);
      camera.updateMatrixWorld();
      g.foe.position.set(position.x + side, position.y, position.z + ahead);
      const marks: number[] = [];
      const c = new Proxy({ wide: 1920, high: 1080 } as Record<string, unknown>, { get: (own, key: string) => own[key] ?? (key === 'gem' ? (x: number, _: number, size: number) => void (size === 8 && marks.push(x)) : () => 0) });
      const goal = { text: '', count: null, to: g.foe.position, target: null };
      new Sight(c as unknown as Scope).draw(1 / 60, g.battle, { camera, seam: () => new Vector3(), seat: () => new Vector3(), body: () => new Object3D(), blade: () => new Object3D(), staged: 0 }, goal, 0, 0);
      const seen = g.foe.position.clone().project(camera).x;
      expect(marks, `${side} ${ahead}`).toHaveLength(1);
      expect(Math.sign(marks[0]!), `${side} ${ahead}: ${marks[0]!.toFixed(0)} ${seen.toFixed(2)}`).toBe(Math.sign(seen));
      // 화면의 끝까지가 창의 절반쯤이다. 화면 안에 있는 상대가 창의 끝으로 밀려나면 안 된다
      if (Math.abs(seen) < 0.5) expect(Math.abs(marks[0]!)).toBeLessThan(120);
    }
  });
});

describe('고비의 연출', () => {
  /** 화면 없이 연출만 세우고, 낸 소리와 적은 말을 모은다. */
  const stage = async (board?: object) => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    vi.spyOn(await import('../src/gfx/decals'), 'decalTexture').mockReturnValue(new Texture());
    const { Show } = await import('../src/game/show');
    const { Chase } = await import('../src/game/chase');
    type Args = ConstructorParameters<typeof Show>;
    const none = (): void => {};
    const view = { scene: new Scene(), fxScene: new Scene(), camera: new PerspectiveCamera(), pipeline: { shared: {} }, ground: { clearScars: none, scar: none, crack: none, tracks: { clear: none, forget: none } } };
    const sounds: string[] = [];
    const words: string[] = [];
    const synth = { play: (id: string) => void sounds.push(id), still: none, breathe: none, skip: none };
    const hud = new Proxy({}, { get: (_, key) => (key === 'say' ? (text: string) => void words.push(text) : () => 0) });
    const show = new Show(view as unknown as Args[0], new Chase(view.camera), (board ?? hud) as Args[2], () => synth as unknown as Synth, () => 0);
    return { show, sounds, words };
  };
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('첫 승부수가 오면 크게 띄운 장소의 이름과 다른 안내가 물러나고, 피하는 법이 곧바로 적힌다. 간파하면 그것도 거둔다', async () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    const { Hud } = await import('../src/game/hud');
    const written = new Set<string>();
    const scope = { wide: 1920, high: 1080, measure: () => 100, line: () => {}, gem: () => {}, shade: () => {}, wrap: (text: string) => [text], text: (text: string) => void written.add(text) };
    const board = Object.assign(Object.create(Hud.prototype) as object, {
      on: true, scope, taught: new Set(), call: { text: '', left: 0, long: 1 }, memo: { text: '', left: 0 }, brief: { name: '', text: '', left: 0 }, breach: () => {},
      lessons: 3, sight: { ring: { warn: () => {} } },
    }) as unknown as InstanceType<typeof Hud>;
    /** 초만큼 지난 뒤에 적혀 있는 글. */
    const after = (seconds: number): string[] => {
      for (let i = 0; i < seconds * 60; i++) board['words'](1 / 60);
      written.clear();
      board['words'](1 / 60);
      return [...written];
    };
    const { show } = await stage(board);
    board.announce('광장', '첫 상대');
    board.note('다른 안내');
    expect(after(1)).toEqual(['광장', '첫 상대']);
    show.handle({ type: 'stake', move: 'slam' });
    const [hint, ...rest] = after(0.4);
    expect(hint).toContain('Shift');
    expect(rest).toEqual([]);
    // 눈이 번쩍여도 그 자리에서 튀라고 하지 않는다. 띠에 들기를 기다려야 간파한다
    show.handle({ type: 'tell', move: 'slam', stake: true });
    expect(after(0.1)).toEqual([hint]);
    show.handle({ type: 'evade', stake: true } as BattleEvent);
    expect(after(0.4)).toEqual(['승부수 간파']);
  });

  it('몇 번 출격해 본 사람에게는 배움말을 띄우지 않고, 시운전에는 나가는 키를 적어 둔다', async () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    const { Hud } = await import('../src/game/hud');
    const keys: string[][] = [];
    const part = { reset: () => {} };
    const hud = Object.assign(Object.create(Hud.prototype) as object, { on: true, warnings: 2, taught: new Set(), memo: { text: '', left: 0 }, brief: { left: 0 }, call: { text: '', more: '', left: 0, long: 1 }, red: {}, rift: part, sight: part, dials: { reset: (_: string, list: readonly (readonly [string, string])[]) => keys.push(list.map(([key]) => key)) } }) as unknown as InstanceType<typeof Hud>;
    const photo = (): never => { throw new Error('사진을 찍을 일이 없다'); };
    hud.reset('mute', photo, false);
    hud.teach('hit');
    hud.tip('채웠습니다');
    hud.hunted();
    expect([hud['memo'].text, hud['call'].text]).toEqual(['', '']);
    // 문 앞에서 거듭 쓰러진 사람은 승부수를 늦게 만난다
    hud.teach('stake');
    expect(hud['memo'].text).toContain('Shift');
    hud.reset('mute', photo, true);
    hud.tip('채웠습니다');
    expect(hud['memo'].text).toBe('채웠습니다');
    hud['memo'].left = 0;
    hud.hunted();
    hud.teach('hit');
    expect(hud['call'].text).toContain('Shift');
    expect(hud['memo'].text).toContain('우클릭');
    hud.reset('mute', photo, true, true);
    expect(keys.map((list) => list.includes('Esc'))).toEqual([false, false, true]);
  });

  it('문지기를 부수며 얻은 짐의 이름이 격파를 알리는 글에 덮이지 않는다', async () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    const { Hud } = await import('../src/game/hud');
    const hud = Object.assign(Object.create(Hud.prototype) as object, { call: { text: '', more: '', left: 0, long: 1 } }) as unknown as InstanceType<typeof Hud>;
    hud.loot(made('arms', 'mute'), true);
    const { more } = hud['call'];
    expect(more).not.toBe('');
    hud.fell('문지기 거상');
    expect(hud['call']).toMatchObject({ text: '문지기 거상 격파', more });
    // 앞서 뜯은 것이 아직 떠 있을 뿐이면 새 글이 밀어낸다
    hud.loot(made('arms', 'mute'), true);
    hud['call'].left -= 1;
    hud.fell('문지기 거상');
    expect(hud['call'].more).toBe('');
  });

  it('낚아채라는 안내는 부품이 땅에 떨어지면 물러나, 그 부품이 지금 것보다 좋은지 알리는 명판을 가리지 않는다', async () => {
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    const { Hud } = await import('../src/game/hud');
    const g = meet({ kind: 'mute', gap: 60 });
    const { battle, hero } = g;
    const hud = Object.assign(Object.create(Hud.prototype) as object, { on: true, green: true, taught: new Set(), memo: { text: '', left: 0 }, brief: { left: 0 } }) as unknown as InstanceType<typeof Hud>;
    hud.teach('tear');
    const text = hud['memo'].text;
    battle.drops.launch(made('blade', 'mute'), true, hero.position.clone().setY(2), hero.position.clone().add(new Vector3(0, 0, 3)));
    // 아직 떠 있을 때는 낚아챌 수 있다
    hud['expire'](battle);
    expect(hud['memo'].left).toBe(6);
    g.run(2, () => ({}), () => g.count('settle') === 1);
    hud['expire'](battle);
    expect(hud['memo'].left).toBeLessThan(0.5);
    // 다른 안내는 끝까지 읽게 둔다
    hud['memo'] = { text: `${text}.`, left: 6 };
    hud['expire'](battle);
    expect(hud['memo'].left).toBe(6);
  });

  it.each([1920, 1440, 1080, 700])('안내 글은 제 높이를 알려 고리의 턱을 올려 세우고, 폭이 %i인 창에서도 붙박인 계기를 덮지 않는다', async (wide) => {
    const { Hud } = await import('../src/game/hud');
    const { taken } = await import('../src/game/dials');
    const rows: [number, number, number][] = [];
    // 한 글자의 폭을 크기의 0.9배로 보고 접는다. 실제 글꼴보다 넉넉하다
    const measure = (text: string, size: number): number => text.length * size * 0.9;
    const wrap = (text: string, size: number, most: number): string[] => text.match(new RegExp(`.{1,${Math.floor(most / (size * 0.9))}}`, 'g'))!;
    const scope = { wide, high: 1080, measure, wrap, shade: () => {}, text: (text: string, x: number, y: number, size: number) => void rows.push([x - measure(text, size) / 2, y, x + measure(text, size) / 2]) };
    const board = Object.assign(Object.create(Hud.prototype) as object, { scope }) as unknown as InstanceType<typeof Hud>;
    const high = board['whisper']('붉은 원이 띠에 들 때 Shift를 누르면 상대가 무너진다', 1);
    expect(rows.length).toBeGreaterThan(0);
    for (const [left, y, right] of rows) {
      expect(y - 14).toBeGreaterThan(540 - high);
      expect(y).toBeGreaterThan(120);
      expect(y + 14).toBeLessThan(540 - 43);
      expect(left).toBeGreaterThan(-wide / 2);
      expect(right).toBeLessThan(wide / 2);
      for (const [l, t, r, b] of taken(scope as unknown as Parameters<typeof taken>[0])) expect(right < l || left > r || y + 14 < t || y - 14 > b, `${left} ${y}`).toBe(true);
    }
  });

  it('승부수는 모을 때 낮게 울고, 닿기 바로 앞에 돌이 한 번 튄다', async () => {
    const { show, sounds } = await stage();
    for (let round = 1; round <= 2; round++) {
      show.handle({ type: 'stake', move: 'slam' });
      const dread = (left: number): number => show['dread'](1 / 60, { stake: { left, near: 1 - left } } as unknown as Battle);
      expect(dread(0.9)).toBeLessThan(dread(0.5));
      expect(sounds.filter((id) => id === 'omen')).toHaveLength(round - 1);
      dread(0.35);
      dread(0.3);
      expect(sounds.filter((id) => id === 'omen')).toHaveLength(round);
    }
    expect(sounds.filter((id) => id === 'heave')).toHaveLength(2);
    expect(show['dread'](1 / 60, { stake: null } as unknown as Battle)).toBe(0);
  });

  it('심장은 멎을 때가 가까울수록 빨리 뛰고, 되살아나면 바랜 세상이 돌아온다', async () => {
    const { show, sounds } = await stage();
    const beats = (brink: number, fps = 60): number => {
      if (brink) show.handle({ type: 'brink' });
      sounds.length = 0;
      for (let i = 0; i < 3 * fps; i++) show['ebb'](1 / fps, { hero: { brink } } as unknown as Battle);
      return sounds.length / 2;
    };
    const [early, late] = [beats(BRINK.seconds), beats(0.5)];
    expect(late).toBeGreaterThan(early * 1.6);
    expect(Math.abs(beats(0.5, 144) - late)).toBeLessThanOrEqual(1);
    expect(show['faint']).toBeGreaterThan(0.95);
    show.handle({ type: 'rekindle' });
    expect(beats(0)).toBe(0);
    expect(show['faint']).toBeLessThan(0.01);
    beats(4);
    show.reset();
    expect(show['faint']).toBe(0);
  });

  it('쓰러지면 무엇에 쓰러졌는지, 일찍 튀었으면 얼마나 일렀는지 한 줄로 알린다', async () => {
    const { show, words } = await stage();
    const at = new Vector3();
    show.handle({ type: 'hurt', at, dir: new Vector3(0, 0, 1), damage: 40, blow: true, force: new Vector3(0, 0, 1), weight: 1, stake: true, fault: 0.62 });
    show.handle({ type: 'fall', who: 'hero', by: 'slam' });
    expect(words[0]).toBe('0.4초 일렀다');
    expect(words.at(-1)).toMatch(/내려찍기에 쓰러졌다\. 0\.4초 일렀다$/);
  });

  it('새로 생긴 고비마다 연출이 끝까지 돈다', async () => {
    const { show, sounds, words } = await stage();
    show.handle({ type: 'defy' });
    show.handle({ type: 'evade', at: new Vector3(), stake: true } as unknown as BattleEvent);
    show.handle({ type: 'fall', who: 'hero', by: 'heart' });
    expect(words).toEqual(['마지막 숨', '승부수 간파', '심장이 멎었다']);
    expect(sounds).toContain('ignite');
  });
});
