// 그림을 빨리 그리려고 바꾼 셈이 그림을 바꾸지 않는지 본다.
import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, Object3D, PerspectiveCamera, Scene, Vector3, type InstancedMesh, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { Debris } from '../src/fx/debris';
import { SpriteRing } from '../src/fx/shared';
import { carve, weld } from '../src/geo/carve';
import { Sink, type Paint } from '../src/geo/solid';
import { buildColossi } from '../src/gfx/colossi';
import { buildPeaks } from '../src/gfx/peaks';
import { Governor, LEVELS } from '../src/gfx/quality';
import { Quilt, sews, sparse } from '../src/gfx/quilt';
import { Still } from '../src/gfx/still';
import { Town } from '../src/gfx/town';
import { TRACK_SPAN, Tracks } from '../src/gfx/tracks';

const BRASS: Paint = { color: 0xa47d3f, metal: 0.9, rough: 0.4 };
const IRON: Paint = { color: 0x3a3631, metal: 0.8, rough: 0.56 };

/** 삼각형마다 세 점의 모든 값을 이어 적는다. 차례는 따지지 않는다. */
function triangles(...list: readonly BufferGeometry[]): string[] {
  return list.flatMap((g) => {
    const rows = Object.values(g.attributes) as BufferAttribute[];
    const count = g.index?.count ?? rows[0]!.count;
    return Array.from({ length: count / 3 }, (_, t) => [0, 1, 2].map((k) => {
      const v = g.index ? g.index.getX(t * 3 + k) : t * 3 + k;
      return rows.map((a) => Array.from({ length: a.itemSize }, (_, i) => a.array[v * a.itemSize + i]).join(' ')).join('|');
    }).join('/'));
  }).sort();
}

describe('모형의 점 줄이기', () => {
  const lump = (): BufferGeometry => {
    const s = new Sink();
    for (const x of [-30, 0, 30]) s.box({ size: [4, 6, 5], at: [x, 3, x / 2], bevel: 0.3, paint: BRASS });
    s.lathe({ at: [8, 0, 0], seg: 12, paint: IRON, profile: [[0, 0], [2, 0], [2, 3], [0, 3]] });
    return s.toGeometry();
  };

  it('점은 줄어도 삼각형은 하나도 바뀌지 않는다', () => {
    const before = lump();
    const after = weld(lump());
    expect(triangles(after)).toEqual(triangles(before));
    expect(after.getAttribute('position').count).toBeLessThan(before.getAttribute('position').count * 0.62);
  });

  it('칸으로 나눠도 삼각형이 빠지거나 겹치지 않고, 칸마다 제 둘레를 안다', () => {
    const parts = carve(lump(), 16);
    expect(parts.length).toBeGreaterThan(2);
    expect(triangles(...parts)).toEqual(triangles(lump()));
    for (const p of parts) expect(p.boundingSphere!.radius).toBeLessThan(16);
  });

  it('비었거나 이미 줄인 것은 그대로 돌려준다', () => {
    const none = new Sink().toGeometry();
    expect(weld(none)).toBe(none);
    const done = weld(lump());
    expect(weld(done)).toBe(done);
  });
});

