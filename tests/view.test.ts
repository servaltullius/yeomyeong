import { Box3, BoxGeometry, Color, DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Object3D, PerspectiveCamera, Raycaster, Texture, Vector2, Vector3, type InstancedMesh } from 'three';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { rng, wrapAngle } from '../src/core/math';
import type { Chase } from '../src/game/chase';
import { reader } from '../src/game/pilots';
import type { Block } from '../src/game/terrain';
import { IDLE, make } from './ring';

const motion = { matches: false };
let ChaseClass: typeof Chase;
/** 카메라가 여명의 가슴에 다가서도 되는 끝(m). */
const CLOSEST = 22;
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
  chase.snap(0, g.hero.position);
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

  it.each([['한 번 꺾어 베어도', [0], [6]], ['꺾어 베고 곧바로 또 튀어도', [0, 27], [6]], ['잇달아 두 번 꺾어 베어도', [0, 36], [6, 44]]] as const)('적의 옆구리로 %s 반 초를 재어 초당 150도를 넘겨 돌지 않고, 적이 화면에 남는다', (_, hops, cuts) => {
    for (const x of [1, -1]) {
      for (const [kind, gap] of (['mute', 'after'] as const).flatMap((k) => [9, 14, 20].map((n) => [k, n] as const))) {
        const g = make(3, rng(3), kind);
        const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
        const chase = new ChaseClass(camera);
        g.battle.reset();
        g.battle.engage();
        g.run(4, () => ({}), () => g.battle.foe.mode === 'stalk');
        g.hush();
        g.stand(gap);
        chase.snap(0, g.hero.position);
        const film = (): void => {
          chase.rounding = g.battle.veering;
          // 게임이 하는 대로, 튀고 도는 동안에는 몸을 늦게 따라간다
          chase.lag = g.battle.hero.mode === 'dash' || g.battle.veering ? 0.55 : 1;
          chase.update(1 / 60, g.hero.position, g.hero.velocity, g.foe.position, 0, 0, g.hero.pose.bo);
          camera.updateMatrixWorld();
        };
        for (let i = 0; i < 120; i++) film();
        const facing = (): number => Math.atan2(-camera.matrixWorld.elements[8]!, -camera.matrixWorld.elements[10]!);
        const turns: number[] = [];
        for (let i = 0; i < 90; i++) {
          const side = i < hops.at(-1)! + 18 ? x : 0;
          const was = facing();
          g.battle.play(1 / 60, { ...IDLE, mx: -Math.cos(chase.steer) * side, mz: Math.sin(chase.steer) * side, dash: hops.some((at) => at === i), slash: cuts.some((at) => at === i) }, () => g.battle.freeze > 0);
          film();
          turns.push(Math.abs(wrapAngle(facing() - was)) * 60);
          expect(Math.abs(g.foe.position.clone().setY(10).project(camera).x)).toBeLessThan(0.6);
        }
        expect(g.events.filter((e) => e.type === 'swing' && e.move === 'veer').length, `${kind} ${gap}m`).toBe(cuts.length);
        for (let i = 0; i + 30 <= turns.length; i++) expect(turns.slice(i, i + 30).reduce((a, b) => a + b, 0) / 30).toBeLessThan((150 * Math.PI) / 180);
      }
    }
  });

  it('베고 지나친 뒤 연출 시점에서 돌아올 때 여명의 몸을 뚫지 않고, 적을 화면에서 놓치지 않는다', () => {
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    const [hero, foe, still] = [new Vector3(0, 0, 0), new Vector3(0, 0, 20), new Vector3()];
    chase.snap(0, hero);
    const step = (seconds: number, look: () => void = () => {}): void => {
      for (let i = 0; i < seconds * 60; i++) {
        chase.update(1 / 60, hero, still, foe, 0, 0, 0);
        camera.updateMatrixWorld();
        look();
      }
    };
    step(2);
    // 적을 가르며 건너편으로 지나가고, 카메라는 그 앞에서 돌아본다
    hero.set(0, 0, 50);
    chase.play({ at: new Vector3(24, 3, 72), look: new Vector3(0, 9.5, 42), fov: 46, in: 0, hold: 1.4, out: 0.6, yields: true });
    let [near, lost] = [Infinity, 0];
    // 가르는 동안에는 따라가는 것도 늦추고, 맞은 자리에 다가서서 붙든다
    chase.lag = 0.3;
    chase.bear(() => foe, 0.6, 0.5);
    // 여명을 다시 움직이면 보던 것을 서둘러 거둔다. 그사이에 평소 시점이 건너편까지 돌아가 있어야 한다
    step(0.6);
    chase.lag = 1;
    chase.yield();
    step(1.5, () => {
      near = Math.min(near, camera.position.distanceTo(hero.clone().setY(10)));
      const s = foe.clone().setY(9).project(camera);
      if (Math.abs(s.x) > 1 || Math.abs(s.y) > 1 || s.z > 1) lost++;
    });
    expect(near).toBeGreaterThan(20);
    expect(lost).toBe(0);
  });

  it('연출 시점에서 어느 쪽으로 돌아오든 여명의 몸을 스치지 않고, 휘두르듯 돌지 않는다', () => {
    const [hero, still] = [new Vector3(), new Vector3()];
    const chest = new Vector3(0, 10, 0);
    // 꿰뚫고 지나가 돌아선 여명을 오른쪽 앞에서 보는 사이에, 상대는 다시 파고들어 어디에나 가 있을 수 있다
    for (const crossing of [false, true]) {
      for (const gap of [14, 25, 40]) {
        for (let way = 0; way < 360; way += 20) {
          const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
          const chase = new ChaseClass(camera);
          const foe = new Vector3(0, 0, -20);
          chase.snap(0, hero);
          chase.crossing = crossing;
          const eye = new Vector3();
          let [near, turned] = [Infinity, 0];
          const step = (seconds: number): void => {
            for (let i = 0; i < seconds * 60; i++) {
              eye.copy(camera.position);
              chase.update(1 / 60, hero, still, foe, 0, 0, 0);
              const swung = Math.abs(wrapAngle(Math.atan2(camera.position.x, camera.position.z) - Math.atan2(eye.x, eye.z)));
              // 한 장 만에 자리를 바꾸는 것은 끊은 것이다. 이어진 움직임만 잰다
              if (camera.position.distanceTo(eye) < 25) turned = Math.max(turned, swung * 60);
              near = Math.min(near, camera.position.distanceTo(chest));
            }
          };
          step(1);
          chase.play({ at: new Vector3(24, 2.6, 22), look: new Vector3(0, 9.5, -6), fov: 46, in: 0, hold: 1.4, out: 0.6, yields: true });
          step(0.2);
          foe.set(Math.sin((way * Math.PI) / 180) * gap, 0, Math.cos((way * Math.PI) / 180) * gap);
          step(0.5);
          [near, turned] = [Infinity, 0];
          chase.yield();
          step(1);
          const name = `${crossing ? '오가는 ' : ''}상대가 ${gap}m, ${way}도`;
          expect(near, name).toBeGreaterThan(CLOSEST);
          expect((turned * 180) / Math.PI, name).toBeLessThan(560);
        }
      }
    }
  });

  it('물러나던 연출을 끊은 뒤에는, 다음 연출이 들어올 때까지 그 시점으로 되튀지 않는다', () => {
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    const [hero, foe, still] = [new Vector3(), new Vector3(0, 0, 30), new Vector3()];
    const step = (): void => chase.update(1 / 60, hero, still, foe, 0, 0, 0);
    chase.snap(0, hero);
    const shot = { look: new Vector3(0, 9, 0), fov: 46, in: 0, hold: 0.5, out: 0.6, yields: true };
    chase.play({ ...shot, at: new Vector3(-30, 3, -25) });
    for (let i = 0; i < 31; i++) step();
    expect(chase['staged']).toBeGreaterThan(0.98);
    // 물러나기 시작하자마자 상대가 등 뒤로 넘어가고 다음 연출이 걸린다
    foe.z = -30;
    chase.play({ ...shot, at: new Vector3(0, 3, 40), wait: 0.4, in: 0.5 });
    const staged = Array.from({ length: 22 }, () => (step(), chase['staged']));
    expect(Math.max(...staged)).toBeLessThan(0.05);
  });

  it('여명이 카메라로 튀어도 지형이 있든 없든 몸 전체가 담기는 거리를 지킨다', async () => {
    const { Terrain } = await import('../src/game/terrain');
    for (const terrain of [null, new Terrain({ blocks: [], gates: [], rooms: [{ after: 0, how: 'disc', x: 0, z: 0, r: 400 }] })]) {
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      chase.terrain = terrain;
      const [hero, foe, speed] = [new Vector3(0, 0, 0), new Vector3(0, 0, 60), new Vector3(0, 0, -120)];
      chase.snap(0, hero);
      // 모아 지나칠 때 카메라가 가장 늦게 따라온다
      chase.lag = 0.3;
      for (let i = 0; i < 40; i++) {
        hero.addScaledVector(speed, 1 / 60);
        chase.update(1 / 60, hero, speed, foe, 0, 0, 1);
        expect(camera.position.distanceTo(hero.clone().setY(10))).toBeGreaterThan(CLOSEST - 0.6);
      }
    }
  });

  it('마지막 일격은 어느 높이에서 때렸든 두 몸을 머리끝까지 담고, 내려서는 몸을 따라 다가선다', async () => {
    const { Game } = await import('../src/game/game');
    for (const aloft of ['hero', 'foe'] as const) for (const high of [0, 8, 16, 24]) for (const gap of [6, 14, 24, 36]) for (const from of [1, -1]) {
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      const body = { hero: new Vector3(), foe: new Vector3(0, 0, gap) };
      chase.snap(0, body.hero);
      chase.update(1 / 60, body.hero, new Vector3(), body.foe, 0, 0, 0);
      camera.position.x = 20 * from;
      body[aloft].y = high;
      const game = Object.assign(Object.create(Game.prototype) as object, { chase, view: { camera }, show: { hero: { position: body.hero }, foe: { position: body.foe } } });
      Game.prototype['direct'].call(game as never, { type: 'fall', who: 'foe', by: 'slug' });
      const run = (seconds: number): number => {
        for (let i = 0; i < seconds * 60; i++) chase.update(1 / 60, body.hero, new Vector3(), null, 0, 0, 0);
        camera.updateMatrixWorld();
        return camera.position.distanceTo(body.foe);
      };
      const name = `${aloft} ${high}m 위, ${gap}m 앞, ${from > 0 ? '오른쪽' : '왼쪽'}`;
      const far = run(1.6);
      for (const [who, at] of Object.entries(body)) for (const [y, z] of [[0, -6], [0, 6], [19, -6], [19, 6]] as const) {
        const seen = at.clone().add(new Vector3(0, y, z)).project(camera);
        expect(Math.max(Math.abs(seen.x), Math.abs(seen.y)), `${name}, ${who}`).toBeLessThan(1);
      }
      body[aloft].y = 0;
      if (high > 10 && gap < 20) expect(run(1.5), name).toBeLessThan(far - 4);
    }
  });

  it('지나쳐 벨 때 몸을 어느 쪽으로 돌려 지나가든, 여명이 카메라 코앞을 스치거나 화면 밖에 있지 않는다', async () => {
    const { Game } = await import('../src/game/game');
    // 붙어 있던 적에게는 칼을 든 뒤에 몸을 돌려 지나간다. yaw는 칼을 든 순간의 방향이다
    for (let yaw = 0; yaw < 360; yaw += 30) {
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      const [hero, foe, end] = [new Vector3(), new Vector3(1, 0, 4), new Vector3(0, 0, 46)];
      chase.snap(0, hero);
      chase.update(1 / 60, hero, new Vector3(), foe, 0, 0, 0);
      const game = Object.assign(Object.create(Game.prototype) as object, { chase, mission: null, show: { hero: { position: hero }, foe: { position: foe } } });
      const dir = new Vector3(Math.sin((yaw * Math.PI) / 180), 0, Math.cos((yaw * Math.PI) / 180));
      Game.prototype['direct'].call(game as never, { type: 'graze', who: 'foe', great: true, at: foe.clone(), dir, end });
      for (let i = 0; i <= 40; i++) {
        hero.setZ(Math.min(i * 3, 46));
        chase.update(1 / 60, hero, new Vector3(0, 0, 180), foe, 0, 0, 1);
        camera.updateMatrixWorld();
        const chest = hero.clone().setY(10);
        expect(camera.position.distanceTo(chest), `${yaw}도, ${hero.z}m`).toBeGreaterThan(CLOSEST);
        const seen = chest.project(camera);
        expect(Math.abs(seen.x) < 1 && seen.z < 1, `${yaw}도, ${hero.z}m`).toBe(true);
      }
    }
  });

  it('맞선 둘을 옆에서 볼 때 여명이 화면을 메우지 않고, 상대가 여명 뒤에 숨지 않는다', async () => {
    const { Game } = await import('../src/game/game');
    for (const gap of [7, 10, 16, 24, 34, 50, 70]) for (const [up, high] of [['hero', 0], ['hero', 12], ['hero', 24], ['foe', 12], ['foe', 24]] as const) {
      for (const from of [1, -1]) {
        const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
        const chase = new ChaseClass(camera);
        const [a, b] = [new Vector3(), new Vector3(0, 0, gap)];
        chase.snap(0, a);
        chase.update(1 / 60, a, new Vector3(), b, 0, 0, 0);
        camera.position.x = 20 * from;
        (up === 'hero' ? a : b).y = high;
        const game = Object.assign(Object.create(Game.prototype) as object, { chase, view: { camera }, show: { hero: { position: a }, foe: { position: b } } });
        Game.prototype['beside'].call(game as never, { in: 0, hold: 1, out: 1 });
        chase.update(1 / 60, a, new Vector3(), b, 0, 0, 0);
        camera.updateMatrixWorld();
        const seen = (p: Vector3): { x: number; half: number } => {
          const at = p.clone().setY(p.y + 10);
          const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
          const x = at.clone().project(camera).x;
          return { x, half: Math.abs(at.addScaledVector(right, 4.5).project(camera).x - x) };
        };
        const [hero, foe] = [seen(a), seen(b)];
        const name = `${gap}m ${from > 0 ? '오른쪽' : '왼쪽'}, ${up} ${high}m 위`;
        // 떠 있는 몸도 머리끝까지 담는다
        for (const p of [a, b]) for (const y of [0, 19]) expect(Math.abs(p.clone().setY(p.y + y).project(camera).y), name).toBeLessThan(1);
        expect(camera.position.distanceTo(a.clone().setY(a.y + 10)), name).toBeGreaterThan(CLOSEST + 4);
        for (const it of [hero, foe]) expect(Math.abs(it.x), name).toBeLessThan(0.95);
        // 바짝 붙은 몸은 어디서 보아도 조금은 겹친다
        expect(Math.abs(hero.x - foe.x), name).toBeGreaterThan((hero.half + foe.half) * (gap < 9 ? 0.7 : 0.95));
      }
    }
  });

  it('떠서 쓰러진 여명이 땅에 떨어지면, 물러섰던 시점도 뒤따라 다가선다', async () => {
    const { Game } = await import('../src/game/game');
    const away = (high: number, seconds: number): number => {
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      const [a, b] = [new Vector3(0, high, 0), new Vector3(0, 0, 24)];
      chase.snap(0, a);
      chase.update(1 / 60, a, new Vector3(), b, 0, 0, 0);
      const game = Object.assign(Object.create(Game.prototype) as object, { chase, view: { camera }, show: { hero: { position: a }, foe: { position: b } } });
      Game.prototype['beside'].call(game as never, { in: 0, hold: 9, out: 1 });
      for (let t = 0; t < seconds; t += 1 / 60) {
        a.y = Math.max(0, high - 13 * t * t);
        chase.update(1 / 60, a, new Vector3(), b, 0, 0, 0);
      }
      return camera.position.distanceTo(a);
    };
    const near = away(0, 3);
    expect(away(24, 0.1)).toBeGreaterThan(near + 15);
    expect(away(24, 3)).toBeLessThan(near + 1.5);
  });

  it('서로 뚫고 지나가며 싸워도 화면이 채찍처럼 돌지 않고, 덤비는 상대가 화면을 벗어나지 않는다', () => {
    for (const kind of ['mute', 'after'] as const) {
      const g = make(5, undefined, kind);
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      g.battle.reset();
      chase.snap(0, g.hero.position);
      g.battle.engage();
      const pilot = reader(rng(5), 0.2);
      let [fastest, tells, lost, whips, all] = [0, 0, 0, 0, 0];
      g.run(60, () => {
        const { foe, hero, battle } = g;
        const before = chase.yaw;
        chase.update(1 / 60, hero.position, hero.velocity, battle.foe.mode === 'drop' ? null : foe.position, 0, 0, hero.pose.bo);
        camera.updateMatrixWorld();
        const turn = (Math.abs(wrapAngle(chase.yaw - before)) * 60 * 180) / Math.PI;
        fastest = Math.max(fastest, turn);
        all++;
        if (turn > 151) whips++;
        if (battle.foe.mode === 'attack') {
          tells++;
          const seen = foe.position.clone().setY(foe.position.y + 9).project(camera);
          if (Math.abs(seen.x) > 1 || seen.z > 1) lost++;
        }
        return pilot(battle, 1 / 60);
      }, () => !g.battle.foeAlive || g.battle.hero.mode === 'down');
      // 뚫고 지나가서 끝까지 빨리 돌아야 했던 때가 있다
      expect(fastest, kind).toBeGreaterThan(140);
      // 묶지 않으면 초당 800도를 넘는다. 150도를 넘는 것은 붙어서 함께 도는 잠깐뿐이다
      expect(fastest, kind).toBeLessThan(400);
      expect(whips / all, kind).toBeLessThan(0.04);
      expect(lost / tells, kind).toBeLessThan(0.03);
    }
  });

  it('오른쪽으로 분사해 달려도 여명이 적을 가리지 않는다', () => {
    // 팔과 무기까지 떨어져 보이는 폭이다. 앞으로 파고들며 달려도 같다
    for (const ahead of [0, 1]) expect(Math.min(...hold(1, ahead, true, 2.6).gaps.slice(-30))).toBeGreaterThan(180);
  });

  /** 카메라가 표적 쪽에서 비켜선 각도와, 표적과 여명이 화면에서 놓인 가로 자리(가운데가 0, 끝이 1). */
  const framed = (camera: PerspectiveCamera, hero: Vector3, foe: Vector3): { off: number; foe: number; own: number } => {
    camera.updateMatrixWorld();
    const [far, own] = [foe, hero].map((p) => p.clone().setY(p.y + 10).project(camera)) as [Vector3, Vector3];
    const p = camera.position;
    return { off: wrapAngle(Math.atan2(hero.x - p.x, hero.z - p.z) - Math.atan2(foe.x - hero.x, foe.z - hero.z)), foe: far.z > 1 ? Infinity : far.x, own: own.x };
  };
  /** show.ts가 자리마다 정한 각도 가운데 가장 뒤와 가장 앞. */
  const SEATS = [['추진기', 0.65], ['화로', 1.75]] as const;

  it.each(SEATS)('%s를 몸에 대는 동안 그 자리가 보이는 쪽으로 돌고, 상대를 놓치지 않고, 끝나면 돌아온다', (_, face) => {
    for (const d of [10, 14, 30, 60]) {
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      const [hero, foe, still] = [new Vector3(), new Vector3(0, 0, d), new Vector3()];
      const step = (seconds: number): void => { for (let i = 0; i < Math.round(seconds * 60); i++) chase.update(1 / 60, hero, still, foe, 0, 0, 0); };
      chase.snap(0, hero);
      step(3);
      const rest = framed(camera, hero, foe).off;
      chase.face = face;
      step(0.7);
      const now = framed(camera, hero, foe);
      // 가장 많이 돌아도 0.6rad다
      expect(Math.abs(now.off - rest), `${d}m`).toBeGreaterThan(Math.min(Math.abs(face - chase.yaw), 0.6) * 0.75);
      expect(Math.sign(now.off - rest), `${d}m`).toBe(Math.sign(face - chase.yaw));
      expect(Math.abs(now.foe), `${d}m`).toBeLessThan(0.7);
      expect(now.foe - now.own, `${d}m`).toBeGreaterThan(0.15);
      chase.face = null;
      step(3);
      expect(Math.abs(framed(camera, hero, foe).off - rest), `${d}m`).toBeLessThan(0.02);
    }
  });

  it('몸에 대느라 카메라가 돌아도, 부품을 고르고 달릴 쪽을 정하는 각도는 대지 않을 때와 똑같다', () => {
    for (const seed of [1, 2, 3, 4]) {
      const random = rng(seed);
      const pair = [0, 1].map(() => new ChaseClass(new PerspectiveCamera(46, 16 / 9, 0.3, 2000))) as [InstanceType<typeof ChaseClass>, InstanceType<typeof ChaseClass>];
      const [hero, foe, speed] = [new Vector3(), new Vector3(0, 0, 20), new Vector3()];
      for (const c of pair) c.snap(0, hero);
      let [turned, held, spin] = [0, true, 0];
      for (let i = 0; i < 1800; i++) {
        if (i % 45 === 0) {
          speed.set((random() - 0.5) * 60, 0, (random() - 0.5) * 60);
          spin = (random() - 0.5) * 0.06;
          held = random() < 0.85;
          pair[1].face = random() < 0.6 ? 0.65 + random() * 1.1 : null;
          const crossing = random() < 0.25;
          for (const c of pair) c.crossing = crossing;
          if (random() < 0.3) pair[1].bear(() => hero, 0.25, 0.35, 0);
        }
        hero.addScaledVector(speed, 1 / 60);
        for (const c of pair) c.update(1 / 60, hero, speed, held ? foe : null, spin, 0, 0);
        const [plain, facing] = pair;
        expect([facing.yaw, facing.steer], `${seed}/${i}`).toEqual([plain.yaw, plain.steer]);
        turned = Math.max(turned, facing['camera'].position.distanceTo(plain['camera'].position));
      }
      // 카메라는 정말 다른 데 서 있었다
      expect(turned).toBeGreaterThan(8);
    }
  });

  it('손으로 시점을 끝까지 돌린 채 몸에 대도 상대가 화면 밖으로 나가지 않는다', () => {
    let [held, wide] = [0, 0];
    for (const aspect of [16 / 9, 4 / 3]) for (const face of [0.65, 1, 1.4, 1.75]) for (const hand of [-1, 0, 1]) for (const d of [10, 30, 50, 90]) {
      const seen = [null, face].map((at) => {
        const camera = new PerspectiveCamera(46, aspect, 0.3, 2000);
        const chase = new ChaseClass(camera);
        const [hero, foe, still] = [new Vector3(), new Vector3(0, 0, d), new Vector3()];
        const step = (frames: number): number => {
          let most = 0;
          for (let i = 0; i < frames; i++) {
            chase.update(1 / 60, hero, still, foe, hand * 0.05, 0, 0);
            most = Math.max(most, Math.abs(framed(camera, hero, foe).foe));
          }
          return most;
        };
        chase.snap(0, hero);
        step(180);
        chase.face = at;
        chase.close = 1;
        return step(60);
      }) as [number, number];
      wide = Math.max(wide, seen[1]);
      if (seen[1] > seen[0] + 0.01) held++;
      // 대지 않아도 이미 바깥에 있던 상대는 더 밀어내지 않는다
      expect(seen[1], `${aspect.toFixed(2)} ${face} ${hand} ${d}m`).toBeLessThan(Math.max(0.86, seen[0] + 0.02));
    }
    // 돌 자리가 있으면 돌았다
    expect(held).toBeGreaterThan(20);
    expect(wide).toBeGreaterThan(0.6);
  });

  it('몸에 대다가 표적을 놓고 다시 붙잡으면, 대느라 돌던 각도가 남아 있지 않다', () => {
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    const [hero, foe, still] = [new Vector3(), new Vector3(0, 0, 30), new Vector3()];
    const step = (frames: number, at: Vector3 | null): void => { for (let i = 0; i < frames; i++) chase.update(1 / 60, hero, still, at, 0, 0, 0); };
    chase.snap(0, hero);
    step(180, foe);
    const rest = framed(camera, hero, foe).off;
    chase.face = 0.65;
    step(42, foe);
    expect(Math.abs(framed(camera, hero, foe).off - rest)).toBeGreaterThan(0.15);
    chase.face = null;
    // 놓은 동안 카메라가 평소의 자리로 돌아온 뒤 다시 붙잡는다
    step(240, null);
    step(1, foe);
    expect(chase['facing']).toBe(0);
  });

  it('다시 싸울 때 지난 판의 방향이 남지 않는다', () => {
    const { chase } = hold(1, 0, false, 5);
    expect(Math.abs(chase.steer)).toBeGreaterThan(0.3);
    chase.snap(0, new Vector3());
    expect(chase.steer).toBe(0);
  });

  it('움직임 줄이기를 켜면 맞은 충격이 화면을 밀거나 기울이거나 당기지 않는다', () => {
    const look = (still: boolean): PerspectiveCamera => {
      motion.matches = still;
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      chase.snap(0, new Vector3());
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

describe('건물 사이의 카메라', () => {
  it('벽에 막혀도 여명의 몸 전체가 담기는 거리를 지키고, 가리는 것은 곧 걷어 낸다', async () => {
    const { raid } = await import('./raid');
    for (const [seed, passed] of [[1, 0], [2, 1], [3, 2]] as const) {
      const r = raid({ seed, passed });
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      // 첫 화면은 멀리 떨어진 발진장을 보고 있었다
      chase.snap(1, new Vector3(0, 0, -30));
      for (let i = 0; i < 30; i++) chase.update(1 / 60, new Vector3(0, 0, -30), new Vector3(), null, 0, 0, 0);
      chase.snap(0, r.hero.position);
      chase.terrain = r.battle.terrain;
      let hidden = 0;
      let blocked = 0;
      r.go(45, () => {
        const { prey, aim } = r.battle;
        chase.update(1 / 60, r.hero.position, r.hero.velocity, prey && aim.held ? prey.at.clone().setY(prey.level) : null, 0.01, 0, r.hero.pose.bo);
        const chest = r.hero.position.clone().setY(r.hero.position.y + 10);
        expect(camera.position.y).toBeGreaterThan(0.7);
        expect(camera.position.distanceTo(chest)).toBeGreaterThan(21.9);
        const clear = r.battle.terrain.clear(chest, camera.position);
        if (!clear) blocked++;
        hidden = clear || chase.veil > 0.9 ? 0 : hidden + 1 / 60;
        expect(hidden, `${seed} ${r.hero.position.toArray().map(Math.round)}`).toBeLessThan(0.35);
        return false;
      });
      expect(blocked).toBeGreaterThan(0);
      if (chase.veil > 0) expect(chase.sight.distanceTo(r.hero.position)).toBeLessThan(12);
    }
  });

  it('카메라가 건물 안으로 들어가면 그 건물을 통째로 걷고, 나오면 되돌린다', async () => {
    const { Terrain } = await import('../src/game/terrain');
    const house = { x: 0, z: -30, w: 40, d: 40, yaw: 0, low: 0, top: 44 };
    const chase = new ChaseClass(new PerspectiveCamera(46, 16 / 9, 0.3, 2000));
    chase.terrain = new Terrain({ blocks: [house], gates: [], rooms: [{ after: 0, how: 'disc', x: 0, z: 0, r: 200 }] });
    const settle = (at: Vector3): void => {
      chase.snap(0, at);
      for (let i = 0; i < 60; i++) chase.update(1 / 60, at, new Vector3(), null, 0, 0, 0);
    };
    // 여유 있게 떨어진 자리와, 벽에 등을 댄 자리
    for (const z of [-4, -7.7]) {
      settle(new Vector3(0, 0, z));
      expect(chase.shells.map((s) => s.block)).toEqual([house]);
    }
    expect(chase.veil).toBeGreaterThan(0.9);
    expect(chase.shells[0]!.k).toBeGreaterThan(0.9);
    settle(new Vector3(0, 0, 60));
    expect(chase.shells).toEqual([]);
    // 지붕을 딛고 있으면 발밑이 사라지지 않게 둔다
    settle(new Vector3(0, 44, -30));
    expect(chase.shells).toEqual([]);
  });

  it('카메라가 벽을 뚫고 뒤로 빠져도 그 벽이 되살아나 앞을 덮지 않는다', async () => {
    const { Terrain } = await import('../src/game/terrain');
    const wall = { x: 0, z: -16, w: 88, d: 8, yaw: 0, low: 0, top: 32 };
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    chase.terrain = new Terrain({ blocks: [wall], gates: [], rooms: [{ after: 0, how: 'disc', x: 0, z: 0, r: 200 }] });
    const at = new Vector3(0, 0, -4);
    chase.snap(0, at);
    for (let i = 0; i < 240; i++) {
      chase.update(1 / 60, at, new Vector3(), null, 0, 0, 0);
      if (i > 60) expect(chase.shells.map((s) => [s.block, s.k > 0.9])).toEqual([[wall, true]]);
    }
    // 벽 속이 아니라 벽 뒤다
    expect(chase.terrain.around(camera.position, 1.4)).toEqual([]);
    expect(camera.position.z).toBeLessThan(-21.4);
  });

  it('여명은 보이고 붙잡은 표적만 가까운 벽에 가려도 그 벽을 걷는다. 표적이 등진 엄폐물은 남긴다', async () => {
    const { Terrain } = await import('../src/game/terrain');
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    const [hero, foe] = [new Vector3(), new Vector3(0, 0, 70)];
    const settle = (): void => { for (let i = 0; i < 120; i++) chase.update(1 / 60, hero, new Vector3(), foe, 0, 0, 0); };
    chase.snap(0, hero);
    settle();
    /** 카메라에서 표적으로 가는 길의 k 자리에 선 기둥. */
    const post = (k: number): Block => {
      const at = camera.position.clone().lerp(foe, k);
      return { x: at.x, z: at.z, w: 4, d: 4, yaw: 0, low: 0, top: 40 };
    };
    for (const [k, gone] of [[0.2, true], [0.85, false]] as const) {
      const block = post(k);
      const terrain = new Terrain({ blocks: [block], gates: [], rooms: [{ after: 0, how: 'disc', x: 0, z: 0, r: 200 }] });
      chase.terrain = terrain;
      settle();
      expect(terrain.seen(chase.sight, camera.position)).toBe(true);
      expect(terrain.seen(foe.clone().setY(10), camera.position)).toBe(false);
      expect(chase.shells.map((s) => [s.block, s.k > 0.9])).toEqual(gone ? [[block, true]] : []);
    }
  });

  it('광장 남쪽 길목에서 싸워도 그림으로만 선 문루와 둘레 벽이 화면을 덮지 않는다. 규칙은 그것을 모른다', async () => {
    const { Terrain, inside } = await import('../src/game/terrain');
    const { FIELD, HOMES, SCENERY } = await import('../src/game/field');
    const { buildStage } = await import('../src/gfx/stage');
    const { MAX_SHELLS } = await import('../src/gfx/armor');
    const terrain = new Terrain(FIELD);
    terrain.unlock(3);
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    chase.terrain = terrain;
    const met = new Set<unknown>();
    for (const x of [2, 12, 22, 32, 42]) for (const z of [-177, -162, -150, -138, -126, -114]) for (const turn of [0, 1, 2, 3, 4, 5]) {
      const hero = new Vector3(x, 0, z);
      const foe = hero.clone().add(new Vector3(Math.sin(turn * Math.PI / 3) * 18, 0, Math.cos(turn * Math.PI / 3) * 18));
      chase.snap(turn, hero);
      for (let i = 0; i < 180; i++) chase.update(1 / 60, hero, new Vector3(), foe, 0, 0, 0);
      const cover = [...terrain.engulfing(camera.position, 1.4), ...terrain.screening(chase.sight, camera.position)];
      // 벽 속에 든 문짝도 벽과 함께 비킨다
      expect(cover.length).toBeLessThanOrEqual(MAX_SHELLS);
      for (const b of cover) {
        met.add(b);
        expect(chase.shells.find((s) => s.block === b)?.k ?? 0, `${x} ${z} ${turn}`).toBeGreaterThan(0.9);
      }
    }
    for (const b of SCENERY.gatehouses) expect(met).toContain(b);
    const leaves = FIELD.scenery!.filter((b) => b.after === 3);
    expect(leaves.some((b) => met.has(b))).toBe(true);
    // 탄과 몸은 막히지 않는다
    const [one] = SCENERY.gatehouses;
    expect(terrain.clear(new Vector3(one!.x - 30, 9, one!.z), new Vector3(one!.x + 30, 9, one!.z))).toBe(true);
    expect(terrain.blocks).not.toContain(one);
    // 그린 것이 배치표의 자리에 서 있고, 번호가 적혀 있어 통째로 걷힌다
    const filled = new Map<number, number>();
    for (const mesh of buildStage(new MeshBasicMaterial()).children as Mesh[]) {
      const [at, seed] = [mesh.geometry.getAttribute('position'), mesh.geometry.getAttribute('aSeed')];
      for (let i = 0; i < at.count; i++) {
        const home = Math.floor(seed.getX(i));
        if (home <= 0) continue;
        const b = [...HOMES].find(([, n]) => n === home)![0];
        const [u, v] = inside(b, at.getX(i), at.getZ(i));
        filled.set(home, Math.max(filled.get(home) ?? 0, Math.abs(v) - b.d / 2));
        if (Math.abs(u) < b.w / 2 && Math.abs(v) < b.d / 2) filled.set(-home, Math.max(filled.get(-home) ?? 0, at.getY(i)));
      }
    }
    for (const b of FIELD.scenery!.filter((one) => !one.after)) {
      const home = HOMES.get(b)!;
      expect(filled.get(home)).toBeLessThan(9);
      expect(filled.get(-home)).toBeGreaterThan(b.top - 6);
    }
  });

  it('건물은 한 장면 만에 사라지거나 나타나지 않는다', async () => {
    const { Terrain } = await import('../src/game/terrain');
    const house = { x: 0, z: -30, w: 40, d: 40, yaw: 0, low: 0, top: 44 };
    const chase = new ChaseClass(new PerspectiveCamera(46, 16 / 9, 0.3, 2000));
    chase.terrain = new Terrain({ blocks: [house], gates: [], rooms: [{ after: 0, how: 'disc', x: 0, z: 0, r: 200 }] });
    const at = new Vector3(0, 0, 60);
    chase.snap(0, at);
    let [last, most] = [0, 0];
    // 벽 앞까지 물러났다가 되돌아온다
    for (let i = 0; i < 480; i++) {
      at.z += i < 240 ? (at.z > -7.7 ? -0.5 : 0) : 0.5;
      chase.update(1 / 60, at, new Vector3(0, 0, i < 240 ? -30 : 30), null, 0, 0, 0);
      const k = chase.shells[0]?.k ?? 0;
      most = Math.max(most, k);
      expect(Math.abs(k - last)).toBeLessThan(0.3);
      last = k;
    }
    expect(most).toBeGreaterThan(0.9);
    expect(last).toBe(0);
  });

  it('카메라가 맞붙은 건물을 차례로 지나가도 건물마다 서서히 사라지고 돌아온다', async () => {
    const { Terrain } = await import('../src/game/terrain');
    const row = [-60, 0, 60].map((z) => ({ x: -40, z, w: 40, d: 60, yaw: 0, low: 0, top: 44 }));
    const chase = new ChaseClass(new PerspectiveCamera(46, 16 / 9, 0.3, 2000));
    chase.terrain = new Terrain({ blocks: row, gates: [], rooms: [{ after: 0, how: 'disc', x: 0, z: 0, r: 200 }] });
    // 벽을 등지고 벽을 따라 달린다
    const at = new Vector3(-12, 0, -80);
    chase.snap(Math.PI / 2, at);
    const gone = new Set<unknown>();
    let was = new Map<unknown, number>();
    for (let i = 0; i < 320; i++) {
      at.z += 0.5;
      chase.update(1 / 60, at, new Vector3(0, 0, 30), null, 0, 0, 0);
      const now = new Map<unknown, number>(chase.shells.map((s) => [s.block, s.k]));
      for (const b of row) expect(Math.abs((now.get(b) ?? 0) - (was.get(b) ?? 0))).toBeLessThan(0.3);
      for (const [b, k] of now) if (k > 0.9) gone.add(b);
      was = now;
    }
    expect(gone.size).toBe(3);
  });

  it('판정보다 높이 솟은 지붕 속에 카메라가 들어가도 그 건물을 걷고, 지붕에 가려도 앞을 튼다', async () => {
    const { Terrain } = await import('../src/game/terrain');
    const { FIELD, PLOTS } = await import('../src/game/field');
    const { Town } = await import('../src/gfx/town');
    const terrain = new Terrain(FIELD);
    terrain.roofs = new Town(new MeshBasicMaterial()).roofs;
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    chase.terrain = terrain;
    // 서쪽 공방의 판정은 30m에서 끝나지만 둥근 지붕은 45m까지 솟았다
    const hall = PLOTS.find((p) => p.skin === 'hall' && p.top === 30)!;
    const at = new Vector3(-42, 32, hall.z);
    chase.snap(Math.PI / 2, at);
    for (let i = 0; i < 60; i++) chase.update(1 / 60, at, new Vector3(), null, 0, 0, 0);
    expect(camera.position.y).toBeGreaterThan(hall.top + 1.4);
    expect(chase.shells.map((s) => s.block)).toEqual([hall]);
    expect(chase.veil).toBeGreaterThan(0.9);
    // 규칙은 지붕을 모른다
    expect(terrain.clear(chase.sight, camera.position)).toBe(true);
    // 지붕보다 높이 떠 있으면 걷지 않는다
    at.y = 56;
    for (let i = 0; i < 120; i++) chase.update(1 / 60, at, new Vector3(), null, 0, 0, 0);
    expect(chase.shells).toEqual([]);
    expect(chase.veil).toBe(0);
  });

  it('지붕 가장자리에 발을 걸치고 서도 딛고 선 건물은 걷지 않고, 윗면 높이가 같은 다른 건물은 걷는다', async () => {
    const { Terrain } = await import('../src/game/terrain');
    const { FIELD, PLOTS } = await import('../src/game/field');
    const { HERO_RADIUS } = await import('../src/game/battle');
    const { Town } = await import('../src/gfx/town');
    const terrain = new Terrain(FIELD);
    terrain.roofs = new Town(new MeshBasicMaterial()).roofs;
    /** 그 자리에 선 여명을 뒤에서 볼 때 카메라가 든 건물들과, 걷은 건물들. */
    const stand = (at: Vector3, yaw: number): { around: unknown[]; gone: unknown[]; perch: unknown } => {
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
      const chase = new ChaseClass(camera);
      chase.terrain = terrain;
      chase.snap(yaw, at);
      for (let i = 0; i < 60; i++) chase.update(1 / 60, at, new Vector3(), null, 0, 0, 0);
      return { around: terrain.around(camera.position, 1.4), gone: chase.shells.map((s) => s.block), perch: chase.perch };
    };
    let over = 0;
    for (const b of PLOTS.filter((p) => p.skin === 'hall' || p.skin === 'tower')) {
      // 길 쪽으로 난 벽을 1m 넘어선 자리. 규칙은 아직 딛고 선 것으로 친다
      const side = b.x > 22 ? -1 : 1;
      const at = new Vector3(b.x + side * (b.w / 2 + 1), b.top, b.z);
      if (terrain.floor(at.x, at.z, at.y, HERO_RADIUS) !== b.top) continue;
      const { around, gone, perch } = stand(at, (side * Math.PI) / 2);
      // 시야를 튼 만큼 걷을 때도 바닥은 남겨야 해서, 무엇을 딛고 있는지 그림에 알린다
      expect(perch).toBe(b);
      if (around.includes(b)) over++;
      expect(gone, `${b.skin} ${b.x} ${b.z}`).not.toContain(b);
    }
    expect(over).toBeGreaterThan(3);
    // 기중기의 다리와 그 뒤의 공방은 윗면이 둘 다 40m다
    const twin = PLOTS.find((p) => p.skin === 'hall' && p.top === 40 && p.x < 22)!;
    const leg = PLOTS.find((p) => p.skin === 'leg' && p.x < 22 && p.z === -650)!;
    expect(leg.top).toBe(twin.top);
    const { around, gone } = stand(new Vector3(leg.x, leg.top, leg.z), Math.atan2(leg.x - twin.x, leg.z - twin.z));
    expect(around).toContain(twin);
    expect(gone).toContain(twin);
  });

  it('출격하자마자 달려도 첫 장부터 여명이 화면 안에 있다', async () => {
    const { raid } = await import('./raid');
    const r = raid({ seed: 1 });
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    for (let i = 0; i < 60; i++) chase.update(1 / 60, new Vector3(0, 0, -30), new Vector3(), null, 0, 0, 0);
    chase.snap(0, r.hero.position);
    chase.terrain = r.battle.terrain;
    r.go(3, () => {
      chase.update(1 / 60, r.hero.position, r.hero.velocity, null, 0, 0, r.hero.pose.bo);
      camera.updateMatrixWorld();
      const p = r.hero.position.clone().setY(r.hero.position.y + 10).project(camera);
      expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.8);
      expect(p.z).toBeLessThan(1);
      return false;
    }, () => ({ mz: 1, look: 0 }));
  });

  it.each([0, 1])('자동 조종은 %i번째 문을 넘은 구역에서도 고개를 돌려 겨눈 것을 화면에 담고, 휙 돌리지 않는다', async (passed) => {
    const { raid } = await import('./raid');
    const { raider } = await import('../src/game/pilots');
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    const chase = new ChaseClass(camera);
    const r = raid({ seed: 2, danger: 8, passed });
    const hands = raider(() => r.mission, rng(52), 0.04);
    chase.terrain = r.battle.terrain;
    chase.snap(0, r.hero.position);
    let [all, shown, turned, fastest] = [0, 0, 0, 0];
    for (let i = 0; i < 60 * 25 && !r.over(); i++) {
      const want = hands(r.battle, 1 / 60, chase.yaw);
      r.mission.step(r.battle.play(1 / 60, want, () => r.battle.freeze > 0));
      const { prey, aim } = r.battle;
      const held = prey && aim.held && prey.exposed ? prey.at.clone().setY(prey.level) : null;
      const was = chase.yaw;
      chase.update(1 / 60, r.hero.position, r.hero.velocity, held, held ? 0 : wrapAngle(chase.yaw - want.look!), 0, r.hero.pose.bo);
      const turn = Math.abs(wrapAngle(chase.yaw - was));
      turned += turn;
      if (!held) fastest = Math.max(fastest, turn * 60);
      camera.updateMatrixWorld();
      if (!prey) continue;
      const p = prey.core(new Vector3()).project(camera);
      all++;
      if (Math.max(Math.abs(p.x), Math.abs(p.y)) < 1 && p.z < 1) shown++;
    }
    expect(all).toBeGreaterThan(600);
    expect(shown / all).toBeGreaterThan(0.85);
    // 적어도 두 바퀴는 돈다. 앞만 보고 있으면 0이다
    expect(turned).toBeGreaterThan(Math.PI * 4);
    expect(fastest).toBeLessThan(2.3);
  });

  it('트인 터에서는 아무것도 걷어 내지 않는다', () => {
    expect(hold(1, 1, false, 6).chase.veil).toBe(0);
  });
});

describe('잡졸의 다리', () => {
  it.each(['walker', 'bastion'] as const)('%s의 발은 땅을 딛고 있는 동안 미끄러지지 않고, 다리는 늘어나지 않는다', async (kind) => {
    const { raid } = await import('./raid');
    const { Squad } = await import('../src/game/squad');
    const { WALKER_LEG, BASTION_LEG } = await import('../src/mech/troopers');
    const leg = kind === 'walker' ? WALKER_LEG : BASTION_LEG;
    const r = raid({ seed: 4 });
    r.mission.step = () => {};
    r.hero.position.set(22, 0, -690);
    r.battle.troops.clear();
    r.battle.hero.hp = r.battle.hero.max = 1e6;
    r.battle.troops.deploy(kind, 22, -620, Math.PI);
    const squad = new Squad(new Object3D(), { material: new MeshBasicMaterial(), scrap: new MeshBasicMaterial() });
    let steps = 0;
    squad.onStep = () => steps++;
    const at = (limb: string, i: number): Vector3 => {
      const m = new Matrix4();
      (squad['meshes'] as unknown as Record<string, InstancedMesh>)[limb]!.getMatrixAt(i, m);
      return new Vector3().setFromMatrixPosition(m);
    };
    const feet = kind === 'walker' ? 2 : 4;
    /** 부위의 옆축이 몸의 오른쪽을 얼마나 보나. */
    const across = (limb: string, i: number, yaw: number): number => {
      const m = new Matrix4();
      (squad['meshes'] as unknown as Record<string, InstancedMesh>)[limb]!.getMatrixAt(i, m);
      return new Vector3().setFromMatrixColumn(m, 0).dot(new Vector3(Math.cos(yaw), 0, -Math.sin(yaw)));
    };
    let was: Vector3[] = [];
    for (let i = 0; i < 60 * 14; i++) {
      const a = i / 90;
      const dt = r.battle.play(1 / 60, { ...IDLE, mx: Math.sin(a), mz: Math.cos(a) }, () => r.battle.freeze > 0);
      squad.update(dt, r.battle.troops.list);
      if (i < 90) continue;
      const now = Array.from({ length: feet }, (_, k) => at(`${kind}Foot`, k));
      // 옆으로 걸어도 두 발이 겹치지 않는다. 발의 폭은 2.4다
      if (kind === 'walker') expect(Math.hypot(now[0]!.x - now[1]!.x, now[0]!.z - now[1]!.z)).toBeGreaterThan(2.4);
      now.forEach((p, k) => {
        expect(p.y).toBeGreaterThan(leg.ankle - 0.01);
        const grounded = p.y < leg.ankle + 0.001 && was[k] && was[k]!.y < leg.ankle + 0.001;
        if (grounded) expect(p.distanceTo(was[k]!)).toBeLessThan(0.01);
        const [hip, knee] = [at(`${kind}Thigh`, k), at(`${kind}Shin`, k)];
        expect(hip.distanceTo(knee)).toBeCloseTo(leg.thigh, 2);
        expect(knee.distanceTo(p)).toBeLessThan(leg.shin + 1.2);
        // 허벅지가 수평을 넘어 들려도 앞뒤가 뒤집히지 않는다
        if (kind === 'walker') for (const l of ['walkerThigh', 'walkerShin']) expect(across(l, k, r.battle.troops.list[0]!.yaw)).toBeGreaterThan(0.6);
      });
      was = now;
    }
    expect(steps).toBeGreaterThan(12);
  });
});

describe('균형을 잃은 문지기', () => {
  it.each(['walker', 'bastion'] as const)('%s가 주저앉아도 몸이 땅속으로 들어가지 않는다', async (kind) => {
    const { raid } = await import('./raid');
    const { Squad } = await import('../src/game/squad');
    const r = raid({ seed: 4 });
    r.mission.step = () => {};
    r.battle.troops.clear();
    const t = r.battle.troops.deploy(kind, 22, -620, Math.PI);
    const squad = new Squad(new Object3D(), { material: new MeshBasicMaterial(), scrap: new MeshBasicMaterial() });
    const meshes = squad['meshes'] as unknown as Record<string, InstancedMesh>;
    const body = kind === 'walker' ? 'walkerBody' : 'bastionHull';
    const lowest = (): number => {
      const m = new Matrix4();
      meshes[body]!.getMatrixAt(0, m);
      const at = meshes[body]!.geometry.getAttribute('position');
      let low = Infinity;
      for (let i = 0; i < at.count; i++) low = Math.min(low, new Vector3().fromBufferAttribute(at, i).applyMatrix4(m).y);
      return low;
    };
    t.go('roam');
    for (let i = 0; i < 120; i++) squad.update(1 / 60, [t]);
    const before = lowest();
    t.go('stun');
    for (let i = 0; i < 120; i++) squad.update(1 / 60, [t]);
    expect(lowest()).toBeLessThan(before - 0.3);
    expect(lowest()).toBeGreaterThan(0);
  });
});

describe('잡졸의 등장과 잔해', () => {
  it('한 발만 쏘는 큰 포도 쏘는 순간 포신이 되밀린다', async () => {
    const { raid } = await import('./raid');
    const { Squad } = await import('../src/game/squad');
    const { TROOP } = await import('../src/game/troops');
    for (const kind of ['turret', 'walker', 'drone', 'bastion'] as const) TROOP[kind].fires.forEach((fire, arm) => {
      const r = raid({ seed: 1 });
      r.mission.step = () => {};
      r.hero.position.set(34, 0, -700);
      r.battle.hero.hp = r.battle.hero.max = 1e6;
      r.battle.troops.clear();
      const t = r.battle.troops.deploy(kind, 34, -662, Math.PI, kind === 'drone' ? 18 : undefined);
      t.cools.fill(1e6);
      const squad = new Squad(new Object3D(), { material: new MeshBasicMaterial(), scrap: new MeshBasicMaterial() });
      const step = (): void => squad.update(r.battle.play(1 / 60, IDLE, () => r.battle.freeze > 0), r.battle.troops.list);
      for (let i = 0; i < 90; i++) step();
      t.cools[arm] = 0;
      let shots = 0;
      for (let i = 0; i < 60 * 8 && shots < fire.count; i++) {
        const before = t.fired;
        step();
        if (t.fired === before) continue;
        shots += t.fired - before;
        expect([kind, arm, squad['lives'].get(t.id)!.kick > 0.6]).toEqual([kind, arm, true]);
      }
      expect([kind, arm, shots]).toEqual([kind, arm, fire.count]);
    });
  });

  it('거상은 높은 데서 발밑의 여명을 겨눠도 포를 제 가슴판에 박을 만큼 숙이지 않는다', async () => {
    const { raid } = await import('./raid');
    const lowest = (kind: 'bastion' | 'walker'): number => {
      const r = raid({ seed: 1 });
      r.mission.step = () => {};
      r.hero.position.set(34, 0, -700);
      r.battle.hero.hp = r.battle.hero.max = 1e6;
      r.battle.troops.clear();
      const t = r.battle.troops.deploy(kind, 34, -691, Math.PI);
      let low = 0;
      for (let i = 0; i < 60 * 6; i++) {
        // 여명보다 높은 데 서야 내려다보고 겨눈다
        t.at.set(34, 14, -691);
        r.hero.position.set(34, 0, -700);
        r.battle.play(1 / 60, IDLE, () => r.battle.freeze > 0);
        low = Math.min(low, t.pitch);
      }
      return low;
    };
    expect(lowest('bastion')).toBeGreaterThan(-0.26);
    // 보행기는 막힌 데가 없어 더 숙인다
    expect(lowest('walker')).toBeLessThan(-0.26);
  });

  it('곧게 솟는 유도탄은 포를 어디로 들든 등의 관 입에서 나온다', async () => {
    const { raid } = await import('./raid');
    const { TROOP } = await import('../src/game/troops');
    const arm = TROOP.bastion.fires.findIndex((f) => f.out);
    const fire = TROOP.bastion.fires[arm]!;
    const r = raid({ seed: 1 });
    r.mission.step = () => {};
    r.hero.position.set(34, 0, -700);
    r.battle.hero.hp = r.battle.hero.max = 1e6;
    r.battle.troops.clear();
    const t = r.battle.troops.deploy('bastion', 34, -662, Math.PI);
    t.cools.fill(1e6);
    // 높이 떠 있는 것을 겨누는 만큼 포를 들고 있게 한다
    const step = (): void => { t.pitch = 0.6; r.battle.play(1 / 60, IDLE, () => r.battle.freeze > 0); };
    for (let i = 0; i < 90; i++) step();
    t.cools[arm] = 0;
    const seen: number[] = [];
    const launch = r.battle.rounds.launch.bind(r.battle.rounds);
    r.battle.rounds.launch = (...args) => {
      const [, spec, , at] = args;
      if (spec === fire.round) seen.push(Math.min(...fire.from.map(([x, y, z]) => at.distanceTo(new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), t.yaw).add(t.at)))));
      return launch(...args);
    };
    for (let i = 0; i < 60 * 6 && seen.length < fire.count; i++) step();
    expect(t.pitch).toBeGreaterThan(0.5);
    expect(seen.length).toBe(fire.count);
    expect(Math.max(...seen)).toBeLessThan(0.05);
  });

  it.each([24, 33, 45, 60, 144])('초당 %d장이어도 내려서는 순간을 한 번씩 빠짐없이 알린다', async (fps) => {
    const { raid } = await import('./raid');
    const { Squad } = await import('../src/game/squad');
    const kinds = ['walker', 'bastion', 'turret', 'drone'] as const;
    for (let shift = 0; shift < 6; shift++) {
      const r = raid({ seed: 1 });
      r.mission.step = () => {};
      r.hero.position.set(22, 0, -720);
      r.battle.troops.clear();
      const squad = new Squad(new Object3D(), { material: new MeshBasicMaterial(), scrap: new MeshBasicMaterial() });
      const down: string[] = [];
      squad.onLand = (_, kind) => down.push(kind);
      // 장이 넘어가는 때와 내려서는 때가 어긋나게 한다
      r.battle.play((shift + 1) / 400, IDLE, () => false);
      kinds.forEach((k, i) => r.battle.troops.deploy(k, 22 + i * 12 - 18, -640, Math.PI));
      for (let t = 0; t < 1.6; t += 1 / fps) squad.update(r.battle.play(1 / fps, IDLE, () => r.battle.freeze > 0), r.battle.troops.list);
      expect(down.sort()).toEqual([...kinds].sort());
    }
  });

  it('잔해가 넘치면 오래된 것부터 치운다', async () => {
    const { Debris } = await import('../src/fx/debris');
    const debris = new Debris(new Object3D(), new MeshBasicMaterial(), [new Color(), new Color()] as never);
    for (let i = 0; i < 9; i++) debris.detach(new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial()), new Vector3(0, 5, 0), new Vector3(), 1);
    const last = debris.wrecks.slice(-4);
    const [first] = debris.wrecks;
    debris.trim(4);
    expect(debris.wrecks).toEqual(last);
    expect(first!.object.parent).toBeNull();
    debris.clear();
    expect(debris.wrecks.length).toBe(0);
  });

  it('몸에서 벗겨진 부품은 준 겉으로, 따로 주지 않으면 조각의 겉으로 날아가고, 몸에 남은 것의 겉은 그대로다', async () => {
    const { Debris } = await import('../src/fx/debris');
    const [worn, plain, scrap] = [new MeshBasicMaterial(), new MeshBasicMaterial(), new MeshBasicMaterial()];
    const debris = new Debris(new Object3D(), scrap, [new Color(), new Color()] as never);
    const part = new Mesh(new BoxGeometry(1, 1, 1), worn);
    debris.toss(part, new Vector3(0, 5, 0), new Vector3(), 0, plain);
    debris.toss(part, new Vector3(0, 5, 0), new Vector3());
    const [given, own] = debris.wrecks.map((w) => (w.object.children[0] as Mesh).material);
    expect(given).toBe(plain);
    expect(own).toBe(scrap);
    expect(part.material).toBe(worn);
  });
});

