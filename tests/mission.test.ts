import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import type { BattleEvent } from '../src/game/events';
import { DOORS, PLOTS, STAGES, STARTS } from '../src/game/field';
import type { Intent } from '../src/game/battle';
import { GUNS } from '../src/game/arms';
import { FLIGHT } from '../src/game/thrust';
import { PLAIN, type Trait } from '../src/game/tune';
import { raid, type Raid } from './raid';

const SLUG = GUNS.dawn.round;
const BLAST = { ...SLUG, blast: 8 };

type Of<T extends BattleEvent['type']> = Extract<BattleEvent, { type: T }>;
const of = <T extends BattleEvent['type']>(events: readonly BattleEvent[], type: T): Of<T>[] => events.filter((e): e is Of<T> => e.type === type);

describe('임무의 차례', () => {
  it.each([['mute', 3], ['after', 6]] as const)('자동 조종이 하역장부터 %s까지 한 번에 깬다', (kind, seed) => {
    const r = raid({ kind, seed });
    let crowd = 0;
    let ghost = 0;
    let open = 0;
    const seconds = r.go(300, () => {
      const { battle, mission } = r;
      crowd = Math.max(crowd, battle.troops.list.filter((t) => !t.great && (t.mode === 'aim' || t.mode === 'burst')).length);
      if (battle.prey?.gone || battle.troops.list.some((t) => t.gone && t.mode !== 'gone')) ghost++;
      // 문은 차례로 열리고, 한 번 열리면 닫히지 않는다
      expect(battle.terrain.opened).toBeGreaterThanOrEqual(open);
      open = battle.terrain.opened;
      expect(mission.passed).toBeLessThanOrEqual(open);
      return false;
    });
    expect(r.battle.foe.hp).toBe(0);
    // 신의 광장의 상대도 결투와 똑같이 승부수로 열고 마지막 숨까지 버틴다
    expect(of(r.events, 'stake').length).toBeGreaterThan(2);
    expect(of(r.events, 'defy').length).toBe(1);
    expect(seconds).toBeGreaterThan(100);
    expect(seconds).toBeLessThan(300);
    expect(of(r.events, 'gate').map((e) => e.nth)).toEqual([0, 1, 2]);
    expect(of(r.events, 'checkpoint').map((e) => e.nth)).toEqual([1, 2, 3]);
    expect(of(r.events, 'supply').length).toBe(3);
    expect(of(r.events, 'goal').map((e) => e.nth)).toEqual([0, 1, 2, 3]);
    expect(ghost).toBe(0);
    // 여럿이 한꺼번에 쏘아 피할 틈이 없는 일을 막는다
    expect(crowd).toBeGreaterThan(1);
    expect(crowd).toBeLessThanOrEqual(3);
  });

  it.each([0, 1, 2])('%d번 문은 그 구역에서 부술 것을 모두 부숴야 열린다', (nth) => {
    const r = raid({ seed: 5, passed: nth });
    r.battle.hero.hp = r.battle.hero.max = 1e6;
    const stage = STAGES[nth]!;
    const due = stage.waves.flatMap((w) => w.units).filter((u) => !stage.target || u.kind === stage.target).length;
    r.go(120, () => r.battle.terrain.opened > nth);
    const upTo = r.events.findIndex((e) => e.type === 'gate');
    expect(upTo).toBeGreaterThan(0);
    const broken = of(r.events.slice(0, upTo), 'wreck').filter((e) => !stage.target || e.kind === stage.target).length;
    expect(broken).toBe(due);
  });

  it('문이 열리기 시작하면 남은 기계는 더 쏘지 않고, 문짝이 다 비켜선 뒤에야 지나간다', () => {
    const r = raid({ seed: 5, passed: 1 });
    r.battle.hero.hp = r.battle.hero.max = 1e6;
    // 나머지를 모두 살려 둔 채 포대만 부순다. 마지막 것은 다른 것이 겨누고 있을 때 부순다
    const { troops } = r.battle;
    r.go(5, () => r.mission.state.how === 'fight', () => ({}));
    r.go(60, () => {
      const last = r.mission['waves'] === STAGES[1]!.waves.length && troops.left('turret') === 1;
      if (last && !troops.list.some((t) => t.kind !== 'turret' && t.mode === 'aim')) return false;
      const one = troops.list.find((t) => t.kind === 'turret' && t.exposed);
      if (one) troops.wound(one, { damage: 1e9, impact: 0, at: one.at, dir: new Vector3(0, 0, 1), clean: false, open: 1 });
      return r.mission.state.how === 'go';
    }, () => ({}));
    expect(r.mission.state.how).toBe('go');
    expect(troops.left()).toBeGreaterThan(2);
    const left = troops.left();
    r.events.length = 0;
    r.hero.position.set(22, 0, DOORS[1]!.z - 6);
    let t = 0;
    const z: number[] = [];
    r.go(1.5, () => {
      t += 1 / 60;
      z.push(r.hero.position.z);
      return false;
    }, () => ({ mz: 1, look: 0 }));
    expect(Math.max(...z)).toBeLessThan(DOORS[1]!.z);
    r.go(3, () => r.hero.position.z > DOORS[1]!.z + 1, () => ({ mz: 1, look: 0 }));
    expect(r.hero.position.z).toBeGreaterThan(DOORS[1]!.z);
    r.go(2, undefined, () => ({}));
    expect(of(r.events, 'warn')).toEqual([]);
    expect(of(r.events, 'shot').filter((e) => e.who === 'troop')).toEqual([]);
    expect(r.battle.troops.left()).toBe(0);
    // 스스로 부서진 것은 여명이 부순 것으로 치지 않는다
    expect(of(r.events, 'wreck').map((e) => e.own)).toEqual(Array(left).fill(false));
  });

  it.each([1, 2, 3])('문 %d개를 넘은 뒤 다시 서면 그 문 안쪽이고, 내구와 수리가 가득하다', (passed) => {
    const r = raid({ seed: 2, passed });
    const { hero } = r.battle;
    expect([hero.hp, hero.kits]).toEqual([hero.max, 3]);
    expect(r.hero.position.z).toBe(STARTS[passed]!.z);
    expect(r.hero.position.z).toBeGreaterThan(DOORS[passed - 1]!.z);
    expect(r.battle.terrain.opened).toBe(passed);
    expect(r.battle.troops.list).toEqual([]);
    // 다음에 할 일이 이어진다
    r.go(12, () => (passed < 3 ? r.battle.troops.list.length > 0 : r.battle.foe.mode !== 'away'));
    expect(passed < 3 ? r.battle.troops.list.length : r.battle.foe.mode).not.toBe(passed < 3 ? 0 : 'away');
  });

  it('문을 넘으면 탄과 내구, 수리를 채워 준다', () => {
    const r = raid({ seed: 8, passed: 0 });
    r.go(120, () => r.battle.terrain.opened > 0);
    r.battle.hero.hp = 9;
    r.battle.hero.kits = 0;
    r.go(20, () => r.mission.passed > 0);
    expect([r.mission.passed, r.battle.hero.hp, r.battle.hero.kits]).toEqual([1, r.battle.hero.max, 3]);
  });
});

