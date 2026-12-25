import { MeshStandardMaterial, Vector2, Vector4, type Texture } from 'three';
import { BARE, HEM } from '../geo/solid';
import { DECALS, decalTexture } from './decals';
import { NOISE_GLSL, NOISE_UNIFORMS } from './noise';
import { GRAIN_GLSL, METAL_GLSL, METAL_UNIFORMS, SPREAD, WIDE } from './metal';
import { PRESS_GLSL, PRESS_UNIFORMS } from './press';
import { SHADE_UNIFORMS } from './still';
import { STONE_UNIFORMS } from './stone';
import { READ_GLSL } from './stone.glsl';

export interface ArmorUniforms {
  uTime: { value: number };
  /** 눈, 분사구, 날의 밝기 배율. */
  uGlow: { value: number };
  /** 맞은 순간의 달아오름. */
  uHit: { value: number };
  uWear: { value: number };
  uSnow: { value: number };
  /** 불에 그을린 정도. 0이면 쇠에 녹청이 앉고, 1이면 검붉은 껍질이 앉는다. 시설에는 쓰지 않는다. */
  uChar: { value: number };
  /** 베인 자리: xyz 가운데, w 길이의 절반. */
  uCutAt: { value: Vector4[] };
  /** 벤 면의 법선 xyz, w 남은 열기(0이면 없음). */
  uCutPlane: { value: Vector4[] };
  /** 등에 드는 찬 하늘빛의 세기. 여명만 0보다 크다. 시설에는 쓰지 않는다. */
  uBack: { value: number };
  /** 쇠가 둘레의 하늘빛을 받는 배수. 시설에는 쓰지 않는다. */
  uSky: { value: number };
  /** 누구의 몸인가. 1이면 여명이 달고 있는 것, -1이면 상대, 0이면 누구의 것도 아니다. 시설에는 쓰지 않는다. */
  uOwn: { value: number };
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
  /** 윗면에 쌓인 눈. */
  snow?: number;
  /** 불에 그을린 정도. */
  char?: number;
  /** 화면 처리를 거치지 않는 사진에 쓰나. */
  photo?: boolean;
}

/**
 * 로봇의 쇠가 둘레의 하늘빛을 받는 배수. 화면 처리(`pipeline.ts`의 crisp)가 뿌연 막을 걷느라 어두운 쪽을 누르므로, 그만큼 더 받지 않으면
 * 판이 겹친 몸은 틈부터 까맣게 뭉친다. 여명이 더 받아야 겹쳐 서도 밝은 몸으로 남는다.
 */
const SKYLIT = { hero: 2.2, other: 1.7, site: 1 };

export const MAX_CUTS = 10;
/** 한꺼번에 걷어 낼 수 있는 건물의 수. 카메라가 옆 건물로 넘어가는 동안 앞의 것이 서서히 돌아온다. */
export const MAX_SHELLS = 5;

/**
 * 카메라와 여명 사이를 막아선 것에 둥근 창을 낸다. 기둥처럼 가는 것에는 늘 몸 앞에만, 벽에는 막힌 만큼 넓게 낸다.
 * 창의 크기는 시선에서 벌어진 만큼으로 재므로, 앞뒤로 겹친 것이 몇 겹이어도 화면에서는 한 원으로 잘린다. 자른 자리에는 달군 테를 두른다.
 */
const VEIL = /* glsl */ `if (uSight.w >= 0.) {
  vec3 ray = uSight.xyz - cameraPosition, away = vWorldP - cameraPosition;
  float far = length(ray), along = dot(away, ray / far), wide = length(away - ray / far * along) / max(along, .01);
  // 여명에게 다가갈수록 창이 좁아져, 등 뒤의 벽은 남는다
  float ahead = 1. - smoothstep(far - 4.5, far - 2.5, along), lens = mix(.14, .76, uSight.w) * ahead;
  // 벽 뒤로 빠진 카메라의 코앞에 걸린 돌무더기는 창의 테두리에 잘려 조각으로 남는다. 가까울수록 창을 넓혀 화면 밖으로 민다
  float close = uSight.w * (1. - smoothstep(4., 11., along)); lens += close * 4.;
  // 딛고 선 지붕의 바닥은 남긴다. 그 위에 솟은 것만 걷는다
  if (vHome > .5 && abs(uPerch.x - vHome) < .5 && vWorldP.y < uPerch.y + .3) lens = 0.;
  // 통째로 걷는 건물은 각으로 재어 등 뒤까지 연다. 카메라 곁에 선 벽은 시선에서 옆이나 뒤쪽에 있다
  float turn = acos(clamp(along / max(length(away), 1e-4), -1., 1.)), open = 0.;
  for (int i = 0; i < ${MAX_SHELLS}; i++) if (vHome > .5 && abs(uShell[i].x - vHome) < .5) open = max(open, uShell[i].y * 3.3);
  if (wide < lens || turn < open) discard;
  // 창이 좁아지는 깊이에는 테를 두르지 않는다. 시선과 나란한 벽에서는 테가 화소보다 가늘어져 점선으로 부서진다
  gLens = max(step(.01, lens) * step(.999, ahead) * step(close, .001) * (1. - smoothstep(0., .006, wide - lens)), step(.01, open) * (1. - smoothstep(0., .006, turn - open)));
}`;

