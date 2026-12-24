import { Vector3, type ShaderMaterial } from 'three';
import { fxMaterial, SOFT_GLSL, SpriteRing, WHITE_GLSL, type DepthUniforms } from './shared';

export interface SparkBurst {
  at: Vector3;
  /** 날아가는 방향과 퍼지는 정도(0이면 한 줄기, 1이면 사방). */
  dir: Vector3;
  spread: number;
  count: number;
  speed: readonly [number, number];
  life: readonly [number, number];
  size: readonly [number, number];
  color: readonly [number, number, number];
  gravity?: number;
  drag?: number;
  /** 꼬리 길이(초). */
  stretch?: number;
}

/** 스스로 빛나며 식는 쇳물. 바닥에서 한 번 튄다. */
const EMBER_GLSL = /* glsl */ `
  float side = 1. - abs(vP.x), along = smoothstep(-1., .7, vP.y) * (1. - smoothstep(.85, 1., vP.y));
  float heat = 1. - vAge; vec3 c = mix(vC.rgb * vec3(1., .42, .2), vC.rgb, heat * heat);
  c = mix(c, vec3(max(c.r, max(c.g, c.b))) * vec3(1., .8, .52), smoothstep(.75, 1., heat) * .5);
  gl_FragColor = vec4(c * side * side * along * heat * vC.a * softFade(vZ, .35), 0.);`;
/** 볕을 받아 희게 보이는 눈 알갱이. 뒤를 가리고, 돌 때마다 한 번씩 반짝인다. 떨어진 자리에 그대로 묻힌다. */
const SNOW_GLSL = /* glsl */ `
  float lump = length(vP) * (1. + .22 * sin(atan(vP.y, vP.x) * 3. + vC.r * 90.));
  float a = (1. - smoothstep(.35, .95, lump)) * smoothstep(3., 12., vZ) * (1. - smoothstep(.72, 1., vAge)) * vC.a * softFade(vZ, .2);
  float glint = pow(.5 + .5 * sin(vAge * 21. + vC.r * 400.), 8.);
  gl_FragColor = vec4(vC.rgb * (whiteLit(.62) + whiteLit(1.) * glint * .7) * a, a);`;

/** 튀는 알갱이. 쇳물 불꽃이거나 눈이다. */
export class Sparks {
  readonly mesh;
  /** 그 자리에서 떨어져 닿을 높이. */
  floor: (at: Vector3) => number = () => 0;
  private readonly ring: SpriteRing;
  private readonly uNow = { value: 0 };

  constructor(shared: DepthUniforms, matter: 'ember' | 'snow' = 'ember', capacity = 6000) {
    const snow = matter === 'snow';
    const material: ShaderMaterial = fxMaterial(
      /* glsl */ `
attribute vec4 aA, aB, aC, aD; uniform float uNow; uniform vec2 uResolution;
varying vec2 vP; varying vec4 vC; varying float vAge, vZ;
vec3 fly(float t){
  float k = aD.y, g = aD.x, hit = aD.w;
  float u = min(t, hit); float e = exp(-k * u);
  vec3 v = aB.xyz; vec3 p = aA.xyz + v * (1. - e) / k; p.y -= g * (u / k - (1. - e) / (k * k));
  if (t > hit) {
    float s = t - hit; vec3 w = v * e; w.y -= g / k * (1. - e);
    float up = -w.y * ${snow ? '.06' : '.34'}; p.xz += w.xz * ${snow ? '.12' : '.5'} * (1. - exp(-2.5 * s)) / 2.5;
    // 닿은 때의 높이가 곧 바닥이다
    p.y += max(up * s - g * .5 * s * s, 0.);
  }
  return p;
}
void main(){
  float t = uNow - aA.w; vAge = t / max(aB.w, 1e-4);
  if (aB.w <= 0. || vAge < 0. || vAge > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec4 a = projectionMatrix * viewMatrix * vec4(fly(t), 1.);
  vec4 b = projectionMatrix * viewMatrix * vec4(fly(max(t - aD.z, 0.)), 1.);
  float asp = uResolution.x / uResolution.y;
  vec2 d = (a.xy / a.w - b.xy / b.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  float px = 1.3 / uResolution.y; float w = aC.w * projectionMatrix[1][1] / a.w * (1. - vAge * .6);
  vC.a = min(w / px, 1.); w = max(w, px);
  vec4 c = position.y > 0. ? a : b; vec2 n = vec2(-d.y, d.x);
  vec2 o = n * position.x * w + d * position.y * w; c.xy += o / vec2(asp, 1.) * c.w;
  vP = position.xy; vC.rgb = aC.rgb; vZ = c.w; gl_Position = c;
}`,
      /* glsl */ `
varying vec2 vP; varying vec4 vC; varying float vAge, vZ; ${SOFT_GLSL} ${snow ? WHITE_GLSL : ''}
void main(){
${snow ? SNOW_GLSL : EMBER_GLSL}
}`,
      { ...shared, uNow: this.uNow },
    );
    this.ring = new SpriteRing(capacity, ['aA', 'aB', 'aC', 'aD'], material, 6);
    this.mesh = this.ring.mesh;
  }

  update(now: number): void {
    this.uNow.value = now;
  }

  clear(): void {
    this.ring.clear();
  }

  burst(b: SparkBurst): void {
    const gravity = b.gravity ?? 22;
    const drag = b.drag ?? 1.1;
    const dir = b.dir.clone().normalize();
    const above = Math.max(b.at.y - this.floor(b.at), 0);
    const v = new Vector3();
    const mix = (r: readonly [number, number], bias = 1): number => r[0] + (r[1] - r[0]) * Math.random() ** bias;
    for (let i = 0; i < b.count; i++) {
      v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(b.spread * Math.random() ** 0.6);
      v.add(dir).normalize().multiplyScalar(mix(b.speed, 1.8));
      const life = mix(b.life, 1.5);
      const bright = 0.5 + Math.random() * 0.9;
      this.ring.push(
        [b.at.x + (Math.random() - 0.5) * 0.4, b.at.y + (Math.random() - 0.5) * 0.4, b.at.z + (Math.random() - 0.5) * 0.4, this.uNow.value],
        [v.x, v.y, v.z, life],
        [b.color[0] * bright, b.color[1] * bright, b.color[2] * bright, mix(b.size, 2)],
        [gravity, drag, b.stretch ?? 0.035, landing(above, v.y, gravity, drag, life)],
      );
    }
  }
}

/** 바닥에서 y0만큼 떠서 떠난 것이 다시 닿는 때. 수명 안에 닿지 않으면 아주 큰 수. */
function landing(y0: number, vy: number, g: number, k: number, life: number): number {
  const y = (t: number): number => {
    const e = Math.exp(-k * t);
    return y0 + (vy * (1 - e)) / k - g * (t / k - (1 - e) / (k * k));
  };
  if (y(life) > 0.06) return 1e3;
  let lo = 0;
  let hi = life;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (y(mid) > 0.06) lo = mid;
    else hi = mid;
  }
  return hi;
}
