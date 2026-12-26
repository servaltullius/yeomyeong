import { MeshBasicMaterial, Object3D, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEG } from '../src/core/math';
import type { BattleEvent } from '../src/game/events';
import type { Battle, Strike } from '../src/game/battle';
import { Squad } from '../src/game/squad';
import { FOE } from '../src/game/foes';
import type { FoeMove } from '../src/mech/foeMotions';
import { bendBy, Flinch } from '../src/mech/flinch';
import { BLADE } from '../src/mech/hero';
import { reel } from '../src/mech/motions';
import { STAND, type Pose } from '../src/mech/pose';
import type { TearSlot } from '../src/parts/catalog';
import { meet, type Hunt } from './hunting';
import { raid } from './raid';
import { IDLE } from './ring';
import { drawn, stage } from './stage';

const KINDS = ['mute', 'after'] as const;
const AHEAD = new Vector3(0, 0, 1);

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** 상대에게 한 일이 세상을 붙들어 둔 시간. 실제로 흐른 시간에서 게임이 흐른 시간을 뺀다. */
function lost(act: (g: Hunt) => void, fps = 240): number {
  const g = meet({ gap: 60 });
  g.battle.foe.hp = g.battle.foe.max = 1e6;
  act(g);
  const from = g.battle.time;
  g.run(2.4, () => ({}), () => false, fps);
  return Math.round(2.4 * fps) / fps - (g.battle.time - from);
}
const cut = (move: Strike) => (g: Hunt): void => {
  g.battle.foe.poise = g.battle.foe.guard = 1e6;
  g.battle['damageFoe'](move, g.foe.heart(new Vector3()), AHEAD.clone(), new Vector3(1, 0, 0), 1);
};
/** 마지막 숨까지 몰아 무너뜨린 상대를 한 번에 끝낸다. */
function finish(battle: Battle): void {
  Object.assign(battle.foe, { hp: 1, last: true, mode: 'stagger' });
  battle['wound']({ damage: 5, impact: 0, clean: false, by: 'rise' });
}
const tear = (slot: TearSlot, clean: boolean) => (g: Hunt): void => g.battle['tear'](slot, clean, g.foe.heart(new Vector3()), AHEAD.clone());

describe('때린 무게', () => {
  it('무거운 칼일수록 세상이 오래 붙들린다. 모아치기는 첫 칼의 세 배를 넘는다', () => {
    const [rise, sweep, crash, flash] = (['rise', 'sweep', 'crash', 'flash'] as const).map((m) => lost(cut(m))) as [number, number, number, number];
    expect(sweep).toBeGreaterThan(rise * 1.2);
    expect(crash).toBeGreaterThan(sweep * 1.7);
    expect(flash).toBeGreaterThan(crash * 1.2);
    expect(flash).toBeGreaterThan(rise * 3);
    // 첫 칼도 손에 걸리되, 이어 칠 때 걸리적거리지는 않는다
    expect(rise).toBeGreaterThan(0.09);
    expect(rise).toBeLessThan(0.12);
  });

  it('무너뜨리고, 깨뜨려 뜯고, 온전히 가르고, 쓰러뜨린 순간은 어떤 칼보다도 오래 붙들린다', () => {
    const flash = lost(cut('flash'));
    const topple = lost((g) => g.battle['topple']());
    const rip = lost(tear('legs', false));
    const part = lost(tear('legs', true));
    const last = lost((g) => finish(g.battle));
    expect(topple).toBeGreaterThan(flash);
    expect(rip).toBeGreaterThan(flash);
    expect(part).toBeGreaterThan(rip * 1.2);
    expect(last).toBeGreaterThan(part * 1.3);
  });

  it.each([30, 60, 144])('초당 %d장이어도 붙들리는 시간이 같다', (fps) => {
    for (const act of [cut('rise'), cut('crash'), cut('flash'), (g: Hunt) => g.battle['topple']()]) expect(Math.abs(lost(act, fps) - lost(act))).toBeLessThan(0.02);
  });

  it('느려진 세상은 툭 끊기지 않고 점점 빨라져 제 빠르기로 돌아온다', () => {
    const g = meet({ gap: 60 });
    cut('crash')(g);
    const rates: number[] = [];
    for (let i = 0; i < 240; i++) rates.push(g.battle.play(1 / 240, IDLE, () => false) * 240);
    const flowing = rates.slice(rates.findIndex((r) => r > 0.05));
    expect(Math.min(...flowing)).toBeLessThan(0.3);
    expect(flowing.at(-1)).toBeCloseTo(1);
    for (let i = 1; i < flowing.length; i++) {
      expect(flowing[i]! - flowing[i - 1]!).toBeGreaterThan(-0.01);
      expect(flowing[i]! - flowing[i - 1]!).toBeLessThan(0.12);
    }
  });

  it('풀려나는 동안에도 스치고 지나온 칼이 터질 때를 맞힌다', () => {
    const { battle } = meet({ gap: 60 });
    for (const [stop, seconds, thaw] of [[0, 0.3, 0.2], [0.1, 0.5, 0.3], [0.05, 0.12, 0.12]] as const) {
      battle.freeze = 0;
      battle['late'].length = 0;
      battle['late'].push({ move: 'flash', at: battle.time + 0.2, on: { gone: false } } as never);
      battle.stop(stop);
      battle.slowdown(0.2, seconds, thaw);
      const told = battle.omen!;
      const until = battle.time + 0.2;
      const late = battle['late'].splice(0);
      let real = 0;
      while (battle.time < until) {
        battle.play(1 / 480, IDLE, () => false);
        real += 1 / 480;
      }
      expect(late).toHaveLength(1);
      expect(Math.abs(told - real)).toBeLessThan(0.012);
    }
  });
});

