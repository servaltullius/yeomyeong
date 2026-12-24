// 상대의 솜씨. 이어 치기, 버릇 읽기, 막고 밀고 오기, 마지막 승부, 그리고 잡졸의 협공과 내리꽂기.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { HERO_RADIUS } from '../src/game/battle';
import type { BattleEvent } from '../src/game/events';
import { FOE, type Sight } from '../src/game/foes';
import { Habits, WONT } from '../src/game/habits';
import { reader } from '../src/game/pilots';
import { TROOP } from '../src/game/troops';
import type { FoeKind } from '../src/game/tune';
import type { FoeAttack, FoeMove } from '../src/mech/foeMotions';
import { duel } from './duels';
import { meet } from './hunting';
import { raid } from './raid';
import { IDLE } from './ring';

const KINDS: readonly FoeKind[] = ['mute', 'after'];
/** 회피를 한 번 쓰고 다시 쓸 때까지(초). */
const AGAIN = 0.42;
const all = (kind: FoeKind): [FoeMove, FoeAttack][] => Object.entries(FOE[kind].attacks) as [FoeMove, FoeAttack][];
const attack = (kind: FoeKind, move: FoeMove): FoeAttack => FOE[kind].attacks[move]!;

/** 버릇이 없고 정면에 선 여명. */
const sight = (of: Partial<Sight> = {}): Sight => ({
  distance: 12, above: 0, facing: true, lost: false, last: null, raged: false, since: 0, random: () => 0.5, armed: () => true, torn: 0, waited: 0,
  walled: false, open: () => true, loft: () => true, held: false, flank: 0, habits: new Habits(), ...of,
});
/** 주사위를 고루 굴렸을 때 나오는 것들과 그 수. */
const rolls = (pick: (see: Sight) => FoeMove | null, of: Partial<Sight> = {}): Map<FoeMove | null, number> => {
  const n = new Map<FoeMove | null, number>();
  for (let i = 0; i < 200; i++) {
    const move = pick(sight({ ...of, random: () => (i + 0.5) / 200 }));
    n.set(move, (n.get(move) ?? 0) + 1);
  }
  return n;
};
const habit = (of: Partial<Pick<Habits, 'whirl' | 'rash' | 'coiled'>>): Habits => Object.assign(new Habits(), of);