describe('도시의 그림', () => {
  it('그린 점마다 제 건물의 번호가 적혀 있어, 맞붙은 이웃을 두고 한 채만 걷을 수 있다', async () => {
    const { DOORS, HOMES, PLOTS } = await import('../src/game/field');
    const { inside } = await import('../src/game/terrain');
    const { Town } = await import('../src/gfx/town');
    const town = new Town(new MeshBasicMaterial());
    const all = [...PLOTS, ...DOORS];
    const drawn = new Set<number>();
    let far = 0;
    for (const mesh of town.group.children as Mesh[]) {
      const [at, seed] = [mesh.geometry.getAttribute('position'), mesh.geometry.getAttribute('aSeed')];
      for (let i = 0; i < at.count; i++) {
        const home = Math.floor(seed.getX(i));
        if (home === 0) continue;
        drawn.add(home);
        const b = all[home - 1]!;
        const [x, z] = inside(b, at.getX(i) + mesh.position.x, at.getZ(i) + mesh.position.z);
        if (b.skin !== 'gate') far = Math.max(far, Math.abs(x) - b.w / 2, Math.abs(z) - (b.round ? b.w : b.d) / 2);
      }
    }
    expect(drawn.size).toBe(all.length);
    expect(all.every((p, i) => HOMES.get(p) === i + 1)).toBe(true);
    // 기중기의 두 다리를 잇는 가새가 제 자리에서 가장 멀리 나온다
    expect(far).toBeLessThan(9);
  });

  it('올라설 수 있는 것 위로는 낮은 장식만 솟는다. 총알은 판정의 윗면 위를 그대로 지나간다', async () => {
    const { RoofChart } = await import('../src/gfx/roofs');
    const { Town } = await import('../src/gfx/town');
    const { FIELD, PLOTS } = await import('../src/game/field');
    const { FLIGHT } = await import('../src/game/thrust');
    const peaks = new Map<unknown, number>();
    const read = vi.spyOn(RoofChart.prototype, 'read').mockImplementation((b, lists) => void peaks.set(b, lists.reduce((high, list) => list.reduce((y, v, i) => (i % 3 === 1 ? Math.max(y, v) : y), high), 0)));
    new Town(new MeshBasicMaterial());
    read.mockRestore();
    const open = (x: number, z: number): boolean => FIELD.rooms.some((r) => (r.how === 'rect' ? x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 : Math.hypot(x - r.x, z - r.z) < r.r));
    const stood = PLOTS.filter((p) => p.skin !== 'gate' && p.top < FLIGHT.ceiling && [-1, 0, 1].some((u) => [-1, 0, 1].some((v) => {
      // 앞 가장자리만 구역에 걸친 문탑은 뺀다. 가운데의 등불까지는 갈 수 없다
      const [x, z, c, s] = [u * Math.max(p.w / 2 - 3.5, 0), v * Math.max(p.d / 2 - 3.5, 0), Math.cos(p.yaw), Math.sin(p.yaw)];
      return open(p.x + x * c + z * s, p.z - x * s + z * c);
    })));
    expect(stood.length).toBeGreaterThan(20);
    expect(stood.map((p) => [p.skin, p.x, p.z, Math.max(Math.round((peaks.get(p)! - p.top) * 10) / 10, 3)])).toEqual(stood.map((p) => [p.skin, p.x, p.z, 3]));
  });

  it('속이 꽉 찬 덩어리는 어느 면에서도 뚫려 보이지 않는다', async () => {
    const { Town } = await import('../src/gfx/town');
    const { PLOTS } = await import('../src/game/field');
    const town = new Town(new MeshBasicMaterial({ side: DoubleSide }));
    town.group.updateMatrixWorld(true);
    const ray = new Raycaster();
    const meshes = town.group.children.filter((m): m is Mesh => m instanceof Mesh);
    for (const m of meshes) m.geometry.computeBoundingBox();
    const holes: string[] = [];
    for (const p of PLOTS.filter((p) => p.skin === 'stack' || p.skin === 'tank' || p.skin === 'berm')) {
      // 그 덩어리가 든 묶음만 본다
      const reach = new Box3(new Vector3(p.x - 1, p.low, p.z - 1), new Vector3(p.x + 1, p.top, p.z + 1));
      const near = meshes.filter((m) => m.geometry.boundingBox!.intersectsBox(reach));
      for (let k = 0; k < 4; k++) {
        const a = p.yaw + (k * Math.PI) / 2;
        const [deep, wide] = k % 2 === 0 ? [p.d, p.w] : [p.w, p.d];
        const dir = new Vector3(Math.sin(a), 0, Math.cos(a));
        let through = 0;
        // 컨테이너와 컨테이너 사이의 손가락만 한 틈은 비켜 쏜다
        for (const u of p.round ? [-0.2, 0, 0.2] : [-0.36, -0.2, 0.04, 0.2, 0.36]) for (const h of [0.13, 0.37, 0.63, 0.87]) {
          const from = new Vector3(p.x + dir.z * u * wide, p.low + (p.top - p.low) * h, p.z - dir.x * u * wide).addScaledVector(dir, -deep / 2 - 3);
          ray.set(from, dir);
          ray.far = deep * 0.75 + 3;
          if (!near.some((m) => ray.intersectObject(m, false).length > 0)) through++;
        }
        if (through > 0) holes.push(`${p.skin} ${p.x},${p.z} ${k}번째 면 ${through}개`);
      }
    }
    expect(holes).toEqual([]);
  });
});