describe('붙들린 동안의 손', () => {
  it.each([0, 1])('%i번째 칼로 무너뜨린 뒤 언제 한 번만 눌러도 다음 칼이 나간다', (nth) => {
    for (const fps of [30, 60, 144]) for (const late of [0.02, 0.1, 0.2, 0.3, 0.4, 0.5]) {
      const g = meet({ gap: 9 });
      g.battle.foe.hp = g.battle.foe.max = 1e6;
      g.battle.foe.poise = g.battle.foe.guard = 1e6;
      const tap = (at: number) => (t: number) => ({ slash: t > at - 1e-9 && t < at + 1 / fps - 1e-9 });
      if (nth) g.run(2, tap(0), () => g.count('hit') === 1, fps);
      g.battle.foe.poise = g.battle.foe.guard = 1;
      g.run(2, tap(0.2), () => g.count('stagger') === 1, fps);
      const swings = g.count('swing');
      g.run(late + 1.3, tap(late), () => g.count('swing') > swings, fps);
      expect([fps, late, g.count('stagger'), g.count('swing') - swings]).toEqual([fps, late, 1, 1]);
    }
  });
});

describe('맞은 무게', () => {
  type Hurt = Extract<BattleEvent, { type: 'hurt' }>;
  /** 서 있다가 한 번 맞는다. side는 무기가 지나가던 쪽이다. */
  const take = (damage: number, side = new Vector3()): { hurt: Hurt; lost: number } => {
    const g = meet({ gap: 10 });
    g.battle.hero.hp = g.battle.hero.max = 1e6;
    g.battle['prevHead'].copy(g.foe.weaponPoint(FOE.mute.weapon.head, new Vector3())).sub(side);
    g.battle['strikeHero']({ ...FOE.mute.attacks.sweep!.blows[0]!, damage });
    const from = g.battle.time;
    const { hurt } = { hurt: g.of('hurt')[0]! };
    g.run(1, () => ({}), () => false, 240);
    return { hurt, lost: 1 - (g.battle.time - from) };
  };

  it('얕은 한 방은 짧게 걸리고, 무거운 한 방은 두 배 반 오래 박힌다', () => {
    const [light, middle, heavy] = [take(12), take(22), take(34)];
    expect([light.hurt.weight, heavy.hurt.weight]).toEqual([0, 1]);
    expect(middle.hurt.weight).toBeGreaterThan(0.3);
    expect(middle.lost).toBeGreaterThan(light.lost * 1.4);
    expect(heavy.lost).toBeGreaterThan(light.lost * 2.5);
  });

  it('맞은 몸은 무기가 지나가던 쪽으로 꺾인다', () => {
    const right = take(20, new Vector3(3, 0, 0)).hurt.force;
    const left = take(20, new Vector3(-3, 0, 0)).hurt.force;
    expect(right.x).toBeGreaterThan(0.5);
    expect(left.x).toBeLessThan(-0.5);
    expect(take(20, new Vector3(0, -3, 0)).hurt.force.y).toBeLessThan(-0.5);
    const bent = (x: number, y: number, z: number, weight: number): Pose => {
      const out = { ...STAND };
      reel({ x, y, z }, weight).sample(0.12, { ...STAND }, out);
      return out;
    };
    const spine = (p: Pose, axis: 'x' | 'y' | 'z'): number => p[`h${axis}`] + p[`w${axis}`] + p[`c${axis}`];
    // 왼쪽(+x)으로 쓸리면 윗몸이 왼쪽으로 눕고, 반대면 반대로 눕는다
    expect(spine(bent(1, 0, 0, 1), 'z')).toBeLessThan(-15);
    expect(spine(bent(-1, 0, 0, 1), 'z')).toBeGreaterThan(15);
    // 밀면 젖혀지고, 찍으면 내려앉는다
    expect(spine(bent(0, 0, -1, 1), 'x')).toBeLessThan(-30);
    expect(bent(0, -1, 0, 1).py).toBeLessThan(bent(0, 0, -1, 1).py - 1);
    // 무거울수록 크게 꺾인다
    expect(spine(bent(0, 0, -1, 1), 'x')).toBeLessThan(spine(bent(0, 0, -1, 0), 'x') * 1.5);
  });
});

