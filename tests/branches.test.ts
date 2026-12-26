// 칼의 갈래. 같은 단추라도 누른 때와 몸의 자리에 따라 다른 칼이 나간다.
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { EDGES, type EdgeSpec } from '../src/game/arms';
import type { BattleEvent, Intent, Strike } from '../src/game/battle';
import { keyed, reader, type Pilot } from '../src/game/pilots';
import { FIRST, PLAIN } from '../src/game/tune';
import { LINES, type Line } from '../src/parts/catalog';
import { ahead, duel, mean } from './duels';
import { meet } from './hunting';
import { IDLE, make } from './ring';

/** 덤비지 않는 상대와 gap만큼 떨어져 선다. up은 여명이 떠 있는 높이다. */
function face(gap: number, up = 0, edge: Line = 'dawn') {
  const g = make(1);
  g.battle.fit({ ...PLAIN, kit: { ...PLAIN.kit, edge } }, FIRST);
  g.battle.reset();
  g.battle.engage();
  g.run(4, () => ({}), () => g.battle.foe.mode === 'stalk');
  g.run(0.4);
  g.hush();
  g.stand(gap);
  g.battle.foe.poise = g.battle.foe.guard = 1e6;
  if (up) {
    g.hero.position.y = up;
    g.hero.flying = true;
  }
  g.events.length = 0;
  const lost = (): number => g.battle.foe.max - g.battle.foe.hp;
  const of = <T extends BattleEvent['type']>(type: T) => g.events.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === type);
  const moves = (): Strike[] => of('hit').map((e) => e.move);
  return { ...g, lost, of, moves };
}
type Face = ReturnType<typeof face>;

/** 정한 때마다 칼을 한 번씩 누른다. at은 시작하고 지난 시간(초)이다. */
const taps = (...at: number[]): ((t: number) => boolean) => {
  let next = 0;
  return (t) => next < at.length && t >= at[next]! - 1e-9 && ++next > 0;
};
/** 옆으로 튀고, 그 몸으로 벤다. */
const veer = (g: Face, mx: number, fps = 60, more: readonly number[] = []): void => {
  const slash = taps(0.1, ...more);
  g.run(1.6, (t) => ({ dash: t === 0, mx: t < 0.3 ? mx : 0, slash: slash(t) }), () => g.count('hit') > more.length, fps);
};
/** 멀리서 돌격해 상대의 앞에서 누른다. */
const charge = (g: Face, press: (g: Face) => Partial<Intent>, until: () => boolean, fps = 60): number =>
  g.run(3, () => ({ assault: g.count('kick') === 0 && g.count('swing') === 0, ...press(g) }), until, fps);
const pierce = (g: Face, fps = 60): number => charge(g, () => ({ slash: g.battle.hero.mode === 'assault' && g.battle.distance < 34 && g.count('swing') === 0 }), () => g.count('hit') > 0, fps);
const FPS = [30, 60, 144, 240];

