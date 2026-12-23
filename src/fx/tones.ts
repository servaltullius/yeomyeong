import type { Vector3 } from 'three';
import { fxMaterial, SOFT_GLSL, SpriteRing, type DepthUniforms } from './shared';

/** 고리 한 벌에 든 동심원의 수. */
const LINES = 4;
/** 선의 굵기(미터). */
const THICK = 0.045;

export interface Tone {
  at: Vector3;
  /** 고리가 둘러싸는 축. */
  axis: Vector3;
  /** 퍼지기 시작하는 반지름과 다 퍼진 반지름. */
  size: readonly [number, number];
  life: number;
  color: readonly [number, number, number];
  /** 한 바퀴에 든 떨림의 마디 수. 많을수록 높은 소리로 보인다. */
  pitch?: number;
  /** 이만큼 뒤에 울린다(초). */
  delay?: number;
}

/**
 * 눈에 보이는 소리. 가는 동심 고리가 현처럼 떨면서 퍼진다.
 * 바깥 고리가 가장 또렷하고, 안쪽의 고리는 배음이라 마디가 더 잘고 옅다.
 */
export class Tones {
  readonly mesh;
  private readonly pool: SpriteRing;
  private readonly uNow = { value: 0 };

  constructor(shared: DepthUniforms, capacity = 64) {
    const material = fxMaterial(
      /* glsl */ `
attribute vec4 aA, aB, aC, aD; uniform float uNow;
varying vec2 vP; varying vec4 vC; varying float vAge, vZ, vSize, vBeat;
void main(){
  float t = uNow - aA.w; vAge = t / max(aB.w, 1e-4);
  if (aB.w <= 0. || vAge < 0. || vAge > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 n = normalize(aB.xyz), u = normalize(cross(abs(n.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.), n)), w = cross(n, u);
  vSize = mix(aD.x, aD.y, 1. - pow(1. - vAge, 2.6));
  // 떨며 바깥으로 나가는 만큼 판을 넉넉히 잡는다
  vP = position.xy * 1.12; vC = aC; vBeat = t * aD.w + aD.z;
  vec4 v = viewMatrix * vec4(aA.xyz + (u * vP.x + w * vP.y) * vSize, 1.); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
varying vec2 vP; varying vec4 vC; varying float vAge, vZ, vSize, vBeat; ${SOFT_GLSL}
void main(){
  float r = length(vP), px = max(fwidth(r) * .75, 1e-5), age = clamp(vAge, 0., 1.), a = atan(vP.y, vP.x), sum = 0.;
  float thick = ${THICK} / max(vSize, .01);
  for (int i = 0; i < ${LINES}; i++) {
    float k = float(i), nodes = vC.a * (k + 2.) * .5;
    // 이웃한 마디가 서로 반대로 떠는 정상파
    float wave = cos(floor(nodes + .5) * a + k * 1.3) * cos(vBeat * (1. + k * .5));
    float at = 1. - k * (.055 + .075 * age);
    float off = abs(r - at * (1. + wave * .013 / (1. + k) * (1. - age)));
    float wide = max(thick, px), line = (1. - smoothstep(wide * .35, wide * 1.6, off)) * min(thick / px, 1.);
    sum += (line * (.5 + .5 * abs(wave)) + exp(-off / (thick * 7.)) * .05) * exp(-k * .62);
  }
  gl_FragColor = vec4(vC.rgb * sum * pow(1. - age, 1.5) * smoothstep(0., .05, age) * softFade(vZ, .5) * smoothstep(2., 9., vZ), 0.);
}`,
      { ...shared, uNow: this.uNow },
    );
    this.pool = new SpriteRing(capacity, ['aA', 'aB', 'aC', 'aD'], material, 6);
    this.mesh = this.pool.mesh;
  }

  update(now: number): void {
    this.uNow.value = now;
  }

  clear(): void {
    this.pool.clear();
  }

  strike(t: Tone): void {
    this.pool.push(
      [t.at.x, t.at.y, t.at.z, this.uNow.value + (t.delay ?? 0)],
      [t.axis.x, t.axis.y, t.axis.z, t.life],
      [...t.color, t.pitch ?? 12],
      [t.size[0], t.size[1], Math.random() * 6.283, 70],
    );
  }
}
