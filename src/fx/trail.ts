import { BufferAttribute, BufferGeometry, Color, Mesh, Vector3 } from 'three';
import { NOISE_GLSL } from '../gfx/world';
import { fxMaterial, SOFT_GLSL, type DepthUniforms } from './shared';

const SAMPLES = 96;
const SMOOTH = 4;
/** 점 사이의 가장 짧은 시간. */
const GAP = 1 / 150;
const ROWS = SAMPLES * SMOOTH;

interface Sample {
  a: Vector3;
  b: Vector3;
  t: number;
  /** 지나간 빠르기. 느린 구간은 거의 보이지 않는다. */
  k: number;
}

/** 날이 지나간 자리에 남는 빛의 면. */
export class Trail {
  readonly mesh: Mesh;
  private readonly samples: Sample[] = [];
  private readonly pos = new Float32Array(ROWS * 2 * 3);
  private readonly info = new Float32Array(ROWS * 2 * 4);
  private readonly geometry = new BufferGeometry();
  private readonly uNow = { value: 0 };

  constructor(shared: DepthUniforms, color: Color, private readonly life: number) {
    const { geometry: g } = this;
    g.setAttribute('position', new BufferAttribute(this.pos, 3));
    g.setAttribute('aInfo', new BufferAttribute(this.info, 4));
    const index: number[] = [];
    for (let i = 0; i < ROWS - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    g.setIndex(index);
    g.setDrawRange(0, 0);
    const material = fxMaterial(
      /* glsl */ `
attribute vec4 aInfo; varying vec4 vI; varying float vZ;
void main(){ vI = aInfo; vec4 v = viewMatrix * vec4(position, 1.); vZ = -v.z; gl_Position = projectionMatrix * v; }`,
      /* glsl */ `
uniform vec3 uColor; uniform float uNow, uLife; varying vec4 vI; varying float vZ; ${SOFT_GLSL} ${NOISE_GLSL}
void main(){
  // 반사 화면은 가장자리 값을 삼각형 밖까지 늘려 읽어서, 가두지 않으면 음수의 거듭제곱이 된다
  float age = clamp((uNow - vI.x) / uLife, 0., 1.); float v = clamp(vI.y, 0., 1.); float keep = vI.z;
  float streak = vnoise(vec2(v * 46., vI.w * .35)) * .65 + vnoise(vec2(v * 130., vI.w * .6)) * .35;
  // 뒤로 갈수록 안쪽부터 갉아먹혀 칼끝의 선만 남는다
  float inner = smoothstep(age * .96, age * .96 + .28, v + (streak - .5) * .3);
  float sheet = pow(v, 1.7) * (.25 + streak * .95) * pow(1. - age, 2.4);
  float rim = smoothstep(.93, .985, v) * smoothstep(1., .992, v) * pow(1. - age, 1.3) * 2.4;
  float front = exp(-age * 15.) * (.35 + v);
  vec3 c = uColor * (sheet * .7 + front * 1.3) + mix(uColor, vec3(3.6), .5) * rim;
  float a = sheet * .35;
  float k = inner * keep * softFade(vZ, .8);
  gl_FragColor = vec4(c * k, a * k);
}`,
      { ...shared, uColor: { value: color }, uNow: this.uNow, uLife: { value: life } },
    );
    this.mesh = new Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
  }

  /** 날의 밑동과 끝을 한 걸음마다 넣는다. 걸음이 촘촘하면 맨 앞의 점만 옮긴다. cutting이 아니면 자리만 이어 두고 그리지 않는다. */
  add(now: number, base: Vector3, tip: Vector3, cutting: boolean): void {
    const s = this.samples;
    if (s.length > 1 && now - s[s.length - 2]!.t < GAP) s.pop();
    const last = s[s.length - 1];
    const dt = last ? now - last.t : 0;
    const speed = last && dt > 0 ? last.b.distanceTo(tip) / dt : 0;
    const k = cutting ? Math.min(Math.max((speed - 55) / 130, 0), 1) : 0;
    s.push({ a: base.clone(), b: tip.clone(), t: now, k: cutting && last ? Math.max(k, last.k * Math.exp(-18 * dt)) : k });
    if (s.length > SAMPLES) s.shift();
  }

  clear(): void {
    this.samples.length = 0;
    this.geometry.setDrawRange(0, 0);
  }

  update(now: number): void {
    this.uNow.value = now;
    while (this.samples.length > 0 && now - this.samples[0]!.t > this.life) this.samples.shift();
    const s = this.samples;
    if (s.length < 3) {
      this.geometry.setDrawRange(0, 0);
      return;
    }
    let row = 0;
    let dist = 0;
    const p = new Vector3();
    const put = (i: number, f: number, key: 'a' | 'b', v: number, slot: number): void => {
      const p0 = s[Math.max(i - 1, 0)]![key];
      const p1 = s[i]![key];
      const p2 = s[Math.min(i + 1, s.length - 1)]![key];
      const p3 = s[Math.min(i + 2, s.length - 1)]![key];
      const f2 = f * f;
      const f3 = f2 * f;
      p.set(0, 0, 0).addScaledVector(p0, -0.5 * f3 + f2 - 0.5 * f).addScaledVector(p1, 1.5 * f3 - 2.5 * f2 + 1).addScaledVector(p2, -1.5 * f3 + 2 * f2 + 0.5 * f).addScaledVector(p3, 0.5 * f3 - 0.5 * f2);
      p.toArray(this.pos, slot * 3);
      const n = s[Math.min(i + 1, s.length - 1)]!;
      this.info.set([s[i]!.t + (n.t - s[i]!.t) * f, v, s[i]!.k + (n.k - s[i]!.k) * f, dist], slot * 4);
    };
    for (let i = 0; i < s.length - 1; i++) {
      for (let j = 0; j < SMOOTH; j++) {
        put(i, j / SMOOTH, 'a', 0, row * 2);
        put(i, j / SMOOTH, 'b', 1, row * 2 + 1);
        row++;
      }
      dist += s[i]!.b.distanceTo(s[i + 1]!.b);
    }
    this.geometry.attributes['position']!.needsUpdate = true;
    this.geometry.attributes['aInfo']!.needsUpdate = true;
    this.geometry.setDrawRange(0, Math.max(0, (row - 1) * 6));
  }
}