describe('회피하다 꺾어 벤다', () => {
  it('튄 쪽의 옆구리로 돌아 나가며 베고, 허리 베기로 이어진다', () => {
    for (const mx of [1, -1]) {
      const g = face(14);
      const from = g.battle.azimuth;
      veer(g, mx);
      expect(g.moves()).toEqual(['veer']);
      expect(g.lost()).toBe(58);
      g.run(0.25);
      expect(Math.abs(g.battle.azimuth - from)).toBeGreaterThan(45);
      const on = face(14);
      veer(on, mx, 60, [0.45]);
      expect(on.moves()).toEqual(['veer', 'sweep']);
    }
  });

  it('무너진 상대의 둘레에서는 돌아 나간 자리의 이음매를 쥐고, 다음 칼까지 놓지 않는다', () => {
    for (const [mx, slot] of [[1, 'shoulders'], [-1, 'arms']] as const) {
      const g = meet();
      g.fell(0, 12);
      expect(g.battle.seam.slot).toBe('legs');
      const slash = taps(0.1, 0.45);
      g.run(1.4, (t) => ({ dash: t === 0, mx: t < 0.2 ? mx : 0, slash: slash(t) }), () => g.count('tear') > 0);
      expect(g.of('crack').map((e) => e.slot)).toEqual([slot]);
      expect(g.of('tear').map((e) => e.site)).toEqual([slot]);
    }
  });

  it('비스듬히 파고들며 꺾어 베어도 회피의 무적이 남은 만큼 이어진다', () => {
    const g = face(14);
    g.send('sweep', 12);
    let at = -1;
    g.run(4, (t) => {
      const left = g.battle.incoming?.left ?? 9;
      if (at < 0 && left <= 0.21) at = t;
      return { dash: t === at, mx: 1, mz: 1, slash: at >= 0 && t >= at + 0.1 && t < at + 0.12 };
    }, () => g.count('evade') + g.count('hurt') > 0);
    expect([g.count('evade'), g.count('hurt')]).toEqual([1, 0]);
    // 피한 다음 그 칼이 그대로 나가 맞는다
    g.run(1.5, () => ({}), () => g.count('hit') > 0);
    expect(g.moves()).toEqual(['veer']);
    // 그 칼을 거두기 전에 누르면 곧바로 되받아친다
    g.run(0.1);
    g.run(1.5, (t) => ({ slash: t === 0, charge: t === 0 }), () => g.count('hit') > 1);
    expect(g.moves()).toEqual(['veer', 'flash']);
  });
});

describe('회피로 끊은 칼', () => {
  /** 베고 나서 정한 때마다 튀고, 0.1초 뒤에 벤다. */
  const weave = (edge: Line, ...at: number[]): Face => {
    const g = face(9, 0, edge);
    const [dash, slash] = [taps(...at), taps(0, ...at.map((t) => t + 0.1))];
    g.run(at.at(-1)! + 0.6, (t) => ({ dash: dash(t), slash: slash(t), mx: 1 }));
    return g;
  };

  it('이어 베던 차례가 남고, 차례를 다 쓰면 칼이 식는다', () => {
    const two = weave('dawn', 0.4);
    expect(two.of('swing').map((e) => e.move)).toEqual(['rise', 'veer']);
    expect(two.battle.readiness('blade')).toBe(1);
    const three = weave('dawn', 0.4, 1);
    expect(three.of('swing').map((e) => e.move)).toEqual(['rise', 'veer', 'veer']);
    expect(three.battle.readiness('blade')).toBeLessThan(1);
    // 차례가 짧은 칼은 그만큼 먼저 식는다
    expect(weave('mute', 0.4).battle.readiness('blade')).toBeLessThan(1);
  });

  it('쉬지 않고 튀면 맞지는 않지만 간파가 되지 않는다', () => {
    const dodge = (early: boolean): [number, number] => {
      const g = face(14);
      g.send('sweep', 12);
      let first = -1;
      let second = false;
      g.run(4, (t) => {
        const left = g.battle.incoming?.left ?? 9;
        if (early && first < 0 && left <= 0.56) first = t;
        const now = !second && left <= 0.11;
        second ||= now;
        return { dash: t === first || now, mx: 1 };
      }, () => g.count('evade') + g.count('hurt') > 0);
      return [g.count('evade'), g.count('hurt')];
    };
    expect(dodge(false)).toEqual([1, 0]);
    expect(dodge(true)).toEqual([0, 0]);
  });

  it.each(['mute', 'after'] as const)('%s: 아무것도 보지 않고 회피와 칼과 포를 모두 두드리면 세 판에 한 판쯤밖에 이기지 못한다', (kind) => {
    const drum = (): Pilot => {
      let [cut, hop] = [0, 0];
      return keyed((b, dt) => {
        cut -= dt;
        hop -= dt;
        const [slash, dash] = [cut <= 1e-6, hop <= 1e-6];
        if (slash) cut += 0.1;
        if (dash) hop += 0.45;
        const { x, z } = ahead(b);
        return { ...IDLE, mx: x, mz: z, slash, dash, fire: true, pod: b.readiness('pod') === 1 };
      });
    };
    const fights = [2, 4, 7, 10].flatMap((danger) => [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => duel({ kind, seed, danger, pilot: drum() }).won));
    expect(fights.filter((won) => won).length).toBeLessThan(fights.length * 0.4);
  }, 60_000);
});

