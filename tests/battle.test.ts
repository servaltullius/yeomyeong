import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { masher, reader, type Pilot } from '../src/game/pilots';
import { make } from './ring';

/** 적을 세워 두고 맞붙은 자리에서 시작한다. */
function faceOff(seed = 1) {
  const g = make(seed);
  g.battle.engage();
  g.run(3, () => ({}), () => g.battle.foe.mode === 'stalk');
  return g;
}

describe('전투 규칙', () => {
  it('적이 떨어져 내려 땅을 밟는다', () => {
    const g = faceOff();
    expect(g.count('land')).toBe(1);
    expect(g.foe.position.y).toBe(0);
  });

  it('세 번 이어 베면 걷어 올리기, 쓸기, 내리찍기가 한 번씩 맞는다', () => {
    const g = faceOff();
    g.run(2.6, (t) => ({ slash: Math.floor(t * 60) % 8 === 0 }), () => g.count('hit') >= 3);
    const moves = g.events.flatMap((e) => (e.type === 'hit' ? [e.move] : []));
    expect(moves).toEqual(['rise', 'sweep', 'crash']);
    expect(g.battle.foe.hp).toBe(g.battle.foe.max - 58 - 72 - 130);
  });

  it('멀리서 베면 파고들지만 몸을 뚫고 지나가지 않는다', () => {
    const g = faceOff();
    let min = Infinity;
    g.run(1.2, (t) => {
      min = Math.min(min, g.battle.distance);
      return { slash: t === 0 };
    });
    expect(g.count('hit')).toBe(1);
    expect(min).toBeGreaterThan(6.5);
  });

  it('덜 모으고 떼면 베지 않고, 다 모으고 떼면 뒤로 지나간 뒤 한 박자 늦게 터진다', () => {
    const g = faceOff();
    g.run(0.3, () => ({ charge: true }));
    g.run(0.3);
    expect(g.count('release')).toBe(0);
    const side = Math.sign(g.hero.position.z - g.foe.position.z);
    g.run(1.0, () => ({ charge: true }), () => g.battle.hero.ready);
    expect(g.count('charged')).toBe(1);
    g.run(0.3);
    expect(g.count('graze')).toBe(1);
    expect(g.count('hit')).toBe(0);
    expect(Math.sign(g.hero.position.z - g.foe.position.z)).toBe(-side);
    g.run(1.2, () => ({}), () => g.count('hit') > 0);
    expect(g.count('hit')).toBe(1);
  });

  it('예고를 보고 바로 피하면 완벽 회피가 되고, 가만히 있으면 맞는다', () => {
    let evaded = 0;
    let hurt = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const a = faceOff(seed);
      let told = -1;
      a.run(9, (t) => {
        if (told < 0 && a.count('tell') > 0) told = t;
        // 돌진은 눈앞에 왔을 때, 망치는 내려오기 시작할 때 옆으로 피한다
        const now = told >= 0 && (a.battle.foe.move === 'rush' ? a.battle.distance < 16 : t >= told + (a.battle.foe.move === 'slam' ? 0.34 : 0.28));
        return { dash: now, mx: now ? 1 : 0 };
      }, () => a.count('hurt') + a.count('evade') > 0);
      evaded += a.count('evade');
      const b = faceOff(seed);
      b.run(9, () => ({}), () => b.count('hurt') > 0);
      hurt += b.count('hurt');
    }
    expect(hurt).toBe(6);
    expect(evaded).toBe(6);
  });

  it('적의 장갑은 네 번에 나눠 뜯기고, 내구가 바닥나면 무너진 뒤 폭발한다', () => {
    const g = faceOff();
    g.battle.hero.hp = g.battle.hero.max = 1e6;
    g.run(90, (t) => ({ slash: Math.floor(t * 60) % 7 === 0 }), () => g.battle.foe.mode === 'gone');
    expect(g.count('break')).toBe(4);
    expect(g.count('explode')).toBe(1);
    expect(g.battle.foeAlive).toBe(false);
  });

  it('여명이 쓰러지면 적은 더 때리지 않는다', () => {
    const g = faceOff();
    g.run(60, () => ({}), () => g.battle.hero.mode === 'down');
    expect(g.battle.hero.hp).toBe(0);
    const hurt = g.count('hurt');
    g.run(6);
    expect(g.count('hurt')).toBe(hurt);
  });

  it('다시 시작하면 처음 상태로 돌아온다', () => {
    const g = faceOff();
    g.run(3, (t) => ({ slash: Math.floor(t * 60) % 7 === 0 }));
    g.battle.reset();
    expect(g.battle.foe).toMatchObject({ hp: g.battle.foe.max, mode: 'away', poise: 100 });
    expect(g.battle.hero).toMatchObject({ hp: 100, mode: 'free', hits: 0 });
    g.battle.engage();
    g.run(3, () => ({}), () => g.battle.foe.mode === 'stalk');
    expect(g.battle.foe.mode).toBe('stalk');
  });
});

