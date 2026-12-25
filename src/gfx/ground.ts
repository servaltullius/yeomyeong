import {
  HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshStandardMaterial, Object3D, PerspectiveCamera, Plane, PlaneGeometry, Scene, Vector3, Vector4, WebGLRenderTarget, type WebGLRenderer,
} from 'three';
import { TRACK_SPAN, Tracks } from './tracks';
import { NOISE_GLSL, NOISE_UNIFORMS } from './noise';
import { PRESS_GLSL, PRESS_UNIFORMS } from './press';
import { SHADE_UNIFORMS } from './still';
import { STONE_UNIFORMS } from './stone';
import { READ_GLSL, SIZE, SPAN } from './stone.glsl';
import { VEIL } from './veil';
import { SUN_DIR } from './world';

/** 해의 방향을 땅에 눕힌 것(xy)과, 한 걸음마다 올라가는 높이(z). */
const SUN_FLAT = ((flat) => ({ x: SUN_DIR.x / flat, y: SUN_DIR.z / flat, z: SUN_DIR.y / flat }))(Math.hypot(SUN_DIR.x, SUN_DIR.z));

/** 얼음에 비친 그림은 이만한 폭으로 보일 만큼 흐리다. */
const SOFT = 478;

interface Item { groupOrder: number; renderOrder: number; material: { id: number }; object: Object3D; id: number }

/** 가까운 것부터 그리는 차례. three는 투영한 깊이로 줄을 세우는데, 물 높이에서 비스듬히 자른 투영에서는 그 깊이가 거꾸로 간다. */
function nearFirst(eye: PerspectiveCamera): (a: Item, b: Item) => number {
  const at = new Vector3();
  const known = new Map<Object3D, number>();
  const away = (o: Object3D): number => {
    let d = known.get(o);
    if (d === undefined) {
      const { geometry } = o as Mesh;
      if (!geometry.boundingSphere) geometry.computeBoundingSphere();
      d = -at.copy(geometry.boundingSphere!.center).applyMatrix4(o.matrixWorld).applyMatrix4(eye.matrixWorldInverse).z;
      known.set(o, d);
    }
    return d;
  };
  return (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.material.id - b.material.id || away(a.object) - away(b.object) || a.id - b.id;
}

/** 눈이 덮인 신의 광장. 팔각으로 도는 돌바닥에 황동 띠가 박혀 있고, 얼음판이 장면을 거울처럼 비춘다. */
export class Ground {
  readonly mesh: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private readonly target: WebGLRenderTarget;
  private readonly mirror = new PerspectiveCamera();
  private readonly matrix = new Matrix4();
  readonly tracks = new Tracks();
  private readonly uniforms = {
    uTracks: { value: this.tracks.texture },
    uMirror: { value: null as unknown },
    uMirrorMatrix: { value: this.matrix },
    /** 비친 그림에서 읽을 밉맵의 단. 음수면 비친 그림이 없어 하늘빛만 얹는다. */
    uMirrorLod: { value: 0 },
    uTime: { value: 0 },
    /** 갈라진 자국: xz 자리, z 반지름, w 세기. */
    uScars: { value: Array.from({ length: 12 }, () => new Vector4(0, 0, 0, 0)) },
  };
  private scar = 0;

  constructor() {
    // 물에는 걷지 않은 채로 비친다
    this.mirror.layers.enable(VEIL);
    this.target = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType, samples: 2, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter,
    });
    this.uniforms.uMirror.value = this.target.texture;
    const material = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms, NOISE_UNIFORMS, SHADE_UNIFORMS, PRESS_UNIFORMS, STONE_UNIFORMS);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec4 vMirror; uniform mat4 uMirrorMatrix;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz; vMirror = uMirrorMatrix * vec4(vW, 1.);`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <dithering_fragment>', 'gl_FragColor.rgb = pressed(gl_FragColor.rgb);')
        .replace(
          '#include <common>',
          /* glsl */ `#include <common>
