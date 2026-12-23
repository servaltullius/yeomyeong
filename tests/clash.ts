import { Box3, Mesh, Ray, Triangle, Vector3 } from 'three';

type Face = readonly [Triangle, Box3];

const faces = (mesh: Mesh): Face[] => {
  mesh.updateWorldMatrix(true, false);
  const { position, index } = { position: mesh.geometry.getAttribute('position'), index: mesh.geometry.index };
  const at = (i: number): Vector3 => new Vector3().fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(mesh.matrixWorld);
  return Array.from({ length: (index ? index.count : position.count) / 3 }, (_, i) => {
    const t = new Triangle(at(i * 3), at(i * 3 + 1), at(i * 3 + 2));
    return [t, new Box3().setFromPoints([t.a, t.b, t.c])] as const;
  });
};

/** 두 덩어리가 서로 뚫고 들어간 자리의 크기(m). 모서리가 상대의 면을 지나는 곳들을 감싼 상자의 가장 긴 변이고, 떨어져 있으면 0이다. */
export function clash(a: readonly Mesh[], b: readonly Mesh[]): number {
  const around = (list: readonly Face[]): Box3 => list.reduce((box, [, f]) => box.union(f), new Box3());
  let [A, B] = [a.flatMap(faces), b.flatMap(faces)];
  const common = around(A).intersect(around(B));
  if (common.isEmpty()) return 0;
  [A, B] = [A, B].map((list) => list.filter(([, f]) => f.intersectsBox(common))) as [Face[], Face[]];
  const met = new Box3();
  const ray = new Ray();
  const hit = new Vector3();
  const cut = (edges: Triangle, face: Triangle): void => {
    for (const [from, to] of [[edges.a, edges.b], [edges.b, edges.c], [edges.c, edges.a]] as const) {
      const long = from.distanceTo(to);
      if (long < 1e-5) continue;
      ray.set(from, ray.direction.copy(to).sub(from).divideScalar(long));
      if (ray.intersectTriangle(face.a, face.b, face.c, false, hit) && hit.distanceTo(from) < long) met.expandByPoint(hit);
    }
  };
  for (const [s, f] of A) for (const [t, g] of B) if (f.intersectsBox(g)) {
    cut(s, t);
    cut(t, s);
  }
  return met.isEmpty() ? 0 : Math.max(...met.getSize(hit).toArray());
}