/** 도시의 돌벽. 구워 둔 돌덩이 넉 줄 가운데 하나를 층마다 골라 옆으로 밀고 뒤집는다. 이음매가 줄눈 속에 숨어 되풀이가 보이지 않는다. */
const STONE = /* glsl */ `    gStone = 1.;
    float fine = min(length(faceX), length(faceY)), wide = max(length(faceX), length(faceY)), mid = log2(max(fine * wide, 1e-8)) * .5;
    float row = floor(face.y / 2.3); vec2 toss = hash22(vec2(row + seed * 91., seed * 37.)); float turn = toss.x < .5 ? -1. : 1., tint = fract(toss.x * 9.7);
    vec2 at = vec2(face.x * turn / 9.2 + toss.y, (floor(fract(toss.y * 13.1) * 4.) + fract(face.y / 2.3)) * .25), flipX = vec2(turn, 1.) / 9.2;
    vec4 wall = textureGrad(uStone, vec3(at, float(WALL)), faceX * flipX, faceY * flipX);
    // 물이 흐른 자국과 그을음은 돌덩이와 상관없이 벽 전체에 번진다
    vec4 stain = stone(WEAR, face * vec2(.5, .62) + seed * 53., 8.3, faceX * vec2(.5, .62), faceY * vec2(.5, .62)), big = blot(WEAR, face.yx * vec2(.8, 1.) + seed * 79., 37., mid);
    wall = mix(wall, vec4(.502, .502, .6, .58), edge * .75); gAway = smoothstep(.012, .06, fine); gTilt = slopeOf(wall, 2.) * vec2(turn, 1.) * (1. - .35 * gAway); gCatch = -gTilt.y * (1. - .35 * gAway);
    n1 = big.x; n2 = stain.x; n3 = big.w; float grit = .5;
    if (fine < .022) { vec4 g = stone(GRAIN, face, 2.4, faceX, faceY); float k = 1. - smoothstep(.007, .022, fine); gTilt += slopeOf(g, 1.) * k; grit = mix(.5, g.a, k); }
    float wet = smoothstep(.52, .8, stain.y) * smoothstep(.46, .66, big.x) * (1. - smoothstep(.3, .8, normalize(vWorldN).y)), lime = (1. - smoothstep(.28, .46, stain.y)) * smoothstep(.45, .6, big.w);
    float grime = smoothstep(.5, .78, big.z * .6 + stain.z * .4 + (1. - smoothstep(.5, 11., vWorldP.y)) * .2) + (1. - smoothstep(0., .16, vFace.z)) * (1. - edge) * .3;
    vec3 rock = diffuseColor.rgb * mix(vec3(.36, .37, .395), vec3(1.6, 1.58, 1.55), mix(smoothstep(.06, .92, wall.a), .5, gAway * .3)) * (.84 + .24 * tint + (big.x - .5) * .7 + (grit - .5) * .7);
    rock *= mix(vec3(.92, .99, 1.09), vec3(1.03, 1., .95), smoothstep(.36, .64, stain.w * .4 + big.w * .3 + tint * .3));
    rock = mix(rock, rock * vec3(.44, .44, .46), wet * .65); rock = mix(rock, rock * vec3(.38, .35, .33) + .002, clamp(grime, 0., 1.) * .45); rock = mix(rock, rock * 1.25 + .03, lime * .4);
    diffuseColor.rgb = rock * (1. + edge * .22); gFlat = .94 - wall.a * .14 - wet * .22 + (grit - .5) * .1;`;
/** 눈이 얹힌 다음의 결. 튀어나온 돌의 윗턱에 눈발이 걸리고, 지붕의 눈에는 바람 결이 진다. */
const SNOWED = /* glsl */ `  gBank = gSnow; // 두께가 있는 눈. 틈에 걸린 눈발은 두께를 주지 않는다
  if (gStone > .5) {
    gSnow = max(gSnow, smoothstep(mix(.22, .0, gAway), mix(.7, 1.1, gAway), gCatch + (n3 - .5) * .7) * .8 * uSnow * (1. - smoothstep(.5, .9, upward)) * step(-.2, upward)); gTilt *= 1. - gSnow;
  }
  // 땅의 눈과 같은 바람을 맞는다. 윗면의 면 좌표는 x와 -z다
  if (upward > .7 && gSnow > .02) { const mat2 wind = mat2(.83, .56, -.56, .83); vec2 flat2 = vec2(sign(vSeed), -1.); vec4 blown = stone(DRIFT, wind * (face * flat2), 16., wind * (faceX * flat2), wind * (faceY * flat2)); gTilt += (slopeOf(blown, .8) * wind) * flat2 * gSnow * .8; }`;

