import { describe, expect, it } from 'vitest';
import { FOE } from '../src/game/foes';
import { FOES, type FoeKind } from '../src/game/tune';
import type { FoeMove } from '../src/mech/foeMotions';
import { make, type Ring } from './ring';

/** 스스로 덤비지 않는 적과 gap만큼 떨어져 맞선다. */
function calm(gap = 30, kind: FoeKind = 'mute', seed = 1): Ring {
  const g = make(seed, undefined, kind);
  g.battle.engage();
  g.run(6, () => ({}), () => g.battle.foe.mode === 'stalk');
  g.hush();
  g.stand(gap);
  return g;
}
const hits = (g: Ring): number => g.events.filter((e) => e.type === 'bite' && e.who === 'foe').length;
const wounds = (g: Ring): number => g.events.filter((e) => e.type === 'bite' && e.who === 'hero').length;
/** 적에게서 멀어지거나 둘레를 도는 방향. */
function away(g: Ring, across = false): { mx: number; mz: number } {
  const d = Math.max(g.battle.distance, 0.1);
  const x = (g.hero.position.x - g.foe.position.x) / d;
  const z = (g.hero.position.z - g.foe.position.z) / d;
  return across ? { mx: z, mz: -x } : { mx: x, mz: z };
}

describe('하늘과 에너지', () => {
  it('오르는 동안 에너지가 줄고, 바닥나면 떨어지며, 땅에서 훨씬 빨리 찬다', () => {
    const g = calm(60);
    g.run(1, () => ({ rise: true }));
    expect(g.hero.position.y).toBeGreaterThan(15);
    expect(g.battle.energy.left).toBeLessThan(90);
    g.run(8, () => ({ rise: true }), () => g.battle.energy.dry);
    expect(g.count('dry')).toBe(1);
    const high = g.hero.position.y;
    g.run(0.8, () => ({ rise: true }));
    expect(g.hero.position.y).toBeLessThan(high - 5);
    g.run(6, () => ({}), () => !g.hero.flying);
    expect(g.count('touch')).toBe(1);
    const fill = (rise: boolean): number => {
      const f = calm(60);
      if (rise) f.run(1.2, () => ({ rise: true }));
      f.battle.energy.left = 20;
      f.run(0.5);
      const from = f.battle.energy.left;
      f.run(0.4);
      return f.battle.energy.left - from;
    };
    expect(fill(false)).toBeGreaterThan(fill(true) * 3);
  });

  it('땅에서 달리는 데는 에너지가 들지 않고, 순간 회피에는 든다', () => {
    const g = calm(60);
    g.run(1, () => ({ mx: 1 }));
    expect(g.battle.energy.left).toBe(100);
    g.run(0.02, () => ({ mx: 1, dash: true }));
    expect(g.battle.energy.left).toBe(85);
  });

  it('천장보다 높이 오르지 못한다', () => {
    const g = calm(60);
    let top = 0;
    g.run(6, () => {
      g.battle.energy.left = 100;
      top = Math.max(top, g.hero.position.y);
      return { rise: true };
    });
    expect(top).toBeGreaterThan(40);
    expect(top).toBeLessThan(62);
  });

  it('돌격 분사는 적에게 날아가 걷어차고, 한 번 누를 때 한 번만 나간다', () => {
    const g = calm(60);
    g.run(5, () => ({ assault: true }));
    expect([g.count('assault'), g.count('kick')]).toEqual([1, 1]);
    g.run(0.1);
    g.run(3, () => ({ assault: true }));
    expect(g.count('assault')).toBe(2);
  });

  it('돌격하다 뒤로 당기면 그친다', () => {
    const g = calm(90);
    g.run(2, () => ({ assault: true }), () => g.battle.hero.mode === 'assault');
    g.run(0.1, () => ({ assault: true }));
    g.run(0.1, () => ({ assault: true, ...away(g) }));
    expect(g.battle.hero.mode).toBe('free');
  });

  it('코앞에서 밀어붙이며 돌아도 둘레를 초당 150도 넘게 돌지 않는다', () => {
    const g = calm(8);
    let turned = 0;
    let was = Math.atan2(g.hero.position.x - g.foe.position.x, g.hero.position.z - g.foe.position.z);
    g.run(3, () => {
      const now = Math.atan2(g.hero.position.x - g.foe.position.x, g.hero.position.z - g.foe.position.z);
      turned += Math.abs(Math.atan2(Math.sin(now - was), Math.cos(now - was)));
      was = now;
      const [a, b] = [away(g), away(g, true)];
      return { mx: (b.mx - a.mx) * Math.SQRT1_2, mz: (b.mz - a.mz) * Math.SQRT1_2 };
    });
    expect((turned / 3) * (180 / Math.PI)).toBeLessThan(150);
  });
});