describe('조각 꿰매기', () => {
  const field = (): BufferGeometry => {
    const s = new Sink();
    for (let x = -120; x <= 120; x += 40) for (let z = -120; z <= 120; z += 40) s.box({ size: [4, 6, 5], at: [x + 3, 3, z + 3], bevel: 0.3, paint: BRASS });
    return s.toGeometry();
  };
  const quilts = (): Quilt[] => [...sews(carve(field(), 40))].map(({ geometry, patches }) => new Quilt(geometry, patches, new MeshBasicMaterial()));
  const one = (): Quilt => quilts()[0]!;
  const view = (at: readonly [number, number, number], to: readonly [number, number, number]): PerspectiveCamera => {
    const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    camera.position.set(...at);
    camera.lookAt(...to);
    camera.updateMatrixWorld();
    return camera;
  };

  it('꿰매도 삼각형은 하나도 바뀌지 않고, 모두 보이는 자리에서는 빠짐없이 한 번씩 고른다', () => {
    const all = quilts();
    expect(triangles(...all.map((q) => q.geometry))).toEqual(triangles(field()));
    for (const quilt of all) {
      quilt.pick(view([0, 500, 1], [0, 0, 0]));
      const got = [...quilt.picked].sort((a, b) => a[0] - b[0]);
      let next = 0;
      for (const [start, count] of got) {
        expect(start).toBe(next);
        next += count;
      }
      expect(next).toBe(quilt.geometry.index!.count);
    }
  });

  it('화면 밖의 조각은 빼고, 가까운 것부터 그린다', () => {
    const quilt = one();
    quilt.pick(view([0, 5, 0], [0, 5, 100]));
    const { index, attributes } = quilt.geometry;
    const depth = quilt.picked.map(([start]) => attributes['position']!.getZ(index!.getX(start)));
    expect(depth.length).toBeGreaterThan(2);
    expect(Math.min(...depth)).toBeGreaterThan(-8);
    expect(depth).toEqual([...depth].sort((a, b) => Math.round(a / 40) - Math.round(b / 40)));
    quilt.pick(view([0, 5, 200], [0, 5, 400]));
    expect(quilt.picked).toEqual([]);
  });

  it('한 번에 그리는 길이 있든 없든, 고른 조각을 빠짐없이 한 번씩 그린다', () => {
    const camera = view([0, 60, -150], [0, 0, 0]);
    for (const many of [true, false]) {
      const quilt = one();
      const drawn: [number, number][] = [];
      const wide = quilt.geometry.index!.array.BYTES_PER_ELEMENT;
      const put = (count: number, at: number): number => drawn.push([at / wide, count]);
      const render = { calls: 0, triangles: 0 };
      const renderer = {
        info: { render },
        getContext: () => ({ TRIANGLES: 4, UNSIGNED_SHORT: 2, UNSIGNED_INT: 4, drawElements: (_m: number, count: number, _t: number, at: number) => put(count, at) }),
        extensions: { get: () => (many ? { multiDrawElementsWEBGL: (_m: number, counts: Int32Array, _c: number, _t: number, starts: Int32Array, _s: number, n: number) => { for (let i = 0; i < n; i++) put(counts[i]!, starts[i]!); } } : null) },
      } as unknown as WebGLRenderer;
      const rest = [renderer, new Scene(), camera, quilt.geometry, quilt.material, null] as unknown as Parameters<Quilt['onAfterRender']>;
      quilt.onBeforeRender(...rest);
      const { start, count } = quilt.geometry.drawRange;
      quilt.onAfterRender(...rest);
      expect(quilt.picked.length).toBeGreaterThan(5);
      expect([[start, count], ...drawn]).toEqual(quilt.picked);
      expect(render).toEqual({ calls: many ? 1 : drawn.length, triangles: drawn.reduce((sum, [, n]) => sum + n / 3, 0) });
    }
  });

  it('비친 모습을 그리는 동안에만 멀고 작은 조각을 뺀다', () => {
    const quilt = one();
    const count = (): number => {
      quilt.pick(view([0, 5, -130], [0, 5, 100]));
      return quilt.picked.length;
    };
    const whole = count();
    let few = whole;
    sparse(0.12, () => (few = count()));
    expect(few).toBeLessThan(whole);
    expect(few).toBeGreaterThan(0);
    expect(count()).toBe(whole);
  });
});

