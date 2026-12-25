import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { CANNONS } from '../src/game/arms';
import { Rounds, type Mark } from '../src/game/rounds';
import { open, Terrain } from '../src/game/terrain';
import { LOB, SCRAP } from '../src/mech/foeMotions';

const mark = (at: Vector3): Mark => ({ who: 'foe', at, v: new Vector3(), girth: 3.6, lo: 1.5, hi: 16, heart: 9, gone: false });
/** 여명의 몸집. */
const slight = (at: Vector3): Mark => ({ ...mark(at), who: 'hero', girth: 2.3, lo: 2, hi: 15.5 });

/** from에서 dir로 쏜 관통포가 표적에 맞나. */
function lands(from: Vector3, dir: Vector3, foe: Mark, fps: number): boolean {
  const rounds = new Rounds();
  let hit = false;
  rounds.launch('hero', CANNONS.after.round, from, from, dir);
  for (let t = 0; t < CANNONS.after.round.life; t += 1 / fps) rounds.step(1 / fps, [foe], new Terrain(open(500)), { hit: () => { hit = true; }, burst: () => {} });
  return hit;
}

describe('곁을 지나가는 탄', () => {
  const by = (at: Vector3, terrain = new Terrain(open(500))) => {
    const rounds = new Rounds();
    rounds.launch('foe', { ...CANNONS.after.round, speed: 100 }, at, at, new Vector3(0, 0, 1));
    return rounds.passing(slight(new Vector3()), 0.1, terrain);
  };

  it('비켜 갈 것만, 가장 가까워지기 직전에 몸의 겉에서 잰 거리와 함께 알린다', () => {
    const [near] = by(new Vector3(6, 9, -5));
    expect(near!.at.z).toBeCloseTo(0);
    expect(near!.gap).toBeCloseTo(6 - 2.3 - CANNONS.after.round.girth);
    // 맞을 것, 아직 먼 것, 이미 지나간 것
    for (const at of [new Vector3(1, 9, -5), new Vector3(0, 15, -5), new Vector3(0, 3, -5), new Vector3(6, 9, -40), new Vector3(6, 9, 5)]) expect(by(at), at.toArray().join()).toEqual([]);
  });

  it('여명에게 닿기 전에 벽에 막힐 것은 세지 않는다', () => {
    const wall = new Terrain({ ...open(500), blocks: [{ x: 6, z: -3, w: 8, d: 1, yaw: 0, low: 0, top: 30 }] });
    expect(by(new Vector3(6, 9, -8), wall)).toEqual([]);
    expect(by(new Vector3(6, 9, -8))).toHaveLength(1);
  });
});

describe('하늘로 넘겨 던진 황동', () => {
  /** 땅에서 쳐올려 time초 뒤에 지붕 위의 표적에 떨어지게 하고, 걸음마다 알려 준 남은 시간과 실제로 맞은 시각을 모은다. aside만큼 빗나가게 던진다. */
  const fall = (aside: number, foe = mark(new Vector3(0, 30, 40)), time = 3): { told: { t: number; left: number }[]; hit: number | null } => {
    const rounds = new Rounds();
    const v = new Vector3(aside / time, (foe.at.y + foe.heart - 8) / time + (LOB.drop * time) / 2, foe.at.z / time);
    const from = new Vector3(0, 8, 0);
    rounds.launch(foe.who === 'hero' ? 'foe' : 'hero', { ...SCRAP, speed: v.length(), drop: LOB.drop, life: 4 }, from, from, v.clone().normalize());
    const told: { t: number; left: number }[] = [];
    let hit: number | null = null;
    for (let i = 0; i < 240 && hit === null; i++) {
      const left = rounds.nearest(foe, () => true)?.left;
      if (left !== undefined) told.push({ t: i / 60, left });
      rounds.step(1 / 60, [foe], new Terrain(open(500)), { hit: () => { hit = i / 60; }, burst: () => {} });
    }
    return { told, hit };
  };

  // 높이 넘긴 것은 정수리에, 낮게 넘긴 것은 옆구리에 먼저 닿는다
  it.each([['높이', 3], ['낮게', 1.9], ['아주 낮게', 1.5]] as const)('%s 넘긴 것이 닿을 때까지 남은 시간을 치솟는 동안에도 맞게 알린다', (_, time) => {
    for (const body of [mark, slight]) {
      const { told, hit } = fall(0, body(new Vector3(0, 30, 40)), time);
      expect(hit).not.toBeNull();
      expect(told.length).toBeGreaterThan(hit! * 60 - 2);
      for (const { t, left } of told) expect(Math.abs(t + left - hit!), `${t}초`).toBeLessThan(0.06);
    }
  });

  it('멀리 빗나갈 것은 알리지 않는다', () => {
    expect(fall(20)).toEqual({ told: [], hit: null });
  });

  it('비켜 지나간 뒤에는 곧 닿는다고 알리지 않는다', () => {
    // 두 길의 가로 빠르기로 가장 가까워지는 때를 셈한다. 표적은 (0, 40)에 있다
    for (const aside of [4.5, 5, 5.5]) for (const time of [1.5, 2.2, 3]) {
      const { told, hit } = fall(aside, slight(new Vector3(0, 30, 40)), time);
      const abeam = (40 * (40 / time)) / ((aside / time) ** 2 + (40 / time) ** 2);
      expect(hit).toBeNull();
      expect(told.length).toBeGreaterThan(0);
      expect(told.filter(({ t }) => t > abeam + 1 / 60), `${aside}m ${time}초`).toEqual([]);
    }
  });
});

describe('꿰뚫는 빛줄기', () => {
  it('떠 있는 표적을 비스듬히 지나도 걸음의 크기와 상관없이 맞는다', () => {
    const foe = mark(new Vector3(0, 20, 0));
    for (const fps of [60, 120, 240, 960]) expect([fps, lands(new Vector3(-6, 33.5, 0), new Vector3(6, 4, 0), foe, fps)]).toEqual([fps, true]);
  });

  it('어느 쪽에서 쏘든 큰 걸음과 아주 잘게 나눈 걸음의 답이 같다', () => {
    const random = rng(5);
    const foe = mark(new Vector3(0, 20, 0));
    const r = (n: number): number => (random() - 0.5) * 2 * n;
    let hits = 0;
    let differ = 0;
    for (let i = 0; i < 400; i++) {
      const from = new Vector3(r(40), 24 + r(22), r(40));
      if (Math.hypot(from.x, from.z) < 6) continue;
      const dir = new Vector3(r(7), 29 + r(11), r(7)).sub(from);
      const fine = lands(from, dir, foe, 4000);
      if (fine) hits++;
      if (fine !== lands(from, dir, foe, 120)) differ++;
    }
    expect(hits).toBeGreaterThan(60);
    // 모서리를 스치는 것은 잘게 나눈 쪽이 건너뛸 수 있다
    expect(differ).toBeLessThan(4);
  });
});
