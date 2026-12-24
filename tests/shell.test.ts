// 굽은 장갑판이 찢어지거나 뒤집히지 않는지, 새긴 자리가 좌표를 따라가는지 본다.
import { Line3, Vector3, type BufferAttribute } from 'three';
import { describe, expect, it } from 'vitest';
import { arc, facets, oval, shell, type Knot, type ShellSpec } from '../src/geo/shell';
import { BARE, BORDER, Sink, type Paint } from '../src/geo/solid';

const paint: Paint = { color: 0xffffff, metal: 0, rough: 0.5 };
const RED: Paint = { color: 0xff0000, metal: 0, rough: 0.5 };

interface Tri { p: [Vector3, Vector3, Vector3]; face: Vector3; area: number; red: boolean }
function build(spec: Partial<ShellSpec> & Pick<ShellSpec, 'stations'>) {
  const sink = new Sink();
  const on = shell(sink, { paint, ...spec });
  const g = sink.toGeometry();
  const [p, c] = ['position', 'color'].map((k) => g.getAttribute(k) as BufferAttribute) as [BufferAttribute, BufferAttribute];
  const at = (a: BufferAttribute, i: number): Vector3 => new Vector3().fromBufferAttribute(a, g.index ? g.index.getX(i) : i);
  const tris: Tri[] = [];
  for (let i = 0; i < (g.index?.count ?? p.count); i += 3) {
    const v = [at(p, i), at(p, i + 1), at(p, i + 2)] as Tri['p'];
    const face = new Vector3().subVectors(v[1], v[0]).cross(new Vector3().subVectors(v[2], v[0]));
    const color = at(c, i);
    tris.push({ p: v, area: face.length() / 2, face: face.normalize(), red: color.y < 0.5 });
  }
  return { on, tris };
}
const key = (v: Vector3): string => [v.x, v.y, v.z].map((x) => Math.round(x * 2000)).join();
/** 짝이 없는 변. 물이 새는 자리다. 뚜껑은 곧은 변 위의 점을 건너뛰므로 뚜껑이 놓인 높이의 변은 따로 본다. */
function leaks(tris: readonly Tri[], caps: readonly number[]): number {
  const seen = new Map<string, number>();
  for (const { p } of tris) for (let i = 0; i < 3; i++) {
    const [a, b] = [key(p[i]!), key(p[(i + 1) % 3]!)];
    if (a === b || caps.some((y) => Math.abs(p[i]!.y - y) < 1e-4 && Math.abs(p[(i + 1) % 3]!.y - y) < 1e-4)) continue;
    const back = `${b}|${a}`;
    if (seen.get(back)) seen.set(back, seen.get(back)! - 1);
    else seen.set(`${a}|${b}`, (seen.get(`${a}|${b}`) ?? 0) + 1);
  }
  return [...seen.values()].reduce((sum, k) => sum + k, 0);
}
/** 맞닿은 두 면이 같은 변을 같은 쪽으로 도는 곳의 수. 하나라도 있으면 한쪽이 뒤집힌 것이다. */
function folds(tris: readonly Tri[]): number {
  const turns = new Map<string, number>();
  for (const { p } of tris) for (let i = 0; i < 3; i++) {
    const [a, b] = [key(p[i]!), key(p[(i + 1) % 3]!)];
    if (a !== b) turns.set(`${a}|${b}`, (turns.get(`${a}|${b}`) ?? 0) + 1);
  }
  return [...turns].filter(([way, k]) => k > 1 && !turns.has(way.split('|').reverse().join('|'))).length;
}
const whole = (tris: readonly Tri[]): void => {
  for (const { p } of tris) for (const v of p) expect(Number.isFinite(v.x + v.y + v.z)).toBe(true);
};
/** 값이 멀쩡하고 뒤집힌 면이 없다. 면마다 제 법선과 견주면 shell.ts가 법선에 맞춰 도는 차례를 정하므로 언제나 맞는다. 그래서 이웃과 견준다. */
const sound = (tris: readonly Tri[]): void => {
  whole(tris);
  expect(folds(tris)).toBe(0);
};
const box = (r: number): Knot[] => facets([[r, r], [r, -r], [-r, -r], [-r, r]], 0.05);
const plate = (y: number, r = 1): { y: number; ring: Knot[] } => ({ y, ring: arc(-70, 70, r, r, { n: 7 }) });

