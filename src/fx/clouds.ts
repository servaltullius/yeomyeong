import type { Vector3 } from 'three';
import { NOISE_GLSL, SUN_DIR } from '../gfx/world';
import { fxMaterial, SOFT_GLSL, SpriteRing, type DepthUniforms } from './shared';

const KIND = { dust: 0, fire: 1, flash: 2, ring: 3 } as const;

export interface Puff {
  kind: keyof typeof KIND;
  at: Vector3;
  velocity?: readonly [number, number, number];
  life: number;
  size: readonly [number, number];
  color: readonly [number, number, number];
  alpha?: number;
}

/** 연기, 불덩이, 섬광, 땅을 훑는 고리. */
export class Clouds {
  readonly mesh;
  private readonly ring: SpriteRing;
  private readonly uNow = { value: 0 };

  constructor(shared: DepthUniforms, capacity = 1800) {
    const material = fxMaterial(
      /* glsl */ `
attribute vec4 aA, aB, aC, aD; uniform float uNow;
varying vec2 vP; varying vec4 vC; varying float vAge, vZ, vKind, vSeed; varying vec3 vSun;
const vec3 SUN = vec3(${SUN_DIR.x.toFixed(4)}, ${SUN_DIR.y.toFixed(4)}, ${SUN_DIR.z.toFixed(4)});
void main(){
  float t = uNow - aA.w; vAge = t / max(aB.w, 1e-4); vKind = aD.w; vSeed = aD.z;
  if (aB.w <= 0. || vAge < 0. || vAge > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float grow = vKind > 2.5 ? 1. - pow(1. - vAge, 3.) : (vKind > 1.5 ? 1. - pow(1. - vAge, 4.) : 1. - pow(1. - vAge, 2.4));
  float s = mix(aD.x, aD.y, grow);
  vec3 p = aA.xyz + aB.xyz * (1. - exp(-2.4 * t)) / 2.4;
  float a = vSeed * 6.283 + (vSeed - .5) * t * .9; if (vKind > 1.5) a = vSeed * 6.283;
  vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy;
  vec4 v;
  if (vKind > 2.5) v = viewMatrix * vec4(p + vec3(position.x, 0., position.y) * s, 1.);
  else { v = viewMatrix * vec4(p, 1.); v.xy += q * s; }
  vSun = normalize(mat3(viewMatrix) * SUN); vSun.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * vSun.xy;
  vP = position.xy; vC = aC; vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
varying vec2 vP; varying vec4 vC; varying float vAge, vZ, vKind, vSeed; varying vec3 vSun; ${SOFT_GLSL} ${NOISE_GLSL}
void main(){
  float r = length(vP); if (r > 1.) discard; float age = clamp(vAge, 0., 1.);
  if (vKind > 2.5) {
    float edge = exp(-pow((r - .86) / .085, 2.)) + smoothstep(.2, .86, r) * step(r, .86) * .16;
    float n = fbm(vec2(atan(vP.y, vP.x) * 5., r * 5. - age * 3.) + vSeed * 20.);
    gl_FragColor = vec4(vC.rgb * edge * (.35 + n * 1.3) * pow(1. - age, 1.6), 0.); return;
  }
  if (vKind > 1.5) {
    float core = exp(-r * r * 16.) * 2.4 + exp(-r * 5.) * .55; float a = atan(vP.y, vP.x);
    float ray = pow(abs(cos(a * 2.)), 60.) * exp(-r * 3.2) + pow(abs(cos(a * 3. + vSeed * 9.)), 90.) * exp(-r * 4.5) * .8;
    gl_FragColor = vec4(vC.rgb * (core + ray * 1.8) * pow(1. - age, 2.2) * smoothstep(1., .6, r) * softFade(vZ, 1.5), 0.); return;
  }
  vec2 q = vP * 1.5 + vSeed * 37.; float warp = fbm(q * 1.3 + age * .7); float n = fbm(q * 1.9 + warp * 1.6 - vec2(0., age * .8));
  float body = smoothstep(1., .15, r + (n - .5) * 1.1);
  float gone = smoothstep(age * .75 - .1, age * .75 + .42, n * .9 + .1);
  float d = body * gone * softFade(vZ, 2.6) * smoothstep(1.5, 6., vZ);
  vec3 nrm = normalize(vec3(vP + (n - .5) * .9, sqrt(max(1. - r * r, .02))));
  float lit = clamp(dot(nrm, vSun) * .6 + .4, 0., 1.);
  float through = pow(clamp(-vSun.z * .5 + .5, 0., 1.), 3.) * (1. - body * .6);
  vec3 smoke = vC.rgb * (vec3(.17, .2, .26) + vec3(1.35, .72, .36) * (lit * lit * .85 + through * .9));
  if (vKind > .5) {
    float heat = clamp(n * 1.5 + .35 - age * 1.75 - r * .35, 0., 1.);
    vec3 fire = mix(vec3(1.6, .16, .02), mix(vec3(9., 2.6, .4), vec3(17., 10., 5.), smoothstep(.5, 1., heat)), smoothstep(.08, .6, heat)) * smoothstep(0., .25, heat);
    float a = d * vC.a * smoothstep(1., .5, age); gl_FragColor = vec4(smoke * .32 * a + fire * d * vC.a, a * .92); return;
  }
  float a = d * vC.a * smoothstep(1., .35, age) * smoothstep(0., .06, age);
  gl_FragColor = vec4(smoke * a, a);
}`,
      { ...shared, uNow: this.uNow },
    );
    this.ring = new SpriteRing(capacity, ['aA', 'aB', 'aC', 'aD'], material, 4);
    this.mesh = this.ring.mesh;
  }

  update(now: number): void {
    this.uNow.value = now;
  }

  clear(): void {
    this.ring.clear();
  }

  puff(p: Puff): void {
    const v = p.velocity ?? [0, 0, 0];
    this.ring.push([p.at.x, p.at.y, p.at.z, this.uNow.value], [v[0], v[1], v[2], p.life], [...p.color, p.alpha ?? 1], [p.size[0], p.size[1], Math.random(), KIND[p.kind]]);
  }
}
