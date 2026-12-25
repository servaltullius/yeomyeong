import { BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Object3D, Vector3, type PerspectiveCamera } from 'three';
import { rng } from '../core/math';
import { NOISE_GLSL } from '../gfx/noise';
import { VEIL } from '../gfx/veil';
import { SKY_GLSL } from '../gfx/world';
import { fxMaterial, SOFT_GLSL, WHITE_GLSL, type DepthUniforms } from './shared';

/** 흩날리는 눈의 수. 싸움을 가리지 않을 만큼만 둔다. */
const FLAKES = 1100;
/** 바닥을 훑고 지나가는 눈바람의 가닥 수. */
const DRIFTS = 46;
/** 먼 곳에 낮게 깔린 눈보라의 수. */
const BANKS = 40;
/** 바람. 산마루를 넘어와 비스듬히 내리꽂는다(초당 미터). */
const WIND = new Vector3(8.4, -2.3, -4.6);
/** 이보다 빠르면 장면이 바뀐 것이다. 줄기로 늘이지 않는다. */
const CUT_SPEED = 220;

type Four = readonly [number, number, number, number];

function quads(count: number, ...fills: readonly { name: string; fill: (i: number) => Four }[]): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const a of fills) {
    const data = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) data.set(a.fill(i), i * 4);
    g.setAttribute(a.name, new InstancedBufferAttribute(data, 4));
  }
  g.instanceCount = count;
  return g;
}

/**
 * 산꼭대기의 공기. 바람에 비스듬히 흐르는 가는 눈발, 바닥을 훑는 눈바람, 멀리 낮게 깔린 눈보라.
 * 눈발은 카메라가 움직이면 반대로 늘어져서, 빠르게 움직일 때 속도가 눈에 보인다.
 */
export class Air {
  readonly group = new Object3D();
  private readonly uNow = { value: 0 };
  private readonly uDrag = { value: new Vector3() };
  private readonly last = new Vector3();
  private warm = false;