/**
 * 황동과 돌. 판의 테두리를 따라 도는 홈과 못, 두드린 결, 녹청, 쌓인 눈을 조각의 면 좌표로 그린다.
 * scrap은 몸에서 떨어져 나간 조각의 겉이다. 빛깔은 같지만 더는 누구의 몸도 아니라고 적어, 화면 처리가 잔해를 살아 있는 상대로 여기지 않는다.
 */
export function armorMaterial(opts: ArmorOptions): { material: MeshStandardMaterial; scrap: MeshStandardMaterial; uniforms: ArmorUniforms } {
  const uniforms: ArmorUniforms = {
    uTime: { value: 0 },
    uGlow: { value: 1 },
    uHit: { value: 0 },
    uWear: { value: opts.wear ?? 0.5 },
    uSnow: { value: opts.snow ?? 0.5 },
    uChar: { value: opts.char ?? 0 },
    uCutAt: { value: Array.from({ length: MAX_CUTS }, () => new Vector4(0, 0, 0, 0)) },
    uCutPlane: { value: Array.from({ length: MAX_CUTS }, () => new Vector4(0, 0, 0, 0)) },
    uBack: { value: opts.kind === 'hero' ? 0.42 : 0 },
    uSky: { value: opts.photo ? 1 : SKYLIT[opts.kind] },
    uOwn: { value: opts.kind === 'other' ? -1 : 0 },
    uDecals: { value: opts.kind === 'site' ? decalTexture() : null },
    uSight: { value: new Vector4(0, 0, 0, -1) },
    uShell: { value: Array.from({ length: MAX_SHELLS }, () => new Vector2()) },
    uPerch: { value: new Vector2() },
  };
  const site = opts.kind === 'site';
  const material = new MeshStandardMaterial({
    vertexColors: true,
    metalness: 1,
    roughness: 1,
    envMapIntensity: 1,
  });
  // 여명과 나머지는 값만 다르고 셰이더는 같다. 갈래 하나를 만드는 데 0.5~0.7초가 든다
  material.customProgramCacheKey = () => (site ? 'armor-site' : 'armor-body');
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, NOISE_UNIFORMS, METAL_UNIFORMS, SHADE_UNIFORMS, PRESS_UNIFORMS, site ? STONE_UNIFORMS : { uLoose: { value: 0 } });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
attribute vec4 aSurf; attribute vec3 aFace; attribute float aSeed;
varying vec4 vSurf; varying vec3 vFace; flat varying float vSeed; varying vec3 vLocal; varying vec3 vWorldP; varying vec3 vWorldN; flat varying float vGrain;${site ? ' flat varying float vHome;' : ''}
${GRAIN_GLSL}`,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
vSurf = aSurf; vFace = aFace; vSeed = ${site ? 'fract(aSeed); vHome = floor(aSeed)' : 'aSeed'}; vLocal = position; vGrain = grainOf(color, aSurf.y);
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
uniform float uTime, uGlow, uHit, uWear, uSnow${site ? '' : ', uOwn, uLoose, uBack, uSky, uChar'};
uniform vec4 uCutAt[${MAX_CUTS}], uCutPlane[${MAX_CUTS}]${site ? ', uSight' : ''};${site ? ` uniform vec2 uShell[${MAX_SHELLS}], uPerch; uniform sampler2D uDecals; flat varying float vHome;` : ''}
float gMolten; vec3 gCutGlow;
${NOISE_GLSL}${site ? READ_GLSL : ''}
${METAL_GLSL}
${PRESS_GLSL}
float gGroove, gLip, gBolt, gWear, gDirt, gPatina, gSnow, gRim, ${site ? 'gWeep, ' : 'gCopper = 0., gScorch = 0., '}gOil, gFine; vec2 gDecal, gTip; vec3 gBent;${site ? ' float gStone, gFlat, gBank, gCatch, gAway, gHeap = 0., gLens = 0.; vec2 gTilt;' : ''}
const float SCALE = ${site ? '3.4' : '1.'}, BARE = ${BARE.toFixed(1)};
/** 판의 테두리를 따라 두 줄 홈을 파고 그 사이에 못을 박는다. 돌이면 홈만 얕게 판다. stray는 손으로 판 홈이 비뚤어진 정도다. */
void plate(vec2 uv, float rim, float seed, float metal, float stray){
  vec2 p = uv / SCALE; float d = rim / SCALE;
  vec2 gx = dFdx(p), gy = dFdy(p); vec2 dd = vec2(dFdx(d), dFdy(d));
  float aa = max((abs(gx.x) + abs(gy.x) + abs(gx.y) + abs(gy.y)) * .6, 1e-4);
  float det = gx.x * gy.y - gx.y * gy.x;
  vec2 across = abs(det) > 1e-12 ? vec2(dd.x * gy.y - dd.y * gx.y, dd.y * gx.x - dd.x * gy.x) / det : vec2(0., 1.);
  // 테두리까지의 거리가 변하지 않는 작은 조각에는 방향이 없으니 못도 박지 않는다
  float slope = length(across), real = step(.5, slope);
  across /= max(slope, 1e-4);
  // 못의 간격은 테두리와 더 나란한 쪽의 좌표에서 그대로 잰다. 테두리를 따라 간 거리를 셈하면, 멀리 밀어 둔 좌표에 화면에서 잰
  // 방향이 곱해진다. 방향이 1도만 틀어져도 간격이 30cm 넘게 어긋나, 휜 판에서는 면마다 못이 잘리고 가까이서는 가루처럼 흩어진다.
  // 두 축을 가르는 문턱은 45도에서 조금 비켜 둔다. 꼭 45도로 자른 귀에서 화소마다 다른 축을 고르지 않는다
  // 테두리에서 먼 안쪽은 거리가 변하지 않아 방향이 0이 된다. 그대로 나누면 그 점만 기울기를 잃어 모래처럼 튄다
  vec2 side = slope > 1e-4 ? vec2(across.y, -across.x) : vec2(1., 0.), axis = abs(side.x) > abs(side.y) * 1.03 ? vec2(1., 0.) : vec2(0., 1.);
  float lie = dot(side, axis), along = (dot(p, axis) - dot(across, axis) * (d - .19)) * sign(lie);
  float seen = clamp(.05 / aa, 0., 1.);
  gRim = real * exp(-d * 8.);
  d += stray * .014;
  const float w = .014;
  float off = d - ${site ? '(d < .1925 ? .085 : .3)' : '.085'}, line = abs(off);
  gGroove = (1. - smoothstep(w, w + aa, line)) * seen;
  gLip = (smoothstep(w, w * 1.7, line) - smoothstep(w * 2.6, w * 4., line)) * clamp(w * 2. / aa - .35, 0., 1.);
  float gap = .5; vec2 q = vec2((fract(along / gap) - .5) * gap / abs(lie), d - .19);
  float b = length(q);
  float nailed = metal * real * step(.2, fract(seed * 7.7));
  gBolt = (1. - smoothstep(.042, .042 + aa, b)) * seen * nailed;
  // 홈의 벽과 못의 둘레가 누운 기울기. 화면에서 이웃한 점과 견줘 내면 네 점이 한 값을 써서 벽을 따라 톱니가 선다
  float wall = max(aa, .007), dome = max(aa, .018), u = clamp((line - w) / wall, 0., 1.), v = clamp((b - .03) / dome, 0., 1.);
  gTip = (across * sign(off) * u * (1. - u) / wall * ${site ? '.3' : '.072'} - (side * q.x + across * q.y) / max(b, 1e-4) * v * (1. - v) / dome * nailed * ${site ? '.42' : '.12'}) * seen / SCALE;
${site ? `  // 위쪽 테두리의 못에서 녹물이 흘러내린다. 못마다 길이가 다르다
  float fall = d - .19, tail = .12 + .75 * hash11(floor(along / gap) * 3.7 + seed * 91.);
  gWeep = nailed * step(.8, -across.y) * step(0., fall) * (1. - smoothstep(0., tail, fall)) * (1. - smoothstep(.006, .034 + aa, abs(q.x + stray * .03))) * clamp(.07 / aa, 0., 1.);