describe('사격', () => {
  it('떠서 옆으로 날면서 팔 포와 유도탄을 함께 쏘고, 이어서 어깨 포와 칼까지 쓴다', () => {
    const g = calm(36);
    const seen = new Set<string>();
    g.run(5, (t) => {
      for (const e of g.events) {
        if (e.type === 'shot' && e.mount && g.hero.flying) seen.add(e.mount);
        if (e.type === 'chase' && g.hero.flying) seen.add('blade');
      }
      return { ...away(g, true), rise: g.hero.position.y < 16, fire: true, pod: t === 0, cannon: t > 1.2 && t < 1.25, slash: t > 2.6 && Math.floor(t * 60) % 8 === 0 };
    });
    expect([...seen].sort()).toEqual(['blade', 'cannon', 'gun', 'pod']);
    expect(g.count('hit')).toBeGreaterThan(0);
    // 팔 포는 유도탄이 나가는 사이에도 멈추지 않는다
    const order = g.events.flatMap((e) => (e.type === 'shot' && e.mount ? [e.mount] : []));
    expect(order.slice(order.indexOf('pod'), order.lastIndexOf('pod'))).toContain('gun');
  });

  it('몸이 맞닿은 거리에서도 총알이 맞는다', () => {
    for (const kind of FOES) {
      const g = calm(7, kind);
      g.run(1.2, () => {
        g.stand(7);
        return { fire: true };
      });
      expect(hits(g)).toBeGreaterThan(5);
    }
  });

  it('탄창이 비면 스스로 장전하고, 다 되면 알린다', () => {
    const g = calm(30);
    g.run(8, () => ({ fire: true }), () => g.battle.readiness('gun') < 1);
    expect(g.count('shot')).toBe(36);
    g.run(1.5, () => ({ fire: true }));
    expect(g.count('shot')).toBe(36);
    g.run(0.5);
    expect(g.count('loaded')).toBe(1);
  });

  it('충격이 쌓이면 균형이 무너지고, 무너진 동안에는 같은 것에 더 아프다', () => {
    const g = calm(30);
    const each = (): number => {
      const from = g.battle.foe.hp;
      const n = hits(g);
      g.run(2, () => ({ fire: true }), () => hits(g) > n);
      return from - g.battle.foe.hp;
    };
    const base = each();
    g.battle.foe.poise = 1;
    g.run(1, () => ({ fire: true }), () => g.count('stagger') > 0);
    expect(g.count('stagger')).toBe(1);
    expect(each()).toBeCloseTo(base * 1.55, 6);
  });

  it('묵언의 왼팔을 뜯으면 연발포를 쏘지 못한다', () => {
    const count = (torn: boolean): number => {
      const g = calm(40);
      const [arm] = FOE.mute.arms;
      g.battle['salvos'].push({ volley: arm!.volley, t: 0, nth: 0, side: true, told: false, needs: arm!.needs });
      if (torn) g.battle['tear']('arms', false, g.foe.position.clone(), g.foe.position.clone().set(0, 0, 1));
      g.battle['sideCool'][0] = 1;
      g.run(2.5);
      return g.count('shot');
    };
    expect(count(false)).toBeGreaterThanOrEqual(FOE.mute.arms[0]!.volley.count);
    expect(count(true)).toBe(0);
  });
});