describe('굽은 장갑판', () => {
  it('닫힌 몸은 새는 곳이 없고 모든 면이 바깥을 본다', () => {
    for (const stations of [[{ y: 0, ring: oval(1, 0.7, 3) }, { y: 1, ring: oval(1.3, 0.9, 3) }, { y: 2.2, ring: oval(0.5, 0.4, 3) }], [{ y: 0, ring: box(1) }, { y: 2, ring: box(0.6) }]]) {
      // 끝을 깎는 폭이 능선을 깎는 폭보다 넓으면 귀퉁이에서 1mm쯤 접히므로, 여기서는 좁게 깎는다
      const { tris } = build({ closed: true, bevel: 0.02, stations });
      sound(tris);
      expect(leaks(tris, [stations[0]!.y, stations.at(-1)!.y])).toBe(0);
      // 뚜껑의 넓이가 단면의 넓이와 같으면 뚜껑에도 빈 곳이 없다
      for (const [y, side] of [[stations[0]!.y, -1], [stations.at(-1)!.y, 1]] as const) {
        const rim = tris.filter((t) => t.p.every((v) => Math.abs(v.y - y) < 1e-4));
        const wall = tris.flatMap((t) => t.p.map((v, i) => [v, t.p[(i + 1) % 3]!] as const)).filter(([a, b]) => Math.abs(a.y - y) < 1e-4 && Math.abs(b.y - y) < 1e-4);
        const hollow = wall.filter(([a, b]) => tris.some((t) => t.p.includes(a) && t.p.includes(b) && !rim.includes(t))).reduce((sum, [a, b]) => sum + (a.x * b.z - a.z * b.x) / 2, 0);
        expect(rim.reduce((sum, t) => sum + t.area, 0)).toBeCloseTo(Math.abs(hollow), 3);
        for (const t of rim) if (t.area > 1e-5) expect(t.face.y * side).toBeGreaterThan(0.99);
      }
      const heart = new Vector3(0, 1, 0);
      for (const t of tris) if (t.area > 1e-4) expect(t.face.dot(new Vector3().subVectors(t.p[0], heart))).toBeGreaterThan(0);
    }
  });

  it('두께가 있는 판은 겉과 안과 가장자리가 이어진다', () => {
    const { tris } = build({ thick: 0.15, stations: [plate(0), plate(1.5, 1.2)] });
    sound(tris);
    const outer = tris.filter((t) => t.face.dot(new Vector3(t.p[0].x, 0, t.p[0].z).normalize()) > 0.7), inner = tris.filter((t) => t.face.dot(new Vector3(t.p[0].x, 0, t.p[0].z).normalize()) < -0.7);
    const sum = (list: readonly Tri[]): number => list.reduce((a, t) => a + t.area, 0);
    expect(sum(inner) / sum(outer)).toBeGreaterThan(0.75);
    expect(sum(inner) / sum(outer)).toBeLessThan(1);
  });

  it('첫 단면과 끝 단면에 꺾임을 적어도 면이 뒤집히지 않는다', () => {
    const edge = (r: number): Knot[] => [[-0.2, r, 0.02], [0.2, r, 0.02]];
    const { tris } = build({ plain: true, bevel: 0, out: [0, 0, 1], stations: [{ y: 0, ring: edge(0.6), crease: 0.02 }, { y: 0.5, ring: edge(1), crease: 0.02 }, { y: 1, ring: edge(0.5), crease: 0.02 }] });
    sound(tris);
    const area = tris.reduce((sum, t) => sum + t.area, 0);
    expect(area).toBeCloseTo(0.4 * (Math.hypot(0.5, 0.4) + Math.hypot(0.5, 0.5)), 2);
    for (const t of tris) expect(t.face.z).toBeGreaterThan(0);
  });

  it('좁은 새김도 값이 깨지지 않는다', () => {
    for (const depth of [0.08, -0.08, 'open'] as const) for (const w of [0.004, 0.02, 0.1]) {
      const { tris } = build({ thick: 0.12, stations: [plate(0), plate(1.4)], marks: [{ s: [0.5 - w, 0.5 + w], t: [0.4, 0.4 + w * 2], depth, corner: 0.09 }] });
      whole(tris);
    }
  });

  it('뚫은 창으로는 건너편이 보이고 파낸 자리에는 바닥이 있다', () => {
    const through = (depth: number | 'open'): number => {
      const { on, tris } = build({ thick: 0.12, stations: [plate(0), plate(2)], marks: [{ s: [0.3, 0.7], t: [0.3, 0.7], depth, corner: 0.1 }] });
      const o = on.spot(0.5, 0.5, 1), ray = o.n.clone().negate();
      return tris.filter(({ p: [a, b, c], face }) => {
        const down = ray.dot(face);
        if (Math.abs(down) < 1e-6) return false;
        const t = new Vector3().subVectors(a, o.p).dot(face) / down;
        const q = o.p.clone().addScaledVector(ray, t);
        return t > 0 && t < 1.5 && [[a, b], [b, c], [c, a]].every(([u, v]) => new Vector3().subVectors(v!, u!).cross(new Vector3().subVectors(q, u!)).dot(face) >= -1e-9);
      }).length;
    };
    expect(through('open')).toBe(0);
    expect(through(0.05)).toBeGreaterThanOrEqual(2);
  });

  it('겉면 위의 자리는 판이 놓인 자리와 각도까지 따라간다', () => {
    const { on, tris } = build({ thick: 0.1, at: [3, 1, -2], rot: [10, 90, 0], stations: [plate(0), plate(2)], hem: { width: 0.2, height: 0.06, paint: RED } });
    const near = (v: Vector3): number => Math.min(...tris.filter((t) => t.face.dot(on.spot(0.5, 0.5).n) > 0).map((t) => {
      const d = new Vector3().subVectors(v, t.p[0]).dot(t.face);
      return Math.abs(d) + Math.max(0, Math.min(...t.p.map((p) => p.distanceTo(v))) - 0.6);
    }));
    for (const [s, t] of [[0.5, 0.5], [0.3, 0.6], [0.7, 0.4]] as const) expect(near(on.spot(s, t).p)).toBeLessThan(0.02);
    // 90도 돌려 놓았으니 앞(+z)이던 겉은 +x를 본다
    expect(on.spot(0.5, 0.5).n.x).toBeGreaterThan(0.95);
    // 테두리만 붉고, 가운데는 바탕 물감이다
    expect(tris.some((t) => t.red)).toBe(true);
    const mid = on.spot(0.5, 0.5).p;
    expect(tris.filter((t) => t.red).every((t) => t.p.some((p) => p.distanceTo(mid) > 0.4))).toBe(true);
  });

  it('뾰족하거나 가파르게 벌어진 끝을 크게 깎아도 뚜껑이 바깥을 본다', () => {
    for (const [r0, r1, tall] of [[1, 0.03, 0.5], [1, 0.08, 2], [0.5, 1.6, 0.1], [0.2, 1.9, 0.3]] as const) for (const which of [0, 1]) {
      const list = [{ y: 0, ring: oval(r0, r0) }, { y: tall, ring: oval(r1, r1) }];
      const { tris } = build({ closed: true, bevel: 0.14, caps: which ? [false, RED] : [RED, false], stations: which ? list : list.map(({ ring }, k) => ({ y: -list[k]!.y, ring })).reverse() });
      const lid = tris.filter((t) => t.red);
      expect(lid.length).toBeGreaterThan(0);
      for (const t of lid) if (t.area > 1e-6) expect(t.face.y * (which ? 1 : -1), `${r0} ${r1} ${tall} ${which}`).toBeGreaterThan(0.9);
    }
  });

  it('찢긴 끝에서는 뒷면도 겉을 따라 꺾인다', () => {
    const lo: Knot[] = [[0, 0], [0.3, 0, 1], [0.45, 0.4, 1], [0.6, 0, 1], [1, 0]];
    const { tris } = build({ thick: 0.1, stations: [{ y: 0, ring: [[-1, 0], [1, 0]] }, { y: 2, ring: [[-1, 0], [1, 0]] }], out: [0, 0, 1], lo });
    // 앞에서 보아 그 점을 가리는 면이 있는지
    const covered = (x: number, y: number): boolean => tris.some(({ p: [a, b, c], face }) => Math.abs(face.z) > 0.5 && new Set([[a, b], [b, c], [c, a]].map(([u, v]) => Math.sign((v!.x - u!.x) * (y - u!.y) - (v!.y - u!.y) * (x - u!.x)))).size === 1);
    expect(covered(-0.1, 0.3)).toBe(false);
    expect(covered(-0.1, 1.2)).toBe(true);
    expect(covered(-0.8, 0.3)).toBe(true);
  });

  it('폭이 달라지는 판도 뒤에서 보아 테두리까지 막혀 있다', () => {
    // 옆에서 보면 곧지만 폭만 불렀다 줄어드는 잎. 휜 정도만 보고 나누면 뒷면이 위아래로 곧게 가로질러 양옆이 뚫린다
    const wide = [0.1, 0.7, 1, 0.8, 0.1];
    for (const lo of [undefined, [[0, 0.3], [0.5, 0], [1, 0.3]] as Knot[]]) {
      const { on, tris } = build({ thick: 0.1, plain: true, out: [0, 0, 1], lo, stations: wide.map((w, i) => ({ y: i, ring: [[-w, 0], [0, 0], [w, 0]] })) });
      // 뒷면이거나, 뒷면으로 기울어 만나는 옆 벽
      const back = tris.filter((t) => t.face.z < -0.01);
      for (let i = 1; i < 40; i++) for (const s of [0.03, 0.5, 0.97]) {
        const { p } = on.spot(s, (lo ? 0.3 * Math.abs(s - 0.5) * 2 : 0) + (1 - (lo ? 0.3 : 0)) * (i / 40));
        const hit = back.some(({ p: [a, b, c] }) => new Set([[a, b], [b, c], [c, a]].map(([u, v]) => Math.sign((v!.x - u!.x) * (p.y - u!.y) - (v!.y - u!.y) * (p.x - u!.x)))).size === 1);
        expect(hit, `${s} ${i}`).toBe(true);
      }
    }
  });

  it('모난 통의 끝이 귀퉁이에서 가파르게 끊겨도 벽과 비탈이 뒤집히지 않는다', () => {
    // 널의 모서리마다 끝의 높이가 바뀌는 굴뚝. 벽이 거의 옆을 보므로 위만 보고 앞뒤를 정하면 조각이 빠져 속이 비친다
    const n = 11, ring = (r: number): Knot[] => facets(Array.from({ length: n }, (_, i) => [Math.sin((i / n) * 2 * Math.PI) * r, Math.cos((i / n) * 2 * Math.PI) * r]), 0.06);
    const hi = [0.06, 0, 0.16, 0.2, 0.04, 0.08, 0.3, 0.26, 0.1, 0.14, 0.02].flatMap((deep, i): Knot[] => [[i / n + 0.012, 1 - deep, 1], [(i + 1) / n - 0.012, 1 - deep, 1]]);
    const { tris } = build({ closed: true, plain: true, thick: 0.15, bevel: 0.05, stations: [{ y: 0, ring: ring(0.92) }, { y: 0.9, ring: ring(0.76) }, { y: 1.5, ring: ring(0.82) }], hi: [[0, 0.94], ...hi, [1, 0.94]] });
    sound(tris);
    expect(folds(tris)).toBe(0);
  });

  it('휜 선으로 비스듬히 끝을 잘라도 벽과 비탈이 뒤집히지 않는다', () => {
    // 매끈한 선은 두 마디 사이에서 판의 끝을 조금 넘는다. 넘은 자리에서 잰 방향이나, 겉의 방향으로만 잰 벽은 여기서 뒤집힌다
    const { tris } = build({ thick: 0.1, plain: true, stations: [plate(0), plate(1), plate(2)], lo: [[0, 0.3], [0.3, 0], [0.7, 0], [1, 0.3]] });
    expect(folds(tris)).toBe(0);
  });

  it('끝이 꺾인 둥근 통도 값이 깨지지 않는다', () => {
    // 나눔 선이 적은 닫힌 통은 셋으로 채운다. 그때 첫 줄이 겹치면 뒷면이 0을 0으로 나눈다
    const lo: Knot[] = [[0, 0.16, 1], [0.5, 0], [1, 0.16, 1]];
    for (const bend of [15, 20, 26]) whole(build({ closed: true, plain: true, thick: 0.08, bevel: 0.02, bend, stations: [{ y: 0, ring: oval(0.4, 0.4) }, { y: 1.6, ring: oval(0.4, 0.4) }], lo }).tris);
  });

  it('제 평면 안에서 휜 가장자리도 뒷면이 따라간다', () => {
    // 갓의 테나 잎날처럼 겉은 거의 안 휘고 옆 가장자리만 활처럼 휜 판
    const flat = (y: number, x: number): { at: [number, number, number]; ring: Knot[] } => ({ at: [x, y, 0], ring: arc(-20, 20, 2, 0.4, { n: 5 }) });
    const { on, tris } = build({ thick: 0.1, plain: true, back: RED, stations: [flat(0, 0), flat(1, 0.6), flat(2, 0.8), flat(3, 0.6), flat(4, 0)] });
    sound(tris);
    // 짝이 없는 변만 남기면 옆 벽의 바닥과 뒷면의 가장자리다
    const open = (red: boolean): [Vector3, Vector3][] => {
      const all = tris.filter((t) => t.red === red).flatMap((t) => t.p.map((v, i): [Vector3, Vector3] => [v, t.p[(i + 1) % 3]!]));
      const has = new Set(all.map(([a, b]) => `${key(a)}|${key(b)}`));
      return all.filter(([a, b]) => key(a) !== key(b) && !has.has(`${key(b)}|${key(a)}`));
    };
    const edge = open(true).map(([a, b]) => new Line3(a, b)), near = new Vector3();
    const wide = open(false).map(([v]) => Math.min(...edge.map((e) => e.closestPointToPoint(v, true, near).distanceTo(v))));
    expect(wide.length).toBeGreaterThan(20);
    expect(Math.max(...wide)).toBeLessThan(0.03);
    // 뒷면이 위아래로 곧게 가로지르면 벽만 비스듬히 누워 따라간다. 겉의 가장자리에서 두께만큼만 떨어져 있어야 한다
    const off = [0, 1].flatMap((s) => Array.from({ length: 21 }, (_, i) => on.spot(s, i / 20).p)).map((v) => Math.min(...edge.map((e) => e.closestPointToPoint(v, true, near).distanceTo(v))));
    expect(Math.max(...off)).toBeLessThan(0.2);
  });

  it('모서리를 깎지 않은 판에도 테를 두를 수 있다', () => {
    sound(build({ thick: 0.1, bevel: 0, stations: [plate(0), plate(1)], hem: { width: 0.1, height: 0.05, paint: RED } }).tris);
  });

  it('마디 수가 다른 단면은 알려 준다', () => {
    expect(() => shell(new Sink(), { paint, stations: [{ y: 0, ring: box(1) }, { y: 1, ring: oval(1, 1) }] })).toThrow('마디 수');
  });
});