describe('무너뜨린 칼 다음', () => {
  it('내리찍어 무너뜨린 칼을 거두는 동안 언제 누르든, 다 거두면 그 칼이 나간다', () => {
    for (const after of [0, 0.1, 0.3, 0.6]) {
      const g = face(9);
      g.battle.foe.poise = g.battle.foe.guard = 10;
      g.battle['begin'](2);
      g.run(2, () => ({}), () => g.count('stagger') > 0);
      expect([g.moves(), g.count('stagger')]).toEqual([['crash'], 1]);
      g.run(after);
      expect(g.battle.hero.mode).toBe('attack');
      g.run(2, (t) => ({ slash: t === 0 }), () => g.count('swing') > 1);
      expect(g.count('swing'), `${after}초 뒤`).toBe(2);
      expect(g.battle.foe.mode).toBe('stagger');
    }
  });

  it('이어 베다가 연계가 짧은 칼을 박아도 처음부터 이어진다', () => {
    const g = face(9, 0, 'after');
    let next = 0;
    g.run(6, (t) => {
      const slash = t >= next - 1e-9;
      if (slash) next += 0.1;
      return { slash };
    }, () => g.battle.hero.combo === 3 && g.battle.hero.mode === 'attack');
    const tune = g.battle['tune'];
    g.battle['tune'] = { ...tune, kit: { ...tune.kit, edge: 'mute' } };
    g.battle['go']('free');
    g.run(0.5, (t) => ({ slash: t === 0 }), () => g.battle.hero.mode === 'attack');
    expect(g.battle.hero.combo).toBe(0);
  });
});

describe('돌격에서 갈라지는 길', () => {
  it('누르지 않으면 걷어차고, 칼을 누르면 걷어차지 않고 꿰뚫는다', () => {
    const kick = face(60);
    charge(kick, () => ({}), () => kick.count('kick') > 0);
    expect(kick.count('kick')).toBe(1);
    const g = face(60);
    pierce(g);
    expect([g.moves(), g.count('kick')]).toEqual([['thrust'], 0]);
    expect(g.lost()).toBeCloseTo(74 * 1.35, 6);
  });

  it('꿰뚫으면 상대를 밀고 가고, 덤비려던 상대는 더 크게 흔들린다', () => {
    const shaken = (attacking: boolean): number => {
      const g = face(60);
      if (attacking) {
        g.battle['assail']('slam');
        g.battle['foeT'] = -0.9;
      }
      const poise = g.battle.foe.poise;
      pierce(g);
      expect(g.moves()).toEqual(['thrust']);
      return poise - g.battle.foe.poise;
    };
    expect(shaken(true)).toBeCloseTo(shaken(false) * 1.6, 6);
  });

  it('걷어찬 몸으로 누르면 곧장 내리찍는다', () => {
    const g = face(60);
    charge(g, () => ({}), () => g.count('kick') > 0);
    const t = g.run(2, (s) => ({ slash: s > 0.24 && s < 0.26 }), () => g.count('hit') > 0);
    expect(g.moves()).toEqual(['crash']);
    expect(g.lost()).toBe(62 + 130);
    // 서서 잇는 내리찍기는 세 번째에야 나온다
    expect(t).toBeLessThan(0.8);
    // 발이 닿는 순간에 맞춰 눌러도 맞물린다
    const on = face(60);
    charge(on, () => ({}), () => on.count('kick') > 0);
    on.run(2, (s) => ({ slash: s === 0 }), () => on.count('hit') > 0);
    expect(on.lost()).toBeCloseTo(62 + 130 * 1.4, 6);
  });

  it('걷어차인 상대는 물러나지 못해, 언제 눌러도 내리찍기가 닿는다', () => {
    for (const kind of ['mute', 'after'] as const) for (const late of [0.05, 0.12, 0.2, 0.3]) {
      const g = meet({ kind, gap: 60 });
      g.run(3, () => ({ assault: true }), () => g.count('kick') > 0);
      const slash = taps(late);
      g.run(1.4, (t) => ({ slash: slash(t) }), () => g.count('hit') > 0);
      expect(g.of('hit').map((e) => e.move), `${kind} ${late}초`).toEqual(['crash']);
    }
  });

  it('걷어찬 몸으로 상승을 누르면 높이 솟고, 거기서 내리꽂는다', () => {
    const g = face(60);
    charge(g, () => ({}), () => g.count('kick') > 0);
    const left = g.battle.energy.left;
    g.run(0.2, () => ({ rise: true }));
    g.run(0.45);
    expect(g.hero.position.y).toBeGreaterThan(10);
    expect(g.battle.energy.left).toBeGreaterThan(left - 8);
    g.run(1.5, (t) => ({ slash: t === 0 }), () => g.count('hit') > 0);
    expect(g.moves()).toEqual(['plunge']);
  });

  it('걷어차인 잔광은 잠깐 떠오르지도 흘러 피하지도 못해, 솟은 여명이 위를 잡고 내리꽂는다', () => {
    const above = (kicked: boolean): number => {
      const g = meet({ kind: 'after', gap: 60 });
      if (kicked) {
        g.run(3, () => ({ assault: true }), () => g.count('kick') > 0);
        expect(g.count('kick')).toBe(1);
      } else g.stand(12);
      g.run(0.7, () => ({ rise: true }));
      const high = g.hero.position.y - g.foe.position.y;
      if (kicked) {
        g.run(1.5, (t) => ({ slash: t === 0 }), () => g.count('hit') > 0);
        expect(g.of('hit').map((e) => e.move)).toEqual(['plunge']);
      }
      return high;
    };
    expect(above(true)).toBeGreaterThan(above(false) + 5);
  });

  it('회피에서 돌격으로 넘어가는 동안 달리던 빠르기를 잃지 않는다', () => {
    const g = face(90);
    let slow = Infinity;
    g.run(1.2, (t) => ({ dash: t === 0, assault: true, mz: 1 }), () => {
      if (g.battle.hero.mode === 'spool') slow = Math.min(slow, g.hero.velocity.length());
      return g.battle.hero.mode === 'assault';
    });
    expect(slow).toBeGreaterThan(38);
  });
});

