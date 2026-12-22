import { MeshPhysicalMaterial, Vector4, type Texture } from 'three';
import { DECALS, decalTexture } from './decals';
import { NOISE_GLSL } from './world';

export interface ArmorUniforms {
  uTime: { value: number };
  /** 눈, 분사구, 날의 밝기 배율. */
  uGlow: { value: number };
  /** 맞은 순간의 달아오름. */
  uHit: { value: number };
  /** 젖은 정도. */
  uWet: { value: number };
  uWear: { value: number };
  /** 베인 자리: xyz 가운데, w 길이의 절반. */
  uCutAt: { value: Vector4[] };
  /** 벤 면의 법선 xyz, w 남은 열기(0이면 없음). */
  uCutPlane: { value: Vector4[] };
  /** 정비 표식 도안. */
  uDecals: { value: Texture };
  /** 가리면 안 되는 곳 xyz와 그 앞을 걷어 낸 정도 w. 음수면 걷지 않는다. 시설에만 쓴다. */
  uSight: { value: Vector4 };
}

export interface ArmorOptions {
  /** 붙일 표식의 갈래. 시설이면 판과 글자가 크고, 빗물 자국이 길게 흐른다. */
  marks: keyof typeof DECALS.sets;
  wear?: number;
  clearcoat?: number;
  wet?: number;
}

export const MAX_CUTS = 8;

/** 카메라와 여명 사이를 막아선 것을 걷어 낸다. 기둥처럼 가는 것은 늘 몸 앞에서만, 벽은 막힌 만큼 넓게 걷는다. 가장자리는 점으로 흩어진다. */
const VEIL = /* glsl */ `if (uSight.w >= 0.) {
  vec3 ray = uSight.xyz - cameraPosition, away = vWorldP - cameraPosition;
  float far = length(ray), along = dot(away, ray / far);
  if (along < far - 2.5) {
    float wide = length(away - ray / far * along) / max(along, .01);
    float open = max(uSight.w * (1. - smoothstep(.62, .9, wide)), 1. - smoothstep(.09, .19, wide)) * (1. - smoothstep(far - 4.5, far - 2.5, along));
    if (open > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;
  }
}`;

/** 도장한 장갑. 패널 선, 볼트, 표식, 도장 벗겨짐, 흘러내린 때를 조각의 면 좌표로 그린다. */
export function armorMaterial(opts: ArmorOptions): { material: MeshPhysicalMaterial; uniforms: ArmorUniforms } {
  const uniforms: ArmorUniforms = {
    uTime: { value: 0 },
    uGlow: { value: 1 },
    uHit: { value: 0 },
    uWet: { value: opts.wet ?? 0.6 },
    uWear: { value: opts.wear ?? 0.5 },
    uCutAt: { value: Array.from({ length: MAX_CUTS }, () => new Vector4(0, 0, 0, 0)) },
    uCutPlane: { value: Array.from({ length: MAX_CUTS }, () => new Vector4(0, 0, 0, 0)) },
    uDecals: { value: decalTexture() },
    uSight: { value: new Vector4(0, 0, 0, -1) },
  };
  const site = opts.marks === 'site';
  const [first, count] = DECALS.sets[opts.marks];
  const material = new MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 1,
    roughness: 1,
    clearcoat: opts.clearcoat ?? 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1,
  });
  material.customProgramCacheKey = () => `armor-${opts.marks}`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