describe('이어 치기', () => {
  it.each(KINDS)('%s: 이어질 수 있는 어느 둘 사이에도 한 번 더 피할 틈이 있다', (kind) => {
    const { follow } = FOE[kind];
    let pairs = 0;
    for (const [last, before] of all(kind)) {
      if (before.link === undefined) continue;
      // 갈림길은 헛친 틈으로 보이기 전에 온다. 틈인 줄 알고 들어온 여명을 치지 않는다
      const end = Math.max(before.blows.at(-1)?.hit[1] ?? 0, ...(before.volleys ?? []).map((v) => v.at + (v.count - 1) * v.gap));
      expect(before.link, last).toBeGreaterThan(end);
      const next = new Set([4, 12, 24, 40, 58].flatMap((distance) => [0, 16].flatMap((above) => [0, 6].flatMap((torn) => [...rolls(follow, { last, distance, above, torn, flank: distance < 6 ? 150 : 0 }).keys()]))));
      for (const move of next) {
        if (!move || !attack(kind, move).blows[0]) continue;
        pairs++;
        expect(before.link - end + attack(kind, move).blows[0]!.hit[0], `${last} 다음 ${move}`).toBeGreaterThan(AGAIN + 0.05);
      }
    }
    expect(pairs).toBeGreaterThan(10);
  });

  it.each(KINDS)('%s: 헛친 다음에만 잇고, 정한 수보다 길게 잇지 않는다', (kind) => {
    const long: number[] = [];
    let struck = false;
    for (let seed = 1; seed <= 16; seed++) {
      let hurt = false;
      const g = duel({ kind, seed, pilot: reader(rng(seed + 50), 0.15) });
      for (const e of g.events) {
        if (e.type === 'hurt' && e.blow) hurt = true;
        // 맞은 다음에 나온 것은 새로 시작한 공격이어야 한다
        if (e.type === 'tell' || e.type === 'gambit') hurt = false;
        if (e.type === 'link') {
          long.push(e.nth);
          struck ||= hurt;
        }
      }
    }
    expect(struck).toBe(false);
    expect(long.length).toBeGreaterThan(12);
    // 거짓 베기는 때리지 않으므로 세지 않고 한 번 더 잇는다
    expect(Math.max(...long)).toBeLessThanOrEqual(FOE[kind].chain.links[1] + (kind === 'after' ? 1 : 0));
    expect(Math.max(...long)).toBeGreaterThan(1);
  });

  it('길게 몰아친 다음에는 그만큼 오래 굳는다', () => {
    const open = (links: number): number => {
      const g = meet({ over: { hull: 1e6 } });
      // 너무 멀어 더 잇지 못한다
      g.send('heave', 90);
      g.battle['links'] = links;
      let t = 0;
      g.run(6, () => {
        if (g.battle.foeOpen) t += 1 / 60;
        return {};
      }, () => g.battle.foe.mode === 'stalk');
      return t;
    };
    const [once, twice] = [open(0), open(2)];
    expect(once).toBeGreaterThan(0.6);
    expect(twice / once).toBeGreaterThan(1.35);
  });

  it('잔광은 묵언보다 길게 몰아친다', () => {
    const [mute, after] = KINDS.map((kind) => FOE[kind].chain);
    expect(after!.links[0]).toBeGreaterThan(mute!.links[0]);
    expect(after!.links[1]).toBeGreaterThan(mute!.links[1]);
  });
});

describe('화면 빠르기', () => {
  const RATES = [30, 60, 144, 240];
  /** 저마다의 빠르기로 잰 때가 모두 한 화면 안에서 같다. */
  const same = (times: readonly number[]): void => {
    expect(Math.min(...times)).toBeGreaterThan(0);
    expect(Math.max(...times) - Math.min(...times)).toBeLessThan(1 / 30 + 0.01);
  };

  it.each(KINDS)('%s: 이어 치는 때와 고르는 것은 초당 30장이든 240장이든 같다', (kind) => {
    const runs = RATES.map((fps) => {
      const g = meet({ kind, seed: 2, gap: 14, over: { hull: 1e6 } });
      // 옆으로 비켜서 헛치게 한다
      g.send(kind === 'mute' ? 'sweep' : 'feint', 40);
      const at = g.run(4, () => ({}), () => g.count('link') > 0, fps);
      return { at, move: g.battle.foe.move };
    });
    same(runs.map((r) => r.at));
    expect(new Set(runs.map((r) => r.move)).size).toBe(1);
  });

  it('막고 밀고 와서 덤비는 때는 초당 30장이든 240장이든 같다', () => {
    same(RATES.map((fps) => {
      const g = meet({ gap: 50, over: { hull: 1e6 } });
      g.battle['raise']();
      return g.run(5, () => ({}), () => g.battle.foe.mode === 'attack', fps);
    }));
  });
});

