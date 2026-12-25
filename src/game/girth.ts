// 몸의 둘레. 계기가 몸 위에 얹히지 않게, 몸과 치켜든 무기의 조각이 화면의 어디까지 나가 있는지 잰다.
import { InstancedMesh, Mesh, Vector3, type BufferGeometry, type Matrix4, type Object3D } from 'three';

/** 끝을 찾는 쪽. 상자의 면과 모서리를 고루 본다. */
const WAYS = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]].flatMap(([x, y, z]) => [[x!, y!, z!], [-x!, -y!, -z!]] as const);
/** 조각 하나에서 훑는 점의 수. 모든 점을 훑으면 상대가 나올 때 0.2초를 멈춘다. 이만큼이면 0.01초이고, 실제 끝에서 키의 3%까지 모자란다. */
const PICKED = 600;

const known = new WeakMap<BufferGeometry, Float32Array>();

/** 조각의 끝점들. x, y, z를 차례로 이어 적는다. 모양이 바뀌지 않으므로 한 번만 찾는다. */
function tips(shape: BufferGeometry): Float32Array {
  const had = known.get(shape);
  if (had) return had;
  const at = shape.getAttribute('position');
  const step = Math.max(Math.floor(at.count / PICKED), 1);
  const far = WAYS.map(() => -Infinity);
  const out = new Float32Array(WAYS.length * 3);
  const p = new Vector3();
  for (let i = 0; i < at.count; i += step) {
    p.fromBufferAttribute(at, i);
    WAYS.forEach(([x, y, z], k) => {
      const d = p.x * x + p.y * y + p.z * z;
      if (d <= far[k]!) return;
      far[k] = d;
      p.toArray(out, k * 3);
    });
  }
  known.set(shape, out);
  return out;
}

/**
 * root에 달려 보이는 조각마다, 그 끝점들이 화면에 놓인 네모를 넘긴다. 화면의 가운데가 0, 네 끝이 1이고 위와 오른쪽이 +다.
 * view는 세계를 화면으로 옮기는 행렬이다. soil보다 낮은 점은 soil로 올리고, 모든 점이 카메라의 뒤에 있는 조각은 넘기지 않는다.
 * 매 장면 두 몸의 점 천여 개를 옮기므로 점마다 벡터를 거치지 않고 숫자로 셈한다.
 */
export function girth(root: Object3D, view: Matrix4, soil: number, each: (piece: Mesh, left: number, top: number, right: number, low: number) => void): void {
  root.updateWorldMatrix(true, true);
  const [ax, ay, az, aw, bx, by, bz, bw, cx, cy, cz, cw, dx, dy, dz, dw] = view.elements;
  root.traverseVisible((o) => {
    if (!(o instanceof Mesh) || o instanceof InstancedMesh) return;
    const [ex, ey, ez, , fx, fy, fz, , gx, gy, gz, , hx, hy, hz] = o.matrixWorld.elements;
    const dots = tips(o.geometry);
    let [left, top, right, low] = [Infinity, -Infinity, -Infinity, Infinity];
    for (let i = 0; i < dots.length; i += 3) {
      const [p, q, r] = [dots[i]!, dots[i + 1]!, dots[i + 2]!];
      const x = ex * p + fx * q + gx * r + hx;
      const y = Math.max(ey * p + fy * q + gy * r + hy, soil);
      const z = ez * p + fz * q + gz * r + hz;
      const w = aw * x + bw * y + cw * z + dw;
      // 카메라의 뒤에 있는 끝은 화면에 자리가 없다
      if (az * x + bz * y + cz * z + dz < -w) continue;
      const [sx, sy] = [(ax * x + bx * y + cx * z + dx) / w, (ay * x + by * y + cy * z + dy) / w];
      left = Math.min(left, sx);
      right = Math.max(right, sx);
      low = Math.min(low, sy);
      top = Math.max(top, sy);
    }
    if (left <= right) each(o, left, top, right, low);
  });
}
