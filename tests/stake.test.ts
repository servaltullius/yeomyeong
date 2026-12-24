// 판의 고비. 온 힘을 실은 승부수, 상대의 마지막 숨, 여명의 궁지가 약속한 대로 뒤집히는지 본다.
import { PerspectiveCamera, Scene, Texture, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Synth } from '../src/audio/synth';
import { BRINK, TIMELY, type Battle, type BattleEvent } from '../src/game/battle';
import { CALL, Dials, MEMO, SILL } from '../src/game/dials';
import { FOE } from '../src/game/foes';
import { blame, incoming, slip, stake, vitals } from '../src/game/readout';
import { RIM, Ring, type Aimer } from '../src/game/ring';
import { Sight } from '../src/game/sight';
import { LORE } from '../src/lore';
import type { Scope } from '../src/ui/scope';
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
  /** 그린 글자와 호를 적는 붓. */
  const brush = () => {
    const tags: string[] = [];
    const arcs: { r: number; color: string }[] = [];
    const c = new Proxy({ wide: 1600, high: 900 } as Record<string, unknown>, {
      get: (own, key: string) => own[key] ?? (key === 'tag' ? (text: string) => void tags.push(text) : key === 'arc' ? (_x: number, _y: number, r: number, _a: number, _b: number, { color }: { color: string }) => void arcs.push({ r, color }) : () => 0),
    });
    return { c: c as unknown as Scope, tags, arcs };
  };

  it('승부수의 원은 닿을 때까지 줄곧 조여들고, 띠에 들어선 동안에만 누르라고 한다', () => {
    const g = meet();
    dare(g, ['slam', 11]);
    let last = Infinity;
    let pressed = 0;
    g.run(4, () => {
      const { c, tags, arcs } = brush();
      new Ring(c)['stake'](g.battle);
      const now = stake(g.battle);
      if (!now) return {};
      expect(tags.includes('SHIFT')).toBe(now.now);
      expect(tags).toContain('승부수');
      if (now.now) pressed++;
      expect(arcs[1]!.r).toBeLessThanOrEqual(last);
      last = arcs[1]!.r;
      return {};
    }, () => g.count('hurt') > 0);
    expect(pressed).toBeGreaterThan(8);
  });

  it('승부수가 날아드는 동안에는 여느 공격의 붉은 원이 함께 조여들지 않는다', () => {
    const drawn = (daring: boolean, hasty = false): number => {
      const g = meet();
      if (daring) dare(g, ['slam', 11]);
      g.run(1 / 60, () => ({ dash: hasty }));
      if (!daring) g.send('slam', 11);
      g.run(3, () => ({}), () => g.count('tell') > 0);
      const { c, arcs } = brush();
      const ring = new Ring(c);
      ring.warn();
      ring['threat'](g.battle, []);
      return arcs.length;
    };
    expect(drawn(false)).toBe(1);
    // 띠와 원뿐이다. 참지 못하고 먼저 튀었으면 띠도 사라진다
    expect(drawn(true)).toBe(2);
    expect(drawn(true, true)).toBe(1);
  });

  it('화면 밖에서 날아오는 것은 이름과 방향을 알리고, 보이는 것은 되풀이하지 않는다', () => {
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
    expect(side!.name).toBe(seen.name);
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
      for (const [wide, high] of [[1600, 900], [1600, 1000], [1600, 2844]] as const) for (const lid of [SILL, CALL.low]) {
        const put: [name: string, top: number, low: number][] = [];
        const c = new Proxy({ wide, high } as Record<string, unknown>, {
          get: (own, key: string) => own[key] ?? (key === 'tag' || key === 'text' ? (name: string, _x: number, at: number, size: number) => {
            const half = size * (key === 'tag' ? 0.72 : 0.5);
            put.push([name, at - half, at + half]);
          } : () => 0),
        }) as unknown as Scope;
        const ring = new Ring(c);
        ring.lid = lid;
        // 고리는 화면 가장자리에서 이만큼까지 간다. 오르내리며 자리를 바꾸는 동안에도 지켜야 한다
        const [top, low] = [280 - high / 2, high / 2 - 250];
        const steps = Array.from({ length: 41 }, (_, i) => top + ((low - top) * i) / 40);
        for (const y of [...steps, ...steps.toReversed()]) {
          put.length = 0;
          ring.y = y;
          ring['foe'](now, prey);
          ring['mine'](now);
          ring['threat'](now, []);
          for (const [i, [name, up, down]] of put.entries()) {
            seen.add(name);
            const say = (what: string): void => void bad.add(`${mine}, ${its}, ${comes}, ${high}, ${lid}: ${name} ${what}`);
            if (up < lid - high / 2) say('위쪽 글');
            if (down > high / 2 - MEMO - 14) say('안내 글');
            // 승부수는 자리를 바꾸지 않고 아래에 머무는 대신, 고리가 바닥에 가까우면 아래쪽 계기에 걸친다. 상대를 보는 안쪽은 비운다
            if (down > y - RIM + 3 && up < y + (name === '승부수' ? 106 : RIM - 3)) say('고리 속');
            for (const [other, a, b] of put.slice(i + 1)) if (a < down && b > up) say(other);
          }
        }
      }
    }
    expect([...seen].sort()).toEqual(['SHIFT', '끝낼 때', '마지막 숨', '무너짐', '승부수', '심장 5', '읽힘', '자세 무너짐', '추진 바닥남', LORE.inbound.shell].sort());
    expect([...bad]).toEqual([]);
  });

  // 위쪽 끝을 잘게 넘나들 때와, 뛰어 찍는 승부수를 따라 화면을 크게 오르내릴 때
  it.each([[40, -90, 12], [100, -90, 60], [200, -120, 45]])('고리가 %i와 %i 사이를 오르내려도 승부수의 이름표는 한 번만 자리를 옮긴다', (low, top, each) => {
    const g = meet({ kind: 'mute' });
    dare(g, BLOW.mute);
    let at = NaN;
    const c = new Proxy({ wide: 1600, high: 900 } as Record<string, unknown>, {
      get: (own, key: string) => own[key] ?? (key === 'tag' ? (name: string, _x: number, y: number) => void (name === '승부수' && (at = y)) : () => 0),
    }) as unknown as Scope;
    const ring = new Ring(c);
    const sides = Array.from({ length: 480 }, (_, i) => {
      ring.draw(1 / 60, g.battle, [0, i % (each * 2) < each ? low : top], [], 0, 0);
      return at > ring.y;
    });
    expect(new Set(sides).size).toBe(2);
    expect(sides.filter((side, i) => i > 0 && side !== sides[i - 1])).toHaveLength(1);
  });

  it.each([90, 75, 60, 120, -90, -60])('%i도 쪽 화면 밖에서 오는 것의 이름은 SHIFT와 무너짐에 깔리지 않는다', (deg) => {
    const g = meet({ kind: 'mute' });
    const measure = (line: string, size: number): number => line.length * size * 0.9;
    const put = new Map<string, readonly [left: number, top: number, right: number, low: number]>();
    const draw = (part: number) => (line: string, x: number, y: number, size: number, look: string | { align?: string }): void => {
      const [wide, align] = [measure(line, size) + (part > 0.5 ? size * 1.1 : 0), typeof look === 'object' ? look.align : 'center'];
      const left = align === 'left' ? x : align === 'right' ? x - wide : x - wide / 2;
      put.set(line, [left, y - size * part, left + wide, y + size * part]);
    };
    const tools: Record<string, unknown> = { wide: 1600, high: 900, measure, tag: draw(0.72), text: draw(0.5) };
    const ring = new Ring(new Proxy(tools, { get: (own, key: string) => own[key] ?? (() => 0) }) as unknown as Scope);
    const battle = Object.create(g.battle, { inbound: { value: { kind: 'shell', left: 0.1, at: g.foe.position } } }) as Battle;
    ring['foe'](battle, Object.create(g.battle.prey!, { stunned: { value: true } }) as NonNullable<Battle['prey']>);
    ring['threat'](battle, [{ name: '파수병', toward: (deg * Math.PI) / 180, full: 1 }]);
    const [left, top, right, low] = put.get('파수병')!;
    for (const line of ['SHIFT', '무너짐']) {
      const [l, t, r, b] = put.get(line)!;
      expect(right < l || left > r || low < t || top > b, line).toBe(true);
    }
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
      dials.offer(now);
      return [...put];
    };
    expect(look(battle)).toContain('F');
    expect(look(Object.create(battle, { stake: { value: { left: 1 } } }) as Battle)).toEqual([]);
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
      [sight.ring.x, sight.ring.y] = [(x * wide) / 2, (-y * high) / 2 - drop];
      const at = new Vector3(x, y, 0.9).unproject(eye);
      sight['seam']({ seam: { slot: 'shoulders', lit: true }, cracks: { shoulders: 0.5 }, kind: 'mute' } as unknown as Battle, { camera: eye, seam: () => at, seat: () => at, staged: 0 });
    }
    expect(cut).toEqual([]);
  });

  it('방위 창의 표시는 상대가 바로 앞에 붙어 있어도 화면에서 보이는 쪽에 찍힌다', () => {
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
      new Sight(c as unknown as Scope).draw(1 / 60, g.battle, { camera, seam: () => new Vector3(), seat: () => new Vector3(), staged: 0 }, null, 0);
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

  it.each([1920, 1440, 1080, 700])('안내 글은 겨눔 고리가 다니는 곳 아래에 서고, 폭이 %i인 창에서도 붙박인 계기를 덮지 않는다', async (wide) => {
    const { Hud } = await import('../src/game/hud');
    const { taken } = await import('../src/game/dials');
    const rows: [number, number, number][] = [];
    // 한 글자의 폭을 크기의 0.9배로 보고 접는다. 실제 글꼴보다 넉넉하다
    const measure = (text: string, size: number): number => text.length * size * 0.9;
    const wrap = (text: string, size: number, most: number): string[] => text.match(new RegExp(`.{1,${Math.floor(most / (size * 0.9))}}`, 'g'))!;
    const scope = { wide, high: 1080, measure, wrap, shade: () => {}, text: (text: string, x: number, y: number, size: number) => void rows.push([x - measure(text, size) / 2, y, x + measure(text, size) / 2]) };
    const board = Object.assign(Object.create(Hud.prototype) as object, { scope }) as unknown as InstanceType<typeof Hud>;
    board['whisper']('붉은 원이 띠에 들 때 Shift를 누르면 상대가 무너진다', 1);
    expect(rows.length).toBeGreaterThan(0);
    for (const [left, y, right] of rows) {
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