describe('버릇 읽기', () => {
  it('몇 초를 되풀이해야 버릇이 되고, 그만두면 잊는다', () => {
    const h = new Habits();
    const at = new Vector3();
    /** 상대를 앞에 두고 옆으로 v만큼 움직이며 seconds초를 보낸다. */
    const pass = (seconds: number, v: number, deed: { firing?: boolean; cutting?: boolean; coiling?: boolean } = {}): void => {
      for (let t = 0; t < seconds; t += 1 / 60) h.step(1 / 60, { firing: false, cutting: false, coiling: false, at: at.setX(at.x + v / 60), yaw: 0, ...deed });
    };
    pass(0.8, 40);
    expect(Math.abs(h.whirl)).toBeLessThan(WONT);
    pass(3, 40);
    expect(h.whirl).toBeGreaterThan(WONT);
    pass(3, -40);
    expect(h.whirl).toBeLessThan(0);
    h.reset();
    pass(5, 0, { firing: true });
    expect(h.guns).toBe(0);
    pass(5, 0, { firing: true });
    expect(h.guns).toBe(1);
    pass(0.1, 0, { cutting: true });
    expect(h.guns).toBe(0);
    pass(2.5, 0, { coiling: true });
    expect(h.coiled).toBeGreaterThan(WONT);
    pass(3, 0);
    expect(h.coiled).toBeLessThan(WONT);
    // 제때 피하는 것은 버릇이 아니다
    for (let i = 0; i < 8; i++) h.dodge(0.07);
    expect(h.rash).toBe(0);
    for (let i = 0; i < 3; i++) h.dodge(0.5);
    expect(h.rash).toBeGreaterThan(WONT);
  });

  it('벽이나 난간에 대고 달리는 것은 도는 것으로 치지 않는다', () => {
    const g = meet({ gap: 30, over: { hull: 1e6 } });
    const spot = g.hero.position.clone();
    g.run(4, () => {
      g.hero.position.copy(spot);
      return { mx: 1 };
    });
    expect(Math.abs(g.battle.habits.whirl)).toBeLessThan(WONT);
  });

  it('묵언은 한쪽으로만 도는 여명을 마주 오는 쪽에서 쓸어 막는다', () => {
    const { choose } = FOE.mute;
    const share = (whirl: number, move: FoeMove): number => rolls(choose, { habits: habit({ whirl }) }).get(move) ?? 0;
    expect([share(0, 'backhand'), share(1, 'sweep')]).toEqual([0, 0]);
    expect(share(1, 'backhand')).toBeGreaterThan(50);
    expect(share(-1, 'sweep')).toBeGreaterThan(50);
  });

  it('모은 칼을 쥐고 기다리면 묵언은 걸어 들어가지 않고 발밑이나 하늘에서 흔든다', () => {
    const picked = [...rolls(FOE.mute.choose, { habits: habit({ coiled: 1 }), distance: 20 }).keys()];
    expect(picked.sort()).toEqual(['leap', 'stomp', 'swarm']);
  });

  it('서둘러 피하거나 모은 칼을 쥐고 기다리면 잔광은 거짓으로 먼저 벤다', () => {
    const lies = (of: Parameters<typeof habit>[0]): number => rolls(FOE.after.choose, { habits: habit(of) }).get('feint') ?? 0;
    expect(lies({ rash: 1 })).toBeGreaterThan(lies({}) * 2);
    expect(lies({ coiled: 1 })).toBeGreaterThan(lies({}) * 2);
  });

  it('거짓 베기는 눈이 번쩍이지 않고, 곧바로 진짜로 이어진다', () => {
    for (let seed = 1; seed <= 5; seed++) {
      const g = meet({ kind: 'after', seed, gap: 14, over: { hull: 1e6 } });
      g.send('feint', 14);
      g.run(1, () => ({}), () => g.count('link') > 0);
      expect(g.count('link')).toBe(1);
      expect(g.count('tell')).toBe(0);
      expect(attack('after', g.battle.foe.move!).blows.length).toBeGreaterThan(0);
    }
  });

  it('묵언이 멈칫해도 눈이 번쩍인 다음에 닿기까지는 언제나 같다', () => {
    const times = (rash: number): [first: number, left: number][] => Array.from({ length: 8 }, (_, i) => {
      const g = meet({ seed: i + 1, gap: 12, over: { hull: 1e6 } });
      g.battle.habits.rash = rash;
      g.send('slam', 12);
      const told = g.run(4, () => ({}), () => g.count('tell') > 0);
      return [told, g.run(4, () => ({}), () => g.count('swing') > 0)];
    });
    const [calm, read] = [times(0), times(1)];
    const lefts = [...calm, ...read].map(([, left]) => left);
    expect(Math.max(...lefts) - Math.min(...lefts)).toBeLessThan(0.04);
    // 박자는 달라진다. 서둘러 피하는 여명에게는 더 자주 멈칫한다
    const late = (of: typeof calm): number => of.filter(([told]) => told > Math.min(...calm.map(([t]) => t)) + 0.2).length;
    expect(late(read)).toBeGreaterThan(late(calm));
    expect(late(read)).toBeGreaterThanOrEqual(4);
  });
});