  constructor(shared: DepthUniforms) {
    const rnd = rng(77);
    const seed = (): Four => [rnd(), rnd(), rnd(), rnd()];
    const uniforms = { ...shared, uNow: this.uNow, uDrag: this.uDrag, uWind: { value: WIND } };
    const flakes = new Mesh(
      quads(FLAKES, { name: 'aSeed', fill: seed }),
      fxMaterial(
        /* glsl */ `
attribute vec4 aSeed; uniform float uNow; uniform vec3 uDrag, uWind; uniform vec2 uResolution;
varying vec2 vP; varying vec4 vC; varying float vZ;
${SKY_GLSL} ${WHITE_GLSL}
const vec3 BOX = vec3(96., 44., 96.);
void main(){
  // 바람은 숨을 쉬듯 세졌다 잦아든다. 자리를 적분해 둔 꼴이라 눈발이 뒤로 가지 않는다
  vec3 wind = uWind * (.72 + .5 * aSeed.w);
  float gust = uNow + sin(uNow * .43) * .9 + sin(uNow * 1.1 + 2.) * .25;
  vec3 ahead = -vec3(viewMatrix[0][2], 0., viewMatrix[2][2]) * 30.;
  vec3 mid = vec3(cameraPosition.x, max(cameraPosition.y + 8., 20.), cameraPosition.z) + ahead;
  vec3 p = aSeed.xyz * BOX + wind * gust;
  p += vec3(sin(uNow * 1.3 + aSeed.w * 40.), sin(uNow * 1.7 + aSeed.x * 50.) * .7, cos(uNow * 1.1 + aSeed.y * 40.)) * .7;
  p = mid + mod(p - mid + BOX * .5, BOX) - BOX * .5;
  vec3 tail = p + uDrag - wind * .03;
  vec4 a = projectionMatrix * viewMatrix * vec4(p, 1.), b = projectionMatrix * viewMatrix * vec4(tail, 1.);
  if (a.w < 1.5 || b.w < 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float asp = uResolution.x / uResolution.y;
  vec2 d = (b.xy / b.w - a.xy / a.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  float size = mix(.014, .034, aSeed.w * aSeed.w) + step(.94, aSeed.y) * .022;
  float px = 1.1 / uResolution.y, w = size * projectionMatrix[1][1] / a.w, seen = min(w / px, 1.); w = max(w, px);
  vec4 c = position.y > 0. ? b : a; vec2 o = vec2(-d.y, d.x) * position.x * w + d * position.y * w; c.xy += o / vec2(asp, 1.) * c.w;
  vec3 dir = normalize(p - cameraPosition);
  // 해를 마주 보는 쪽의 눈발은 빛을 머금어 금빛으로 반짝인다
  float toward = max(dot(dir, SUN_DIR), 0.), glint = pow(.5 + .5 * sin(uNow * (3. + aSeed.x * 7.) + aSeed.y * 40.), 3.);
  vec3 gold = vec3(3.8, 2.05, .8) * (pow(toward, 6.) * (.5 + 2.6 * glint) + pow(toward, 2.) * .3 * glint);
  float fade = seen * smoothstep(4., 16., a.w) * (1. - smoothstep(40., 72., a.w)) * smoothstep(.05, .8, p.y) / (1. + len * 16.);
  float cover = fade * .8;
  vC = vec4((whiteLit(.3) * 1.15 + fogTint(dir) * .25 + gold) * cover, cover * .85);
  vP = position.xy; vZ = c.w; gl_Position = c;
}`,
        /* glsl */ `
varying vec2 vP; varying vec4 vC; varying float vZ; ${SOFT_GLSL}
void main(){ float x = max(1. - abs(vP.x), 0.), y = max(1. - vP.y * vP.y, 0.); float k = min(x * y * y * 1.5, 1.) * softFade(vZ, .6); gl_FragColor = vC * k; }`,
        uniforms,
      ),
    );
    const drifts = new Mesh(
      quads(DRIFTS, { name: 'aSeed', fill: seed }, { name: 'aSize', fill: () => [10 + rnd() * 16, 1.8 + rnd() * 3.4, 0.75 + rnd() * 0.6, rnd()] }),
      fxMaterial(
        /* glsl */ `
attribute vec4 aSeed, aSize; uniform float uNow; uniform vec3 uWind;
varying vec2 vP; varying vec4 vI; varying float vZ; varying vec3 vWorld;
const vec2 AREA = vec2(150., 150.);
void main(){
  // 땅에 바짝 붙어 바람을 따라 길게 뻗은 가닥. 카메라 앞쪽의 너른 네모 안을 되돌아 흐른다
  vec2 way = normalize(uWind.xz), across = vec2(-way.y, way.x), ahead = -vec2(viewMatrix[0][2], viewMatrix[2][2]) * 48.;
  vec2 mid = cameraPosition.xz + ahead, p = aSeed.xy * AREA + way * uNow * 13. * aSize.z;
  vec2 rel = mod(p - mid + AREA * .5, AREA) - AREA * .5;
  float along = position.x * aSize.x, snake = sin(along * .22 + aSeed.z * 40. + uNow * 1.1) * 1.1;
  vec2 at = mid + rel + way * along + across * (position.y * aSize.y + snake);
  float edge = max(abs(rel.x), abs(rel.y)) / (AREA.x * .5);
  // 가닥마다 일었다 가라앉는다
  float breath = smoothstep(.15, .8, .5 + .5 * sin(uNow * (.5 + aSeed.w * .5) + aSeed.z * 30.));
  vP = position.xy; vI = vec4(along, aSeed.w * 91., breath * (1. - smoothstep(.72, 1., edge)), aSize.z);
  vWorld = vec3(at.x, .16 + aSeed.w * .5, at.y); vec4 v = viewMatrix * vec4(vWorld, 1.); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
        /* glsl */ `
varying vec2 vP; varying vec4 vI; varying float vZ; varying vec3 vWorld; uniform float uNow; ${SOFT_GLSL} ${NOISE_GLSL} ${SKY_GLSL} ${WHITE_GLSL}
void main(){
  float x = vI.x - uNow * 7. * vI.w, y = vP.y;
  float warp = vnoise(vec2(x * .16, y * 1.3) + vI.y) - .5;
  float thread = vnoise(vec2(x * .2, y * 2.4 + warp * 3.) + vI.y) * .55 + vnoise(vec2(x * .55, y * 6. + warp * 6.) + vI.y * 2.) * .3 + vnoise(vec2(x * 1.5, y * 15. + warp * 9.) + vI.y * 3.) * .15;
  float k = smoothstep(.36, .82, thread) * (1. - smoothstep(.25, 1., abs(y))) * (1. - smoothstep(.35, 1., abs(vP.x)));
  float a = k * vI.z * .5 * softFade(vZ, .8) * smoothstep(8., 20., vZ);
  float toward = max(dot(normalize(vWorld - cameraPosition), SUN_DIR), 0.);
  gl_FragColor = vec4((whiteLit(.5) + vec3(1.2, .68, .28) * pow(toward, 4.)) * a, a);
}`,
        uniforms,
      ),
    );
    const banks = new Mesh(
      quads(
        BANKS,
        {
          name: 'aAt',
          fill: (i) => {
            const a = (i / BANKS) * Math.PI * 2 + rnd() * 0.4;
            const r = 78 + rnd() ** 1.4 * 330;
            return [Math.sin(a) * r, 2 + rnd() * 6 + r * 0.02, Math.cos(a) * r, rnd()];
          },
        },
        { name: 'aSize', fill: () => [44 + rnd() * 66, 7 + rnd() * 11, 0.16 + rnd() * 0.2, rnd()] },
      ),
      fxMaterial(
        /* glsl */ `
attribute vec4 aAt, aSize; uniform float uNow;
varying vec2 vP; varying vec4 vI; varying float vZ; varying vec3 vWorld;
void main(){
  float r = length(aAt.xz), turn = uNow * .42 / r;
  vec3 at = vec3(aAt.x * cos(turn) - aAt.z * sin(turn), aAt.y, aAt.x * sin(turn) + aAt.z * cos(turn));
  float s = 1. + r * .0035;
  vec4 v = viewMatrix * vec4(at, 1.); v.xy += position.xy * aSize.xy * s;
  // 화면에서 바람이 부는 쪽으로 결이 흐른다
  float lean = (viewMatrix * vec4(1., 0., -.55, 0.)).x;
  vP = position.xy; vZ = -v.z; vI = vec4(aAt.w, aSize.z, lean, aSize.w); vWorld = at; gl_Position = projectionMatrix * v;
}`,
        /* glsl */ `
varying vec2 vP; varying vec4 vI; varying float vZ; varying vec3 vWorld; uniform float uNow; ${SOFT_GLSL} ${NOISE_GLSL} ${SKY_GLSL}
void main(){
  float r = length(vP); if (r > 1.) discard;
  vec2 q = vP * vec2(2.2, 1.6) + vI.x * 57. - vec2(uNow * .16 * vI.z, 0.);
  float n = vnoise(q) * .5 + vnoise(q * vec2(2., 3.6) + 3.1) * .32 + vnoise(q * vec2(4.6, 9.) + 9.) * .18;
  float a = (1. - smoothstep(.1, 1., r + (n - .5) * .8)) * (.25 + n) * vI.y * softFade(vZ, 26.) * smoothstep(20., 60., vZ);
  gl_FragColor = vec4((fogTint(normalize(vWorld - cameraPosition)) * 1.02 + vec3(.05, .07, .1)) * a, a);
}`,
        uniforms,
      ),
    );
    banks.renderOrder = 1;
    drifts.renderOrder = 2;
    flakes.renderOrder = 5;
    for (const m of [banks, drifts]) m.layers.set(VEIL);
    for (const m of [banks, drifts, flakes]) {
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
