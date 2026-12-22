import { BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Object3D, Vector3, type PerspectiveCamera } from 'three';
import { rng } from '../core/math';
import { NOISE_GLSL, SKY_GLSL } from '../gfx/world';
import { fxMaterial, SOFT_GLSL, type DepthUniforms } from './shared';

const MOTES = 1300;
const BANKS = 44;
/** 이보다 빠르면 장면이 바뀐 것이다. 줄기로 늘이지 않는다. */
const CUT_SPEED = 220;

function quads(count: number, name: string, fill: (i: number) => readonly [number, number, number, number], extra?: { name: string; fill: (i: number) => readonly [number, number, number, number] }): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const a of [{ name, fill }, ...(extra ? [extra] : [])]) {
    const data = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) data.set(a.fill(i), i * 4);
    g.setAttribute(a.name, new InstancedBufferAttribute(data, 4));
  }
  g.instanceCount = count;
  return g;
}

/**
 * 공기. 카메라 둘레를 떠다니는 먼지와 재와 불티, 시설 사이에 낮게 깔린 안개 층.
 * 먼지는 카메라가 움직이면 반대로 늘어져서, 빠르게 움직일 때 속도가 눈에 보인다.
 */
export class Air {
  readonly group = new Object3D();
  private readonly uNow = { value: 0 };
  private readonly uDrag = { value: new Vector3() };
  private readonly last = new Vector3();
  private warm = false;