describe('무릎이 땅을 찍는다', () => {
  it.each(KINDS)('%s: 무너질 때 한 번, 쓰러질 때 한 번이고 몸이 가장 낮아지는 때다', (kind) => {
    const g = meet({ kind, gap: 40 });
    const low = (): number => g.foe.rig.joint('hips').p.y;
    const stood = low();
    const fall = (last: boolean): void => {
      g.events.length = 0;
      g.run(3, () => ({}), () => g.count('kneel') > 0, 240);
      const at = low();
      g.run(0.35, () => ({}), () => false, 240);
      expect(g.of('kneel').map((e) => e.last)).toEqual([last]);
      // 찍은 뒤로는 거의 더 내려앉지 않는다
      expect(at - low()).toBeLessThan(0.9);
      expect(stood - at).toBeGreaterThan(2.5);
    };
    g.battle['topple']();
    fall(false);
    g.recover();
    finish(g.battle);
    fall(true);
  });
});

describe('꺾이는 몸', () => {
  const back = new Vector3(0, 0, -1);
  const chest = new Vector3(0, 12, 1.5);

  it('맞은 쪽으로 꺾인다. 가슴을 맞으면 젖혀지고, 배를 맞으면 접히고, 비껴 맞으면 틀린다', () => {
    expect(bendBy(back, chest, 1).pitch).toBeLessThan(-10);
    expect(bendBy(back, new Vector3(0, 4.4, 1.5), 1).pitch).toBeGreaterThan(10);
    // 왼쪽 어깨가 뒤로 밀리면 윗몸은 왼쪽으로 튼다
    expect(bendBy(back, new Vector3(3, 12, 1), 1).twist * bendBy(back, new Vector3(-3, 12, 1), 1).twist).toBeLessThan(-50);
    expect(bendBy(new Vector3(1, 0, 0), chest, 1).lean).toBeLessThan(-10);
    expect(bendBy(new Vector3(0, -1, 0), chest, 1).sink).toBeGreaterThan(bendBy(back, chest, 1).sink * 2);
  });

  it('싸움이 멈춘 동안 다 꺾이고, 되돌아오는 것은 싸움이 흐른 만큼만 한다', () => {
    const f = new Flinch();
    f.take(bendBy(back, chest, 1), { snap: 0.05, back: 0.3 });
    for (let i = 0; i < 12; i++) f.step(1 / 120, 0, false);
    const held = f.now.pitch;
    expect(held).toBeLessThan(-10);
    for (let i = 0; i < 120; i++) f.step(1 / 120, 0, false);
    expect(f.now.pitch).toBeCloseTo(held);
    for (let i = 0; i < 240; i++) f.step(1 / 120, 1 / 120, false);
    expect(f.on).toBe(false);
    expect(f.now.pitch).toBe(0);
  });

  it('초당 30장과 240장의 몸이 같은 때 같은 만큼 꺾여 있다', () => {
    const at = (fps: number, seconds: number): number => {
      const f = new Flinch();
      f.take(bendBy(back, chest, 2), { snap: 0.0667, back: 0.5 });
      for (let i = 0; i < Math.round(seconds * fps); i++) f.step(1 / fps, 1 / fps, false);
      return f.now.pitch;
    };
    for (const t of [0.1, 0.3, 0.5, 0.8]) expect(Math.abs(at(30, t) - at(240, t))).toBeLessThan(2);
  });

  it('이미 꺾인 자세에 겹쳐 맞아도 등뼈가 접히지 않는다', () => {
    const f = new Flinch();
    for (let i = 0; i < 6; i++) {
      f.take(bendBy(back, chest, 3), { snap: 0.05, back: 0.5 });
      f.step(0.06, 0, false);
    }
    const pose = { ...STAND, hx: -20, wx: -14, cx: -18 };
    f.apply(pose, 0);
    expect(pose.hx + pose.wx + pose.cx).toBeGreaterThan(-60);
  });

  it.each(KINDS)('%s: 가벼운 첫 칼에도 멈춘 동안 이미 꺾여 있고, 내리찍기에는 더 꺾인다', async (kind) => {
    const g = await stage(kind);
    const peak = (move: Strike): number => {
      for (let i = 0; i < 480; i++) g.frame(1 / 240);
      g.battle.foe.poise = g.battle.foe.guard;
      const was = drawn(g.show.foe, 'chest').q;
      g.battle['damageFoe'](move, g.show.foe.heart(new Vector3()), AHEAD.clone(), new Vector3(1, 0, 0), 0.1);
      let most = 0;
      for (let i = 0; i < 60 && (i < 2 || g.battle.freeze > 0); i++) {
        g.frame(1 / 240);
        most = Math.max(most, drawn(g.show.foe, 'chest').q.angleTo(was) / DEG);
      }
      return most;
    };
    const [rise, crash] = [peak('rise'), peak('crash')];
    expect(rise).toBeGreaterThan(9);
    expect(crash).toBeGreaterThan(rise * 1.4);
  });

  it('그림이 꺾여도 규칙이 보는 칼은 그대로이고, 휘두르는 칼은 규칙의 자리에 그려진다', async () => {
    const { show, battle, frame } = await stage();
    for (let i = 0; i < 40; i++) frame(1 / 240, { slash: i === 0 });
    expect(battle.hero.mode).toBe('attack');
    const { hero } = show;
    const before = hero.weaponPoint(BLADE.tip, new Vector3());
    hero.rig.flinch.take(bendBy(back, chest, 2.5), { snap: 0.05, back: 0.5 });
    for (let i = 0; i < 20; i++) hero.flinch(1 / 120, 0, true);
    expect(hero.weaponPoint(BLADE.tip, new Vector3()).distanceTo(before)).toBeLessThan(1e-6);
    hero.body.group.updateMatrixWorld(true);
    expect(hero.rig.weapon.localToWorld(new Vector3(0, BLADE.tip, 0)).distanceTo(before)).toBeLessThan(0.6);
    expect(Math.abs(hero.rig.flinch.now.pitch)).toBeGreaterThan(20);
  });

  it.each(KINDS)('%s: 무기를 휘두르다 크게 맞아도 손이 무기를 놓치지 않는다', async (kind) => {
    const { show, battle, frame } = await stage(kind);
    const { foe } = show;
    const { rig } = foe;
    const gap = (hand: Vector3, grip: Vector3): number => hand.distanceTo(grip);
    for (const move of Object.keys(FOE[kind].attacks) as FoeMove[]) for (const [x, z] of [[0, -1], [1, 0], [-1, 0], [0, 1]] as const) {
      battle.hero.hp = battle.hero.max;
      battle['assail'](move);
      for (let i = 0; i < 18; i++) frame(1 / 60);
      expect(battle.foe.mode).toBe('attack');
      rig.flinch.reset();
      rig.flinch.take(bendBy(new Vector3(x, 0, z), chest, 3), { snap: 0.05, back: 0.5 });
      for (let i = 0; i < 12; i++) foe.flinch(1 / 60, 0, true);
      foe.body.group.updateMatrixWorld(true);
      const ruled = gap(rig.joint('handR').p, rig.held.p);
      expect(gap(foe.body.bones.handR.getWorldPosition(new Vector3()), rig.weapon.getWorldPosition(new Vector3()))).toBeLessThan(ruled + 0.25);
      expect(rig.flinch.size).toBeGreaterThan(20);
    }
  });

  it('작은 탄에 무너지면 오래전에 벤 쪽이 아니라 그 탄이 밀던 쪽으로 꺾인다', async () => {
    const { show, battle, events } = await stage();
    const { hero, foe } = show;
    const heart = (): Vector3 => foe.heart(new Vector3());
    show.handle({ type: 'hit', who: 'foe', move: 'rise', at: heart(), dir: AHEAD.clone(), normal: new Vector3(1, 0, 0), power: 0.6, heavy: false });
    // 여명이 건너편으로 돌아가 쏜다
    hero.position.copy(foe.position).addScaledVector(AHEAD, 30);
    const push = AHEAD.clone().negate();
    foe.rig.flinch.reset();
    show.handle({ type: 'bite', who: 'foe', kind: 'pellet', at: heart(), dir: push, damage: 4, blast: 0 });
    battle['topple']();
    show.handle(events.find((e) => e.type === 'stagger')!);
    foe.rig.flinch.step(0.08, 0, false);
    const { x, z } = foe.rig.flinch.now;
    expect(new Vector3(x, 0, z).normalize().dot(foe.inward(push.clone()))).toBeGreaterThan(0.9);
  });

  it.each(['mute', 'after'] as const)('%s: 연출을 돌리든 말든 싸움의 결과가 같다', async (kind) => {
    const play = async (shown: boolean): Promise<number[]> => {
      const { show, battle, frame } = await stage(kind);
      for (let i = 0; i < 600; i++) {
        const intent = { slash: i % 24 === 0, mx: Math.sin(i / 50), mz: 1 };
        if (shown) frame(1 / 120, intent);
        else {
          battle['foeCool'] = battle['slipCool'] = 99;
          battle['sideCool'].fill(99);
          battle.play(1 / 120, { ...IDLE, ...intent }, () => battle.freeze > 0);
        }
      }
      return [battle.foe.hp, battle.time, ...show.hero.position.toArray(), ...show.foe.position.toArray()];
    };
    const [a, b] = [await play(true), await play(false)];
    a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 6));
  });
});