` : ''}  gGroove = max(gGroove, (smoothstep(.04, .05, b) - smoothstep(.066, .09, b)) * .8 * clamp(.05 / aa, 0., 1.) * nailed);
${site ? `  // 넓은 판의 안쪽을 도는 새김 띠
  float tall = .62, in0 = d - .4;
  if (metal * real > .5 && in0 > 0. && in0 < tall && fract(seed * 13.3) < .6) {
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
  gGroove = gLip = gBolt = gPatina = gWear = gDirt = gRim = ${site ? 'gWeep = ' : ''}gOil = gFine = 0.; gDecal = gTip = vec2(0.); gBent = vec3(0.);
  float n1 = .5, n2 = .5, n3 = .5;
${site ? `  // 변화량은 가지 밖에서 낸다. 가지 안에서 내면 값이 정해지지 않는다
  vec2 faceX = dFdx(face), faceY = dFdy(face); gStone = gCatch = 0.; gFlat = .9; gTilt = vec2(0.);
  // 돌보다 훨씬 어두운 것은 움푹 팬 속이다. 줄눈도 눈발도 없다
  if (metal < .5 && plain > .5 && diffuseColor.g > .012) {
${STONE}
  } else {` : ''}
  // 쇠의 결은 구워 둔 것을 읽는다. 조각마다 자리가 다르고, 뒤집어 만든 짝도 좌우가 똑같이 낡지 않는다
  vec2 on = face / ${(site ? SPREAD.site : SPREAD.body).toFixed(3)} + seed * vec2(7.31, 3.17) + (vSeed < 0. ? .37 : 0.), far = face / ${(site ? SPREAD.site * WIDE.site : SPREAD.body * WIDE.body).toFixed(3)} + seed * vec2(5.3, 2.9);
${site ? `  vec2 onX = faceX / ${SPREAD.site.toFixed(3)}, onY = faceY / ${SPREAD.site.toFixed(3)};
  vec4 relief = textureGrad(uRelief, vec3(on, vGrain), onX, onY), age = textureGrad(uAge, vec3(on, vGrain), onX, onY), wide = textureGrad(uAge, vec3(far, vGrain), onX / ${WIDE.site.toFixed(1)}, onY / ${WIDE.site.toFixed(1)});` : `  vec4 relief = texture(uRelief, vec3(on, vGrain)), age = texture(uAge, vec3(on, vGrain)), wide = texture(uAge, vec3(far, vGrain));`}
  gBent = bentAt(relief) * plain${site ? ' * vec3(.55, .55, .3025)' : ''}; gFine = relief.w - .5;
  n1 = wide.w; n2 = age.y; n3 = relief.w;
  // 새기지 않는 판의 거리는 그을음과 녹과 닳음에만 쓴다. 홈과 못에는 거리가 변하지 않는 작은 조각으로 넘긴다
  if (edge < .02 && plain > .5${site ? ' && metal > .5' : ''}) plate(face, vFace.z > BARE * .5 ? ${HEM} : vFace.z, seed, metal, age.x - .5);
  float tone = ${site ? 'age.w * .35 + wide.w * .65' : 'age.w * .5 + wide.w * .5'}, seat = age.x * .55 + wide.x * .45, worn = age.y * .6 + wide.y * .4;
${site ? '' : `  // 판의 끝에서 이만큼 들어왔다(미터). 끝을 재지 않은 조각은 멀리 있는 것으로 친다.
  // 좁은 면은 테두리 안쪽의 거리를 재지 않으므로, 테두리가 끝나는 데서 그을음과 녹이 이미 다 옅어지도록 거리를 늘려 읽는다
  float hem = vFace.z > BARE * .5 ? vFace.z - BARE : gRim > 0. ? vFace.z * 2.5 + smoothstep(.04, ${HEM}, vFace.z) * .8 : BARE, chip = 0., uneven = 0., harsh = 1.;
  if (uChar > 0.) {
    uneven = smoothstep(.28, .74, vnoise3(vLocal * 1.1 + seed * 31.) * .64 + vnoise3(vLocal * 2.9 + seed * 17.) * .36 + (seat - .42) * .8);
    // 비바람과 불을 많이 맞은 데와 덜 맞은 데가 몸의 큰 덩어리로 갈린다. 온몸을 고르게 닳리면 얼룩무늬로 보인다
    harsh = smoothstep(.36, .64, vnoise3(vLocal * .5 + seed * 23.));
    // 탄 껍질은 판의 끝에서 먼저 벗겨져 밑의 구리가 드러난다. 그을음이 넓은 데와 번갈아 앉는다
    chip = max(mix(-.02, .055, harsh), mix(-.1, .13, (1. - smoothstep(.08, .6, hem)) * (1. - uneven * .8)));
  }
`}  // 닳음: 두드러진 곳과 테두리부터 벗겨진다. 모서리도 고르게 빛나지 않고 군데군데 끊긴다
  float rubbed = smoothstep(.53, .7, worn + gRim * .13 + gLip * .08${site ? '' : ' + chip'});
  gWear = max(rubbed * (.7 + uWear * .15${site ? '' : ' + uChar * .05'}), min(edge * 1.5, 1.) * smoothstep(.34, .58, worn + .03)) * metal${site ? ' * .7' : ''};
  // 검댕과 기름: 우묵한 곳과 홈, 땅에 가까운 곳에 앉는다. 기름이 밴 곳은 검고 번들거린다
  float foul = seat + gGroove * .14 + gRim * .15 - edge * .1 + (1. - smoothstep(${site ? '.5, 9.' : '.3, 4.'}, vWorldP.y)) * .14;
  gDirt = smoothstep(${site ? '.5, .86' : '.44, .7'}, foul) * plain;
  gOil = smoothstep(.5, .64, wide.x * .6 + age.w * .4) * gDirt;
  // 녹청: 홈과 못에서 시작해 아래로 흘러내린다
  float weep = ${site ? 'max(age.z, wide.z) * smoothstep(.3, .5, wide.w * .7 + seat * .3) * 1.7 + gWeep * .85' : 'age.z * smoothstep(.34, .56, wide.w * .7 + seat * .3) * 1.6'};
  float bloom = ${site ? 'smoothstep(.5, .74, seat * .55 + wide.w * .45 + gGroove * .16 + gRim * .12 - edge * .08) * .8' : 'smoothstep(.53, .7, seat * .56 + (1. - wide.y) * .44 + gGroove * .16 + gRim * .1 - edge * .1 - .005)'};
  gPatina = clamp(max(weep, bloom * .85) + gGroove * smoothstep(.42, .6, tone) * .35, 0., 1.) * metal * ${site ? '.95' : '.62'};
${site ? '' : `  // 불에 그을린 붉은 구리인가. 붉은 몫이 초록 몫의 1.95배부터 구리로 치기 시작해 2.7배에서 온전한 구리가 된다. 황동은 두 배에 못 미친다. 그을리지 않은 몸의 구리는 황동처럼 낡는다
  gCopper = smoothstep(1.95, 2.7, diffuseColor.r / max(diffuseColor.g, 1e-4)) * metal * uChar;
  // 구리가 아닌 그을린 쇠는 결과 빛깔을 고르게 누른다. 거칠기가 크게 흔들리면 해를 되비추는 데와 아닌 데가 조각조각 갈려 위장 무늬로 보인다
  float iron = metal * uChar - gCopper; gFine *= 1. - iron * .85; tone = mix(tone, .49, iron * .7);
  tone = mix(tone, .53, gCopper * .35 * (1. - harsh));
  // 상대의 쇠는 불길에 그을어 검다. 밝은 황동일수록 많이 죽어, 겹쳐 서도 밝은 몸이 여명이다. 구리는 어두워져도 붉은빛을 지킨다
  if (uOwn < -.5 && plain > .5) { float bright = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)); vec3 grey = vec3(dot(diffuseColor.rgb, vec3(.2126, .7152, .0722))); diffuseColor.rgb = mix(diffuseColor.rgb, grey, .3 - .3 * gCopper) * mix(.95, .46, smoothstep(.12, .6, bright)); }
`}  float lum = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
  diffuseColor.rgb *= mix(vec3(1.), mix(vec3(${site ? '.6, .52, .45' : '.44, .35, .29'}), vec3(${site ? '1.1, 1.06, 1.' : '1.24, 1.21, 1.14'}), smoothstep(${site ? '.34, .68' : '.36, .62'}, tone)) * (1. - gFine * .3), metal);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${site ? 'vec3(.36, .33, .3)' : 'vec3(.3, .27, .235)'} + vec3(.004, .003, .002), gDirt * ${site ? '.6' : '.68'});