describe('막고 밀고 오기', () => {
  /** 묵언이 앞을 막게 하고, 여명을 정면이나 등 뒤에 세운다. */
  const warded = (azimuth = 0) => {
    const g = meet({ gap: 40, over: { hull: 1e6 } });
    g.battle['raise']();
    g.post(azimuth, 40);
    return g;
  };
  const hit = (g: ReturnType<typeof warded>, damage: number): number => {
    const from = g.battle.foe.hp;
    const dir = g.foe.position.clone().sub(g.hero.position).setY(0).normalize();
    const at = g.foe.heart(new Vector3()).addScaledVector(dir, -4);
    g.battle.rounds.launch('hero', { kind: 'slug', speed: 300, life: 1, damage, impact: 4, girth: 0.6 }, at, at.clone().addScaledVector(dir, -6), dir);
    g.run(0.3);
    return from - g.battle.foe.hp;
  };

  it('칼을 거두고 쏘기만 하면 언제나 막고 다가와 덤비고, 칼을 섞으면 가끔만 막는다', () => {
    const tries = (cut: boolean): number => [1, 2, 3, 4, 5, 6, 7, 8].filter((seed) => {
      const g = meet({ seed, gap: 45, over: { hull: 1e6 } });
      // 멀찍이서 열 초를 쏜 다음에 덤비게 한다
      g.run(10, (t) => {
        g.stand(45);
        g.battle.foe.poise = g.battle.foe.guard;
        return { fire: true, slash: cut && Math.floor(t * 60) % 180 === 0 };
      });
      // 첫 합의 승부수는 이미 지난 것으로 친다
      g.battle['due'] = false;
      g.battle['foeCool'] = 0;
      g.run(1, () => ({ fire: true }), () => g.battle.foe.mode === 'attack');
      return g.count('ward') > 0;
    }).length;
    expect(tries(false)).toBe(8);
    expect(tries(true)).toBeLessThan(5);
    const g = warded();
    const far = g.battle.distance;
    g.run(5, () => ({}), () => g.battle.foe.mode === 'attack');
    expect(g.battle.foe.mode).toBe('attack');
    expect(g.battle.distance).toBeLessThan(far - 15);
  });

  it('정면에서 온 것은 넷 가운데 하나만 먹히고, 등 뒤에서 온 것은 그대로 먹힌다', () => {
    const plain = hit(meet({ gap: 40, over: { hull: 1e6 } }) as ReturnType<typeof warded>, 40);
    expect(plain).toBeGreaterThan(0);
    const g = warded();
    expect(hit(g, 40) / plain).toBeCloseTo(FOE.mute.ward!.leak, 2);
    expect(g.of('bite').at(-1)!.blunt).toBe(true);
    expect(hit(warded(180), 40) / plain).toBeCloseTo(1, 2);
  });

  it('어깨 포 한 발은 막지 못하고 걷혀, 한동안 덤비지 못한다', () => {
    const g = warded();
    hit(g, 150);
    expect(g.count('unward')).toBe(1);
    expect(g.battle.foe.mode).toBe('stalk');
    expect(g.run(3, () => ({}), () => g.battle.foe.mode === 'attack')).toBeGreaterThan(0.7);
  });

  it('등 뒤에서 온 가벼운 탄은 먹히기만 하고, 막는 것을 걷지 못한다', () => {
    const g = warded(180);
    expect(hit(g, 7)).toBeGreaterThan(0);
    expect([g.count('unward'), g.battle.foe.mode]).toEqual([0, 'ward']);
  });

  it('막던 중에 절반 아래로 깎이면 힘을 푸는 동작을 다 하고 나서 덤빈다', () => {
    const g = warded();
    g.run(0.5);
    g.battle.foe.hp = g.battle.foe.max * 0.45;
    g.run(5, () => ({}), () => g.battle.foe.mode === 'ignite');
    expect(g.run(3, () => ({}), () => g.battle.foe.mode !== 'ignite')).toBeGreaterThan(1);
  });

  it('막던 중에 무너지면 일어서자마자 또 막지 않는다', () => {
    const g = warded();
    g.run(0.5);
    g.battle['topple']();
    // 버릇이 든 여명이 계속 쏘아도 그렇다
    g.run(6, () => {
      g.stand(50);
      Object.assign(g.battle.habits, { dry: 20, lull: 0 });
      return { fire: true };
    });
    expect(g.count('ward')).toBe(1);
  });

  it('철퇴를 몸 앞에 세워 두 손으로 쥐고, 걷지 않고 발로 땅을 긁으며 온다', () => {
    // 먼 데서 막게 해야 다가와 덤비기 전에 잴 수 있다
    const g = meet({ gap: 90, over: { hull: 1e6 } });
    g.battle['raise']();
    let steps = 0;
    g.run(0.6);
    g.foe.onFoot = () => steps++;
    g.run(1);
    expect(g.battle.foe.mode).toBe('ward');
    const at = (y: number): Vector3 => g.foe.body.group.worldToLocal(g.foe.weaponPoint(y, new Vector3()));
    const { base, head, tip } = FOE.mute.weapon;
    const face = g.foe.body.group.worldToLocal(g.foe.spot('head', [0, 0, 0], new Vector3()));
    // 끝이 여명을 가리키면 앞에서는 점으로 보여 막는 것 같지 않다
    expect(at(tip).sub(at(base)).normalize().y).toBeGreaterThan(0.85);
    expect(at(head).z).toBeGreaterThan(face.z + 1);
    expect(Math.abs(at(head).x - face.x)).toBeLessThan(3);
    expect(at(tip).y).toBeGreaterThan(face.y);
    expect(steps).toBe(0);
  });
});