attribute vec4 aSurf; attribute vec3 aFace; attribute float aSeed;
varying vec4 vSurf; varying vec3 vFace; flat varying float vSeed; varying vec3 vLocal; varying vec3 vWorldP; varying vec3 vWorldN;`,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
vSurf = aSurf; vFace = aFace; vSeed = aSeed; vLocal = position;
vec4 inWorld = vec4(position, 1.); vec3 outward = normal;
#ifdef USE_INSTANCING
  // 피스톤과 파편은 하나씩 자리와 크기가 다르다. 무늬도 실제 크기로 그린다
  vec3 grown = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vLocal *= grown; vFace *= vec3(grown.x, grown.y, min(grown.x, grown.y));
  inWorld = instanceMatrix * inWorld; outward = mat3(instanceMatrix) * (outward / max(grown * grown, vec3(1e-6)));
#endif
vWorldP = (modelMatrix * inWorld).xyz; vWorldN = mat3(modelMatrix) * outward;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
varying vec4 vSurf; varying vec3 vFace; flat varying float vSeed; varying vec3 vLocal; varying vec3 vWorldP; varying vec3 vWorldN;
uniform float uTime, uGlow, uHit, uWet, uWear; uniform sampler2D uDecals;
uniform vec4 uCutAt[${MAX_CUTS}], uCutPlane[${MAX_CUTS}]${site ? ', uSight' : ''};
float gMolten; vec3 gCutGlow;
${NOISE_GLSL}
float gGroove, gLip, gBolt, gCell, gWear, gDirt, gDrip; vec2 gDecal;
const float SCALE = ${site ? '4.6' : '1.'};
/** 면을 불규칙하게 거듭 쪼개 판을 나눈다. 판마다 볼트, 통풍 홈, 표식이 붙는다. */
void panels(vec2 uv, float seed, float painted){
  vec2 p = uv / SCALE + hash22(vec2(seed * 91.7, 3.1)) * 20.;
  vec2 gx = dFdx(p), gy = dFdy(p);
  float aa = max((abs(gx.x) + abs(gy.x) + abs(gx.y) + abs(gy.y)) * .7, 1e-4);
  const vec2 base = vec2(4.2, 3.6);
  vec2 id = floor(p / base), lo = id * base, hi = lo + base;
  float h = hash21(id + seed * 57.3);
  vec2 e = min(p - lo, hi - p);
  float d = min(e.x, e.y);
  for (int i = 0; i < 4; i++) {
    vec2 s = hi - lo;
    float r = hash11(h * 911.3 + float(i) * 17.7);
    if (i > 1 && r < .3) break;
    float k = .3 + .4 * fract(r * 37.3);
    if (s.x > s.y * mix(.75, 1.35, fract(r * 11.1))) {
      float c = lo.x + s.x * k; d = min(d, abs(p.x - c));
      if (p.x < c) { hi.x = c; h = fract(h * 7.31 + .137); } else { lo.x = c; h = fract(h * 5.77 + .411); }
    } else {
      float c = lo.y + s.y * k; d = min(d, abs(p.y - c));
      if (p.y < c) { hi.y = c; h = fract(h * 6.13 + .271); } else { lo.y = c; h = fract(h * 8.39 + .053); }
    }
  }
  vec2 s = hi - lo, q = p - lo, m = min(q, s - q);
  float least = min(s.x, s.y);
  gCell = hash11(h * 331.7);
  // 한 귀를 비스듬히 자른 판
  if (gCell > .55) { vec2 c = vec2(h > .5 ? q.x : s.x - q.x, fract(h * 9.1) > .5 ? q.y : s.y - q.y); d = min(d, abs(c.x + c.y - least * .36) * .707); }
  float w = .011;
  float seen = clamp(w * 3.4 / aa, 0., 1.);
  gGroove = (1. - smoothstep(w, w + aa, d)) * seen;
  gLip = (smoothstep(w, w * 1.6, d) - smoothstep(w * 2.4, w * 3.8, d)) * clamp(w * 2. / aa - .35, 0., 1.);
  gBolt = 0.;
  if (least > .34 && fract(h * 13.7) > .4) {
    float b = length(m - .075);
    gBolt = (1. - smoothstep(.017, .017 + aa, b)) * seen;
    gGroove = max(gGroove, (smoothstep(.016, .021, b) - smoothstep(.026, .034, b)) * .7 * clamp(.02 / aa, 0., 1.));
  }
  if (fract(h * 23.1) < .15 && least > .3 && max(s.x, s.y) < 1.5) {
    vec2 v = m - .1;
    float slot = smoothstep(.2, .3, abs(fract(q.y / .09) - .5)) * step(0., v.x) * step(0., v.y);
    gGroove = max(gGroove, slot * mix(.45, 1., clamp(.05 / aa - .5, 0., 1.)));
  }
  gDecal = vec2(0.);
  if (painted > .5 && hash11(h * 517.3 + 1.7) > ${site ? '.72' : '.66'} && s.x > .7 && s.y > .45) {
    vec2 size = vec2(min(s.x - .2, min((s.y - .16) * 2., 1.15)));
    size.y *= .5;
    vec2 t = (q - vec2(.1, s.y - .09 - size.y)) / size;
    if (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) {
      float slot = ${first.toFixed(1)} + floor(hash11(h * 233.9 + seed * 71.) * ${count.toFixed(1)});
      const vec2 grid = vec2(${DECALS.cols.toFixed(1)}, ${DECALS.rows.toFixed(1)});
      vec2 at = vec2(mod(slot, grid.x) + (vSeed < 0. ? 1. - t.x : t.x), grid.y - 1. - floor(slot / grid.x) + t.y) / grid;
      gDecal = textureGrad(uDecals, at, gx / size / grid, gy / size / grid).rg;
    }
  }
  // 판의 윗변과 볼트에서 흘러내린 때
  float run = vnoise(vec2(p.x * 24., h * 40.)) * .6 + vnoise(vec2(p.x * 61., h * 90.)) * .4;
  gDrip = smoothstep(.5, .82, run) * exp(-(s.y - q.y) * ${site ? '1.1' : '2.4'});
}`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
${site ? VEIL : ''}
{
  float edge = vSurf.w, seed = abs(vSeed), plain = 1. - step(.01, vSurf.z);
  float painted = plain * step(vSurf.x, .6);
  vec2 face = vec2(vFace.x * sign(vSeed), vFace.y);
  gGroove = gLip = gBolt = gDrip = 0.; gCell = .5; gDecal = vec2(0.);
  if (edge < .02 && plain > .5) panels(face, seed, painted);
  gGroove *= step(.012, vFace.z);
  float n1 = fbm3(vLocal * 2.6 + seed * 20.);
  float n2 = vnoise3(vLocal * 15. + seed * 9.);
  float n3 = vnoise3(vLocal * 46.);
  // 모서리와 판의 이음매부터 도장이 벗겨진다
  float chip = smoothstep(.6, .66, n1 * .46 + n2 * .34 + n3 * .22 + edge * .17 + gLip * .1 - (1. - edge) * (.1 + smoothstep(0., .035, vFace.z) * .3));
  // 스치고 지나간 긁힘
  vec2 sc = mat2(.86, .5, -.5, .86) * face / SCALE;
  float close = clamp(.02 / max(fwidth(sc.y), 1e-4), 0., 1.);
  float scratch = smoothstep(.9, .97, vnoise(vec2(sc.x * 2.4 + seed * 30., sc.y * 64.))) * smoothstep(.48, .72, vnoise(face / SCALE * 1.4 + seed * 11.)) * close;
  gWear = max(chip * uWear, scratch * (.25 + uWear * .5)) * plain;
  float cloud = fbm(face / SCALE * vec2(1.6, .7) + seed * 40.);
  gDirt = smoothstep(.42, .8, cloud) * .42 + gDrip * .7;
  gDirt += smoothstep(${site ? '11., .5' : '5., .3'}, vWorldP.y) * smoothstep(.3, .66, n1) * .6;
${site ? `  // 벽을 타고 내린 긴 빗물 자국
  float rain = fbm(vec2(face.x * .9 + seed * 50., face.y * .035));
  gDirt += smoothstep(.45, .75, rain) * .55;` : ''}
  gDirt = clamp(gDirt * plain, 0., 1.);
  float lum = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
  // 판마다 조금씩 다른 도장. 가끔은 갈아 끼운 밑칠 판이 섞인다
  diffuseColor.rgb *= mix(.84, 1.06, gCell);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum) * vec3(.52, .54, .58), step(.94, gCell) * painted * .85);
  float faded = .5 + .5 * smoothstep(.25, .6, n1 * .6 + n2 * .4);
  vec3 ink = lum > .1 ? vec3(.03, .034, .042) : vec3(.5, .5, .47);
  vec3 alarm = lum > .1 ? vec3(.62, .09, .02) : vec3(.72, .3, .03);
  diffuseColor.rgb = mix(diffuseColor.rgb, ink, gDecal.r * .82 * faded);
  diffuseColor.rgb = mix(diffuseColor.rgb, alarm, gDecal.g * .88 * faded);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.3, .27, .24) + vec3(.004, .003, .002), gDirt * .62);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .25, .27), max(gWear * .85, gBolt * .6));
  diffuseColor.rgb *= 1. - gGroove * .86;
  diffuseColor.rgb += diffuseColor.rgb * gLip * .3;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.16 + .012, edge * (1. - chip) * plain * .8);
  gMolten = 0.; gCutGlow = vec3(0.);
  for (int i = 0; i < ${MAX_CUTS}; i++) {
    vec4 cut = uCutPlane[i]; if (cut.w <= 0.) continue;
    vec3 q = vWorldP - uCutAt[i].xyz; float along = length(q) / uCutAt[i].w; if (along > 1.) continue;
    float taper = 1. - along * along;
    float off = abs(dot(q, cut.xyz) + (n2 - .5) * .1 * taper);
    float w = .2 * taper + .015;
    float slit = 1. - smoothstep(w * .55, w, off);
    float heat = cut.w;
    gMolten = max(gMolten, slit);
    vec3 hot = mix(vec3(1.2, .12, .02), mix(vec3(6., 1.7, .3), vec3(16., 11., 7.), smoothstep(.6, 1., heat)), smoothstep(.05, .6, heat));
    gCutGlow += hot * slit * smoothstep(0., .25, heat) + vec3(3.4, .8, .12) * exp(-off * 2.6) * taper * heat * heat * .7;
  }
  diffuseColor.rgb *= 1. - gMolten * .93;
}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `float roughnessFactor = vSurf.y;
roughnessFactor += (gCell - .5) * .12 + gDirt * .26 + gGroove * .3 + gDecal.r * .08;
roughnessFactor = mix(roughnessFactor, .34, max(gWear, gBolt));
{
  float up = clamp(normalize(vWorldN).y * .6 + .4, 0., 1.);
  float film = smoothstep(.35, .62, fbm3(vWorldP * vec3(1.7, .7, 1.7))) * up;
  roughnessFactor = mix(roughnessFactor, roughnessFactor * .42, film * uWet);
}
roughnessFactor = clamp(roughnessFactor, .07, 1.);`,
      )
      .replace('#include <metalnessmap_fragment>', /* glsl */ `float metalnessFactor = mix(vSurf.x, .9, max(gWear, gBolt * .8)) * (1. - gDirt * .4);`)
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `#include <normal_fragment_maps>
{
  float hgt = vnoise3(vLocal * 4.) * .0014;
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
  float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dFdx(hgt) * r1 + dFdy(hgt) * r2);
  normal = normalize(abs(det) * normal - grad);
}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * vSurf.z * uGlow + gCutGlow;
{
  float fr = pow(1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0., 1.), 2.);
  totalEmissiveRadiance += vec3(1.6, .5, .12) * uHit * (fr * 1.6 + .1 + gGroove * 1.5);
}`,
      );
  };
  return { material, uniforms };
}