/** 표적 쪽으로 다가가며 한 단추만 되풀이하는 손. */
const only = (key: 'fire' | 'slash' | 'pod' | 'cannon', walks: boolean): Raid['pilot'] => {
  let n = 0;
  return (b): Intent => {
    const p = b.heroActor.position;
    const to = b.prey?.at ?? new Vector3(22, 0, p.z + 40);
    const d = Math.hypot(to.x - p.x, to.z - p.z) || 1;
    const go = walks && d > 14 ? 1 : 0;
    return { ...IDLE, mx: ((to.x - p.x) / d) * go, mz: ((to.z - p.z) / d) * go, [key]: key === 'fire' || n++ % 12 === 0 };
  };
};
const IDLE: Intent = { mx: 0, mz: 0, dash: false, assault: false, rise: false, slash: false, charge: false, fire: false, pod: false, cannon: false, mend: false, graft: false, look: null, hold: false, swap: 0 };

describe('게으른 손', () => {
  it('가만히 서 있으면 쓰러진다', () => {
    for (const seed of [1, 2]) {
      const r = raid({ seed, pilot: () => IDLE });
      r.go(200);
      expect(r.battle.hero.mode).toBe('down');
    }
  });

  it.each(['fire', 'slash', 'pod', 'cannon'] as const)('%s만 되풀이해서는 임무를 깨지 못한다', (key) => {
    for (const walks of [true, false]) {
      const r = raid({ seed: 3, pilot: only(key, walks) });
      r.go(200);
      expect(r.battle.foe.hp).toBeGreaterThan(0);
      expect(r.mission.passed).toBeLessThan(3);
    }
  });
});