varying vec3 vW; varying vec4 vMirror; uniform sampler2D uMirror, uTracks; uniform float uTime, uMirrorLod; uniform vec4 uScars[12];
${NOISE_GLSL}
${READ_GLSL}
${PRESS_GLSL}
/** 발자국의 높낮이. 아래로 눌리면 음수다. */
float trackAt(vec2 p){ return textureLod(uTracks, p / ${TRACK_SPAN.toFixed(1)}, 0.).r * 2. - 1.004; }
float gIce, gSnow, gBrass, gRough, gHeat, gGlint, gShade, gClear; vec2 gTilt;
/** 가장 가까운 띠까지의 거리와 픽셀 폭을 남긴다. */
void lay(inout vec2 near, float d, float px){ if (d < near.x) near = vec2(d, px * .7 + 1e-4); }
/** 네모까지의 거리(미터). q와 두 귀는 한 칸을 1로 재고 m은 칸의 크기다. */
float boxed(vec2 q, vec2 a, vec2 b, vec2 m){ vec2 d = max(a - q, q - b) * m; return max(d.x, d.y); }
/** 팔각 고리의 두 방향. 첫째가 고리를 따라가는 쪽, 둘째가 바깥쪽이다. 여덟 변마다 다르고 그 안에서는 변하지 않는다. */
mat2 octagon(vec2 p){ vec2 a = abs(p), s = vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.);
  if (max(a.x, a.y) > (a.x + a.y) * .70711) return a.x > a.y ? mat2(0., 1., s.x, 0.) : mat2(1., 0., 0., s.y);
  return mat2(vec2(s.y, -s.x) * .70711, s * .70711); }