${site ? `  vec3 rust = mix(vec3(.055, .15, .12), vec3(.17, .36, .29), age.x) * (.55 + lum * 1.4);` : `  // 불에 달군 쇠는 판의 끝에서 안쪽으로 검게 탄다. 구리가 가장 뚜렷하다. 탄 폭은 자리마다 다르고, 한가운데에는 광택이 남는다. 쇠의 결을 따라 뿌리면 녹 점이나 벗겨진 칠로 보여, 넓고 부드러운 물결로 흔든다
  float burnt = gCopper + iron * .8;
  if (uChar > 0.) {
    // 구리판은 저마다 다른 날에 갈아 끼운 듯 빛깔이 조금씩 다르다
    diffuseColor.rgb *= mix(vec3(1.), 1.35 * mix(vec3(1.), mix(vec3(.5, .44, .44), vec3(1.16, 1.1, .98), hash11(seed * 57.3 + .7)), .6), gCopper);
    // 망치로 두드려 편 우묵함. 단조한 쇠의 결에서 큰 물결만 남도록 넓게 펴서 흐리게 읽는다. 잔금까지 읽으면 구겨진 은박처럼 보인다
    vec4 blow = texture(uRelief, vec3(face / ${(SPREAD.body * 1.8).toFixed(3)} + seed * vec2(3.7, 9.1), 2.), 2.4);
    gBent.xy += bentAt(blow).xy * burnt * 2.6;
  }
  if (burnt > 0.) {
    gScorch = burnt * (1. - edge) * max(1. - smoothstep(.02, .2 + uneven, hem), smoothstep(.4, 1., uneven) * .35);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.2, .13, .11) + vec3(.004, .002, .0015), gScorch);
    // 그을음이 옅어지는 경계에는 열에 변한 빛깔이 돈다. 갈색에서 보랏빛으로 넘어간다
    float ring = smoothstep(.04, .22, gScorch) * (1. - smoothstep(.24, .62, gScorch));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.46, .2, .1), vec3(.17, .1, .19), smoothstep(.1, .36, gScorch)) * (.25 + lum), ring * .3 * gCopper);
    // 물이 흘러내린 자리는 검게 얼룩진다
    diffuseColor.rgb *= mix(vec3(1.), vec3(.755, .727, .72), burnt * smoothstep(.08, .34, weep));
    // 오래 묵은 구리는 갈아 낸 새 구리보다 빛깔이 옅다
    diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)) * vec3(1.05, .98, .94), .34 * gCopper);
  }
  // 불에 그을린 쇠에는 검붉은 껍질이 앉는다. 구리에는 푸른 녹도 앉는다. 이음매와 홈에서 시작해 물길을 따라 흘러내리므로 판의 한가운데는 비어 있다
  float seam = 1. - smoothstep(.05, .5 + .5 * age.x, hem), green = gCopper * smoothstep(.12, .4, weep + gGroove * .3 + seam * .16) * (.1 + seam) * .9;
  gPatina = max(gPatina, green * .62);
  vec3 rust = mix(mix(vec3(.055, .15, .12), vec3(.17, .36, .29), age.x) * mix(vec3(1.), vec3(.6, .72, .72), gCopper), mix(vec3(.05, .012, .008), vec3(.2, .045, .02), age.x), uChar * (1. - min(green, 1.))) * (.55 + lum * 1.4);`}
  diffuseColor.rgb = mix(diffuseColor.rgb, rust, gPatina * ${site ? '.72' : '.85'});
  // 닳은 모서리와 못 머리는 새 쇠처럼 밝다. 황동은 누렇게, 구리는 주황으로 드러난다
  vec3 fresh = ${site ? 'min(diffuseColor.rgb * 1.45 + vec3(.09, .06, .025), vec3(.9, .7, .42))' : 'mix(min(diffuseColor.rgb * 1.45 + vec3(.09, .06, .025), vec3(.9, .7, .42)), min(diffuseColor.rgb * 1.5 + vec3(.2, .1, .055), vec3(.9, .52, .33)), gCopper)'};
  diffuseColor.rgb = mix(diffuseColor.rgb, fresh, max(gWear * (1. - gPatina * .6), gBolt * .55 * (1. - gPatina)));
  diffuseColor.rgb *= 1. - max(gGroove * (.62 + gDirt * .3), gDecal.r * .7);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13, .3, .24), gDecal.g * .7 * metal);
  diffuseColor.rgb += diffuseColor.rgb * gLip * .35;
