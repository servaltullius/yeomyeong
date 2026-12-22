import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { CANNONS } from '../src/game/arms';
import { Rounds, type Mark } from '../src/game/rounds';
import { open, Terrain } from '../src/game/terrain';

const mark = (at: Vector3): Mark => ({ who: 'foe', at, v: new Vector3(), girth: 3.6, lo: 1.5, hi: 16, heart: 9, gone: false });

/** from에서 dir로 쏜 관통포가 표적에 맞나. */
function lands(from: Vector3, dir: Vector3, foe: Mark, fps: number): boolean {
  const rounds = new Rounds();
  let hit = false;
  rounds.launch('hero', CANNONS.after.round, from, from, dir);
  for (let t = 0; t < CANNONS.after.round.life; t += 1 / fps) rounds.step(1 / fps, [foe], new Terrain(open(500)), { hit: () => { hit = true; }, burst: () => {} });
  return hit;
}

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
