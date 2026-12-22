import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { FOE_RADIUS, HERO_RADIUS, IDLE, type Intent } from '../src/game/battle';
import { DOORS, FIELD, STAGES, STARTS } from '../src/game/field';
import { Terrain, type Block } from '../src/game/terrain';
import { raid } from './raid';

/** 덩어리 옆면에서 얼마나 파고들었나. 밖이면 0보다 작다. 규칙의 셈과 따로 잰다. */
function depth(b: Block, x: number, z: number): number {
  const [dx, dz] = [x - b.x, z - b.z];
  if (b.round) return b.w / 2 - Math.hypot(dx, dz);
  const u = dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw);
  const v = dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw);
  return Math.min(b.w / 2 - Math.abs(u), b.d / 2 - Math.abs(v));
}
/** at에 발을 딛고 선 키 14m의 몸이 가장 깊이 박힌 정도. */
const buried = (t: Terrain, at: Vector3): number => Math.max(...t.blocks.filter((b) => b.top > at.y + 1.3 && b.low < at.y + 13).map((b) => depth(b, at.x, at.z)));

describe('전장의 표', () => {
  it('처음 서는 곳과 땅에 나타나는 부대의 자리가 비어 있고, 포대는 옥상에 선다', () => {
    const t = new Terrain(FIELD);
    for (const { x, z } of STARTS) expect(t.floor(x, z, 999, HERO_RADIUS)).toBe(0);
    for (const s of STAGES) for (const w of s.waves) for (const u of w.units) {
      const high = t.floor(22 + u.u, u.z, 999, 0);
      if (u.kind === 'turret') expect(high).toBeGreaterThan(15);
      else if (u.kind !== 'drone') expect(high, `${s.name} ${u.kind} ${u.u},${u.z}`).toBe(0);
      else expect(t.blocks.some((b) => u.y! > b.low - 2 && u.y! < b.top + 2 && depth(b, 22 + u.u, u.z) > -2), `${s.name} 드론 ${u.u},${u.z}`).toBe(false);
    }
  });

  it('문마다 그것을 여는 구역이 있고, 구역마다 마지막 부대까지 나올 수 있다', () => {
    expect(DOORS.length).toBe(STAGES.length);
    for (const s of STAGES) expect(s.waves.some((w) => w.units.some((u) => !s.target || u.kind === s.target))).toBe(true);
  });
});