describe('위에서 내리꽂는다', () => {
  const dive = (up: number, fps = 60): Face => {
    const g = face(22, up);
    g.run(1.5, (t) => ({ slash: t === 0 }), () => g.count('hit') > 0, fps);
    return g;
  };

  it('높은 데서 꽂힐수록 세고, 땅이 갈라진다', () => {
    const [low, mid, high] = [10, 18, 30].map((up) => dive(up)) as [Face, Face, Face];
    for (const g of [low, mid, high]) expect(g.moves()).toEqual(['plunge']);
    expect(low.lost()).toBeLessThan(mid.lost());
    expect(mid.lost()).toBeLessThan(high.lost());
    expect(high.lost()).toBeLessThanOrEqual(115 * 2 + 1e-6);
    high.run(0.6);
    expect(high.count('plow')).toBe(1);
  });

  it('조금 뜬 것이나 너무 먼 것은 내리꽂지 않는다', () => {
    expect(dive(5).moves()).toEqual(['rise']);
    const far = face(42, 20);
    far.run(1.5, (t) => ({ slash: t === 0 }), () => far.count('hit') > 0);
    expect(far.moves()).toEqual(['rise']);
  });

  it('내리꽂은 칼도 내리찍은 칼처럼 식어야 다시 쓴다', () => {
    const g = dive(20);
    expect(g.battle.readiness('blade')).toBeLessThan(1);
    g.run(1.4);
    g.run(0.05, (t) => ({ slash: t === 0 }));
    expect(g.of('click').map((e) => e.mount)).toEqual(['blade']);
  });
});