const mat2 WIND = mat2(.83, .56, -.56, .83), VEER = mat2(.8, .6, -.6, .8);`,
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `
{
  vec2 p = vW.xz; vec3 eye = cameraPosition - vW; float far = length(eye); vec3 V = eye / far;
  // 이 픽셀이 땅에서 덮는 자리. 가지 안에서 읽을 때 넘기고, 가까울 때만 할 일을 고르는 데 쓴다
  vec2 gx = dFdx(p), gy = dFdy(p); float fine = min(length(gx), length(gy)), wide = max(length(gx), length(gy));
  float detail = 1. - smoothstep(.02, .09, fine);
  float mid = log2(max(fine * wide, 1e-8)) * .5;
  // 큰 배치는 한 장에 구워 둔 것을 읽고, 그 가장자리를 가까운 얼룩으로 잘게 뜯는다
  vec4 lie = stone(FIELD, p + 160., 320., gx, gy), mote = blot(WEAR, p.yx, 11., mid);
  mat2 axis = octagon(p); vec2 o = vec2(dot(p, axis[0]), dot(p, axis[1])); float r = o.y, d0 = length(p), open = 1. - smoothstep(96., 112., r);
  vec2 sunward = vec2(${SUN_FLAT.x.toFixed(4)}, ${SUN_FLAT.y.toFixed(4)}); const float rise = ${SUN_FLAT.z.toFixed(4)};
  gTilt = vec2(0.); gShade = 1.; gHeat = gIce = gClear = gBrass = gGlint = 0.; vec3 c = vec3(0.); float bare = 0., soot = 0., split = 0., high = .42, body = .5; vec2 ledge = vec2(9., 0.); // 가장 가까운 띠의 가장자리까지의 거리와, 거기 띠가 남아 있는 정도
  // 맞은 자리. 자국마다 다른 쪽으로 돌려, 같은 무늬인 줄 모르게 한다. 금이 몰리는 한가운데는 덜 달궈, 하얗게 뭉쳐 발을 지우지 않게 한다
  vec2 dent = vec2(0.); float struck = 0.;
  for (int i = 0; i < 12; i++) { vec4 s = uScars[i]; if (s.w <= 0.) continue;
    vec2 q = p - s.xy; if (dot(q, q) > s.z * s.z * 1.96) continue;
    float a = fract(s.x * 7.13 + s.y * 3.71) * 6.28318, ca = cos(a), sa = sin(a); mat2 turn = mat2(ca, -sa, sa, ca); float scale = s.z * 2.8;
    vec4 hit = textureGrad(uStone, vec3(turn * q / scale + .5, float(SCAR)), turn * gx / scale, turn * gy / scale);
    float d = length(q) / s.z, on = 1. - smoothstep(.8, 1.2, d); dent = mix(dent, slopeOf(hit, 1.6) * turn, on); struck = max(struck, on); soot = max(soot, hit.a); split = max(split, hit.z);
    bare = max(bare, 1. - smoothstep(.55, 1.05, d + (mote.w - .5) * .5)); gHeat = max(gHeat, hit.z * hit.z * s.w * (1. - smoothstep(0., .75, d)) * mix(.5, 1., smoothstep(.02, .34, d))); }
  // 눈이 쌓인 높이. 광장 밖은 모두 덮이고, 안은 바람이 쓸어 간 자리만 돌이 드러난다
  float bank = lie.z * 1.401 + lie.w * .22 + (mote.x - .5) * .1 - open * .46 - (1. - smoothstep(12., 34., d0)) * .22;
  // 다 덮인 자리의 돌은 셈하지 않는다. 얼음은 눈을 밀어내므로, 고일 만큼 낮은 데는 더 두꺼워야 덮인다
  float pool = lie.y + (lie.w - .5) * .1 + (mote.x - .5) * .025;
  if (bank < .86 || (pool > .57 && bank < 1.35) || bare > 0.) {
  // 돌바닥: 팔각 고리를 따라 놓은 큰 판석. 구워 둔 넉 장 가운데 하나를 고르고 뒤집어, 같은 장이 나란히 서도 달라 보이게 한다
  float ring = floor(r / 7.), len = 6.2 + hash11(ring * 7.3) * 2.6, along = o.x / len + .5 * mod(ring, 2.);
  vec2 sid = vec2(floor(along) + mod(floor((atan(p.y, p.x) + .3927) / .7854), 8.) * 31., ring), cell = vec2(fract(along), fract(r / 7.));
  float tone = hash21(sid + 3.); vec2 toss = hash22(sid + 11.), flip = vec2(toss.x < .5 ? -1. : 1., toss.y < .5 ? -1. : 1.);
  float kind = tone < .38 ? 0. : tone < .6 ? 1. : tone < .76 ? 2. : 3.;
  vec2 size = vec2(len, 7.) * 2., at = (vec2(mod(kind, 2.), floor(kind * .5)) + .5 + (cell - .5) * flip) * .5;
  vec2 sx = vec2(dot(gx, axis[0]), dot(gx, axis[1])) / size * flip, sy = vec2(dot(gy, axis[0]), dot(gy, axis[1])) / size * flip;
  vec4 slab = textureGrad(uStone, vec3(at, float(SLAB)), sx, sy);
  vec2 lean = slopeOf(slab, 2.) * flip; gTilt = axis[0] * lean.x + axis[1] * lean.y;
  // 낮은 해가 만드는 그늘: 해 쪽으로 한 뼘 간 데가 얼마나 솟았는지 한 번만 더 본다
  if (wide < .2) { const float reach = .16; vec2 step1 = vec2(dot(sunward, axis[0]), dot(sunward, axis[1])) * reach / size * flip;
    float up = textureLod(uStone, vec3(at + step1, float(SLAB)), mid + ${Math.log2(SIZE / SPAN.SLAB).toFixed(3)}).z - slab.z; gShade = 1. - smoothstep(.0, .03, up * .2 - reach * rise * .55) * .8 * (1. - smoothstep(.08, .2, wide)); }
  // 고리가 꺾이는 여덟 사선에도 줄눈이 있다. 없으면 판석의 금이 사선에서 뚝 잘린다
  float miter = (.5 - abs(fract((atan(p.y, p.x) + .3927) / .7854) - .5)) * .7854 * d0, cleft = (1. - smoothstep(.05, .13 + wide, miter + (mote.w - .5) * .16)) * min(1., .2 / max(wide, .001));
  slab.a = mix(slab.a, .26, cleft); slab.z = mix(slab.z, .22, cleft); gTilt *= 1. - cleft;
  body = slab.a; high = slab.z; float grit = .5;
  if (fine < .022) { vec4 g = stone(GRAIN, p, 2.4, gx, gy); float k = 1. - smoothstep(.007, .022, fine); gTilt += slopeOf(g, 1.) * k; grit = mix(.5, g.a, k); }
  c = mix(vec3(.03, .034, .042), vec3(.226, .221, .215), smoothstep(.08, .86, body)) * (.4 + .68 * fract(tone * 7.) + lie.x * .3 + (mote.w - .5) * .3 + (grit - .5) * .9);
  c *= mix(vec3(.93, .98, 1.07), vec3(1.02, 1., .97), smoothstep(.35, .65, mote.x));
  // 황동 띠: 멀리서도 빠르기와 거리를 읽게 하는 고리와 살. 가장 가까운 띠의 가장자리까지 잰 거리(안이 음수)와 그 쪽의 픽셀 폭을 모은다
  vec2 out1 = p / max(d0, .01), seam = vec2(9.); float ang = atan(p.y, p.x), eighth = abs(fract((ang + .3927) / .7854) - .5) * .7854 * d0;
  float ar = abs(dot(gx, axis[1])) + abs(dot(gy, axis[1])), al = abs(dot(gx, axis[0])) + abs(dot(gy, axis[0])), ad = abs(dot(gx, out1)) + abs(dot(gy, out1)), at1 = abs(dot(gx, vec2(-out1.y, out1.x))) + abs(dot(gy, vec2(-out1.y, out1.x)));
  if (r > 24.) {
    lay(seam, abs(r - 28.) - .6, ar); lay(seam, abs(r - 26.4) - .2, ar); lay(seam, abs(r - 56.) - .5, ar); lay(seam, abs(r - 83.4) - .16, ar); lay(seam, abs(r - 87.8) - .16, ar); lay(seam, abs(r - 105.) - .7, ar);
    lay(seam, max(eighth - .32, max(28. - r, r - 105.)), at1);
    // 83에서 88까지는 꺾임무늬 띠
    float band = (r - 83.9) / 3.4;
    if (band > 0. && band < 1.) { float u = o.x / 4.6, hook = floor(u); vec2 q = vec2(fract(u), mod(hook, 2.) > .5 ? 1. - band : band), m = vec2(4.6, 3.4); float ak = max(ar, al);
      lay(seam, boxed(q, vec2(.04, .06), vec2(.16, 1.), m), ak); lay(seam, boxed(q, vec2(.06, .86), vec2(.86, .98), m), ak); lay(seam, boxed(q, vec2(.74, .24), vec2(.86, 1.), m), ak);
      lay(seam, boxed(q, vec2(.42, .22), vec2(.86, .34), m), ak); lay(seam, boxed(q, vec2(.39, .22), vec2(.51, .66), m), ak); }
  } else {
    // 가운데 원판: 톱니와 눈금
    lay(seam, max(d0 - 17.6 - .9 * smoothstep(-.25, .25, sin(ang * 48.)), 15.65 - d0), max(ad, at1)); lay(seam, abs(d0 - 12.4) - .5, ad);
    lay(seam, max(abs(d0 - 14.2) - .5, (abs(fract(ang * 11.45916) - .775) - .225) * 1.239), max(ad, at1));
    lay(seam, max(abs(fract(ang * 1.2732395) - .5) * .7854 * d0 - .3, max(5.4 - d0, d0 - 12.4)), at1); lay(seam, max(d0 - 4.95, .12 - abs(d0 - 3.6)), ad);
  }
  float brass = 1. - smoothstep(-seam.y, seam.y, seam.x), gone = smoothstep(.72, .78, mote.w * .8 + lie.w * .2) * detail;
  // 띠의 둘레는 돌과의 틈이라 검고, 군데군데 떨어져 나가 홈만 남았다. 안쪽 턱은 발에 닳아 밝다
  float thin = .05 / (.05 + seam.y), rim = (1. - smoothstep(.02, .07 + seam.y, abs(seam.x))) * mix(.85, 1., thin) * (1. - smoothstep(.35, 1.4, seam.y)), polish = (1. - smoothstep(.03, .08 + seam.y, abs(seam.x + .1))) * thin;
  c *= 1. - rim * .8; c *= 1. - brass * gone * .55; brass *= 1. - gone; ledge = vec2(seam.x, (1. - gone) * (1. - smoothstep(.012, .04, seam.y)));
  float tarnish = smoothstep(.3, .62, lie.w * .45 + lie.x * .5 + mote.x * .15);
  vec3 metal = mix(vec3(.62, .4, .17), vec3(.07, .17, .135), tarnish * .5) * (.6 + .45 * mote.w + (grit - .5) * .7 + polish * .5) * 1.12 * (1. - rim * .6);
  gTilt = mix(gTilt, dent + gTilt * .5, struck);
  c *= (1. - soot * .74) * (1. - split * .8); brass *= 1. - split; metal *= 1. - soot * .6;
  gBrass = brass * (1. - tarnish * .34) * (1. - rim * .5); c = mix(c, metal, brass); gTilt *= 1. - brass; gTilt += brass * (vec2(mote.w, mote.x) - .5) * .05; gShade = mix(gShade, 1., brass);
  gRough = mix(.9 - body * .16, mix(.34, .7, tarnish) + soot * .2 - polish * .08, brass);
  // 얼음: 낮은 자리에 고여 언 물. 겉에는 성에, 한 뼘 아래에 흰 금, 더 깊은 데에 기포가 떠 있다
  float low = pool - (high - .4) * .05; gIce = smoothstep(.605, .613, low) * (1. - bare);
  if (gIce > .004) {
    // 물속으로 꺾여 들어간 눈길. 모로 보아도 45도쯤에서 멎으므로 속이 미끄러지지 않는다
    vec2 dive = -V.xz / (V.y + .9) * 1.05;
    vec4 skin = stone(ICE, p, 12., gx, gy), deep = stone(ICE, VEER * (p + dive * .16), 23., VEER * gx, VEER * gy), pit = stone(ICE, p.yx + dive.yx * .5 + 5., 12., gx.yx, gy.yx);
    // 가장자리는 얕고 성에가 끼어 희고, 가운데로 갈수록 깊고 맑다
    float shore = 1. - smoothstep(.605, .66, low), frost = smoothstep(.5, .8, skin.w * .3 + mote.w * .45 + shore * .34) * .8, milk = deep.z;
    vec3 ice = mix(vec3(.007, .02, .029), vec3(.045, .1, .12), milk * milk * 1.6 + shore * .2) + vec3(.17, .23, .25) * pit.y * .45 + vec3(.3, .36, .38) * max(skin.x * .55, deep.x * .5);
    // 얼음 밑의 포석이 비친다
    ice += c * vec3(.12, .2, .22) * (1. - milk);
    ice = mix(ice, vec3(.42, .49, .58), frost * .5); c = mix(c, ice, gIce); gBrass *= 1. - gIce; gRough = mix(gRough, .06 + skin.x * .3 + frost * .5, gIce);
    gClear = gIce * (1. - frost * .72) * (1. - skin.x * .5); gShade = mix(gShade, 1., gIce); gTilt *= 1. - gIce; gTilt += gIce * vec2(mote.x - .5, mote.w - .5) * .02;
  }
  }
  // 눈은 돌의 낮은 데부터 메운다
  float fill = bank - gIce * .5 - (high - .42) * mix(.1, .26, detail);
  gSnow = smoothstep(.57, .68, fill) * (1. - bare * .96);
  float dust = smoothstep(.3, .62, fill + (mote.w - .5) * .22 - (body - .5) * .3) * .42 * (1. - bare); // 돌 위에 얇게 깔린 가루눈
  float cover = max(gSnow, dust);
  if (cover > .004) {
    float trod = smoothstep(.45, .62, blot(WEAR, VEER * p, 47., mid).z + open * .04) * (.2 + .8 * open), hard = .5; vec2 tilt = vec2(0.);
    vec2 w = WIND * p, wx = WIND * gx, wy = WIND * gy; float lift = 0.;
    if (trod < .995) {
      // 바람 결. 같은 장을 다른 크기와 조금 틀어진 방향으로 한 번 더 겹쳐 되풀이를 지운다
      vec4 a = stone(DRIFT, w, 16., wx, wy); vec2 w2 = mat2(.966, .259, -.259, .966) * w; vec4 b = stone(DRIFT, w2 + 7., 43., mat2(.966, .259, -.259, .966) * wx, mat2(.966, .259, -.259, .966) * wy);
      float keep = smoothstep(.3, .6, mote.x * .4 + lie.w * .6);
      tilt = slopeOf(a, .8) * mix(.35, 1., keep) + slopeOf(b, .8) * mat2(.966, .259, -.259, .966) * .8; hard = mix(b.a, a.a, .6); lift = a.z;
      if (wide < .3) { const float reach = .3; float up = blot(DRIFT, w + WIND * sunward * reach, 16., mid).z - a.z; float k = 1. - smoothstep(.12, .3, wide);
        gShade = mix(gShade, 1. - smoothstep(.0, .05, up * .28 - reach * rise * .5) * .8 * k, gSnow); }
      tilt = tilt * WIND;
    }
    if (trod > .005) { vec4 a = stone(PACK, VEER * p, 8., VEER * gx, VEER * gy); tilt = mix(tilt, slopeOf(a, .8) * VEER * .8, trod); hard = mix(hard, a.a * .8 + .28, trod); lift = mix(lift, a.z, trod); }
    // 눈더미의 가장자리는 둥글게 내려앉는다
    vec3 white = mix(vec3(.83, .865, .93), vec3(.55, .64, .79), smoothstep(.3, .85, hard)) * (.9 + .2 * lift); white = mix(white, white * vec3(.75, .74, .74), soot * .8);
    c = mix(c, white, cover); gBrass *= 1. - cover; gRough = mix(gRough, mix(.96, .5, smoothstep(.45, .95, hard)), cover);
    gIce *= 1. - cover; gClear *= 1. - cover; gTilt = mix(gTilt, tilt, gSnow); gTilt *= 1. - (cover - gSnow) * .8;
    if (far < 90.) gGlint = glint(p, gx, gy, V) * gSnow * (1. - trod * .6) * (1. - smoothstep(30., 90., far));
  }
  // 황동 띠는 돌에서 솟은 턱이다. 가장자리에서 바깥으로 눕는다
  vec2 lip = vec2(dFdx(ledge.x) * gy.y - dFdy(ledge.x) * gx.y, dFdy(ledge.x) * gx.x - dFdx(ledge.x) * gy.x) * sign(gx.x * gy.y - gx.y * gy.x);
  float bend = (1. - smoothstep(.0, .07, abs(ledge.x))) * ledge.y * (1. - cover) * detail; if (bend > 0.) gTilt -= lip / max(length(lip), 1e-6) * bend * .6;
  // 발자국: 눌린 눈은 다져져 어둡고 푸르며, 둘레로 밀려난 눈은 둑이 된다
  float track = trackAt(p), close = (1. - smoothstep(70., 100., far)) * cover;
  if (close > 0. && abs(track) > .01) {
    vec2 s = vec2(trackAt(p + vec2(.2, 0.)) - trackAt(p - vec2(.2, 0.)), trackAt(p + vec2(0., .2)) - trackAt(p - vec2(0., .2)));
    gTilt += s * .9 * close; float deep = clamp(-track * 1.2, 0., 1.) * close;
    c *= mix(vec3(1.), vec3(.5, .56, .68), deep); gRough = mix(gRough, .78, deep);
  }
  diffuseColor.rgb = c;
}`,
        )
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(gRough, .05, 1.);`)
        .replace('#include <metalnessmap_fragment>', `float metalnessFactor = gBrass * .92;`)
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(normalize(vec3(-gTilt.x, 1., -gTilt.y)), 0.)).xyz);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(5., 1.25, .22) * gHeat * gHeat * 3.;`,
        )
        .replace(
          '#include <lights_fragment_end>',
          // 결의 그늘은 해에만 걸리고, 눈가루는 해가 드는 데서만 반짝인다
          `#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= gBrass; reflectedLight.directDiffuse *= gShade; reflectedLight.directSpecular = reflectedLight.directSpecular * gShade + reflectedLight.directDiffuse * gGlint * 11.;`,
        )
        .replace(
          '#include <opaque_fragment>',
          /* glsl */ `
{
  if (max(gClear, gBrass) > .002) {
  vec3 V = normalize(cameraPosition - vW);
  vec2 uv = vMirror.xy / vMirror.w + gTilt * vec2(.55, .9);
  // 얼음의 잔결은 비친 빛을 세로로 늘인다. 밝은 등이 얼룩이 아니라 줄기로 보인다
  vec3 refl = vec3(0.); float sum = 0.;
  if (uMirrorLod >= 0.) {
  float reach = .03, jit = hash21(gl_FragCoord.xy) - .5;
  for (int i = -3; i <= 3; i++) {
    float k = (float(i) + jit) / 3.; float w = exp(-k * k * 2.2);
    refl += min(textureLod(uMirror, uv + vec2(0., k * reach), uMirrorLod).rgb, 9.) * w; sum += w;
  }
  refl /= sum;
  } else refl = fogTint(vec3(-V.x + gTilt.x, V.y, -V.z + gTilt.y));
  float f = .025 + .975 * pow(1. - clamp(V.y, 0., 1.), 4.5);
  outgoingLight = mix(outgoingLight, refl, (f * .8 + .1) * gClear);
  // 황동 띠는 비친 빛을 제 색으로 물들여 되쏜다
  outgoingLight = mix(outgoingLight, refl * vec3(1.05, .74, .38), gBrass * (.42 + f * .4));
  }
}
#include <opaque_fragment>`,
        );
    };
    this.mesh = new Mesh(new PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), material);
    this.mesh.receiveShadow = true;
  }

  /** 비친 그림의 폭을 바꾼다. 0이면 비추지 않는다. */
  set mirrored(wide: number) {
    // 어느 크기에서나 같은 만큼 흐려 보이게 읽는다
    this.uniforms.uMirrorLod.value = wide > 0 ? Math.max(0, Math.log2(wide / SOFT)) : -1;
    if (wide > 0) this.target.setSize(wide, Math.round(wide * 0.5625));
    else this.target.dispose();
  }

  /** 바닥이 갈라진다. */
  crack(x: number, z: number, radius: number): void {
    this.uniforms.uScars.value[this.scar]!.set(x, z, radius, 1);
    this.scar = (this.scar + 1) % this.uniforms.uScars.value.length;
  }

  clearScars(): void {
    for (const s of this.uniforms.uScars.value) s.set(0, 0, 0, 0);
  }

  update(dt: number, time: number): void {
    this.uniforms.uTime.value = time;
    for (const s of this.uniforms.uScars.value) if (s.w > 0) s.w = Math.max(0.0001, s.w - dt * 0.45);
  }

  /** 얼음과 황동 띠에 비친 모습을 그린다. */
  reflect(renderer: WebGLRenderer, scenes: readonly Scene[], camera: PerspectiveCamera): void {
    const eye = camera.getWorldPosition(new Vector3());
    if (eye.y < 0.02 || this.uniforms.uMirrorLod.value < 0) return;
    const m = this.mirror;
    const look = camera.getWorldDirection(new Vector3());
    const up = new Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    m.position.set(eye.x, -eye.y, eye.z);
    m.up.set(-up.x, up.y, -up.z);
    m.lookAt(eye.x + look.x, -(eye.y + look.y), eye.z + look.z);
    m.near = camera.near;
    m.far = camera.far;
    m.updateMatrixWorld();
    m.projectionMatrix.copy(camera.projectionMatrix);
    this.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    this.matrix.multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    // 물 아래는 자른다
    const plane = new Plane(new Vector3(0, 1, 0), 0.02).applyMatrix4(m.matrixWorldInverse);
    const clip = new Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = m.projectionMatrix.elements;
    const q = new Vector4((Math.sign(clip.x) + e[8]!) / e[0]!, (Math.sign(clip.y) + e[9]!) / e[5]!, -1, (1 + e[10]!) / e[14]!);
    clip.multiplyScalar(2 / clip.dot(q));
    e[2] = clip.x;
    e[6] = clip.y;
    e[10] = clip.z + 1;
    e[14] = clip.w;
    this.mesh.visible = false;
    const auto = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.target);
    renderer.autoClear = true;
    renderer.setOpaqueSort(nearFirst(m));
    scenes.forEach((scene, i) => {
      renderer.autoClear = i === 0;
      renderer.render(scene, m);
    });
    // three의 차례로 되돌린다. 형 선언에는 null이 빠져 있다
    renderer.setOpaqueSort(null as never);
    renderer.autoClear = true;
    renderer.shadowMap.autoUpdate = auto;
    this.mesh.visible = true;
  }
}