describe('마지막 승부', () => {
  it.each(KINDS)('%s: 힘을 푼 뒤 쓰러지기 전에 한 번만 걸고, 다 쏟고 나면 두 번의 틈보다 오래 굳는다', (kind) => {
    const { gambit } = FOE[kind];
    for (let seed = 1; seed <= 4; seed++) {
      const g = duel({ kind, seed, pilot: reader(rng(seed + 50), 0) });
      expect(g.count('gambit'), `씨앗 ${seed}`).toBe(1);
      expect(g.events.findIndex((e) => e.type === 'gambit')).toBeGreaterThan(g.events.findIndex((e) => e.type === 'ignite'));
    }
    const { clip, blows } = attack(kind, gambit.move);
    expect(clip.duration - blows.at(-1)!.hit[1]).toBeGreaterThan(2);
    expect(attack(kind, gambit.move).link).toBeUndefined();
  });

  it('등을 뜯긴 잔광의 승부에는 칼바람이, 다리를 뜯긴 묵언의 승부에는 파동이 없다', () => {
    const made = (kind: FoeKind, lost: boolean): number => {
      const g = meet({ kind, gap: 20, over: { hull: 1e6 } });
      if (lost) g.strip(kind === 'mute' ? 'legs' : 'back');
      g.send(FOE[kind].gambit.move, 20);
      g.run(9, () => ({}), () => g.battle.foe.mode === 'stalk');
      return kind === 'mute' ? g.count('ring') : g.of('shot').filter((e) => e.who === 'foe' && e.kind === 'crescent').length;
    };
    expect([made('mute', false), made('mute', true)]).toEqual([3, 0]);
    expect([made('after', false), made('after', true)]).toEqual([4, 0]);
  });

  it('잔광의 승부는 꿰뚫을 차례가 와야 옆에서 본다', () => {
    const { move } = FOE.after.gambit;
    const last = attack('after', move).blows.find((b) => b.through)!;
    const g = meet({ kind: 'after', gap: 34, over: { hull: 1e6 } });
    g.send(move, 34);
    const seen: number[] = [];
    g.run(9, () => {
      if (g.battle.foePiercing) seen.push(g.battle['foeT']);
      return {};
    }, () => g.battle.foe.mode !== 'attack');
    expect(seen[0]).toBeGreaterThanOrEqual(last.aim[0]);
    expect(seen.at(-1)).toBeGreaterThan(last.hit[1]);
  });
});