describe('판 끝까지의 거리', () => {
  /** 폭 3, 높이 4미터로 완만하게 부푼 판. 겉면의 점마다 단면을 따라 잰 자리와 실어 보낸 거리를 돌려준다. */
  const swell = (spec: Partial<ShellSpec>, tall = 4): { u: number; v: number; sent: number }[] => {
    const sink = new Sink();
    const row = (z: number): Knot[] => [-1.5, -0.75, 0, 0.75, 1.5].map((x): Knot => [x, z + 0.5 * (1 - (x / 1.5) ** 2)]);
    shell(sink, { paint, thick: 0.1, bevel: 0.02, bend: 4, stations: [-0.5, -0.25, 0, 0.25, 0.5].map((k) => ({ y: k * tall, ring: row(1 + 0.6 * (1 - (k * 2) ** 2)) })), ...spec });
    const g = sink.toGeometry();
    const [p, n, face, surf] = ['position', 'normal', 'aFace', 'aSurf'].map((k) => g.getAttribute(k) as BufferAttribute) as [BufferAttribute, BufferAttribute, BufferAttribute, BufferAttribute];
    // 옆면과 뒷면과 깎인 모서리는 뺀다
    return Array.from({ length: p.count }, (_, i) => i).filter((i) => n.getZ(i) > 0.5 && surf.getW(i) < 0.01).map((i) => ({ u: Math.abs(p.getX(i)) / 1.5, v: Math.abs(p.getY(i)) / (tall / 2), sent: face.getZ(i) }));
  };

  it('새기지 않는 판은 끝까지의 거리를 BARE 위에 얹어 싣는다', () => {
    const on = swell({ plain: true });
    const rim = on.filter((k) => Math.max(k.u, k.v) > 0.97), heart = on.filter((k) => Math.max(k.u, k.v) < 0.3);
    expect(rim.length).toBeGreaterThan(8);
    expect(heart.length).toBeGreaterThan(0);
    for (const k of on) expect(k.sent).toBeGreaterThanOrEqual(BARE);
    expect(Math.max(...rim.map((k) => k.sent))).toBeLessThan(BARE + 0.1);
    expect(Math.min(...heart.map((k) => k.sent))).toBeGreaterThan(BARE + 1);
  });

  it('도시의 큰 면에 실은 거리는 새기지 않는 판의 거리와 겹치지 않는다', () => {
    const sink = new Sink();
    sink.box({ size: [400, 300, 40], paint });
    const face = sink.toGeometry().getAttribute('aFace') as BufferAttribute;
    const far = Math.max(...Array.from({ length: face.count }, (_, i) => face.getZ(i)));
    expect(far).toBeGreaterThan(100);
    expect(far).toBeLessThan(BARE / 2);
  });

  it('새기지 않는 판은 네모를 짧은 대각선으로 나눈다', () => {
    const sink = new Sink();
    // 높이 1마다 옆으로 1.6씩 밀린 휜 판. 네모의 긴 대각선은 그보다 더 눕고 짧은 것은 선다
    const lean = 1.6;
    shell(sink, { paint, thick: 0, bevel: 0, bend: 4, plain: true, stations: [-1, 0, 1].map((y) => ({ y, ring: [-1.5, 0, 1.5].map((x): Knot => [x + y * lean, 1 + 0.5 * (1 - (x / 1.5) ** 2) + 0.5 * (1 - y * y)]) })) });
    const g = sink.toGeometry(), p = g.getAttribute('position') as BufferAttribute, index = g.getIndex();
    const at = (i: number): Vector3 => new Vector3().fromBufferAttribute(p, index ? index.getX(i) : i);
    const sides = Array.from({ length: index?.count ?? p.count }, (_, i) => at(i).sub(at(i % 3 === 2 ? i - 2 : i + 1)));
    expect(sides.length).toBeGreaterThanOrEqual(24);
    expect(sides.filter((d) => Math.abs(d.y) > 0.01 && d.x / d.y > lean + 0.1)).toEqual([]);
  });

  it('새기는 판의 거리는 홈과 못이 놓이는 테두리 안에서 멎는다', () => {
    const on = swell({});
    expect(on.length).toBeGreaterThan(20);
    expect(Math.max(...on.map((k) => k.sent))).toBeCloseTo(BORDER, 5);
  });

  it('뚫린 창의 둘레도 끝으로 친다', () => {
    const on = swell({ plain: true, marks: [{ s: [0.4, 0.6], t: [0.4, 0.6], depth: 'open' }] });
    const lip = on.filter((k) => Math.max(k.u, k.v) < 0.3), middle = on.filter((k) => Math.max(k.u, k.v) > 0.45 && Math.max(k.u, k.v) < 0.55);
    expect(lip.length).toBeGreaterThan(0);
    expect(middle.length).toBeGreaterThan(0);
    expect(Math.max(...lip.map((k) => k.sent))).toBeLessThan(BARE + 0.2);
    expect(Math.min(...middle.map((k) => k.sent))).toBeGreaterThan(BARE + 0.4);
  });

  it('위아래로 가운데를 지나는 줄이 없는 띠는 통째로 끝으로 치지 않는다', () => {
    const on = swell({ plain: true, stations: [-0.2, 0.2].map((y) => ({ y, ring: [-1.5, -0.75, 0, 0.75, 1.5].map((x): Knot => [x, 1 + 0.5 * (1 - (x / 1.5) ** 2)]) })) }, 0.4);
    expect(Math.max(...on.map((k) => k.sent))).toBeGreaterThan(BARE + 1);
  });
});