describe('맞는 순간에 맞춰 누른다', () => {
  /** 첫 칼이 맞고 late초 뒤에 한 번 누른다. */
  const follow = (late: number, fps = 60): Face & { seconds: number } => {
    const g = face(9);
    let hit = -1;
    let done = false;
    const seconds = g.run(3, (t) => {
      if (hit < 0 && g.count('hit') > 0) hit = t;
      const now = hit >= 0 && !done && t >= hit + late - 1e-9;
      done ||= now;
      return { slash: t === 0 || now };
    }, () => g.count('hit') > 1, fps);
    return { ...g, seconds };
  };

  it('다음 칼이 1.4배 세고 달아올라 있고, 그냥 이을 때보다 빨리 나간다', () => {
    const [on, off] = [follow(0.08), follow(0.28)];
    expect([on.count('mesh'), off.count('mesh')]).toEqual([1, 0]);
    expect(on.lost()).toBeCloseTo(58 + 72 * 1.4, 6);
    expect(on.of('swing').map((e) => e.geared)).toEqual([false, true]);
    // 온 무게를 실은 칼은 이음 칼이라도 크게 박힌다
    expect([on, off].map((g) => g.of('hit').map((e) => e.heavy))).toEqual([[false, true], [false, false]]);
    expect(off.lost()).toBe(58 + 72);
    expect(on.seconds).toBeLessThan(off.seconds - 0.05);
  });

  it('쉬지 않고 두드리는 손은 얻지 못한다', () => {
    for (const every of [0.05, 0.1, 0.134, 0.2]) {
      const g = face(9);
      let next = 0;
      g.run(6, (t) => {
        const slash = t >= next - 1e-9;
        if (slash) next += every;
        return { slash };
      });
      expect(g.count('hit')).toBeGreaterThan(3);
      expect(g.count('mesh'), `${every}초마다`).toBe(0);
    }
  });

  it('마지막 칼을 맞물리면 칼이 식는 시간이 절반이 된다', () => {
    const g = face(22, 20);
    g.run(1.5, (t) => ({ slash: t === 0 }), () => g.count('hit') > 0);
    const hot = g.battle.hero.heat;
    g.run(0.02, () => ({ slash: true }));
    expect(g.count('mesh')).toBe(1);
    expect(g.battle.hero.heat).toBeCloseTo(hot / 2, 1);
  });
});

/** 같은 눈으로 피하고 같은 틈에 벤다. timed면 맞은 순간을 따라 한 번씩 누르고, 아니면 0.1초마다 두드린다. */
function hand(seed: number, timed: boolean): Pilot {
  const fight = reader(rng(seed + 50), 0.12);
  let last = 0;
  return (b, dt) => {
    const want = fight(b, dt);
    if (!timed || (b.hero.mode !== 'attack' && b.hero.mode !== 'chase')) return want;
    const since = b['clock'] - b['struckAt'];
    const press = since > 0.08 && b['struckAt'] !== last;
    if (press) last = b['struckAt'];
    return { ...want, slash: press, charge: press };
  };
}

describe('맞추는 손과 두드리는 손', () => {
  it.each(['mute', 'after'] as const)('%s: 맞는 순간에 맞춰 누르는 쪽이 한참 빨리 이긴다', (kind) => {
    const time = (timed: boolean): number => mean([1, 2, 3, 4, 5, 6].map((seed) => {
      const g = duel({ kind, seed, pilot: hand(seed, timed) });
      expect(g.won).toBe(true);
      return g.seconds;
    }));
    expect(time(true)).toBeLessThan(time(false) * 0.95);
  }, 60_000);
});

describe('칼의 계열', () => {
  /** 0.1초마다 두드려 칼이 식을 때까지 나온 칼들. */
  const chain = (edge: Line): Strike[] => {
    const g = face(9, 0, edge);
    let next = 0;
    g.run(6, (t) => {
      const slash = t >= next - 1e-9;
      if (slash) next += 0.1;
      return { slash };
    }, () => g.battle.hero.heat > 0);
    return g.of('swing').map((e) => e.move as Strike).concat(g.battle['strike']);
  };

  it.each([['dawn', ['rise', 'sweep', 'crash']], ['mute', ['sweep', 'crash']], ['after', ['rise', 'sweep', 'rise', 'sweep', 'crash']]] as const)('%s: 정한 차례대로 잇고 내리찍기로 끝난다', (edge, want) => {
    expect(chain(edge)).toEqual(want);
  });

  it('무거울수록 한 번이 세고 느리며, 가벼울수록 여러 번 빨리 벤다', () => {
    const by = (key: keyof EdgeSpec) => (['mute', 'dawn', 'after'] as const).map((line) => EDGES[line][key] as number);
    for (const key of ['rest', 'crush', 'bite'] as const) expect(by(key), key).toEqual([...by(key)].sort((a, b) => b - a));
    expect(by('pace')).toEqual([...by('pace')].sort((a, b) => a - b));
    for (const line of LINES) expect(EDGES[line].combo.at(-1)!.name).toBe('crash');
  });
});