describe('조작이 먹히는가', () => {
  it('하늘에서 떨어지는 적은 땅을 밟기 전까지 베이지 않는다', () => {
    const g = make();
    g.battle.engage();
    g.run(3, (t) => ({ slash: Math.floor(t * 60) % 6 === 0 }), () => g.count('land') > 0);
    const before = g.events.slice(0, g.events.findIndex((e) => e.type === 'land')).map((e) => e.type);
    expect(before).toContain('swing');
    expect(before).not.toContain('hit');
    const h = make();
    h.battle.engage();
    h.battle.hero.mode = 'coil';
    h.battle.hero.charge = 1;
    h.battle.hero.ready = true;
    h.run(0.4);
    expect(h.count('release')).toBe(1);
    expect(h.count('graze')).toBe(0);
  });

  it('간파한 뒤 모아 베기를 짧게 누르면 곧바로 되받아친다', () => {
    for (const wait of [0, 0.1, 0.4, 0.8]) {
      const g = faceOff(2);
      let told = -1;
      g.run(9, (t) => {
        if (told < 0 && g.count('tell') > 0) told = t;
        const now = told >= 0 && (g.battle.foe.move === 'rush' ? g.battle.distance < 16 : t >= told + (g.battle.foe.move === 'slam' ? 0.34 : 0.28));
        return { dash: now, mx: now ? 1 : 0 };
      }, () => g.count('evade') > 0);
      expect(g.count('evade')).toBe(1);
      g.run(wait);
      const tapped = g.run(0.5, (t) => ({ charge: t < 0.05 }), () => g.count('release') > 0);
      expect(g.count('release')).toBe(1);
      expect(tapped).toBeLessThan(0.05);
      g.run(2.5, () => ({}), () => g.count('hit') > 0);
      expect(g.count('hit')).toBe(1);
    }
  });

  it('멈추면 미리 누른 입력과 모으던 힘을 내려놓는다', () => {
    const g = faceOff();
    g.run(1.2, () => ({ charge: true }), () => g.battle.hero.ready);
    g.battle.letGo();
    g.run(0.4);
    expect(g.count('release')).toBe(0);
    expect(g.battle.hero.mode).toBe('free');
  });

  it('다시 싸울 때 지난 판의 기록이 남지 않는다', () => {
    let source = rng(7);
    const g = make(7, () => source());
    const trace = (): string => {
      const from = g.events.length;
      source = rng(7);
      g.battle.engage();
      g.run(40, (t) => ({ slash: Math.floor(t * 60) % 6 === 0 }), () => !g.battle.foeAlive || g.battle.hero.mode === 'down');
      return g.events.slice(from).map((e) => (e.type === 'hit' || e.type === 'tell' ? `${e.type}:${e.move}` : e.type)).join(' ');
    };
    const first = trace();
    g.battle.reset();
    expect(trace()).toBe(first);
  });
});

describe('뼈대', () => {
  it('어떤 동작에서도 숫자가 깨지지 않고, 오른손이 손잡이에서 벗어나지 않는다', () => {
    const g = faceOff();
    let worst = 0;
    const palm = new Vector3();
    g.run(12, (t) => {
      const w = g.hero.rig.weapon.position;
      const h = g.hero.rig.joint('handR');
      palm.set(0, -0.9, 0).applyQuaternion(h.q).add(h.p);
      worst = Math.max(worst, palm.distanceTo(w));
      expect(Number.isFinite(w.x + w.y + w.z)).toBe(true);
      return { slash: Math.floor(t * 60) % 9 === 0, charge: t % 4 > 3, mx: Math.sin(t), dash: Math.floor(t * 60) % 97 === 0 };
    });
    expect(worst).toBeLessThan(1.2);
  });
});