describe('멀리 물러난 여명', () => {
  it('잔광은 칼바람을 막 날린 다음에도 멈춰 있지 않고 꿰뚫으며 다가온다', () => {
    expect([...rolls(FOE.after.choose, { distance: 72 }).keys()]).toEqual(['crescent']);
    expect([...rolls(FOE.after.choose, { distance: 72, last: 'crescent' }).keys()]).toEqual(['lance']);
    expect([...rolls(FOE.after.choose, { distance: 72, last: 'lance' }).keys()]).toEqual(['crescent']);
  });
});

describe('뜯긴 뒤의 싸움', () => {
  it.each([['mute', 'flail'], ['after', 'needle']] as const)('%s은 셋을 뜯겨야 %s를 꺼낸다', (kind, move) => {
    const drawn = (torn: number): boolean => rolls(FOE[kind].choose, { torn }).has(move);
    expect([0, 1, 2, 3, 6].map(drawn)).toEqual([false, false, false, true, true]);
  });

  it('퍼올리기는 떠 있는 여명의 높이까지 솟구쳐 닿는다', () => {
    for (const [gap, high] of [[8, 12], [14, 20], [24, 28]] as const) {
      const g = meet({ gap, over: { hull: 1e6 } });
      g.hero.position.y = high;
      g.hero.flying = true;
      g.send('heave', gap);
      g.run(1.2, () => ({ rise: g.hero.position.y < high }), () => g.count('hurt') > 0);
      expect(g.count('hurt'), `거리 ${gap} 높이 ${high}`).toBe(1);
    }
  });

  it('묵언의 어떤 휘두름도 타격마다 제때 피하면 맞지 않는다', () => {
    for (const [move, { blows }] of all('mute')) {
      if (blows.length === 0) continue;
      const g = meet({ gap: 12, over: { hull: 1e6 } });
      g.send(move, move === 'rush' || move === 'leap' ? 30 : 12);
      const step = g.sidestep();
      g.run(12, step, () => g.battle.foe.mode === 'stalk');
      expect(g.of('hurt').filter((e) => e.blow).length, move).toBe(0);
    }
  });

  it('묵언이 새로 꺼내는 것은 모두 닿기 0.3초보다 먼저 예고한다', () => {
    for (const move of ['heave', 'backhand', 'flail', 'verdict'] as const) for (const b of attack('mute', move).blows) expect(b.hit[0] - b.tell, move).toBeGreaterThan(0.3);
    const { tell, pulses } = attack('mute', 'stomp');
    expect(pulses![0]!.at - tell!).toBeGreaterThan(0.3);
  });
});