describe('이어지는 손', () => {
  it('뜯어낸 순간 에너지가 가득 차고 칼이 식어, 곧바로 다시 날아든다', () => {
    const g = meet();
    g.fell();
    g.battle.energy.spend(70);
    g.battle.hero.heat = 2;
    g.flash();
    expect(g.count('tear')).toBe(1);
    expect(g.battle.energy.left).toBe(g.battle.energy.full);
    expect(g.battle.readiness('blade')).toBe(1);
  });

  it('칼을 거두는 동안 왼팔이 먼저 풀려 포를 쏜다', () => {
    const g = face(9);
    let shots = 0;
    g.run(0.9, (t) => ({ slash: t === 0, fire: t > 0.1 }), () => {
      if (g.battle.hero.mode === 'attack') shots = g.count('shot');
      return false;
    });
    expect(shots).toBeGreaterThan(1);
  });

  it('맞힌 칼은 상승으로 끊고 솟는다', () => {
    const g = face(9);
    g.run(1, (t) => ({ slash: t === 0 }), () => g.count('hit') > 0);
    g.run(0.35, () => ({ rise: true }));
    expect(g.hero.flying).toBe(true);
    expect(g.battle.hero.mode).toBe('free');
  });
});

describe('화면 빠르기', () => {
  // 칼이 박혀 멈출 때 그 화면의 남은 시간을 버리면, 화면이 느릴수록 많이 버려서 여러 번 이을수록 어긋난다
  it.each(['dawn', 'mute', 'after'] as const)('%s: 다섯 번을 이어 눌러도 초당 30장과 60장에서 같은 칼이 같은 만큼 벤다', (edge) => {
    for (const gap of [9, 20]) for (const beat of [9, 11, 13, 15]) {
      const [slow, fast] = [30, 60].map((fps) => {
        const g = face(gap, 0, edge);
        g.battle.foe.hp = g.battle.foe.max = 1e6;
        const slash = taps(...[0, 1, 2, 3, 4].map((i) => (i * beat) / 30));
        g.run((4 * beat) / 30 + 1.5, (t) => {
          g.hush();
          return { slash: slash(t) };
        }, () => false, fps);
        return [g.moves(), g.count('mesh'), g.lost().toFixed(1)];
      });
      expect(slow, `${gap}m, ${beat}/30초마다`).toEqual(fast);
    }
  });

  it('초당 30장이든 240장이든 같은 때에 누르면 같은 칼이 나가고 같은 만큼 벤다', () => {
    const all = FPS.map((fps) => {
      const side = face(14);
      veer(side, 1, fps);
      const run = face(60);
      pierce(run, fps);
      const high = face(22, 20);
      high.run(1.5, (t) => ({ slash: t === 0 }), () => high.count('hit') > 0, fps);
      const heel = face(60);
      charge(heel, () => ({ slash: heel.battle.hero.mode === 'kick' }), () => heel.count('hit') > 0, fps);
      const beat = face(9);
      const slash = taps(0, 0.4);
      beat.run(1.4, (t) => ({ slash: slash(t) }), () => beat.count('hit') > 1, fps);
      return [side, run, high, heel, beat].map((g) => [g.moves(), g.count('mesh'), g.lost()] as const);
    });
    all.forEach((one, i) => {
      expect(one.map(([moves, meshed]) => [moves, meshed]), `초당 ${FPS[i]}장`).toEqual(all[0]!.map(([moves, meshed]) => [moves, meshed]));
      // 내리꽂은 높이는 걸음의 크기만큼 어긋난다
      one.forEach(([, , lost], n) => expect(lost / all[0]![n]![2], `초당 ${FPS[i]}장`).toBeCloseTo(1, 1.7));
    });
  });
});
