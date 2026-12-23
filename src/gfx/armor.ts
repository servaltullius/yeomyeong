import { MeshPhysicalMaterial, Vector2, Vector4, type Texture } from 'three';
import { DECALS, decalTexture } from './decals';
import { NOISE_GLSL } from './world';

export interface ArmorUniforms {
  uTime: { value: number };
  /** 눈, 분사구, 날의 밝기 배율. */
  uGlow: { value: number };
  /** 맞은 순간의 달아오름. */
  uHit: { value: number };
  uWear: { value: number };
  uSnow: { value: number };
  /** 베인 자리: xyz 가운데, w 길이의 절반. */
  uCutAt: { value: Vector4[] };
  /** 벤 면의 법선 xyz, w 남은 열기(0이면 없음). */
  uCutPlane: { value: Vector4[] };
  /** 새김 도안. 시설에만 쓴다. */
  uDecals: { value: Texture | null };
  /** 가리면 안 되는 곳 xyz와 그 앞을 걷어 낸 정도 w. 음수면 걷지 않는다. 시설에만 쓴다. */
  uSight: { value: Vector4 };
  /** 통째로 걷어 낼 건물들의 번호와 걷어 낸 정도. 번호는 aSeed의 정수 부분에 적혀 있다. */
  uShell: { value: Vector2[] };
  /** 여명이 딛고 선 건물의 번호와 윗면의 높이. 번호가 0이면 없다. */
  uPerch: { value: Vector2 };
}

export interface ArmorOptions {
  /** 무엇의 겉인지. 시설이면 테두리가 크고 넓은 판에 새김 띠가 돌며, 황동이 아닌 면은 돌을 쌓은 결이 된다. */
  kind: 'hero' | 'other' | 'site';
  wear?: number;
  clearcoat?: number;
  /** 윗면에 쌓인 눈. */
  snow?: number;
}

export const MAX_CUTS = 10;
/** 한꺼번에 걷어 낼 수 있는 건물의 수. 카메라가 옆 건물로 넘어가는 동안 앞의 것이 서서히 돌아온다. */
export const MAX_SHELLS = 3;

/** 카메라와 여명 사이를 막아선 것을 걷어 낸다. 기둥처럼 가는 것은 늘 몸 앞에서만, 벽은 막힌 만큼 넓게 걷는다. 가장자리는 점으로 흩어진다. */
const VEIL = /* glsl */ `if (uSight.w >= 0.) {
  vec3 ray = uSight.xyz - cameraPosition, away = vWorldP - cameraPosition;
  float far = length(ray), along = dot(away, ray / far), wide = length(away - ray / far * along) / max(along, .01);
  float open = max(uSight.w * (1. - smoothstep(.62, .9, wide)), 1. - smoothstep(.09, .19, wide)) * (1. - smoothstep(far - 4.5, far - 2.5, along));
  // 딛고 선 지붕의 바닥은 남긴다. 그 위에 솟은 것만 걷는다
  if (vHome > .5 && abs(uPerch.x - vHome) < .5 && vWorldP.y < uPerch.y + .3) open = 0.;
  for (int i = 0; i < ${MAX_SHELLS}; i++) if (vHome > .5 && abs(uShell[i].x - vHome) < .5) open = max(open, uShell[i].y);
  if (open > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;
}`;