describe('잡졸', () => {
  /** 하역장 한가운데에 여명만 세운다. */
  const clearing = (seed = 1, passed = 0, x = 22) => {
    const r = raid({ seed, passed });
    r.mission.step = () => {};
    r.hero.position.set(x, 0, passed === 0 ? -676 : -540);
    r.battle.troops.clear();
    return r;
  };
  const wait = (r: ReturnType<typeof clearing>, seconds: number, intent: () => Partial<Intent> = () => ({})): void => {
    for (let t = 0; t < seconds; t += 1 / 60) r.battle.play(1 / 60, { ...IDLE, ...intent() }, () => r.battle.freeze > 0);
  };

  it('칼 한 번에 닿은 것이 모두 베인다', () => {
    const r = clearing();
    const { x, z } = r.hero.position;
    const three = [-5, 0, 5].map((u) => r.battle.troops.deploy('walker', x + u, z + 11, Math.PI));
    const far = r.battle.troops.deploy('walker', x, z + 40, Math.PI);
    wait(r, 1.2);
    three.forEach((t, i) => t.at.set(x + (i - 1) * 5, 0, r.hero.position.z + 10));
    const before = [...three, far].map((t) => t.hp);
    let pressed = false;
    wait(r, 0.7, () => ({ slash: !pressed && (pressed = true) }));
    expect(three.map((t, i) => t.hp < before[i]!)).toEqual([true, true, true]);
    expect(far.hp).toBe(before[3]);
  });

  it('건물 뒤에 숨으면 저격 포대가 쏘지 않는다. 겨누는 동안 숨으면 거둔다', () => {
    const r = clearing(1, 1);
    r.battle.hero.hp = r.battle.hero.max = 1e6;
    const sniper = r.battle.troops.deploy('turret', 22, -404, Math.PI);
    const shots = (): number => of(r.events, 'shot').filter((e) => e.who === 'troop').length;
    // 트인 곳에서는 쏜다
    r.hero.position.set(22, 0, -474);
    wait(r, 9);
    expect(shots()).toBeGreaterThan(0);
    // 겨누기 시작하면 건물 뒤로 숨는다
    let t = 0;
    while (sniper.mode !== 'aim' && (t += 1 / 60) < 20) wait(r, 1 / 60);
    r.events.length = 0;
    r.hero.position.set(22 - 58, 0, -475);
    expect(r.battle.terrain.clear(sniper.core(new Vector3()), r.hero.position.clone().setY(9))).toBe(false);
    wait(r, 10);
    expect(shots()).toBe(0);
  });

  it('벽을 사이에 두고 쏜 것은 벽에 맞고, 어느 쪽도 다치지 않는다', () => {
    const r = clearing();
    const { terrain } = r.battle;
    // 저장조 너머에서 움직이지 않는 포대
    const there = r.battle.troops.deploy('turret', 22 - 56, -668, 0);
    r.hero.position.set(22 - 56, 0, -626);
    expect(terrain.clear(r.hero.position.clone().setY(6), there.at.clone().setY(5))).toBe(false);
    r.battle.aim.take(there, true);
    there.cools.fill(1e6);
    // 자리를 옮긴 몸이 제대로 겨눌 때까지 기다린다
    wait(r, 1);
    const whole = there.hp;
    wait(r, 1.5, () => ({ fire: true }));
    expect(of(r.events, 'shot').filter((e) => e.who === 'hero').length).toBeGreaterThan(5);
    expect(of(r.events, 'burst').some((e) => e.normal)).toBe(true);
    expect(there.hp).toBe(whole);
  });

  it('문에 바짝 붙어 쏘아도 총구가 문 너머로 나가 쏘지 않는다', () => {
    const r = clearing();
    const shut = DOORS[0]!;
    r.hero.position.set(22, 0, shut.z - shut.d / 2 - 2.4);
    const there = r.battle.troops.deploy('turret', 22, shut.z + 30, Math.PI);
    there.cools.fill(1e6);
    r.battle.aim.take(there, true);
    wait(r, 1);
    const from: number[] = [];
    wait(r, 2, () => {
      from.push(...of(r.events.splice(0), 'shot').filter((e) => e.who === 'hero').map((e) => e.at.z));
      return { fire: true, cannon: true, pod: true };
    });
    // 총구는 실제로 문 속이나 너머에 있다
    expect(Math.max(...from)).toBeGreaterThan(shut.z - shut.d / 2);
    expect(there.hp).toBe(there.max);
  });

  it('벽 바로 앞에 놓인 총구에서 쏜 굵은 탄도 벽을 뚫지 못한다', () => {
    // 시가지 한가운데 건물의 앞면에 총구가 닿을 듯 말 듯 한 자리들
    for (let back = 0; back <= 1; back += 0.1) {
      const r = clearing(1, 1);
      r.hero.position.set(22, 0, -426.4 - back);
      const there = r.battle.troops.deploy('walker', 22, -385, Math.PI);
      there.cools.fill(1e6);
      r.battle.aim.take(there, true);
      wait(r, 2, () => {
        r.hero.position.set(22, 0, -426.4 - back);
        there.at.set(22, 0, -385);
        return { fire: true };
      });
      expect(of(r.events, 'shot').filter((e) => e.who === 'hero').length).toBeGreaterThan(3);
      expect([back.toFixed(1), there.hp]).toEqual([back.toFixed(1), there.max]);
    }
  });

  /** 시가지 한가운데 건물의 앞면에 대고 돌격한다. */
  const ram = (r: ReturnType<typeof clearing>, seconds: number, intent: Partial<Intent> = {}): void => {
    r.hero.position.set(22, 0, -424);
    wait(r, seconds, () => {
      r.battle.energy.reset();
      return { mz: 1, look: 0, assault: true, ...intent };
    });
  };

  it('벽에 대고 돌격하며 쏘아도 벽 너머가 맞지 않고, 벽 너머를 겨누지도 않는다', () => {
    const r = clearing(1, 1);
    const there = r.battle.troops.deploy('walker', 22, -378, Math.PI);
    there.cools.fill(1e6);
    wait(r, 1);
    let deep = 0;
    let seen = 0;
    ram(r, 1);
    ram(r, 3, {
      get fire() {
        if (r.hero.heart(new Vector3()).z > -417) deep++;
        if (r.battle.prey === there) seen++;
        return true;
      },
      pod: true,
    });
    // 숙인 가슴은 실제로 벽 속에 있다
    expect(deep).toBeGreaterThan(60);
    expect(of(r.events, 'shot').filter((e) => e.who === 'hero').length).toBeGreaterThan(10);
    expect([there.hp, seen]).toEqual([there.max, 0]);
  });

  it('벽에 대고 돌격해도 등 뒤의 기계는 여명을 보고 쏜다', () => {
    const r = clearing(1, 1);
    r.battle.hero.hp = r.battle.hero.max = 1e6;
    r.battle.troops.deploy('walker', 22, -462, 0);
    ram(r, 8);
    expect(of(r.events, 'shot').filter((e) => e.who === 'troop').length).toBeGreaterThan(3);
  });

  it('무엇으로 솟아도 천장을 넘지 못한다', () => {
    const ups: [string, Partial<Intent>, number][] = [
      ['오르기', { rise: true }, 9], ['돌격하며 오르기', { rise: true, assault: true }, 9], ['앞으로 돌격하며 오르기', { rise: true, assault: true, mz: 1 }, 9],
      ['잠깐 돌격하며 오르기', { rise: true, assault: true }, 0.9],
    ];
    for (const [name, keys, seconds] of ups) {
      const r = clearing(1, 0, 34);
      let top = 0;
      const watch = (intent: Partial<Intent>) => (): Partial<Intent> => {
        top = Math.max(top, r.hero.position.y);
        r.battle.energy.reset();
        return { look: 0, ...intent };
      };
      wait(r, seconds, watch(keys));
      wait(r, 2, watch({}));
      expect([name, top < 58.05]).toEqual([name, true]);
      expect(top).toBeGreaterThan(seconds > 1 ? 50 : 20);
    }
  });

  it('방벽이 내려오는 동안에는 겨누던 것을 계속 쏘고, 내려서면 방벽을 붙잡는다', () => {
    const r = clearing(1, 0, 34);
    const near = r.battle.troops.deploy('walker', 34, -640, Math.PI);
    near.cools.fill(1e6);
    near.hp = 1e6;
    wait(r, 1.5, () => ({ look: 0, fire: true }));
    expect(r.battle.prey).toBe(near);
    const wall = r.battle.troops.deploy('bastion', 0, -690, Math.PI);
    r.events.length = 0;
    wait(r, 0.8, () => ({ look: 0, fire: true }));
    expect(r.battle.prey).toBe(near);
    expect(of(r.events, 'shot').filter((e) => e.who === 'hero').length).toBeGreaterThan(3);
    wait(r, 0.2, () => ({ look: 0 }));
    expect([r.battle.prey === wall, r.battle.aim.held]).toEqual([true, true]);
    // 놓은 뒤에는 다시 붙잡지 않는다
    let press = true;
    wait(r, 1, () => ({ look: 0, hold: press && !(press = false) }));
    expect(r.battle.aim.held).toBe(false);
  });

  it('올라설 수 있는 지붕에서는 어디서나 한 번에 떠오른다', () => {
    const roofs = PLOTS.filter((p) => p.top <= FLIGHT.ceiling && p.low === 0);
    let stood = 0;
    for (const p of roofs) {
      const r = clearing(1, 3);
      r.hero.position.set(p.x, p.top, p.z);
      wait(r, 0.2);
      // 구역 밖의 지붕이면 가장자리로 되돌려진다. 거기서도 지붕을 딛고 있으면 본다
      if (Math.abs(r.hero.position.y - p.top) > 0.01) continue;
      stood++;
      r.events.length = 0;
      let top = 0;
      wait(r, 1, () => {
        top = Math.max(top, r.hero.position.y);
        return { rise: true };
      });
      expect([p.x, p.z, p.top, top > Math.min(p.top + 1, FLIGHT.ceiling - 1), of(r.events, 'leap').length]).toEqual([p.x, p.z, p.top, true, 1]);
    }
    expect(stood).toBeGreaterThan(20);
  });

  it('보행기 위로 떨어져도 보행기가 순간 이동하지 않고 밀려난다', () => {
    for (const off of [0.5, 2, 4]) {
      const r = clearing();
      const there = r.battle.troops.deploy('walker', 34, -640, Math.PI);
      there.cools.fill(1e6);
      wait(r, 1);
      r.hero.position.set(there.at.x + off, 22, there.at.z);
      r.hero.flying = true;
      let most = 0;
      const was = there.at.clone();
      for (let i = 0; i < 240; i++) {
        r.battle.play(1 / 120, IDLE, () => r.battle.freeze > 0);
        most = Math.max(most, Math.hypot(there.at.x - was.x, there.at.z - was.z));
        was.copy(there.at);
      }
      expect(most).toBeLessThan(0.7);
      expect(Math.hypot(r.hero.position.x - was.x, r.hero.position.z - was.z)).toBeGreaterThan(there.girth + 2);
    }
  });

  it('방벽 위로 떨어지면 튀지 않고 미끄러져 내려온다', () => {
    for (const off of [0.5, 2, 4, 6]) {
      const r = clearing();
      const wall = r.battle.troops.deploy('bastion', 34, -640, Math.PI);
      wall.cools.fill(1e6);
      wait(r, 1);
      r.hero.position.set(wall.at.x + off, 26, wall.at.z);
      r.hero.flying = true;
      let most = 0;
      const was = r.hero.position.clone();
      for (let i = 0; i < 240; i++) {
        r.battle.play(1 / 120, IDLE, () => r.battle.freeze > 0);
        most = Math.max(most, Math.hypot(r.hero.position.x - was.x, r.hero.position.z - was.z));
        was.copy(r.hero.position);
      }
      expect(most).toBeLessThan(0.7);
      expect(r.hero.position.y).toBe(0);
      expect(Math.hypot(was.x - wall.at.x, was.z - wall.at.z)).toBeGreaterThan(wall.girth + 2);
    }
  });

  it('달려들어도 방벽을 뚫고 지나가지 못한다', () => {
    const r = clearing(1, 0, 34);
    const wall = r.battle.troops.deploy('bastion', 34, -640, Math.PI);
    wall.cools.fill(1e6);
    wait(r, 1);
    let least = 99;
    wait(r, 3, () => {
      least = Math.min(least, Math.hypot(r.hero.position.x - wall.at.x, r.hero.position.z - wall.at.z));
      return { mz: 1, dash: true, look: 0 };
    });
    expect(least).toBeGreaterThan(wall.girth + 1);
  });

  it('겹날과 여진은 잡졸을 내리찍을 때도 듣는다', () => {
    const crash = (...traits: Trait[]): [hull: number, guard: number, told: number] => {
      const r = raid({ seed: 1, worn: { ...PLAIN, traits: new Set(traits) } });
      r.mission.step = () => {};
      r.hero.position.set(34, 0, -676);
      r.battle.troops.clear();
      const wall = r.battle.troops.deploy('bastion', 34, -660, Math.PI);
      wall.cools.fill(1e6);
      wait(r, 1.2);
      const poise = wall.poise;
      r.battle['begin'](2);
      wait(r, 1.4);
      return [wall.max - wall.hp, poise - wall.poise, of(r.events, 'trait').length];
    };
    const [hull, guard, told] = crash();
    expect([hull > 0, guard > 0, told]).toEqual([true, true, 0]);
    expect(crash('quake')[1]).toBeCloseTo(guard * 1.7, 1);
    const twice = crash('echo');
    expect(twice[0]).toBeCloseTo(hull * 1.45, 1);
    expect(twice[2]).toBe(1);
  });

  it('내려오는 동안에는 맞지도 베이지도 겨눠지지도 않는다', () => {
    const r = clearing();
    r.hero.position.set(34, 0, -645);
    const { x, z } = r.hero.position;
    const there = r.battle.troops.deploy('walker', x, z + 12, Math.PI);
    r.battle.rounds.launch('hero', BLAST, new Vector3(x, 6, z), new Vector3(x, 6, z), new Vector3(0, 0, 1));
    let pressed = false;
    wait(r, 0.6, () => ({ fire: true, slash: !pressed && (pressed = true) }));
    expect(there.mode).toBe('arrive');
    expect(there.hp).toBe(there.max);
    expect(r.battle.prey).toBeNull();
    wait(r, 1.5, () => ({ fire: true }));
    expect(there.hp).toBeLessThan(there.max);
  });

  it('앞의 것이 부서지면 같은 때에 날아온 다음 탄은 뒤의 것에 맞는다', () => {
    const r = clearing();
    const front = r.battle.troops.deploy('drone', 34, -650, Math.PI, 5);
    const back = r.battle.troops.deploy('walker', 34, -640, Math.PI);
    wait(r, 1);
    front.at.set(34, 5, -650);
    back.at.set(34, 0, -640);
    front.hp = 1;
    const from = new Vector3(34, 6, -660);
    for (let i = 0; i < 2; i++) r.battle.rounds.launch('hero', SLUG, from, from, new Vector3(0, 0, 1));
    wait(r, 0.2);
    expect(front.gone).toBe(true);
    expect(back.hp).toBeLessThan(back.max);
  });

  it('붙잡지 않은 표적은 화면 뒤로 가면 놓고, 보는 쪽으로 쏜다', () => {
    const r = clearing(1, 0, 34);
    const there = r.battle.troops.deploy('turret', 34, -630, Math.PI);
    there.cools.fill(1e6);
    wait(r, 1.2, () => ({ look: 0 }));
    expect(r.battle.prey).toBe(there);
    expect(r.battle.aim.held).toBe(false);
    wait(r, 0.3, () => ({ look: Math.PI }));
    expect(r.battle.prey).toBeNull();
    r.events.length = 0;
    wait(r, 1.5, () => ({ look: Math.PI, fire: true, pod: true }));
    const guns = of(r.events, 'shot').filter((e) => e.who === 'hero' && e.mount === 'gun');
    expect(guns.length).toBeGreaterThan(3);
    expect(guns.at(-1)!.dir.z).toBeLessThan(-0.9);
    expect(r.battle.rounds.live.every((s) => s.from !== 'hero' || s.seek === null)).toBe(true);
    // 다시 돌아보면 다시 겨눈다. 붙잡은 것은 돌아봐도 놓지 않는다
    wait(r, 0.5, () => ({ look: 0 }));
    expect(r.battle.prey).toBe(there);
    let press = true;
    wait(r, 0.1, () => ({ look: 0, hold: press && !(press = false) }));
    wait(r, 2, () => ({ look: Math.PI }));
    expect(r.battle.prey).toBe(there);
  });

  it('구역의 끝은 나가려고 할 때만 알리고, 싸우다 밀려 닿은 때는 알리지 않는다', () => {
    const r = clearing(1, 0, 34);
    const { battle, events } = r;
    // 바깥 뜰의 남쪽 끝. 건물보다 끝이 먼저 막는다
    r.hero.position.z = -750;
    const back = (): number => {
      events.length = 0;
      wait(r, 1.5, () => ({ mz: -1, look: 0 }));
      expect(battle.terrain.hold(r.hero.position.clone().setZ(r.hero.position.z - 1))).toBe(true);
      return of(events, 'edge').length;
    };
    const there = battle.troops.deploy('turret', 34, -700, Math.PI);
    there.cools.fill(1e6);
    wait(r, 1.2, () => ({ look: 0 }));
    expect(battle.prey).toBe(there);
    expect(back()).toBe(0);
    battle.troops.wound(there, { damage: 9999, impact: 0, at: there.at, dir: new Vector3(0, 0, 1), clean: false, open: 1 });
    wait(r, 1);
    expect(battle.prey).toBeNull();
    expect(back()).toBeGreaterThan(0);
  });

  it('부서진 것은 겨누지도 쏘지도 않고 목록에서 빠진다', () => {
    const r = clearing();
    const one = r.battle.troops.deploy('drone', 22, -640, Math.PI, 18);
    const two = r.battle.troops.deploy('drone', 40, -640, Math.PI, 18);
    wait(r, 1.5);
    expect(r.battle.prey).not.toBeNull();
    // 둘은 여명을 사이에 두고 벌어진다. 남을 것을 지금 보는 쪽에 도로 세운다
    two.at.copy(one.at).setX(one.at.x + 10);
    r.battle.troops.wound(one, { damage: 999, impact: 0, at: one.at, dir: new Vector3(0, 0, 1), clean: false, open: 1 });
    r.events.length = 0;
    wait(r, 1);
    expect(r.battle.troops.list).toEqual([two]);
    expect(r.battle.prey).toBe(two);
    expect(r.battle.troops.left()).toBe(1);
    expect(of(r.events, 'wreck')).toEqual([]);
  });

  it('붙잡은 표적은 넘기기 전까지 바뀌지 않고, 부서지면 놓는다', () => {
    const r = clearing();
    const list = [-24, 0, 24].map((u) => r.battle.troops.deploy('drone', 22 + u, -630, Math.PI, 18));
    list.forEach((t) => t.cools.fill(1e6));
    wait(r, 1.2);
    let press = true;
    wait(r, 0.1, () => ({ hold: press && !(press = false) }));
    expect(r.battle.aim.held).toBe(true);
    const held = r.battle.prey;
    wait(r, 2);
    expect(r.battle.prey).toBe(held);
    let turn = true;
    wait(r, 0.1, () => ({ swap: turn && !(turn = false) ? 1 : 0 }));
    const next = r.battle.prey!;
    expect(next).not.toBe(held);
    expect(r.battle.aim.held).toBe(true);
    r.battle.troops.wound(list.find((t) => t === next)!, { damage: 999, impact: 0, at: next.at, dir: new Vector3(0, 0, 1), clean: false, open: 1 });
    wait(r, 0.1);
    expect(r.battle.aim.held).toBe(false);
  });
});