describe('잡졸이 받는 무게', () => {
  it('멈춘 동안 맞은 쪽으로 젖혀졌다가 돌아온다. 가벼운 것이 더 크게 젖혀진다', () => {
    const most = (['drone', 'walker', 'turret', 'bastion'] as const).map((kind) => {
      const r = raid({ seed: 4 });
      r.mission.step = () => {};
      r.battle.troops.clear();
      const t = r.battle.troops.deploy(kind, 22, -620, 0, kind === 'drone' ? 18 : undefined);
      t.go('roam');
      const squad = new Squad(new Object3D(), { material: new MeshBasicMaterial(), scrap: new MeshBasicMaterial() });
      squad.update(1 / 60, [t]);
      const { pitch, roll } = squad['lives'].get(t.id)!;
      squad.jar(t.core(new Vector3()), AHEAD, 1);
      let top = 0;
      for (let i = 0; i < 30; i++) {
        squad.update(0, [t], 1 / 120);
        top = Math.max(top, pitch.value);
      }
      expect(Math.abs(roll.value)).toBeLessThan(1e-6);
      for (let i = 0; i < 240; i++) squad.update(0, [t], 1 / 120);
      expect(Math.abs(pitch.value)).toBeLessThan(0.002);
      return top / DEG;
    });
    expect(most[0]).toBeGreaterThan(20);
    expect([...most].sort((a, b) => b - a)).toEqual(most);
    expect(most.at(-1)).toBeGreaterThan(2);
  });
});

