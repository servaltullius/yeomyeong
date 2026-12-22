import { Color, PerspectiveCamera, Texture, Vector2, Vector3 } from 'three';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { wrapAngle } from '../src/core/math';
import type { Chase } from '../src/game/chase';
import { IDLE, make } from './ring';

const motion = { matches: false };
let ChaseClass: typeof Chase;
let TrailClass: typeof import('../src/fx/trail').Trail;

beforeAll(async () => {
  vi.stubGlobal('window', { matchMedia: () => motion });
  ({ Chase: ChaseClass } = await import('../src/game/chase'));
  ({ Trail: TrailClass } = await import('../src/fx/trail'));
});
afterEach(() => {
  motion.matches = false;
});

/** 자판을 누르고 있는 사람처럼 카메라가 알려 주는 방향으로 달린다. x는 오른쪽, z는 앞. */
function hold(x: number, z: number, assault: boolean, seconds: number) {
  const g = make(3);
  const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
  const chase = new ChaseClass(camera);
  g.battle.reset();
  chase.snap(0.5);
  g.battle.engage();
  const turns: number[] = [];
  const gaps: number[] = [];
  const n = Math.hypot(x, z) || 1;
  for (let i = 0; i < seconds * 60 && g.battle.hero.mode !== 'down'; i++) {
    const s = Math.sin(chase.steer);
    const c = Math.cos(chase.steer);
    g.battle.play(1 / 60, { ...IDLE, mx: (s * z - c * x) / n, mz: (c * z + s * x) / n, assault }, () => g.battle.freeze > 0);
    const before = chase.yaw;
    chase.update(1 / 60, g.hero.position, g.hero.velocity, g.battle.foe.mode === 'drop' ? null : g.foe.position, 0, 0, g.hero.pose.bo);
    camera.updateMatrixWorld();
    if (i > 240) turns.push(Math.abs(wrapAngle(chase.yaw - before)) * 60);
    const at = (p: Vector3): number => p.clone().setY(10).project(camera).x * 640;
    gaps.push(at(g.foe.position) - at(g.hero.position));
  }
  return { ...g, chase, camera, turn: turns.reduce((a, b) => a + b, 0) / turns.length, gaps };
}

const WAYS = [[0, 1, 'W'], [1, 0, 'D'], [-1, 0, 'A'], [0, -1, 'S'], [1, 1, 'W+D'], [-1, 1, 'W+A']] as const;

describe('적을 잡은 카메라', () => {
  it.each(WAYS.flatMap(([x, z, name]) => [[name, x, z, false], [`Shift+${name}`, x, z, true]] as const))('%s를 누르고만 있어도 적이 공격해 온다', (_, x, z, assault) => {
    const g = hold(x, z, assault, 16);
    // 큰 공격의 예고와, 움직이며 쏘는 무기의 첫 발을 함께 센다. 피하지 않으니 그 전에 쓰러지기도 한다
    const attacks = g.count('tell') + g.events.filter((e) => e.type === 'shot' && e.who === 'foe' && e.nth === 0).length;
    expect(g.battle.hero.mode === 'down' || attacks >= 4).toBe(true);
  });

  it('앞으로만 가면 적에게 곧장 다가가고, 카메라가 돌지 않는다', () => {
    for (const assault of [false, true]) expect(hold(0, 1, assault, 10).turn).toBeLessThan(0.1);
  });

  it('붙어서 분사로 돌아도 초당 150도를 넘겨 돌지 않는다', () => {
    for (const x of [1, -1]) expect(hold(x, 1, true, 14).turn).toBeLessThan((150 * Math.PI) / 180);
  });

  it('오른쪽으로 분사해 달려도 여명이 적을 가리지 않는다', () => {
    const { gaps } = hold(1, 0, true, 2.6);
    expect(Math.min(...gaps.slice(-30))).toBeGreaterThan(100);
  });

  it('다시 싸울 때 지난 판의 방향이 남지 않는다', () => {
    const { chase } = hold(1, 0, false, 6);
    expect(Math.abs(chase.steer)).toBeGreaterThan(0.3);
    chase.snap(0.5);
    expect(chase.steer).toBe(0);
  });

  it('움직임 줄이기를 켜면 맞은 충격이 화면을 밀거나 기울이거나 당기지 않는다', () => {
    const look = (still: boolean): PerspectiveCamera => {
      motion.matches = still;
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      chase.snap(0);
      const step = (): void => chase.update(1 / 60, new Vector3(), new Vector3(), new Vector3(0, 0, 25), 0, 0, 0);
      for (let i = 0; i < 300; i++) step();
      const rest = camera.clone();
      chase.push(60, 60, 4);
      chase.punch(-70);
      for (let i = 0; i < 4; i++) step();
      camera.userData['moved'] = camera.position.distanceTo(rest.position) + camera.quaternion.angleTo(rest.quaternion) + Math.abs(camera.fov - rest.fov);
      return camera;
    };
    expect(look(false).userData['moved']).toBeGreaterThan(0.5);
    expect(look(true).userData['moved']).toBeLessThan(0.01);
  });
});

describe('칼의 궤적', () => {
  it('베다가 끊고 피하면 그 뒤의 움직임은 그려지지 않는다', () => {
    const shared = { tDepth: { value: new Texture() }, uResolution: { value: new Vector2(1, 1) }, uTime: { value: 0 } };
    const trail = new TrailClass(shared as never, new Color(1, 1, 1), 1);
    const at = (i: number): Vector3 => new Vector3(i * 2, 5, 0);
    for (let i = 0; i < 20; i++) trail.add(i / 60, at(i), at(i).setY(12), i < 10);
    trail.update(20 / 60);
    const info = trail.mesh.geometry.getAttribute('aInfo');
    const seen: [number, number][] = [];
    for (let i = 0; i < trail.mesh.geometry.drawRange.count / 6; i++) seen.push([info.getX(i * 2), info.getZ(i * 2)]);
    expect(Math.max(...seen.filter(([t]) => t < 9 / 60).map(([, k]) => k))).toBeGreaterThan(0.4);
    expect(Math.max(...seen.filter(([t]) => t >= 10 / 60).map(([, k]) => k))).toBe(0);
  });
});
