import { BufferAttribute, BufferGeometry } from 'three';

/** 같은 점은 바로 앞 조각에 있다. 부채꼴과 네모를 이만큼만 되짚으면 다 찾는다. */
const LOOK = 8;

/**
 * 삼각형을 늘어놓은 덩어리를 바닥의 칸마다 나누고, 이웃한 삼각형이 함께 쓰는 점을 하나로 줄인다.
 * 나누면 화면 밖의 칸을 통째로 건너뛰고 가까운 칸부터 그릴 수 있다. 칸의 폭을 주지 않으면 나누지 않는다.
 */
export function carve(whole: BufferGeometry, cell = Infinity): BufferGeometry[] {
  const parts = Object.entries(whole.attributes).map(([name, a]) => ({ name, from: a.array as Float32Array, n: a.itemSize }));
  const at = whole.getAttribute('position').array as Float32Array;
  const cells = new Map<string, number[]>();
  for (let v = 0; v < at.length / 3; v += 3) {
    const mid = (axis: number): number => (at[v * 3 + axis]! + at[v * 3 + 3 + axis]! + at[v * 3 + 6 + axis]!) / 3;
    const key = cell === Infinity ? '' : `${Math.floor(mid(0) / cell)}/${Math.floor(mid(2) / cell)}`;
    const found = cells.get(key);
    if (found) found.push(v);
    else cells.set(key, [v]);
  }
  const same = (a: number, b: number): boolean => {
    for (const { from, n } of parts) for (let k = 0; k < n; k++) if (from[a * n + k] !== from[b * n + k]) return false;
    return true;
  };
  return [...cells.values()].map((tris) => {
    // kept에는 남긴 점이 원래 몇 번째였는지를 적는다
    const kept: number[] = [];
    const index: number[] = [];
    for (const first of tris) for (let v = first; v < first + 3; v++) {
      let k = kept.length - 1;
      const stop = Math.max(kept.length - LOOK, 0);
      while (k >= stop && !same(kept[k]!, v)) k--;
      if (k < stop) k = kept.push(v) - 1;
      index.push(k);
    }
    const g = new BufferGeometry();
    for (const { name, from, n } of parts) {
      const to = new Float32Array(kept.length * n);
      kept.forEach((v, i) => {
        for (let k = 0; k < n; k++) to[i * n + k] = from[v * n + k]!;
      });
      g.setAttribute(name, new BufferAttribute(to, n));
    }
    g.setIndex(new BufferAttribute(kept.length < 65536 ? new Uint16Array(index) : new Uint32Array(index), 1));
    g.computeBoundingSphere();
    return g;
  });
}

/** 나누지 않고 함께 쓰는 점만 하나로 줄인다. 삼각형마다 모양을 고치는 일은 이보다 먼저 끝내야 한다. */
export function weld(g: BufferGeometry): BufferGeometry {
  return g.index || g.getAttribute('position').count === 0 ? g : carve(g)[0]!;
}