describe('적의 원거리 공격', () => {
  it.each(FOES)('%s의 유도탄은 가만히 있거나 물러나기만 하면 거의 다 맞고, 닿기 직전에 한 번 튀면 거의 빗나간다', (kind) => {
    const volley = kind === 'mute' ? FOE.mute.attacks.swarm!.volleys![0]! : FOE.after.arms[1]!.volley;
    const taken = (how: 'still' | 'back' | 'dash'): number => {
      const g = calm(36, kind, 2);
      g.battle.hero.hp = g.battle.hero.max = 1e4;
      g.battle['salvos'].push({ volley, t: 0, nth: 0, side: false, told: false, needs: undefined });
      g.run(6.5, () => (how === 'back' ? away(g) : how === 'dash' ? { ...away(g, true), dash: g.battle.alarm < 0.12 } : {}));
      return wounds(g) / volley.count;
    };
    expect(taken('still')).toBeGreaterThan(0.8);
    expect(taken('back')).toBeGreaterThan(0.8);
    expect(taken('dash')).toBeLessThan(0.4);
  });

  it('땅을 훑는 파동은 뛰어오르면 지나가고, 서 있으면 맞는다', () => {
    const lost = (rise: boolean): number => {
      const g = calm(40);
      g.battle['assail']('hush');
      g.run(4.5, () => ({ rise: rise && g.hero.position.y < 12 }), () => g.battle.foe.mode === 'stalk');
      return g.battle.hero.max - g.battle.hero.hp;
    };
    expect(lost(true)).toBe(0);
    expect(lost(false)).toBeGreaterThan(20);
  });

  it.each(FOES.flatMap((kind) => (Object.keys(FOE[kind].attacks) as FoeMove[]).map((move) => [kind, move] as const)))('%s의 %s는 한 번을 통째로 맞아도 만땅인 여명을 쓰러뜨리지 못한다', (kind, move) => {
    for (const gap of [9, 18, 34]) {
      for (const back of [false, true]) {
        const g = calm(gap, kind);
        g.battle['assail'](move);
        g.run(9, () => {
          g.battle['foeCool'] = 1e6;
          return back ? away(g) : {};
        }, () => g.battle.foe.mode !== 'attack' && g.battle.rounds.live.length + g.battle.rounds.rings.length === 0);
        expect(g.battle.hero.hp).toBeGreaterThanOrEqual(25);
      }
    }
  });

  it('밀고 지나가는 난무는 코앞에 붙어 서 있어도 피할 수 없다', () => {
    for (const gap of [8, 11, 14, 20]) {
      const g = calm(gap, 'after');
      g.battle['assail']('storm');
      g.run(8, () => ({}), () => g.battle.foe.mode !== 'attack');
      expect([gap, g.count('hurt')]).toEqual([gap, 4]);
    }
  });
});

describe('여명이 버티는 힘', () => {
  it('충격이 가득 차면 굳고, 그동안 더 아프며, 시간이 지나면 가라앉는다', () => {
    const g = calm(30);
    const hit = (impact: number): number => {
      const from = g.battle.hero.hp;
      g.battle['rattle'](g.battle['loss'](10), impact, g.hero.position.clone(), g.hero.position.clone().setY(0).normalize(), 'slug');
      return from - g.battle.hero.hp;
    };
    expect(hit(60)).toBe(10);
    expect(g.battle.hero.strain).toBe(60);
    hit(60);
    expect([g.count('overload'), g.battle.hero.mode, g.battle.heroShaken]).toEqual([1, 'reel', true]);
    expect(hit(10)).toBeCloseTo(13.5, 6);
    g.run(3);
    hit(50);
    g.run(5);
    expect(g.battle.hero.strain).toBe(0);
  });

  it('수리는 한 판에 세 번이고, 가득 차 있으면 쓰지 않는다', () => {
    const g = calm(60);
    g.run(0.1, () => ({ mend: true }));
    expect(g.battle.hero.kits).toBe(3);
    for (let i = 0; i < 4; i++) {
      g.battle.hero.hp = 20;
      g.run(0.01, () => ({ mend: true }));
      expect(g.battle.hero.hp).toBe(i < 3 ? 60 : 20);
    }
    expect(g.count('mend')).toBe(3);
  });
});

describe('묵언의 두 번째 모습', () => {
  it('절반 아래로 깎이면 한 번만 장갑을 벗어 던지고, 떠서 돌며, 승부수를 건 뒤 파동을 터뜨린다', () => {
    const g = make(2);
    g.battle.engage();
    g.battle.hero.hp = g.battle.hero.max = 1e6;
    g.run(12);
    g.battle.foe.hp = g.battle.foe.max * 0.51;
    g.run(12);
    expect(g.count('ignite')).toBe(0);
    expect(g.battle['roam'].how).toBe('march');
    g.battle.foe.hp = g.battle.foe.max * 0.49;
    g.run(12, () => ({}), () => g.count('ignite') > 0);
    const from = g.events.length;
    expect(g.battle['roam'].how).toBe('glide');
    g.run(30);
    expect(g.count('ignite')).toBe(1);
    const next = g.events.slice(from);
    const tells = next.flatMap((e) => (e.type === 'tell' ? [e.move] : []));
    expect(next.find((e) => e.type === 'stake')).toMatchObject({ move: tells[0] });
    expect(tells[1]).toBe('hush');
    expect(next.some((e) => e.type === 'ring')).toBe(true);
    expect(next.some((e) => e.type === 'shot' && e.who === 'foe' && e.kind === 'shell')).toBe(true);
  });
});