describe('싸움의 맛', () => {
  const duel = (seed: number, pilot: Pilot, fps = 60): { won: boolean; seconds: number; grazes: number } => {
    const g = make(seed);
    g.battle.engage();
    const seconds = g.run(150, () => pilot(g.battle, 1 / fps), () => !g.battle.foeAlive || g.battle.hero.mode === 'down', fps);
    return { won: !g.battle.foeAlive, seconds, grazes: g.count('graze') };
  };
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  it('화면이 1초에 30번이든 144번이든 같은 연격이 같은 피해를 준다', () => {
    const damage = [30, 60, 144, 240].map((fps) => {
      const g = faceOff();
      let held = 0;
      g.run(3, () => ({ slash: held++ % Math.round(fps / 8) === 0 }), () => g.count('hit') >= 3, fps);
      return g.battle.foe.max - g.battle.foe.hp;
    });
    expect(damage).toEqual([260, 260, 260, 260]);
  });

  it('분사하다 손을 떼면 한 번 긁으며 미끄러지다 서고, 걷다가 서면 긁지 않는다', () => {
    const g = faceOff();
    g.run(1.2, (t) => (t < 0.8 ? { mx: -1 } : {}));
    expect(g.count('skid')).toBe(0);
    let fastest = 0;
    g.run(0.7, () => {
      fastest = Math.max(fastest, g.hero.velocity.length());
      return { mx: 1, boost: true };
    });
    const from = g.hero.position.clone();
    // 멈추는 순간까지만 본다. 더 두면 적이 때려 다시 밀린다
    const took = g.run(1.5, () => ({}), () => g.hero.velocity.length() < 1);
    expect(fastest).toBeGreaterThan(30);
    expect(g.count('skid')).toBe(1);
    expect(g.hero.position.distanceTo(from)).toBeGreaterThan(4);
    expect(g.battle.skidding).toBe(false);
    expect(took).toBeLessThan(1);
  });

  it('칼은 맞는 순간에 베는 중이고, 서 있거나 피하는 동안에는 아니다', () => {
    const g = faceOff();
    expect(g.battle.heroCuts).toBe(false);
    let idle = 0;
    let cutting = 0;
    const seen = new Set<number>();
    g.run(2.6, (t) => {
      if (g.battle.heroCuts) cutting++;
      else if (g.battle.hero.mode === 'attack') idle++;
      if (g.count('hit') > seen.size) {
        seen.add(g.count('hit'));
        expect(g.battle.heroCuts).toBe(true);
      }
      return { slash: Math.floor(t * 60) % 8 === 0 };
    }, () => g.count('hit') >= 3);
    expect(cutting).toBeGreaterThan(0);
    // 치켜들고 거두는 동안에는 궤적이 없어야 한다
    expect(idle).toBeGreaterThan(cutting);
    const d = faceOff(2);
    d.run(0.5, (t) => {
      expect(d.battle.heroCuts).toBe(false);
      return { mx: 1, dash: t === 0, boost: true };
    });
    expect(d.count('dash')).toBe(1);
  });

  it('느린 동작에서도 화면마다 움직인다', () => {
    const g = faceOff();
    // 착지할 때 걸린 멈춤이 풀린 다음부터 잰다
    g.run(0.3);
    g.battle.slowdown(0.22, 1);
    const times: number[] = [];
    g.run(0.5, () => {
      times.push(g.battle.time);
      return {};
    });
    for (let i = 1; i < times.length; i++) expect(times[i]! - times[i - 1]!).toBeCloseTo(0.22 / 60, 6);
  });

  it('베기만 눌러서는 이기지 못한다', () => {
    expect(seeds.filter((s) => duel(s, masher()).won)).toEqual([]);
  });

  it('제자리에 서서 베기만 눌러도 이기지 못한다', () => {
    expect(seeds.filter((s) => duel(s, masher(false)).won)).toEqual([]);
  });

  it('쓰러진 여명에게서 적이 물러난다', () => {
    const g = make(3);
    const pilot = masher();
    g.battle.engage();
    g.run(90, () => pilot(g.battle, 1 / 60), () => g.battle.hero.mode === 'down');
    expect(g.count('hit')).toBeGreaterThan(5);
    // 휘두르던 동작을 마친 다음에 물러난다
    g.run(5);
    expect(g.battle.hero.mode).toBe('down');
    expect(g.battle.distance).toBeGreaterThan(16);
  });

  it('예고를 보고 피하면 0.1초쯤 빗나가도 이긴다', () => {
    const results = seeds.map((s) => duel(s, reader(rng(s + 50), 0.1)));
    expect(results.filter((r) => !r.won)).toEqual([]);
    for (const r of results) expect(r.seconds).toBeLessThan(70);
  });

  it.each([30, 60, 144, 240])('화면이 1초에 %i번이어도 구경하는 싸움에서 간파와 승리가 나온다', (fps) => {
    const results = seeds.map((s) => duel(s, reader(rng(s + 50), 0.04), fps));
    expect(results.filter((r) => r.won).length).toBeGreaterThanOrEqual(9);
    // 화면이 성길수록 피하는 때가 거칠어, 판마다가 아니라 모두 합해 한 판에 한 번꼴인지 본다
    expect(results.reduce((n, r) => n + r.grazes, 0)).toBeGreaterThanOrEqual(seeds.length);
  });
});