/** 황동과 돌. 판의 테두리를 따라 도는 홈과 못, 두드린 결, 녹청, 쌓인 눈을 조각의 면 좌표로 그린다. */
export function armorMaterial(opts: ArmorOptions): { material: MeshPhysicalMaterial; uniforms: ArmorUniforms } {
  const uniforms: ArmorUniforms = {
    uTime: { value: 0 },
    uGlow: { value: 1 },
    uHit: { value: 0 },
    uWear: { value: opts.wear ?? 0.5 },
    uSnow: { value: opts.snow ?? 0.5 },
    uCutAt: { value: Array.from({ length: MAX_CUTS }, () => new Vector4(0, 0, 0, 0)) },
    uCutPlane: { value: Array.from({ length: MAX_CUTS }, () => new Vector4(0, 0, 0, 0)) },
    uDecals: { value: opts.kind === 'site' ? decalTexture() : null },
    uSight: { value: new Vector4(0, 0, 0, -1) },
    uShell: { value: Array.from({ length: MAX_SHELLS }, () => new Vector2()) },
    uPerch: { value: new Vector2() },
  };
  const site = opts.kind === 'site';
  const material = new MeshPhysicalMaterial({
    vertexColors: true,
    metalness: 1,
    roughness: 1,
    clearcoat: opts.clearcoat ?? 0.35,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1,
  });
  material.customProgramCacheKey = () => `armor-${opts.kind}`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
attribute vec4 aSurf; attribute vec3 aFace; attribute float aSeed;
varying vec4 vSurf; varying vec3 vFace; flat varying float vSeed; varying vec3 vLocal; varying vec3 vWorldP; varying vec3 vWorldN;${site ? ' flat varying float vHome;' : ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
vSurf = aSurf; vFace = aFace; vSeed = ${site ? 'fract(aSeed); vHome = floor(aSeed)' : 'aSeed'}; vLocal = position;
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
uniform float uTime, uGlow, uHit, uWear, uSnow;
uniform vec4 uCutAt[${MAX_CUTS}], uCutPlane[${MAX_CUTS}]${site ? ', uSight' : ''};${site ? ` uniform vec2 uShell[${MAX_SHELLS}], uPerch; uniform sampler2D uDecals; flat varying float vHome;` : ''}
float gMolten; vec3 gCutGlow;
${NOISE_GLSL}
float n1At(vec3 p){ return vnoise3(p * ${site ? '1.1' : '2.6'} + 5.); }
float gGroove, gLip, gBolt, gWear, gDirt, gPatina, gSnow; vec2 gDecal;
const float SCALE = ${site ? '3.4' : '1.'};
/** 판의 테두리를 따라 두 줄 홈을 파고 그 사이에 못을 박는다. 돌이면 홈만 얕게 판다. */
void plate(vec2 uv, float rim, float seed, float metal){
  vec2 p = uv / SCALE; float d = rim / SCALE;
  vec2 gx = dFdx(p), gy = dFdy(p); vec2 dd = vec2(dFdx(d), dFdy(d));
  float aa = max((abs(gx.x) + abs(gy.x) + abs(gx.y) + abs(gy.y)) * .6, 1e-4);
  float det = gx.x * gy.y - gx.y * gy.x;
  vec2 across = abs(det) > 1e-12 ? vec2(dd.x * gy.y - dd.y * gx.y, dd.y * gx.x - dd.x * gy.x) / det : vec2(0., 1.);
  // 테두리까지의 거리가 변하지 않는 작은 조각에는 방향이 없으니 못도 박지 않는다
  float slope = length(across), real = step(.5, slope);
  across /= max(slope, 1e-4);
  vec2 side = vec2(across.y, -across.x); float along = dot(p, side);
  float seen = clamp(.05 / aa, 0., 1.);
  const float w = .014;
  float line = ${site ? 'min(abs(d - .085), abs(d - .3))' : 'abs(d - .085)'};
  gGroove = (1. - smoothstep(w, w + aa, line)) * seen;
  gLip = (smoothstep(w, w * 1.7, line) - smoothstep(w * 2.6, w * 4., line)) * clamp(w * 2. / aa - .35, 0., 1.);
  float gap = .5; vec2 q = vec2((fract(along / gap) - .5) * gap, d - .19);
  float b = length(q);
  float nailed = metal * real * step(.2, fract(seed * 7.7));
  gBolt = (1. - smoothstep(.042, .042 + aa, b)) * seen * nailed;
  gGroove = max(gGroove, (smoothstep(.04, .05, b) - smoothstep(.066, .09, b)) * .8 * clamp(.05 / aa, 0., 1.) * nailed);
${site ? `  // 넓은 판의 안쪽을 도는 새김 띠
  float tall = .62, in0 = d - .4;
  if (metal > .5 && in0 > 0. && in0 < tall && fract(seed * 13.3) < .6) {
    float run = along / (tall * 2.); vec2 t = vec2(fract(run), in0 / tall);
    const vec2 grid = vec2(${DECALS.cols.toFixed(1)}, ${DECALS.rows.toFixed(1)});
    float slot = floor(hash11(floor(run) * 3.9 + seed * 71.) * grid.x * grid.y);
    vec2 at = vec2(mod(slot, grid.x) + t.x, grid.y - 1. - floor(slot / grid.x) + t.y) / grid;
    vec2 cell = vec2(tall * 2., tall) * grid;
    // 띠를 따라 돈 축으로 잰 변화량. 비스듬히 보아도 무늬가 뭉개지거나 깜빡이지 않는다
    gDecal = textureGrad(uDecals, at, vec2(dot(gx, side), dd.x) / cell, vec2(dot(gy, side), dd.y) / cell).rg;
  }
` : ''}}
`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
${site ? VEIL : ''}
{
  float edge = vSurf.w, seed = abs(vSeed), plain = 1. - step(.01, vSurf.z);
  float metal = step(.5, vSurf.x) * plain;
  vec2 face = vec2(vFace.x * sign(vSeed), vFace.y);
  gGroove = gLip = gBolt = gPatina = 0.; gDecal = vec2(0.);
  float n1 = fbm3(vLocal * ${site ? '.7' : '1.9'} + seed * 20.);
  float n2 = vnoise3(vLocal * ${site ? '4.' : '12.'} + seed * 9.);
  vec3 fineP = vLocal * ${site ? '14.' : '33.'};
  float n3 = mix(vnoise3(fineP), .5, smoothstep(.25, .9, length(fwidth(fineP))));
  float cloud = fbm(face / SCALE * vec2(1.6, .55) + seed * 40.);
  if (edge < .02 && plain > .5${site ? ' && metal > .5' : ''}) plate(face, vFace.z, seed, metal);
${site ? `  if (metal < .5 && plain > .5) {
    // 돌: 엇갈려 쌓은 큰 벽돌. 층마다 높이가 다르고 귀가 깨졌다
    float row = floor(face.y / 2.3), tall = fract(face.y / 2.3) * 2.3;
    float len = 3.6 + hash11(row * 3.7 + seed * 50.) * 2.4, run = face.x / len + hash11(row * 9.1 + seed * 31.);
    float brick = hash21(vec2(floor(run), row) + seed * 17.);
    vec2 in2 = vec2((.5 - abs(fract(run) - .5)) * len, min(tall, 2.3 - tall));
    float chip = smoothstep(.55, .85, n2) * .1;
    float d = min(in2.x, in2.y) - chip; float aa = max(fwidth(face.y) + fwidth(face.x) * .5, 1e-3);
    float seen = clamp(.16 / aa, 0., 1.);
    gGroove = (1. - smoothstep(.028, .028 + aa, d)) * seen * .58 * step(vSurf.w, .02);
    gLip = (smoothstep(.04, .08, d) - smoothstep(.11, .2, d)) * seen * .45;
    diffuseColor.rgb *= mix(.74, 1.14, brick) * (.82 + .36 * n1);
    float crackle = (1. - smoothstep(0., .035, abs(fbm(face * .22 + seed * 9.) - .5))) * smoothstep(.5, .7, n1) * seen;
    gGroove = max(gGroove, crackle * .7);
  }` : ''}
  // 두드려 편 자국과 오래된 구리의 얼룩
  float chip = smoothstep(.56, .74, n1 * .56 + n2 * .36 + n3 * .1 + edge * .2 + gLip * .12 - (1. - edge) * .1);
  gWear = max(chip * uWear, edge * (.35 + .5 * n2)) * metal;
  gDirt = (smoothstep(.42, .8, cloud) * .5 + (1. - smoothstep(.0, .1, vFace.z)) * (1. - edge) * .25) * plain;
  gDirt += (1. - smoothstep(${site ? '.5, 9.' : '.3, 4.'}, vWorldP.y)) * smoothstep(.3, .66, n1) * .4 * plain;
  // 녹청: 홈과 움푹한 데서 시작해 아래로 흘러내린다
  float run = vnoise(vec2(face.x / SCALE * 7. + seed * 60., face.y / SCALE * .5)) * .65 + vnoise(vec2(face.x / SCALE * 19., seed * 90.)) * .35;
  float seat = smoothstep(.52, .8, n1 * .75 + run * .42 + gGroove * .22 - edge * .3 + ${site ? '.05' : '-.02'});
  gPatina = clamp(seat + gGroove * smoothstep(.4, .6, n1) * .5, 0., 1.) * metal * ${site ? '.95' : '.62'};
  float lum = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
  diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.5, .4, .34), vec3(1.1, 1.08, 1.04), smoothstep(.26, .7, n1 * .7 + cloud * .4)), metal);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.3, .25, .2) + vec3(.003, .002, .001), gDirt * .6);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.055, .15, .12), vec3(.17, .36, .29), n2) * (.55 + lum * 1.4), gPatina * .8);
  // 닳은 모서리와 못 머리는 새 황동처럼 밝다
  vec3 fresh = min(diffuseColor.rgb * 1.45 + vec3(.09, .06, .025), vec3(.9, .7, .42));
  diffuseColor.rgb = mix(diffuseColor.rgb, fresh, max(gWear * (1. - gPatina * .6), gBolt * .55 * (1. - gPatina)));
  diffuseColor.rgb *= 1. - max(gGroove, gDecal.r * .8) * .84;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13, .3, .24), gDecal.g * .7 * metal);
  diffuseColor.rgb += diffuseColor.rgb * gLip * .35;
  // 윗면에 쌓인 눈. 결을 따라 가장자리가 뜯긴다
  float upward = normalize(vWorldN).y;
  float bank = vnoise3(${site ? 'vWorldP * .42' : 'vLocal * 1.7 + seed * 5.'}) * .6 + n2 * .28 + n3 * .12;
  gSnow = smoothstep(${site ? '.52, .74' : '.78, .98'}, upward * ${site ? '.86' : '.8'} + bank * .5 ${site ? '' : '- .06'}) * step(${site ? '.24' : '.5'}, upward) * uSnow * plain;
${site ? '  gSnow = max(gSnow, smoothstep(.5, .62, bank * .55 + (1. - smoothstep(.0, 3.4, vWorldP.y)) * .62) * .9 * step(-.2, upward) * plain * uSnow); // 바람에 벽 발치로 몰린 눈' : ''}
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.66, .73, .85), vec3(.88, .9, .94), bank), gSnow);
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
roughnessFactor += (n1At(vLocal) - .5) * .22 * step(.5, vSurf.x) + gDirt * .2 + gGroove * .3 + gDecal.r * .2;
roughnessFactor = mix(roughnessFactor, .2, max(gWear, gBolt) * .75);
roughnessFactor = mix(roughnessFactor, .78, gPatina * .85);
roughnessFactor = mix(roughnessFactor, .93, gSnow);
roughnessFactor = clamp(roughnessFactor, .07, 1.);`,
      )
      .replace('#include <metalnessmap_fragment>', /* glsl */ `float metalnessFactor = mix(vSurf.x, .96, max(gWear, gBolt * .8)) * (1. - gDirt * .3) * (1. - gPatina * .85) * (1. - gSnow);`)
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `#include <normal_fragment_maps>
{
  // 망치로 두드려 편 면과 도드라진 못, 두툼한 눈
  float hgt = (vnoise3(vLocal * ${site ? '1.3' : '3.4'}) * ${site ? '.02' : '.006'} + vnoise3(vLocal * ${site ? '5.' : '9.'}) * ${site ? '.012' : '.0022'}) * (1. - gSnow) + gSnow * ${site ? '.12' : '.03'} - gGroove * ${site ? '.05' : '.012'} + gBolt * ${site ? '.07' : '.02'};
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
  float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dFdx(hgt) * r1 + dFdy(hgt) * r2);
  // 모로 누운 면에서는 기울기가 0에 가까워 나눌 수 없다. 그때는 원래 면을 그대로 둔다
  vec3 bent = abs(det) * normal - grad; float big = max(abs(bent.x), max(abs(bent.y), abs(bent.z)));
  if (big > 1e-12) normal = normalize(bent / big);
}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
if (vSurf.z > .01 && vSurf.y < .1) {
  // 수정: 겉은 어둡고 매끈하고, 빛은 속에 갇힌 안개와 금에서 나온다. 보는 쪽이 바뀌면 속의 결도 따라 흐른다
  vec3 V = normalize(vViewPosition);
  float rim = pow(1. - clamp(dot(V, normal), 0., 1.), 3.);
  vec3 q = vLocal * vec3(1.3, .5, 1.3) + V * .55 + normal * .3;
  float fog = fbm3(q * .8 + abs(vSeed) * 3.), flaw = 0.;
  // 깨어진 면. 곧은 금이 몇 방향으로만 나고, 군데군데 끊긴다
  vec3 cut[3] = vec3[3](vec3(.62, .74, .26), vec3(-.7, .55, .45), vec3(.2, .95, -.6));
  for (int i = 0; i < 3; i++) {
    float at = dot(q, cut[i]) * (1.05 + float(i) * .37) + fog * .35, d = abs(fract(at) - .5), w = max(fwidth(at), .004);
    float here = smoothstep(.5, .72, vnoise3(q * 1.6 + floor(at) * 7.3 + float(i) * 11.));
    flaw += ((1. - smoothstep(w * .4, w * 2.2, d)) + (1. - smoothstep(0., .2, d)) * .14) * here;
  }
  float facet = mix(.35, 1.5, hash11(abs(vSeed) * 91.));
  vec3 lit = mix(vec3(.002, .02, .034), vec3(.035, .27, .33), smoothstep(.3, .75, fog)) * facet;
  totalEmissiveRadiance += (lit + flaw * vec3(.2, .8, .8) * .55 + rim * vec3(.2, .55, .62) + step(.02, vSurf.w) * vec3(.3, .85, .82)) * vSurf.z * uGlow;
  diffuseColor.rgb *= .05;
} else totalEmissiveRadiance += diffuseColor.rgb * vSurf.z * uGlow;
totalEmissiveRadiance += gCutGlow;
${opts.kind === 'hero' ? '// 해를 등지고 나아가는 동안 카메라가 보는 등에도 찬 하늘빛이 들어 판이 갈려 보이게 한다\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.55, .75, 1.) * .42 * clamp(dot(normalize(vWorldN), vec3(.51, .61, -.61)), 0., 1.) * step(vSurf.z, .01);' : ''}
{
  float fr = pow(1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0., 1.), 2.);
  totalEmissiveRadiance += vec3(1.6, .6, .16) * uHit * (fr * fr * 1.5 + .015 + gGroove * 1.1);
}`,
      );
  };
  return { material, uniforms };
}