describe('잡졸의 솜씨', () => {
  /** 빈 터에 여명만 세운다. */
  const clearing = (seed = 1) => {
    const r = raid({ seed });
    r.hero.position.set(30, 0, -640);
    r.battle.troops.clear();
    r.events.length = 0;
    return r;
  };
  type Field = ReturnType<typeof clearing>;
  const wait = (r: Field, seconds: number, each: () => void = () => {}, until: () => boolean = () => false): void => {
    for (let t = 0; t < seconds && !until(); t += 1 / 60) {
      r.battle.play(1 / 60, IDLE, () => r.battle.freeze > 0);
      each();
    }
  };
  const bites = (r: Field): number => r.events.filter((e: BattleEvent) => e.type === 'bite' && e.who === 'hero').length;
  const { swoop } = TROOP.drone;
  /** 구체 하나를 gap(m) 앞에서 내리꽂히게 하고, 꽂히기 시작하면 side로 비킨다. */
  const dive = (seed: number, side: number, gap = 40) => {
    const r = clearing(seed);
    const one = r.battle.troops.deploy('drone', 30, -640 + gap, Math.PI, 18);
    one.cools.fill(1e6);
    wait(r, 1.2);
    one.cools[one.cools.length - 1] = 0;
    wait(r, 3, () => {}, () => one.mode === 'swoop');
    const from = r.events.length;
    let near = Infinity;
    wait(r, swoop!.tell + swoop!.seconds + 0.5, () => {
      if (r.events.slice(from).some((e) => e.type === 'swoop')) r.hero.position.x += (side * 60) / 60;
      near = Math.min(near, apart(r, one));
    }, () => one.mode === 'spent');
    return { r, one, near };
  };
  const apart = (r: Field, t: { at: Vector3 }): number => Math.hypot(t.at.x - r.hero.position.x, t.at.z - r.hero.position.z);

  it('구체는 알리고 나서 내리꽂히고, 옆으로 비키면 맞지 않으며, 지나친 다음에는 칼이 닿는 높이에 늘어진다', () => {
    let hit = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const { r, one } = dive(seed, 0);
      hit += bites(r);
      const warned = r.events.findIndex((e) => e.type === 'warn' && e.kind === 'drone' && e.heavy);
      expect(warned).toBeGreaterThanOrEqual(0);
      expect(r.events.findIndex((e) => e.type === 'swoop')).toBeGreaterThan(warned);
      expect(one.mode).toBe('spent');
      wait(r, 0.4);
      expect(one.at.y - r.hero.position.y).toBeLessThan(9);
      expect(bites(dive(seed, 1).r), `씨앗 ${seed}`).toBe(0);
    }
    expect(hit).toBeGreaterThan(6);
  });

  it('어디서 꽂히기 시작하든 여명의 몸을 뚫지 않고 곁을 스쳐, 칼이 닿는 곳에 늘어진다', () => {
    for (const gap of [22, 40, 60]) {
      for (let seed = 1; seed <= 3; seed++) {
        const { r, one, near } = dive(seed, 0, gap);
        expect(near, `${gap}m, 씨앗 ${seed}`).toBeGreaterThan(HERO_RADIUS + one.spec.girth);
        wait(r, 0.8);
        expect(apart(r, one), `${gap}m, 씨앗 ${seed}`).toBeLessThan(14);
      }
    }
  });

  it('한 번에 한 대만 내리꽂힌다', () => {
    const r = clearing(3);
    const list = [0, 1, 2, 3, 4].map((i) => r.battle.troops.deploy('drone', 10 + i * 10, -600, Math.PI, 18));
    let most = 0;
    wait(r, 20, () => {
      r.battle.hero.hp = r.battle.hero.max;
      for (const t of list) t.cools[t.cools.length - 1] = Math.min(t.cools.at(-1)!, 0.5);
      most = Math.max(most, list.filter((t) => t.mode === 'swoop').length);
    });
    expect(most).toBe(1);
  });

  it('둘이 함께 있으면 여명을 사이에 두고 벌어져 선다', () => {
    const spread = (r: Field): number => {
      const [a, b] = r.battle.troops.list.map((t) => Math.atan2(t.at.x - r.hero.position.x, t.at.z - r.hero.position.z)) as [number, number];
      return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    };
    for (let seed = 1; seed <= 4; seed++) {
      const r = clearing(seed);
      for (const x of [26, 34]) r.battle.troops.deploy('drone', x, -600, Math.PI, 18).cools.fill(1e6);
      const from = spread(r);
      wait(r, 4);
      let least = Math.PI;
      wait(r, 6, () => { least = Math.min(least, spread(r)); });
      expect(least, `씨앗 ${seed}`).toBeGreaterThan(from + 0.7);
    }
  });
});