describe('다가서는 카메라', () => {
  it('큰 한 방에 돌지 않고 다가섰다가 물러난다. 여명의 몸속으로는 들어가지 않는다', async () => {
    const { chase, camera, show, frame } = await stage();
    const { hero, foe } = show;
    const far = camera.position.distanceTo(foe.position);
    const fov = camera.fov;
    chase.bear(() => foe.heart(new Vector3()), 1, 0.4);
    let [near, turned, before] = [far, 0, camera.getWorldDirection(new Vector3())];
    for (let i = 0; i < 120; i++) {
      frame(1 / 240);
      const look = camera.getWorldDirection(new Vector3());
      turned = Math.max(turned, (look.angleTo(before) / DEG) * 240);
      before = look;
      near = Math.min(near, camera.position.distanceTo(foe.position));
      expect(camera.position.distanceTo(hero.position)).toBeGreaterThan(18);
    }
    expect(near).toBeLessThan(far * 0.8);
    expect(camera.fov).toBeLessThan(fov - 2);
    expect(turned).toBeLessThan(150);
    for (let i = 0; i < 960; i++) frame(1 / 240);
    expect(camera.position.distanceTo(foe.position)).toBeGreaterThan(far * 0.93);
  });

  it('움직임을 줄인 설정에서는 다가서지 않는다', async () => {
    const { chase, camera, show, frame } = await stage('mute', 9, true);
    const far = camera.position.distanceTo(show.foe.position);
    chase.bear(() => show.foe.heart(new Vector3()), 1, 0.4);
    for (let i = 0; i < 60; i++) frame(1 / 240);
    expect(Math.abs(camera.position.distanceTo(show.foe.position) - far)).toBeLessThan(1);
  });

  it.each(KINDS)('%s: 돌격해 걷어찬 순간 돌던 카메라가 버틴다', async (kind) => {
    const { battle, camera, events, frame } = await stage(kind, 40);
    const speeds: number[] = [];
    let before = camera.getWorldDirection(new Vector3());
    let hit = Infinity;
    for (let i = 0; i < 720 && i < hit + 60; i++) {
      frame(1 / 240, { assault: hit === Infinity });
      const look = camera.getWorldDirection(new Vector3());
      speeds.push((look.angleTo(before) / DEG) * 240);
      before = look;
      if (hit === Infinity && events.some((e) => e.type === 'kick')) hit = i;
    }
    expect(battle.hero.mode).toBe('kick');
    expect(speeds[hit + 48]!).toBeLessThan(speeds[hit]! * 0.35);
  });

  it.each(KINDS)('%s: 모아치기로 쓰러뜨리면 시점이 끊기지 않고, 멈춰 선 여명과 무너지는 적을 내내 함께 담는다', async (kind) => {
    const { battle, camera, events, show, frame } = await stage(kind, 20);
    battle.foe.last = true;
    battle['topple']();
    for (let i = 0; i < 480 && !events.some((e) => e.type === 'fall'); i++) frame(1 / 120, { charge: i < 120 });
    const before = camera.position.clone();
    for (let i = 0; i < 300; i++) {
      frame(1 / 120);
      expect(camera.position.distanceTo(before)).toBeLessThan(2);
      before.copy(camera.position);
      for (const actor of [show.hero, show.foe]) {
        const p = actor.heart(new Vector3()).project(camera);
        expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.97);
      }
    }
  });

  it.each(KINDS)('%s: 마지막 한 방을 어느 쪽에서 보고 있었든 초당 150도를 넘겨 돌지 않고, 여명을 뚫고 지나가지 않는다', async (kind) => {
    for (const yaw of [-1.3, 1.3]) {
      const { battle, chase, camera, show, frame } = await stage(kind);
      const d = show.foe.position.clone().sub(show.hero.position);
      // 보던 쪽을 정해 두고, 카메라가 스스로 돌아가지 않게 붙잡는다
      chase.snap(Math.atan2(d.x, d.z) + yaw, show.hero.position);
      chase.lag = 1e3;
      chase.update(1 / 240, show.hero.position, new Vector3(), null, 0, 0, 0);
      chase.lag = 1;
      finish(battle);
      frame(1 / 240);
      let before = camera.getWorldDirection(new Vector3());
      const speeds: number[] = [];
      for (let i = 0; i < 480; i++) {
        frame(1 / 240);
        const look = camera.getWorldDirection(new Vector3());
        speeds.push((look.angleTo(before) / DEG) * 240);
        before = look;
        expect(camera.position.distanceTo(show.hero.position)).toBeGreaterThan(15);
      }
      // 억지로 옮긴 카메라가 제자리를 찾는 첫 순간은 뺀다
      expect(Math.max(...speeds.slice(24))).toBeLessThan(150);
    }
  });
});
