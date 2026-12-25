import type { Vector3 } from 'three';
import { billow } from '../gfx/billow';
import { NOISE_GLSL } from '../gfx/noise';
import { VEIL } from '../gfx/veil';
import { fxMaterial, SOFT_GLSL, SpriteRing, WHITE_GLSL, type DepthUniforms } from './shared';

const KIND = { dust: 0, steam: 1, snow: 2, mist: 3, fire: 4, flash: 5, muzzle: 6 } as const;

export interface Puff {
  /**
   * dust는 그을음과 돌가루, steam은 뭉게뭉게 부풀며 찢어지는 증기, snow는 솟았다가 무겁게 가라앉는 눈보라,
   * mist는 바닥에 낮게 깔려 흐르는 눈안개, fire는 불덩이, flash는 잠깐 맺히는 빛이다.
   * muzzle은 총구에서 velocity 쪽으로 뻗는 불길이고, size는 그 길이다. 자리는 움직이지 않는다.
   */
  kind: keyof typeof KIND;
  at: Vector3;
  velocity?: readonly [number, number, number];
  life: number;
  size: readonly [number, number];
  color: readonly [number, number, number];
  alpha?: number;
  /** 모양을 가르는 값(0~1). 적지 않으면 그때그때 뽑는다. */
  seed?: number;
}

/** 연기, 증기, 눈, 불덩이, 섬광. */
export class Clouds {
  readonly mesh;
  private readonly ring: SpriteRing;
  private readonly uNow = { value: 0 };