describe('도시와 산', () => {
  it('나눠 지은 도시는 한 번에 지은 도시와 같다', () => {
    const [once, slow] = [new Town(new MeshBasicMaterial(), 'now'), new Town(new MeshBasicMaterial(), 'later')];
    expect(slow.done).toBe(false);
    let steps = 0;
    while (!slow.done) {
      slow.step(0.01);
      steps++;
    }
    expect(steps).toBeGreaterThan(5);
    const sum = (t: Town): number[] => (t.group.children as Mesh[]).map(({ geometry: g }) => (g.getAttribute('position').array as Float32Array).reduce((a, b) => a + b, g.index!.count));
    expect(sum(slow)).toEqual(sum(once));
  });

  it('열두 쪽으로 나눈 산은 둘레를 빠짐없이 덮고, 등 뒤의 쪽은 화면에 걸리지 않을 만큼 좁다', () => {
    const peaks = buildPeaks();
    const all = [...peaks.geometry.index!.array];
    expect(all.length).toBe(760 * 110 * 6);
    expect(new Set(all).size).toBe(761 * 111);
    const turned = [0, 90, 180, 270].map((deg) => {
      const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 4000);
      camera.position.set(0, 10, 0);
      camera.rotation.y = (deg * Math.PI) / 180;
      camera.updateMatrixWorld();
      peaks.pick(camera);
      return peaks.picked.reduce((sum, [, count]) => sum + count, 0) / all.length;
    });
    for (const share of turned) expect(share).toBeLessThan(0.75);
    expect(Math.min(...turned)).toBeGreaterThan(0);
  });
});

describe('파편과 불꽃', () => {
  it('살아 있는 조각만 그리고, 하나도 없으면 그리지 않는다', () => {
    const debris = new Debris(new Object3D(), new MeshBasicMaterial(), [BRASS, IRON]);
    const shown = (): number => (debris.mesh.children as InstancedMesh[]).reduce((n, m) => n + (m.visible ? m.count : 0), 0);
    debris.update(1 / 60);
    expect(shown()).toBe(0);
    debris.scatter(new Vector3(0, 9, 0), new Vector3(0, 1, 0), 20, 12, [0.2, 0.6]);
    debris.update(1 / 60);
    expect(shown()).toBe(20);
    for (let i = 0; i < 60 * 11; i++) debris.update(1 / 60);
    expect(shown()).toBe(0);
  });

  it('새로 넣은 칸만 올리고, 끝에서 처음으로 돌아와도 빠뜨리지 않는다', () => {
    const ring = new SpriteRing(4, ['aA'], new MeshBasicMaterial() as never, 0);
    const attr = ring.mesh.geometry.getAttribute('aA') as BufferAttribute;
    const drawn = new Float32Array(16);
    let known = attr.version;
    /** three처럼 바뀌었다고 한 것만, 적어 둔 범위만큼 올린다. 올린 수를 돌려준다. */
    const upload = (): number => {
      if (attr.version === known) return 0;
      known = attr.version;
      const ranges = attr.updateRanges.length > 0 ? attr.updateRanges : [{ start: 0, count: 16 }];
      for (const { start, count } of ranges) drawn.set((attr.array as Float32Array).subarray(start, start + count), start);
      const sum = ranges.reduce((n, r) => n + r.count, 0);
      attr.clearUpdateRanges();
      return sum;
    };
    const sent: number[] = [];
    for (let i = 1; i <= 11; i++) {
      ring.push([i, i, i, i]);
      if (i % 3 === 0) sent.push(upload());
    }
    sent.push(upload(), upload());
    expect(sent).toEqual([12, 12, 12, 8, 0]);
    expect([...drawn]).toEqual([...attr.array]);
    ring.push([99, 99, 99, 99]);
    ring.clear();
    upload();
    expect([...drawn].every((v) => v === 0)).toBe(true);
    // 비우자마자 새것이 태어나도 지난 것이 남지 않는다
    for (let i = 1; i <= 4; i++) ring.push([i, i, i, i]);
    upload();
    ring.clear();
    ring.push([7, 7, 7, 7]);
    upload();
    expect([...drawn]).toEqual([...attr.array]);
    expect(drawn.filter((v) => v !== 0)).toHaveLength(4);
  });
});