  constructor(shared: DepthUniforms) {
    const rnd = rng(77);
    const motes = new Mesh(
      quads(MOTES, 'aSeed', () => [rnd(), rnd(), rnd(), rnd()]),
      fxMaterial(
        /* glsl */ `
attribute vec4 aSeed; uniform float uNow; uniform vec3 uDrag; uniform vec2 uResolution;
varying vec2 vP; varying vec4 vC; varying float vZ;
${SKY_GLSL}
const vec3 BOX = vec3(96., 44., 96.);
void main(){
  float kind = fract(aSeed.w * 7.31);
  vec3 wind = vec3(3.4, .25, -1.6) * (.5 + aSeed.w);
  vec3 ahead = -vec3(viewMatrix[0][2], 0., viewMatrix[2][2]) * 30.;
  vec3 mid = vec3(cameraPosition.x, 20., cameraPosition.z) + ahead;
  vec3 p = aSeed.xyz * BOX + wind * uNow;
  p += vec3(sin(uNow * .7 + aSeed.w * 40.), sin(uNow * .9 + aSeed.x * 50.) * .6, cos(uNow * .6 + aSeed.y * 40.)) * 1.3;
  p = mid + mod(p - mid + BOX * .5, BOX) - BOX * .5;
  vec3 tail = p + uDrag - wind * .02;
  vec4 a = projectionMatrix * viewMatrix * vec4(p, 1.), b = projectionMatrix * viewMatrix * vec4(tail, 1.);
  if (a.w < 1.5 || b.w < 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float asp = uResolution.x / uResolution.y;
  vec2 d = (b.xy / b.w - a.xy / a.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  float ember = step(.93, kind), flake = step(.78, kind) * (1. - ember);
  float size = mix(.022, .05, aSeed.w) + flake * .045 + ember * .012;
  float px = 1.2 / uResolution.y, w = size * projectionMatrix[1][1] / a.w, seen = min(w / px, 1.); w = max(w, px);
  vec4 c = position.y > 0. ? b : a; vec2 o = vec2(-d.y, d.x) * position.x * w + d * position.y * w; c.xy += o / vec2(asp, 1.) * c.w;
  vec3 dir = normalize(p - cameraPosition);
  float glint = .5 + .5 * sin(uNow * (2. + aSeed.x * 5.) + aSeed.y * 40.);
  vec3 dust = fogTint(dir) * (1.1 + glint * .9) + vec3(1.5, .7, .3) * pow(max(dot(dir, SUN_DIR), 0.), 10.);
  float fade = seen * smoothstep(4., 18., a.w) * smoothstep(75., 45., a.w) * smoothstep(.1, 1.5, p.y) / (1. + len * 26.);
  vec3 hot = vec3(9., 2.6, .5) * (.35 + .65 * glint);
  vC = flake > .5 ? vec4(fogTint(dir) * .25 * fade, fade * .75) : vec4((ember > .5 ? hot : dust * .8) * fade, 0.);
  vP = position.xy; vZ = c.w; gl_Position = c;
}`,
        /* glsl */ `
varying vec2 vP; varying vec4 vC; varying float vZ; ${SOFT_GLSL}
void main(){ float x = 1. - abs(vP.x), y = 1. - vP.y * vP.y; float k = x * x * y * y * 1.5 * softFade(vZ, .6); gl_FragColor = vC * k; }`,
        { ...shared, uNow: this.uNow, uDrag: this.uDrag },
      ),
    );
    const banks = new Mesh(
      quads(
        BANKS, 'aAt',
        (i) => {
          const a = (i / BANKS) * Math.PI * 2 + rnd() * 0.4;
          const r = 74 + rnd() ** 1.4 * 330;
          return [Math.sin(a) * r, 3 + rnd() * 9 + r * 0.03, Math.cos(a) * r, rnd()];
        },
        { name: 'aSize', fill: () => [38 + rnd() * 62, 8 + rnd() * 15, 0.16 + rnd() * 0.2, rnd() < 0.5 ? -1 : 1] },
      ),
      fxMaterial(
        /* glsl */ `
attribute vec4 aAt, aSize; uniform float uNow;
varying vec2 vP; varying float vZ, vSeed, vA; varying vec3 vWorld;
void main(){
  float r = length(aAt.xz), turn = uNow * .0035 * aSize.w * 120. / r;
  vec3 at = vec3(aAt.x * cos(turn) - aAt.z * sin(turn), aAt.y, aAt.x * sin(turn) + aAt.z * cos(turn));
  float s = 1. + r * .0035;
  vec4 v = viewMatrix * vec4(at, 1.); v.xy += position.xy * aSize.xy * s;
  vP = position.xy; vZ = -v.z; vSeed = aAt.w; vA = aSize.z; vWorld = at; gl_Position = projectionMatrix * v;
}`,
        /* glsl */ `
varying vec2 vP; varying float vZ, vSeed, vA; varying vec3 vWorld; uniform float uNow; ${SOFT_GLSL} ${NOISE_GLSL} ${SKY_GLSL}
void main(){
  float r = length(vP); if (r > 1.) discard;
  vec2 q = vP * vec2(2.6, 1.1) + vSeed * 57. + vec2(uNow * .03, 0.);
  float n = vnoise(q) * .55 + vnoise(q * 2.3 + 3.1) * .3 + vnoise(q * 5.1 + 9.) * .15;
  float a = smoothstep(1., .1, r + (n - .5) * .7) * (.35 + n) * vA * softFade(vZ, 26.) * smoothstep(20., 60., vZ);
  gl_FragColor = vec4(fogTint(normalize(vWorld - cameraPosition)) * 1.12 * a, a);
}`,
        { ...shared, uNow: this.uNow },
      ),
    );
    banks.renderOrder = 1;
    motes.renderOrder = 5;
    for (const m of [banks, motes]) {
      m.frustumCulled = false;
      this.group.add(m);
    }
  }

  /** real은 실제로 흐른 시간, flow는 이펙트가 흐른 시간. */
  update(real: number, flow: number, camera: PerspectiveCamera): void {
    this.uNow.value += flow;
    const moved = camera.position.clone().sub(this.last);
    this.last.copy(camera.position);
    const speed = real > 0 ? moved.length() / real : 0;
    // 1/40초 동안 움직인 만큼 늘어진다
    if (this.warm && speed > 0.01 && speed < CUT_SPEED) this.uDrag.value.lerp(moved.multiplyScalar(1 / (real * 40)), 0.5);
    else this.uDrag.value.set(0, 0, 0);
    this.warm = true;
  }
}