  constructor(shared: DepthUniforms, capacity = 1800) {
    const material = fxMaterial(
      /* glsl */ `
attribute vec4 aA, aB, aC, aD; uniform float uNow;
varying vec2 vP; varying vec4 vC; varying float vAge, vZ, vKind, vSeed; varying vec3 vSun; ${WHITE_GLSL}
void main(){
  float t = uNow - aA.w; vAge = t / max(aB.w, 1e-4); vKind = aD.w; vSeed = aD.z;
  if (aB.w <= 0. || vAge < 0. || vAge > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (vKind > 5.5) {
    // 총구의 불길은 쏜 쪽을 축으로 서서, 넓은 면을 보는 이에게 돌린다
    vec3 root = (viewMatrix * vec4(aA.xyz, 1.)).xyz, way = normalize(mat3(viewMatrix) * aB.xyz), side = normalize(cross(way, root));
    float reach = mix(aD.x, aD.y, sqrt(vAge)) * (.8 + .4 * fract(vSeed * 7.3)); vec3 at = root + way * reach * (position.y * .5 + .5) + side * position.x * reach * .3;
    vP = position.xy; vC = aC; vZ = -at.z; vSun = TO_SUN; gl_Position = projectionMatrix * vec4(at, 1.); return;
  }
  bool snow = vKind > 1.5 && vKind < 2.5, mist = vKind > 2.5 && vKind < 3.5, flash = vKind > 4.5;
  float s = mix(aD.x, aD.y, 1. - pow(1. - vAge, flash ? 4. : mist ? 1.7 : 2.4));
  float drag = mist ? 1.5 : 2.4, slow = (1. - exp(-drag * t)) / drag;
  vec3 p = aA.xyz + aB.xyz * slow;
  // 눈은 먼지보다 무거워, 솟은 뒤 곧 떨어져 제자리의 바닥에 눕는다
  if (snow) p.y = max(p.y - 15. * (t - slow) / drag, aA.y + s * .16);
  if (mist) p.y = aA.y + s * .2;
  bool steam = vKind > .5 && vKind < 1.5; vec2 go = (mat3(viewMatrix) * aB.xyz).xy; float run = length(go);
  // 증기는 터져 나온 쪽으로 늘어졌다가 둥글게 풀린다
  float a = flash || mist ? 0. : steam && run > 3. ? atan(go.y, go.x) - 1.5708 + (vSeed - .5) * (1. + t * 2.) : vSeed * 6.283 + (vSeed - .5) * t * .9;
  vec2 shape = mist ? vec2(1.25, .34) : steam ? vec2(.82, 1. + min(run * .06, 1.5) * (1. - vAge)) : vec2(1.);
  vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * (position.xy * shape);
  vec4 v = viewMatrix * vec4(p, 1.); v.xy += q * s;
  vSun = normalize(mat3(viewMatrix) * TO_SUN); vSun.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * vSun.xy;
  vP = position.xy; vC = aC; vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
varying vec2 vP; varying vec4 vC; varying float vAge, vZ, vKind, vSeed; varying vec3 vSun; uniform sampler2D uBillow; ${SOFT_GLSL} ${NOISE_GLSL} ${WHITE_GLSL}
/** 눈의 낱알. 덩이가 가까워도 한 칸이 화면에서 서너 점에 머물게 결을 곱게 바꾼다. least는 멀리서의 배수, px는 p가 한 점마다 변하는 양이다. */
float grit(vec2 p, float least, float px){
  float l = max(log2(.3 / max(px, 1e-5)), log2(least)), k = floor(l), f = exp2(k); vec2 q = mat2(.8, .6, -.6, .8) * p;
  return mix(vnoise(q * f + k * 9.), vnoise(q * f * 2. + k * 9. + 9.), l - k);
}
void main(){
  float age = clamp(vAge, 0., 1.);
  if (vKind > 5.5) {
    // 총구에서 부풀었다가 끝으로 뜯기는 불길. 심은 금빛이고 가장자리는 식어 붉다
    float t = vP.y * .5 + .5, x = abs(vP.x), lick = vnoise(vec2(vP.x * 2.4 + vSeed * 31., t * 5.5 - age * 5.));
    float wide = smoothstep(-.02, .2, t) * pow(1. - t, .75) * (.45 + .75 * lick), body = 1. - smoothstep(wide * .3, wide + .02, x);
    float core = exp(-x * x * 70.) * smoothstep(0., .06, t) * (1. - smoothstep(.2, .85, t));
    gl_FragColor = vec4(vC.rgb * (body * mix(vec3(1., .34, .1), vec3(1., .8, .55), body * (1. - t)) * .55 + core * 1.2) * pow(1. - age, 1.3) * softFade(vZ, 1.) * smoothstep(3., 12., vZ), 0.); return;
  }
  float px = length(fwidth(vP)) * 1.35, r = length(vP); if (r > 1.) discard;
  if (vKind > 4.5) {
    // 속은 작고 단단하게, 둘레의 살은 고르지 않게 튄다
    vec2 way = vP / max(r, 1e-3);
    float ray = pow(vnoise(way * 4.5 + vSeed * 31.), 5.) * exp(-r * 3.4) * 1.7;
    float core = exp(-r * r * 26.) * 1.9 + exp(-r * 5.5) * .42;
    gl_FragColor = vec4(vC.rgb * (core + ray) * pow(1. - age, 2.2) * (1. - smoothstep(.6, 1., r)) * softFade(vZ, 1.5) * smoothstep(3., 14., vZ), 0.); return;
  }
  float lod = max(log2(px * 57.), 0.);
  float back = pow(clamp(-vSun.z * .5 + .5, 0., 1.), 3.);
  if (vKind > .5 && vKind < 3.5) {
    float n, d, lit;
    if (vKind > 2.5) {
      // 바닥을 훑는 결이 옆으로 길게 늘어진다
      vec2 q = vP * vec2(1.5, .8) + vSeed * 37.;
      n = vnoise(q * 1.8 + vec2(age * 1.2, 0.)) * .5 + vnoise(q * vec2(3.4, 5.) + 7.) * .32 + vnoise(q * vec2(8., 13.) + 3.) * .18;
      d = (1. - smoothstep(.1, 1., r + (n - .5) * .9)) * (1. - smoothstep(.8, 1., r)) * smoothstep(age * .7 - .2, age * .7 + .3, n) * smoothstep(0., .12, age) * (1. - smoothstep(.45, 1., age));
      lit = .5 + vP.y * .3 + (n - .5) * .5 + back * .4;
    } else {
      bool snow = vKind > 1.5; vec2 q = vP * .3 + vSeed * vec2(7.3, 3.7);
      // 넓은 흐름이 봉우리를 휘고, 같은 봉우리를 해 쪽으로 한 걸음 옮겨 다시 읽어 볕 든 쪽과 그늘진 쪽을 가른다
      float w = textureLod(uBillow, q * .55 + age * vec2(.05, -.06), lod).r - .5;
      vec2 a = q + w * .22 - vec2(0., age * .1);
      float hill = textureLod(uBillow, a, lod).g, behind = textureLod(uBillow, a + vSun.xy * .035, lod).g;
      float fine = textureLod(uBillow, q * 1.7 + w * vec2(-.2, .2) - vec2(0., age * .22), lod + .77).b;
      n = hill * .72 + fine * .28;
      float body = (1. - smoothstep(.3, .86, r + (.57 - n) * 2.3 + w * 1.15)) * (1. - smoothstep(.82, 1., r));
      // 성긴 데부터 뜯겨 나간다. 눈은 마지막에 낱알로 흩어지되, 뒤의 몸이 검은 점으로 뚫려 보이지 않게 낱알 사이도 옅게 남긴다
      float grain = snow ? grit(vP * 1.35 + vSeed * 37., 27., px) * .16 : 0.;
      float torn = snow ? smoothstep(age * .84 + .06, age * .84 + .42, n + grain * age) : smoothstep(age * .62 + .14, age * .62 + .4, n + (1. - r) * .16);
      d = body * torn * smoothstep(0., .05, age) * (1. - smoothstep(snow ? .55 : .3, 1., age));
      lit = clamp(.46 + .4 * dot(vP, vSun.xy) + (hill - behind) * 3.2 + (n - .57) * .9, 0., 1.); lit = lit * lit * 1.15 + back * (1.2 - body * 1.05);
    }
    float a = d * vC.a * softFade(vZ, vKind > 1.5 ? 1.2 : 2.) * smoothstep(2.5, 11., vZ);
    gl_FragColor = vec4(vC.rgb * whiteLit(clamp(lit, 0., 1.5)) * a, a); return;
  }
  vec2 q = vP * 1.5 + vSeed * 37.; float warp = fbm(q * 1.3 + age * .7); float n = fbm(q * 1.9 + warp * 1.6 - vec2(0., age * .8));
  float body = (1. - smoothstep(.15, 1., r + (n - .5) * (vKind > 3.5 ? 1.7 : 1.1))) * (1. - smoothstep(.86, 1., r));
  float gone = smoothstep(age * .75 - .1, age * .75 + .42, n * .9 + .1);
  float d = body * gone * softFade(vZ, 2.6) * smoothstep(1.5, 6., vZ);
  vec3 nrm = normalize(vec3(vP + (n - .5) * .9, sqrt(max(1. - r * r, .02))));
  float lit = clamp(dot(nrm, vSun) * .6 + .4, 0., 1.);
  vec3 smoke = vC.rgb * whiteLit(lit * lit * .75 + back * (1. - body * .6) * .7);
  if (vKind > 3.5) {
    // 아궁이의 불. 속은 호박색이고 식으며 검붉어진다
    float heat = clamp((n - .48) * 3.4 + .86 - age * 1.75 - r * .42, 0., 1.);
    vec3 fire = mix(vec3(.9, .09, .012), mix(vec3(5.2, 1.35, .16), vec3(9.5, 4.1, .85), smoothstep(.62, 1., heat)), smoothstep(.08, .6, heat)) * smoothstep(0., .25, heat);
    float a = d * vC.a * (1. - smoothstep(.5, 1., age)); gl_FragColor = vec4(smoke * .8 * a + fire * d * vC.a, a * .92); return;
  }
  float a = d * vC.a * (1. - smoothstep(.35, 1., age)) * smoothstep(0., .06, age);
  gl_FragColor = vec4(smoke * a, a);
}`,
      { ...shared, uNow: this.uNow, uBillow: { value: billow() } },
    );
    this.ring = new SpriteRing(capacity, ['aA', 'aB', 'aC', 'aD'], material, 4);
    this.mesh = this.ring.mesh;
    this.mesh.layers.set(VEIL);
  }

  update(now: number): void {
    this.uNow.value = now;
  }

  clear(): void {
    this.ring.clear();
  }

  puff(p: Puff): void {
    const v = p.velocity ?? [0, 0, 0];
    this.ring.push([p.at.x, p.at.y, p.at.z, this.uNow.value], [v[0], v[1], v[2], p.life], [...p.color, p.alpha ?? 1], [p.size[0], p.size[1], p.seed ?? Math.random(), KIND[p.kind]]);
  }
}