describe('발자국', () => {
  const at = (t: Tracks, x: number, z: number): number => {
    const { data, width } = t.texture.image as { data: Uint8Array; width: number };
    const cell = (v: number): number => (((Math.floor((v / TRACK_SPAN) * width) % width) + width) % width);
    return data[cell(z) * width + cell(x)]!;
  };

  it('판이 되풀이되는 자리까지 걸어가도 지난 발자국이 비치지 않는다', () => {
    const t = new Tracks();
    t.press(0, 0, 0, 1.2, 2, { x: 0, z: 0 });
    expect(at(t, 0, 0)).toBeLessThan(60);
    for (let z = 10; z <= TRACK_SPAN - 20; z += 10) t.press(6, z, 0, 1.2, 2, { x: 6, z });
    // 판의 폭만큼 떨어진 곳은 같은 칸을 읽는다
    expect(at(t, 0, TRACK_SPAN)).toBe(128);
    expect(at(t, 6, TRACK_SPAN - 20)).toBeLessThan(60);
  });

  it('땅을 딛지 않고 멀리 날아가도 떠나온 발자국이 앞에 비치지 않는다', () => {
    const t = new Tracks();
    for (let z = -20; z <= 0; z += 5) t.press(0, z, 0, 1.2, 2, { x: 0, z });
    const before = t.texture.version;
    for (let z = 0; z <= 90; z++) t.forget({ x: 0, z });
    expect(at(t, 0, 0)).toBeLessThan(60);
    // 지울 것이 없으면 판을 다시 올리지 않는다
    expect(t.texture.version).toBe(before + 2);
    for (let z = 90; z <= 150; z++) t.forget({ x: 0, z });
    expect(at(t, 0, TRACK_SPAN)).toBe(128);
  });

  it('판의 절반보다 먼 상대의 발자국은 여명 둘레에 비치지 않는다', () => {
    const t = new Tracks();
    t.press(0, 130, 0, 1.4, 2.1, { x: 0, z: 0 });
    expect(at(t, 0, 130 - TRACK_SPAN)).toBe(128);
  });
});

describe('멈춘 그늘', () => {
  it('움직이는 문짝은 굽지 않고, 굽고 나면 해의 그림자에 돌려준다', () => {
    const cast: boolean[] = [];
    const [wall, door] = [new Mesh(), new Mesh()];
    wall.castShadow = door.castShadow = true;
    const renderer = { initRenderTarget() {}, getRenderTarget: () => null, setRenderTarget() {}, render: () => void cast.push(wall.castShadow, door.castShadow) };
    const still = new Still(renderer as unknown as WebGLRenderer, () => new Set([door]));
    still.take(wall, door);
    still.bake(0, 0);
    expect(cast).toEqual([true, false]);
    expect([wall.castShadow, door.castShadow]).toEqual([false, true]);
  });
});