describe('건물 사이의 모아 베기', () => {
  /** from에 서서 앞의 것을 겨누고 모았다가 놓는다. 부딪히지 않으면 지나간 자리들을 돌려준다. */
  const flash = (r: ReturnType<typeof raid>, look: number): Vector3[] => {
    const road: Vector3[] = [];
    const keys = (seconds: number, charge: boolean): void => {
      for (let t = 0; t < seconds; t += 1 / 60) {
        r.battle.play(1 / 60, { ...IDLE, look, charge }, () => r.battle.freeze > 0);
        road.push(r.hero.position.clone());
      }
    };
    keys(1.1, true);
    keys(1.2, false);
    return road;
  };
  const alone = (passed: number) => {
    const r = raid({ seed: 2, passed });
    r.mission.step = () => {};
    r.battle.troops.clear();
    return r;
  };
  /** 상대를 at에 묶어 둔다. */
  const boss = (r: ReturnType<typeof raid>, x: number, z: number): void => {
    r.battle.engage();
    for (let t = 0; t < 3 && r.battle.foe.mode !== 'stalk'; t += 1 / 60) r.battle.play(1 / 60, IDLE, () => r.battle.freeze > 0);
    r.hush();
    r.battle['moveFoe'] = () => {
      r.foe.position.set(x, 0, z);
      r.foe.velocity.set(0, 0, 0);
    };
    r.foe.position.set(x, 0, z);
  };

  it('저장조 너머의 상대는 베이지 않고, 트인 곳의 상대는 베인다', () => {
    const cut = (x: number): number => {
      const r = alone(3);
      r.hero.position.set(x, 0, -290);
      boss(r, x, -245);
      const { hp } = r.battle.foe;
      flash(r, 0);
      return hp - r.battle.foe.hp;
    };
    expect(cut(22)).toBe(0);
    expect(cut(22 + 18)).toBeGreaterThan(200);
  });

  it('바로 위에서 내리꽂혀도 벤다', () => {
    for (const [kind, x, z] of [['walker', 34, -640], ['bastion', 34, -640], ['turret', 34, -640]] as const) for (const [up, gap] of [[14, 0.5], [20, 3], [26, 3], [26, 8], [36, 6]] as const) {
      const r = alone(0);
      const t = r.battle.troops.deploy(kind, x, z, 0);
      t.cools.fill(1e6);
      const look = Math.PI;
      const float = (seconds: number, charge: boolean): void => {
        for (let i = 0; i < seconds * 60; i++) {
          r.hero.position.set(x, up, z + gap);
          r.hero.velocity.set(0, 0, 0);
          r.hero.flying = true;
          r.battle.play(1 / 60, { ...IDLE, look, charge }, () => r.battle.freeze > 0);
        }
      };
      float(1.2, false);
      expect(r.battle.prey).toBe(t);
      float(1, true);
      flash(r, look);
      expect([kind, up, gap, t.max - t.hp > 150]).toEqual([kind, up, gap, true]);
    }
  });

  it('고가 위에서 뛰어내리며 베어도 고가 아래에 숨은 것은 베이지 않는다', () => {
    const r = alone(1);
    const under = r.battle.troops.deploy('walker', 34, -485, 0, 0);
    const ahead = r.battle.troops.deploy('turret', 34, -520, 0, 0);
    const stay = (seconds: number, charge: boolean): void => {
      for (let i = 0; i < seconds * 60; i++) {
        r.hero.position.set(34, 27, -484);
        under.at.set(34, 0, -485);
        r.battle.play(1 / 60, { ...IDLE, look: Math.PI, charge }, () => r.battle.freeze > 0);
      }
    };
    for (const t of [under, ahead]) t.cools.fill(1e6);
    stay(1.2, false);
    r.battle.aim.take(ahead, true);
    stay(1.1, true);
    const road = flash(r, Math.PI);
    // 고가에서 실제로 내려서며 앞의 것을 벴다
    expect(road.at(-1)!.z).toBeLessThan(-520);
    expect(Math.min(...road.map((p) => p.y))).toBeLessThan(14);
    expect([ahead.hp < ahead.max, under.hp]).toEqual([true, under.max]);
  });

  it('앞으로 베면 바로 등 뒤의 것은 베이지 않는다', () => {
    for (const [kind, back] of [['walker', 5], ['walker', 7], ['turret', 7.5], ['bastion', 10]] as const) {
      const r = alone(0);
      r.hero.position.set(34, 0, -690);
      const ahead = r.battle.troops.deploy('walker', 34, -673, Math.PI);
      const behind = r.battle.troops.deploy(kind, 34, -690 - back, 0);
      for (const t of [ahead, behind]) t.cools.fill(1e6);
      for (let i = 0; i < 70; i++) {
        r.hero.position.set(34, 0, -690);
        behind.at.set(34, 0, -690 - back);
        r.battle.play(1 / 60, { ...IDLE, look: 0 }, () => r.battle.freeze > 0);
      }
      // 방벽은 내려서면 저절로 붙잡힌다. 앞의 것을 다시 겨눈다
      r.battle.aim.take(ahead, true);
      flash(r, 0);
      expect([kind, back, ahead.hp < ahead.max, behind.hp]).toEqual([kind, back, true, behind.max]);
    }
  });

  it('등 뒤의 상대는 베이지 않는다', () => {
    const r = alone(3);
    r.hero.position.set(0, 0, -8);
    boss(r, 0, 32);
    r.battle.aim.toggle();
    for (let i = 0; i < 30; i++) r.battle.play(1 / 60, { ...IDLE, look: Math.PI, mz: -0.2 }, () => r.battle.freeze > 0);
    expect(r.battle.prey).toBeNull();
    const { hp } = r.battle.foe;
    const road = flash(r, Math.PI);
    expect(road.at(-1)!.z).toBeLessThan(-40);
    expect(r.battle.foe.hp).toBe(hp);
  });

  it('지붕에서 미끄러져 내리거나 모서리를 돌아도, 실제로 지나친 것은 모두 베인다', () => {
    const random = rng(7);
    let roofs = 0;
    let grounds = 0;
    let drift = 0;
    for (let i = 0; i < 160; i++) {
      const roof = i % 2 === 0;
      const r = alone(1);
      const [x, z] = roof ? [22 + (random() - 0.5) * 26, -404 + (random() - 0.5) * 22] : [22 + (random() - 0.5) * 60, -430 + (random() - 0.5) * 60];
      const y = r.battle.terrain.floor(x, z, 999, 0);
      if (roof ? y < 15 : y > 0) continue;
      r.hero.position.set(x, y, z);
      const a = random() * Math.PI * 2;
      const away = 24 + random() * 14;
      const [tx, tz] = [x + Math.sin(a) * away, z + Math.cos(a) * away];
      if (r.battle.terrain.floor(tx, tz, 999, 3) > 0) continue;
      const there = r.battle.troops.deploy('walker', tx, tz, 0);
      there.cools.fill(1e6);
      there.hp = 1e6;
      for (let t = 0; t < 1; t += 1 / 60) r.battle.play(1 / 60, { ...IDLE, look: a }, () => r.battle.freeze > 0);
      if (r.battle.prey !== there) continue;
      let plan: Vector3[] = [];
      const pass = r.battle['passThrough'].bind(r.battle);
      r.battle['passThrough'] = () => {
        plan = r.battle['course'];
        pass();
      };
      const road = flash(r, a);
      // 미리 그린 길의 끝이 실제로 멈춘 자리다
      const [goal, stop] = [plan.at(-1)!, road.at(-1)!];
      drift = Math.max(drift, Math.hypot(goal.x - stop.x, goal.z - stop.z));
      // 걸어 물러난 만큼 넉넉하게 본다. 굵기 안쪽을 지나갔으면 반드시 베였어야 한다
      const near = Math.min(...road.map((p) => (Math.abs(p.y - there.at.y) < 8 ? Math.hypot(p.x - there.at.x, p.z - there.at.z) : 99)));
      if (near > there.girth + 2) continue;
      if (roof) roofs++;
      else grounds++;
      expect(there.hp, `${roof ? '지붕' : '땅'} ${[x, z, tx, tz].map((v) => v.toFixed(1))} ${near.toFixed(1)}`).toBeLessThan(1e6);
    }
    expect(drift).toBeLessThan(1.5);
    expect(roofs).toBeGreaterThan(10);
    expect(grounds).toBeGreaterThan(10);
  });
});
