import { BufferAttribute, BufferGeometry, Frustum, Matrix4, Mesh, Sphere, Vector3, type Camera, type Material, type WebGLRenderer } from 'three';

/** 덩어리 하나에 담는 점의 자료(바이트). 첫 화면 뒤에 한 장면에 하나씩 올리므로, 하나를 올리느라 장면이 늦지 않을 크기다. */
const LOAD = 4e6;
const frustum = new Frustum();
const seen = new Matrix4();
const eye = new Vector3();

/** 비친 모습에서 뺄 조각의 크기. 반지름을 거리로 나눈 값이다. 0이면 모두 그린다. */
let speck = 0;

/** draw를 부르는 동안 멀고 작은 조각을 뺀다. */
export function sparse(size: number, draw: () => void): void {
  speck = size;
  try {
    draw();
  } finally {
    speck = 0;
  }
}

/** 한 조각. 색인에서 맡은 자리와 둘레다. */
export interface Patch {
  readonly start: number;
  readonly count: number;
  readonly ball: Sphere;
}

/**
 * 움직이지 않는 조각들을 한 덩어리로 꿰맨 것. 그릴 때마다 보이는 조각만 골라, 가까운 것부터 그리라고 한 번에 시킨다.
 * 조각마다 따로 시키면 그래픽 카드는 덜 일해도 시키는 쪽이 바빠진다. 자리는 원점에 그대로 두고 옮기지 않는다.
 */
export class Quilt extends Mesh<BufferGeometry, Material> {
  /** 이번에 그릴 것 가운데 첫째를 뺀 나머지. 첫째는 three가 그린다. */
  private readonly starts: Int32Array;
  private readonly counts: Int32Array;
  private rest = 0;

  constructor(geometry: BufferGeometry, private readonly patches: readonly Patch[], material: Material) {
    super(geometry, material);
    geometry.boundingSphere = patches.reduce((all, p) => all.union(p.ball), patches[0]!.ball.clone());
    this.starts = new Int32Array(patches.length);
    this.counts = new Int32Array(patches.length);
    const after = (renderer: WebGLRenderer): void => this.finish(renderer);
    this.onBeforeRender = (_r, _s, camera) => this.pick(camera);
    this.onAfterRender = after;
    // 그늘은 해가 보는 눈으로 고른다. 형 선언의 이름과 달리 넷째가 그 카메라다
    this.onBeforeShadow = (_r, _o, _c, sun) => this.pick(sun);
    this.onAfterShadow = after;
  }

  /** 카메라에 드는 조각을 가까운 차례로 고른다. */
  pick(camera: Camera): void {
    frustum.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    eye.setFromMatrixPosition(camera.matrixWorld);
    const shown = this.patches
      .map((p) => ({ ...p, away: p.ball.center.distanceTo(eye) - p.ball.radius }))
      .filter(({ ball, away }) => ball.radius >= away * speck && frustum.intersectsSphere(ball))
      .sort((a, b) => a.away - b.away);
    const first = shown[0];
    this.geometry.setDrawRange(first?.start ?? 0, first?.count ?? 0);
    this.rest = Math.max(shown.length - 1, 0);
    const wide = this.geometry.index!.array.BYTES_PER_ELEMENT;
    for (let i = 0; i < this.rest; i++) {
      this.starts[i] = shown[i + 1]!.start * wide;
      this.counts[i] = shown[i + 1]!.count;
    }
  }

  /** 지금 고른 조각들의 [처음 색인, 색인 수]. */
  get picked(): readonly (readonly [number, number])[] {
    const { start, count } = this.geometry.drawRange;
    const wide = this.geometry.index!.array.BYTES_PER_ELEMENT;
    return count === 0 ? [] : [[start, count], ...Array.from({ length: this.rest }, (_, i) => [this.starts[i]! / wide, this.counts[i]!] as const)];
  }

  /** three가 첫 조각을 그린 바로 뒤라 셰이더와 자료가 그대로 물려 있다. 나머지를 이어 그린다. */
  private finish(renderer: WebGLRenderer): void {
    if (this.rest === 0) return;
    const gl = renderer.getContext();
    const { array } = this.geometry.index!;
    const type = array.BYTES_PER_ELEMENT === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
    const many = renderer.extensions.get('WEBGL_multi_draw') as WEBGL_multi_draw | null;
    let sum = 0;
    for (let i = 0; i < this.rest; i++) sum += this.counts[i]!;
    if (many) many.multiDrawElementsWEBGL(gl.TRIANGLES, this.counts, 0, type, this.starts, 0, this.rest);
    else for (let i = 0; i < this.rest; i++) gl.drawElements(gl.TRIANGLES, this.counts[i]!, type, this.starts[i]!);
    const { render } = renderer.info;
    render.calls += many ? 1 : this.rest;
    render.triangles += sum / 3;
  }
}

/** 꿰매기만 하고 아직 세우지 않은 덩어리. */
export interface Sewn {
  readonly geometry: BufferGeometry;
  readonly patches: readonly Patch[];
}

/** 조각들의 점과 색인을 한 덩어리로 잇는다. */
function sew(parts: readonly BufferGeometry[]): Sewn {
  const geometry = new BufferGeometry();
  const points = parts.map((p) => p.getAttribute('position').count);
  const total = points.reduce((a, b) => a + b, 0);
  for (const [name, { itemSize }] of Object.entries(parts[0]!.attributes)) {
    const all = new Float32Array(total * itemSize);
    let at = 0;
    for (const p of parts) {
      const { array } = p.getAttribute(name);
      all.set(array, at);
      at += array.length;
    }
    geometry.setAttribute(name, new BufferAttribute(all, itemSize));
  }
  const index = new (total < 65536 ? Uint16Array : Uint32Array)(parts.reduce((sum, p) => sum + p.index!.count, 0));
  let [start, base] = [0, 0];
  const patches = parts.map((p, i): Patch => {
    const { array } = p.index!;
    for (let k = 0; k < array.length; k++) index[start + k] = array[k]! + base;
    const patch = { start, count: array.length, ball: p.boundingSphere! };
    start += array.length;
    base += points[i]!;
    return patch;
  });
  geometry.setIndex(new BufferAttribute(index, 1));
  return { geometry, patches };
}

/** 조각들을 올리기 좋은 크기로 나눠 하나씩 꿰맨다. */
export function* sews(parts: readonly BufferGeometry[]): Generator<Sewn, void> {
  const loads: BufferGeometry[][] = [];
  let left = 0;
  for (const p of parts) {
    const size = Object.values(p.attributes).reduce((sum, a) => sum + a.array.byteLength, 0);
    if (left < size || loads.length === 0) {
      loads.push([]);
      left = LOAD;
    }
    loads[loads.length - 1]!.push(p);
    left -= size;
  }
  for (const l of loads) yield sew(l);
}