${site ? '  }' : ''}
  // 윗면에 쌓인 눈. 결을 따라 가장자리가 뜯긴다
  float upward = normalize(vWorldN).y;
  float bank = ${site ? '(gStone > .5 ? n3 : vnoise3(vWorldP * .42))' : 'n1'} * .6 + n2 * .28 + ${site ? '.06' : 'n3 * .12'};
  gSnow = smoothstep(${site ? '.52, .74' : '.78, .98'}, upward * ${site ? '.86' : '.8'} + bank * .5 ${site ? '' : '- .06'}) * step(${site ? '.24' : '.5'}, upward) * uSnow * plain;
${site ? `  // 바람에 벽 발치로 몰린 눈. 높이가 자리마다 달라서, 어떤 데는 무릎까지 오고 어떤 데는 바닥에 깔린다
  if (vWorldP.y < 3.4) {
    float low = 1. - smoothstep(.0, 1.2 + 2.2 * smoothstep(.3, .7, vnoise3(vWorldP * .17 + 9.)), vWorldP.y);
    gHeap = smoothstep(.5, .62, bank * .55 + low * .62) * step(-.2, upward) * plain * uSnow;
    gSnow = max(gSnow, gHeap);
  }` : ''}
${site ? SNOWED : ''}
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
roughnessFactor += gFine * .5 * step(.5, vSurf.x) + gDirt * .24 - gOil * .34 + gGroove * .3 + gDecal.r * .2;
${site ? '' : `// 매끈한 구리는 해를 거울처럼 되비춰 판 하나가 하얗게 탄다. 탄 자리는 더 거칠다
roughnessFactor += gCopper * .18 + gScorch * .12;
`}roughnessFactor = mix(roughnessFactor, .2 + gFine * .2, max(gWear, gBolt) * .75);
roughnessFactor = mix(roughnessFactor, .78, gPatina * .85);
roughnessFactor = mix(roughnessFactor, .93, gSnow);
${site ? 'if (gStone > .5) roughnessFactor = mix(gFlat, .93, gSnow);\n' : ''}// 멀어서 뭉개진 결은 거칠기로 옮긴다. 반사가 점으로 자글거리지 않고 넓게 번진다
roughnessFactor = scatter(clamp(roughnessFactor, .07, 1.), gBent.z * (1. - gSnow));`,
      )
      .replace('#include <metalnessmap_fragment>', /* glsl */ `float metalnessFactor = mix(vSurf.x, .96, max(gWear, gBolt * .8)) * (1. - gDirt * .3) * (1. - gPatina * .85) * (1. - gSnow);`)
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `#include <normal_fragment_maps>
{
  // 결과 홈과 못은 기울기로, 두툼한 눈은 높이로 눕힌다
  float hgt = ${site ? 'gBank * .12' : 'gSnow * .03'};
  vec2 lean = (gBent.xy + gTip) * (1. - gSnow)${site ? ' + gTilt' : ''}, turn = vec2(sign(vSeed), 1.);
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  // 눈의 턱이 화소 하나 안에서 끝나면 벼랑처럼 서서 까맣게 탄다. 눈이 버틸 만한 비탈까지만 눕힌다
  vec2 lip = vec2(dFdx(hgt), dFdy(hgt)); lip *= min(1., max(length(dpx), length(dpy)) * 1.4 / max(length(lip), 1e-6));
  vec2 rise = lip + vec2(dot(lean, dFdx(vFace.xy) * turn), dot(lean, dFdy(vFace.xy) * turn));
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
  float det = dot(dpx, r1);
  vec3 grad = sign(det) * (rise.x * r1 + rise.y * r2);
  // 모로 누운 면에서는 기울기가 0에 가까워 나눌 수 없다. 그때는 원래 면을 그대로 둔다
  vec3 bent = abs(det) * normal - grad; float big = max(abs(bent.x), max(abs(bent.y), abs(bent.z)));
  if (big > 1e-12) normal = normalize(bent / big);
${site ? `  // 몰린 눈은 벽이 아니라 비탈이다. 땅의 눈과 같은 빛을 받게 위로 눕힌다
  if (gHeap > 0.) normal = normalize(mix(normal, normalize(viewMatrix[1].xyz + normal * .4), gHeap));
` : ''}}`,
      )
      .replace('#include <lights_fragment_maps>', /* glsl */ `#include <lights_fragment_maps>