describe('겉면의 좌표', () => {
  /** 선 면마다 세로 좌표가 늘어나는 쪽의 높이(1이면 곧게 위)와 넓이. */
  const climbs = (g: BufferGeometry, keep: (metal: number) => boolean): { up: number; area: number }[] => {
    const [p, face, surf] = ['position', 'aFace', 'aSurf'].map((k) => g.getAttribute(k) as BufferAttribute) as [BufferAttribute, BufferAttribute, BufferAttribute];
    const count = g.index?.count ?? p.count;
    const out: { up: number; area: number }[] = [];
    for (let t = 0; t < count; t += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => (g.index ? g.index.getX(t + k) : t + k)) as [number, number, number];
      if (!keep(surf.getX(a))) continue;
      const of = (i: number): Vector3 => new Vector3().fromBufferAttribute(p, i);
      const [e1, e2] = [of(b).sub(of(a)), of(c).sub(of(a))];
      const n = e1.clone().cross(e2);
      const area = n.length() / 2;
      const [u1, v1, u2, v2] = [face.getX(b) - face.getX(a), face.getY(b) - face.getY(a), face.getX(c) - face.getX(a), face.getY(c) - face.getY(a)];
      const det = u1 * v2 - u2 * v1;
      if (area < 1e-6 || Math.abs(det) < 1e-7 || Math.abs(n.y) / (area * 2) > 0.5) continue;
      out.push({ up: e2.multiplyScalar(u1).addScaledVector(e1, -u2).divideScalar(det).normalize().y, area });
    }
    return out;
  };
  const fallen = (list: { up: number; area: number }[]): number => {
    const sum = (l: { area: number }[]): number => l.reduce((n, x) => n + x.area, 0);
    return sum(list.filter((x) => x.up < -0.25)) / sum(list);
  };

  it('위에서 아래로 그은 관에서도 녹물은 아래로 흐른다', () => {
    const pipe = (path: [number, number, number][]): BufferGeometry => new Sink().tube({ path, radius: 0.4, paint: IRON }).toGeometry();
    for (const path of [[[0, 9, 0], [1, 5, 0], [0, 0, 0]], [[0, 0, 0], [1, 5, 0], [0, 9, 0]]] as [number, number, number][][]) expect(fallen(climbs(pipe(path), () => true))).toBe(0);
  });

  it('거신의 잔해와 원형 문에서도 선 쇠의 세로 좌표가 아래를 보지 않는다', () => {
    const walls: { up: number; area: number }[] = [];
    buildColossi(new MeshBasicMaterial()).traverse((o) => {
      if (o instanceof Mesh) for (const wall of climbs(o.geometry, (metal) => metal > 0.5)) walls.push(wall);
    });
    // 굽은 토막은 이음매를 내지 않으려고 통째로 정하므로, 끝이 조금 기운 것만 남는다
    expect(fallen(walls)).toBeLessThan(0.02);
  });

  it('넓은 돌면의 테두리와 안쪽은 같은 자리에서 같은 좌표를 쓴다', () => {
    const s = new Sink();
    for (let i = 0; i < 3; i++) s.box({ size: [8, 6, 8], at: [i * 20, 3, 0], bevel: 0.2, paint: { color: 0x777777, metal: 0, rough: 0.9 } });
    const g = s.toGeometry();
    const [p, n, face, surf] = ['position', 'normal', 'aFace', 'aSurf'].map((k) => g.getAttribute(k) as BufferAttribute) as [BufferAttribute, BufferAttribute, BufferAttribute, BufferAttribute];
    const seen = new Map<string, Set<string>>();
    for (let i = 0; i < p.count; i++) {
      if (surf.getW(i) !== 0) continue;
      const key = [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)].map((v) => v.toFixed(3)).join();
      seen.set(key, (seen.get(key) ?? new Set()).add(`${face.getX(i).toFixed(2)},${face.getY(i).toFixed(2)}`));
    }
    expect([...seen.values()].filter((at) => at.size > 1)).toEqual([]);
  });
});

describe('화질 고르기', () => {
  /** 단마다 그래픽 카드가 heavy밀리초의 몇 배를 쓰는 기기에서 seconds초 동안 돌린다. */
  const play = (g: Governor, heavy: number, seconds: number, timed = true): number[] => {
    const seen = [g.level];
    for (let t = 0; t < seconds;) {
      const { scale, mirror } = LEVELS[g.level]!;
      const gpu = heavy * (0.2 + (mirror > 0 ? 0.12 : 0) + 0.68 * scale ** 2);
      const gap = Math.max(1000 / 60, gpu);
      t += gap / 1000;
      if (g.push(timed ? gpu : null, gap)) seen.push(g.level);
    }
    return seen;
  };

  it('넉넉한 기기는 가장 좋은 그림에 머문다', () => {
    expect(play(new Governor(), 5, 60)).toEqual([0]);
  });

  it('느린 기기는 몇 초 안에 60장이 나오는 단으로 내려가 거기에 머문다', () => {
    const g = new Governor();
    const first = play(g, 30, 6);
    expect(first.length).toBeGreaterThan(1);
    const { scale, mirror } = LEVELS[g.level]!;
    expect(30 * (0.2 + (mirror > 0 ? 0.12 : 0) + 0.68 * scale ** 2)).toBeLessThan(1000 / 60);
    expect(play(g, 30, 60)).toEqual([g.level]);
  });

  it('가벼워지면 장면이 바뀔 때 한 단씩만 올린다', () => {
    const g = new Governor(3);
    expect(play(g, 5, 20)).toEqual([3]);
    expect(g.cut()).toBe(true);
    expect(g.level).toBe(2);
    expect(g.cut()).toBe(false);
  });

  it('시간을 못 재는 브라우저에서 낮춰도 그대로 늦으면 원래 그림으로 돌아온다', () => {
    const g = new Governor();
    for (let i = 0; i < 60 * 60; i++) g.push(null, 33);
    expect(g.level).toBe(0);
  });
});