describe('벽', () => {
  it('어디서 어느 쪽으로 밀든 몸이 덩어리에 박히지 않고, 반대쪽으로 빠져나가지 않는다', () => {
    const random = rng(71);
    for (let k = 0; k < 900; k++) {
      const t = new Terrain(FIELD);
      t.unlock(k % 4);
      const b = t.blocks[Math.floor(random() * t.blocks.length)]!;
      const a = random() * Math.PI * 2;
      const r = Math.hypot(b.w, b.d) / 2 + 8;
      const at = new Vector3(b.x + Math.sin(a) * r, b.low > 0 ? b.low - 6 : 0, b.z + Math.cos(a) * r);
      if (buried(t, at) > -HERO_RADIUS) continue;
      // 초당 40~150m로 덩어리의 아무 데나 겨눠 달린다
      const to = new Vector3(b.x + (random() - 0.5) * b.w, at.y, b.z + (random() - 0.5) * b.d).sub(at).normalize();
      const speed = (40 + random() * 110) / 60;
      for (let i = 0; i < 90; i++) {
        const was = at.clone();
        at.addScaledVector(to, speed);
        t.push(at, was, HERO_RADIUS, 16);
        expect(buried(t, at), `${k} ${i}`).toBeLessThan(0);
      }
    }
  });

  it('벽에 닿을 듯 가까운 곳에서 떠난 굵은 것도 그 벽을 뚫지 못한다', () => {
    const random = rng(9);
    const t = new Terrain(FIELD);
    const wall = t.blocks.filter((b) => b.low === 0 && Math.min(b.w, b.d) > 2);
    for (let k = 0; k < 3000; k++) {
      const b = wall[Math.floor(random() * wall.length)]!;
      const fat = 0.2 + random();
      const y = 1 + random() * (b.top - 3);
      const a = random() * Math.PI * 2;
      const out = new Vector3(Math.sin(a), 0, Math.cos(a));
      // 가운데에서 바깥으로 나오다 겉에서 fat보다 가까운 곳에 선다
      const from = new Vector3(b.x, y, b.z);
      const gap = random() * fat * 0.9;
      while (depth(b, from.x, from.z) > -gap) from.addScaledVector(out, 0.02);
      if (t.blocks.some((o) => o !== b && depth(o, from.x, from.z) > -2)) continue;
      const to = new Vector3(b.x, y, b.z).addScaledVector(out, -Math.hypot(b.w, b.d));
      const touch = t.strike(from, to, fat);
      expect(touch, `${k} ${b.x},${b.z} ${gap}/${fat}`).not.toBeNull();
      expect(depth(b, from.x + (to.x - from.x) * touch!.s, from.z + (to.z - from.z) * touch!.s)).toBeLessThan(0.01);
    }
  });

  it('선이 닿은 곳은 덩어리의 겉이고, 트였다고 한 선은 어느 덩어리도 지나지 않는다', () => {
    const random = rng(5);
    const t = new Terrain(FIELD);
    let hits = 0;
    for (let k = 0; k < 4000; k++) {
      const point = (): Vector3 => new Vector3(22 + (random() - 0.5) * 180, 1 + random() * 45, -750 + random() * 620);
      const from = point();
      const to = from.clone().add(new Vector3((random() - 0.5) * 160, (random() - 0.5) * 40, (random() - 0.5) * 160));
      const inside = (p: Vector3, by = 0.01): boolean => t.blocks.some((b) => p.y > b.low + by && p.y < b.top - by && depth(b, p.x, p.z) > by);
      if (inside(from)) continue;
      const touch = t.strike(from, to);
      const end = touch ? touch.s : 1;
      if (touch) hits++;
      for (let s = 0; s < 1; s += 0.02) if (s < end) expect(inside(from.clone().lerp(to, s)), `${k} ${s}`).toBe(false);
      if (touch) expect(inside(from.clone().lerp(to, touch.s).addScaledVector(touch.normal, -0.05), -0.02)).toBe(true);
    }
    expect(hits).toBeGreaterThan(400);
  });

  it('싸우는 여명은 마구 달리고 날아도 벽에 박히거나 닫힌 문을 넘지 못한다', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const random = rng(seed * 13);
      const r = raid({ seed, passed: seed % 3 });
      r.battle.hero.hp = r.battle.hero.max = 1e6;
      const shut = DOORS[seed % 3]!;
      let now: Partial<Intent> = {};
      let left = 0;
      const deep: number[] = [];
      for (let i = 0; i < 60 * 25; i++) {
        if ((left -= 1 / 60) <= 0) {
          left = 0.3 + random() * 1.8;
          const a = random() * Math.PI * 2;
          now = { mx: Math.sin(a), mz: Math.cos(a) * (random() < 0.7 ? 1 : -1), assault: random() < 0.6, dash: random() < 0.5, rise: random() < 0.5, slash: random() < 0.3, charge: random() < 0.15 };
        }
        r.go(1 / 60, () => false, () => now);
        const at = r.hero.position;
        deep.push(buried(r.battle.terrain, at));
        if (r.battle.terrain.opened === seed % 3) expect(at.z, `${seed} ${i}`).toBeLessThan(shut.z);
        for (const t of r.battle.troops.list) if (t.spec.move.how === 'walk') expect(buried(r.battle.terrain, t.at), `${t.kind} ${seed} ${i}`).toBeLessThan(0.3);
      }
      expect(Math.max(...deep)).toBeLessThan(0);
    }
  });

  it('지붕에 올라서면 땅에 선 것과 같다. 에너지가 땅에서처럼 찬다', () => {
    const fill = (x: number, z: number, y: number): [number, boolean, number] => {
      const r = raid({ seed: 4, passed: 1 });
      r.battle.troops.clear();
      r.hero.position.set(x, y, z);
      r.battle.energy.spend(r.battle.energy.left * 0.8);
      r.battle.play(1 / 60, IDLE, () => false);
      const from = r.battle.energy.left;
      for (let i = 0; i < 60; i++) r.battle.play(1 / 60, IDLE, () => false);
      return [r.battle.energy.left - from, r.hero.flying, r.hero.position.y];
    };
    const ground = fill(22, -540, 0);
    const roof = fill(22 - 56, -520, 30);
    expect(roof[0]).toBeCloseTo(ground[0], 3);
    expect(ground[0]).toBeGreaterThan(5);
    expect(roof.slice(1)).toEqual([false, 30]);
  });
});

describe('길 찾기', () => {
  it('구역의 어느 땅에서 떠나도 열린 문을 거쳐 발진장까지 간다', () => {
    const t = new Terrain(FIELD);
    t.unlock(3);
    const random = rng(9);
    const next = new Vector3();
    for (let k = 0; k < 60; k++) {
      const at = new Vector3(22 + (random() - 0.5) * 150, 0, -750 + random() * 560);
      if (buried(t, at) > -FOE_RADIUS) continue;
      t.hold(at);
      const from = at.clone();
      const goal = new Vector3(10, 0, -40);
      let steps = 0;
      while (at.distanceTo(goal) > 6 && steps++ < 60 * 60) {
        const was = at.clone();
        const way = t.detour(at, goal, FOE_RADIUS, next).clone().sub(at).setY(0);
        at.addScaledVector(way.normalize(), 24 / 60);
        t.push(at, was, FOE_RADIUS, 16);
        t.hold(at);
      }
      expect(at.distanceTo(goal), `${from.toArray().map(Math.round)}에서 떠나 ${at.toArray().map(Math.round)}에 멈췄다`).toBeLessThanOrEqual(6);
    }
  });
});