${site ? '' : 'radiance *= uSky; iblIrradiance *= uSky;'}`)
      .replace('#include <dithering_fragment>', 'gl_FragColor.rgb = pressed(gl_FragColor.rgb);')
      .replace('#include <opaque_fragment>', /* glsl */ `#include <opaque_fragment>
${site ? '' : `// 누구의 몸인지 알파에 적는다: 1 그 밖, 2 여명, 17 상대. pipeline.ts의 WHO_GLSL이 푼다
gl_FragColor.a = uLoose > .5 ? 1. : uOwn > .5 ? 2. : uOwn < -.5 ? 17. : 1.;`}`)
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
${site ? '' : `// 여명이 단 것의 불은 여명의 빛으로 탄다. 붉은 불과 보랏빛만 바뀌고 등불과 새김, 수정은 남는다
if (uOwn > .5 && vSurf.z > .01 && vSurf.y >= .1) {
  vec3 p = diffuseColor.rgb;
  float alien = max(1. - smoothstep(.2, .3, p.g / max(p.r, 1e-4)), smoothstep(1.1, 1.3, p.b / max(p.g, 1e-4)));
  diffuseColor.rgb = mix(p, vec3(.098, .871, .509) * dot(p, vec3(.2126, .7152, .0722)) / .68, alien);
}`}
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
} else {
  totalEmissiveRadiance += diffuseColor.rgb * vSurf.z * uGlow;
}
totalEmissiveRadiance += gCutGlow${site ? ' + vec3(1.1, .62, .22) * gLens' : ''};
${site ? '' : '// 해를 등지고 나아가는 동안 카메라가 보는 등에도 찬 하늘빛이 들어 판이 갈려 보이게 한다\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.55, .75, 1.) * uBack * clamp(dot(normalize(vWorldN), vec3(.51, .61, -.61)), 0., 1.) * step(vSurf.z, .01);'}
{
  float fr = pow(1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0., 1.), 2.);
  totalEmissiveRadiance += vec3(1.6, .6, .16) * uHit * (fr * fr * 1.5 + .015 + gGroove * 1.1);
}`,
      );
  };
  // 셰이더와 값은 몸과 함께 쓰고 번호만 뗀다
  const scrap = material.clone();
  scrap.customProgramCacheKey = material.customProgramCacheKey;
  scrap.onBeforeCompile = (shader, renderer) => {
    material.onBeforeCompile(shader, renderer);
    shader.uniforms['uLoose'] = { value: 1 };
  };
  return { material, scrap, uniforms };
}
