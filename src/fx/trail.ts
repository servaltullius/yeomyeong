import { BufferAttribute, BufferGeometry, Color, Mesh, Vector3 } from 'three';
import { NOISE_GLSL } from '../gfx/world';
import { fxMaterial, SOFT_GLSL, type DepthUniforms } from './shared';

const SAMPLES = 72;
/** 점 사이를 나누는 칸. 성기면 결이 톱니로 꺾인다. */
const SMOOTH = 14;
/** 점 사이의 가장 짧은 시간. */
const GAP = 1 / 150;
const ROWS = SAMPLES * SMOOTH;
/** 울림이 날 끝 밖으로 번지는 길이. 날 길이의 비율이다. */
const ECHO = 0.16;
/** 날의 밑동부터 끝까지 새겨지는 결의 수. */
const GRAIN = 21;

interface Sample {
  a: Vector3;
  b: Vector3;
  /** 울림이 닿는 바깥 끝. */
  out: Vector3;
  t: number;
  /** 지나간 빠르기. 느린 구간은 거의 보이지 않는다. */
  k: number;
}

/** 날이 지나간 자리에 남는 울림. 옅은 빛의 막 위에 가는 결이 현처럼 떨고, 날 끝 밖으로 번지며 사라진다. */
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
  float age = clamp((uNow - vI.x) / uLife, 0., 1.), v = clamp(vI.y, 0., ${(1 + ECHO).toFixed(2)}), fresh = 1. - age;
  // 결은 바깥으로 흐르며 떤다. 오래될수록 크게 흔들린다
  float sway = sin(vI.w * .55 - uNow * 38.) * .6 + sin(vI.w * 1.3 + uNow * 61.) * .4;
  float g = (v - age * .1 + sway * age * .011) * ${GRAIN.toFixed(1)}, px = max(fwidth(g), 1e-4);
  float nth = floor(g), loud = hash11(nth + 3.7);
  // 성긴 결일수록 오래 남는다. 화면에서 한 점보다 가늘어지면 막으로 뭉갠다
  float off = abs(g - nth - .5), wide = max(.055, px * .7);
  float hair = (1. - smoothstep(wide * .3, wide * 1.5, off)) * min(.055 / px, 1.) * smoothstep(.1, .9, loud) * pow(fresh, 1. + 2.6 * (1. - loud));
  float tip = (1. - smoothstep(.9, 1.02, v)), reach = pow(clamp(v, 0., 1.), 1.3);
  // 날 끝이 지나간 또렷한 한 줄
  float rim = (v - 1. - age * .035) / max(.0045, fwidth(v) * .7);
  float edge = exp(-rim * rim) * pow(fresh, 1.5) * min(.0045 / max(fwidth(v) * .7, 1e-5), 1.);
  float film = reach * tip * pow(fresh, 2.6) * (.75 + .25 * vnoise(vec2(v * 9., vI.w * .22)));
  float front = exp(-age * 17.) * reach * tip;
  float echo = (1. - smoothstep(1., ${(1 + ECHO).toFixed(2)}, v)) * step(1., v) * age * 1.6 + step(v, 1.);
  vec3 c = uColor * (film * .16 + front * .8 + hair * echo * (.25 + reach) * 1.15) + mix(uColor, vec3(dot(uColor, vec3(.34))), .4) * edge * 1.5;
  float k = vI.z * softFade(vZ, .8) * smoothstep(5., 20., vZ);
  gl_FragColor = vec4(c * k, film * .1 * k);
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
    s.push({ a: base.clone(), b: tip.clone(), out: tip.clone().addScaledVector(tip.clone().sub(base), ECHO), t: now, k: cutting && last ? Math.max(k, last.k * Math.exp(-18 * dt)) : k });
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
    // 휘두르지 않는 동안은 자리만 이어 두므로 그릴 것이 없다
    if (s.length < 3 || s.every((one) => one.k === 0)) {
      this.geometry.setDrawRange(0, 0);
      return;
    }
    let row = 0;
    let dist = 0;
    const p = new Vector3();
    const put = (i: number, f: number, key: 'a' | 'out', v: number, slot: number): void => {
      const p0 = s[Math.max(i - 1, 0)]![key];
      const p1 = s[i]![key];
      const p2 = s[Math.min(i + 1, s.length - 1)]![key];
      const p3 = s[Math.min(i + 2, s.length - 1)]![key];
      const f2 = f * f;
      const f3 = f2 * f;
      p.set(0, 0, 0).addScaledVector(p0, -0.5 * f3 + f2 - 0.5 * f).addScaledVector(p1, 1.5 * f3 - 2.5 * f2 + 1).addScaledVector(p2, -1.5 * f3 + 2 * f2 + 0.5 * f).addScaledVector(p3, 0.5 * f3 - 0.5 * f2);
      p.toArray(this.pos, slot * 3);
      const one = s[i]!;
      const n = s[Math.min(i + 1, s.length - 1)]!;
      this.info[slot * 4] = one.t + (n.t - one.t) * f;
      this.info[slot * 4 + 1] = v;
      this.info[slot * 4 + 2] = one.k + (n.k - one.k) * f;
      this.info[slot * 4 + 3] = dist + one.b.distanceTo(n.b) * f;
    };
    for (let i = 0; i < s.length - 1; i++) {
      for (let j = 0; j < SMOOTH; j++) {
        put(i, j / SMOOTH, 'a', 0, row * 2);
        put(i, j / SMOOTH, 'out', 1 + ECHO, row * 2 + 1);
        row++;
      }
      dist += s[i]!.b.distanceTo(s[i + 1]!.b);
    }
    for (const a of Object.values(this.geometry.attributes)) a.needsUpdate = true;
    this.geometry.setDrawRange(0, Math.max(0, (row - 1) * 6));
  }
}
