// 돌과 눈과 얼음의 결을 굽는 식. 불러올 때 한 번만 돈다.
// 층마다 두 걸음이다. 첫 걸음(relief)은 높이(미터)와 밝기를 그리고, 둘째 걸음(compose)은 높이의 기울기와 틈의 그늘을 내어 한 장에 묶는다.
// 모든 잡음은 한 장의 폭을 정수 칸으로 나눠 되풀이하므로 네 변이 이어진다.

import { NOISE_GLSL } from './noise';

/** 층의 차례. 셰이더의 상수와 같다. */
export const LAYERS = ['WALL', 'SLAB', 'GRAIN', 'DRIFT', 'PACK', 'ICE', 'WEAR', 'SCAR', 'ROCK', 'FIELD'] as const;
type Layer = (typeof LAYERS)[number];

/** 한 장의 크기. 열 장에 1024면 밉맵까지 56MB다. */
export const SIZE = 1024;

/** 한 장이 덮는 폭(미터). SCAR는 반지름 1로 잰 자리의 폭이다. */
export const SPAN: Record<Layer, number> = { WALL: 9.2, SLAB: 14, GRAIN: 2.4, DRIFT: 16, PACK: 8, ICE: 12, WEAR: 1, SCAR: 2.8, ROCK: 360, FIELD: 320 };
/** 높이를 0~1에 담는 범위: 가장 낮은 곳과 폭(미터). 그림자를 드리울 때 미터로 되돌린다. */
const DEEP: Record<Layer, readonly [number, number]> = {
  WALL: [-0.02, 0.15], SLAB: [-0.04, 0.2], GRAIN: [-0.02, 0.04], DRIFT: [-0.08, 0.28], PACK: [-0.08, 0.14], ICE: [0, 1], WEAR: [0, 1], SCAR: [-0.5, 0.7], ROCK: [0, 40], FIELD: [0, 1],
};
/** 기울기를 0~1에 담을 때의 최대값. 넘는 것은 잘린다. */
const STEEP: Record<Layer, number> = { WALL: 2, SLAB: 2, GRAIN: 1, DRIFT: 0.8, PACK: 0.8, ICE: 0.5, WEAR: 1, SCAR: 1.6, ROCK: 2.5, FIELD: 1 };

/** 층마다의 값을 내주는 셰이더 함수. */
const pick = (name: string, of: (k: Layer) => number): string => `float ${name}(int k){ ${LAYERS.map((k, i) => `if (k == ${i}) return ${of(k).toFixed(3)};`).join(' ')} return 1.; }`;
/** 층의 번호. 읽는 셰이더도 같은 이름을 쓴다. */
export const LAYER_GLSL = LAYERS.map((k, i) => `const int ${k} = ${i};`).join(' ');

/** 굽는 셰이더가 함께 쓰는 잡음. n은 한 장을 나누는 칸의 수라서 반드시 정수여야 한다. */
export const TILE_GLSL = /* glsl */ `
float h1(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
/** 칸의 번호를 한 바퀴 돌린다. mod(19., 19.)이 0이 아니라 19가 되는 그래픽 카드가 있어 반 칸을 밀어 잰다. */
vec2 wrap(vec2 i, vec2 n){ return mod(i + .5, n) - .5; }
vec2 way(vec2 i, vec2 n, float s){ float a = h2(wrap(i, n) + s) * 6.2831853; return vec2(cos(a), sin(a)); }
/** 기울기 잡음. 대략 -1에서 1 사이다. 값 잡음보다 덩어리가 뭉치지 않는다. */
float gn(vec2 p, vec2 n, float s){ vec2 i = floor(p), f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.);
  float a = dot(way(i, n, s), f), b = dot(way(i + vec2(1., 0.), n, s), f - vec2(1., 0.));
  float c = dot(way(i + vec2(0., 1.), n, s), f - vec2(0., 1.)), d = dot(way(i + vec2(1., 1.), n, s), f - vec2(1., 1.));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 1.45; }
/** 겹친 잡음. uv는 한 장에서 0~1, n은 가장 큰 결의 칸 수. */
float gf(vec2 uv, vec2 n, int oct, float s){ float a = .55, r = 0.; for (int i = 0; i < 9; i++) { if (i >= oct) break; r += a * gn(uv * n, n, s + float(i) * 17.); n *= 2.; a *= .5; } return r; }
/** 등성이가 선 잡음. 0~1이고 1이 등성이다. 앞 결이 낮은 자리는 뒤 결도 잠잠하다. */
float gr(vec2 uv, vec2 n, int oct, float s){ float a = .5, r = 0., keep = 1.; for (int i = 0; i < 9; i++) { if (i >= oct) break; float v = 1. - abs(gn(uv * n, n, s + float(i) * 13.)); v *= v; r += a * v * keep; keep = clamp(v * 1.5, 0., 1.); n *= 2.; a *= .5; } return r; }
/** 칸마다 점 하나. x 가장 가까운 점까지, y 이웃과의 경계까지(칸의 폭으로 잰 거리), z 그 칸의 난수. */
vec3 cells(vec2 p, vec2 n, float s, float jit){ vec2 i = floor(p), f = fract(p), mr = vec2(0.), mg = vec2(0.); float md = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), r = g + .5 + (h22(wrap(i + g, n) + s) - .5) * jit - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  float e = 9.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(float(x), float(y)), r = g + .5 + (h22(wrap(i + g, n) + s) - .5) * jit - f; if (dot(mr - r, mr - r) > 1e-5) e = min(e, dot(.5 * (mr + r), normalize(r - mr))); }
  return vec3(sqrt(md), e, h2(wrap(i + mg, n) + s + 71.)); }
mat2 spin(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
/** 네모의 안쪽으로 잰 거리. a와 b는 가까운 두 변까지, r은 둥근 귀의 반지름. */
float inBox(float a, float b, float r){ if (a < r && b < r) return r - length(vec2(r - a, r - b)); return min(a, b); }
const vec2 FREE = vec2(4096.);
`;

/** 층마다의 높이와 밝기. relief가 내는 값은 x 높이(미터), y 밝기이고 z와 w는 층마다 뜻이 다르다. 한 셰이더에 한 층만 넣는다. */
export const RELIEF: Record<Layer, string> = {
  WALL: /* glsl */ `
/** 다듬은 돌덩이 하나. q는 왼쪽 아래 귀에서 잰 자리, size는 돌의 크기. */
vec4 ashlar(vec2 q, vec2 size, vec2 uv, vec2 id){
  float pick = h2(id + 3.1), odd = h2(id + 17.7), old = h2(id + 21.3);
  float a = min(q.x, size.x - q.x), b = min(q.y, size.y - q.y);
  float nick = gf(uv, vec2(23.), 5, 5.), wear = gf(uv, vec2(6.), 3, 11.), grit = gf(uv, vec2(128.), 2, 13.);
  // 깨진 모서리: 모난 조각으로 떨어진다. 돌마다 닳은 정도가 다르다
  vec2 bent = uv + vec2(gn(uv * 40., vec2(40.), 15.), gn(uv * 40., vec2(40.), 16.)) * .006;
  vec3 flake = cells(bent * 26., vec2(26.), 19., .95), crumb = cells(bent * 74., vec2(74.), 20., .95);
  float d = inBox(a, b, .04) + nick * .02 - .008;
  float lost = clamp(old * .9 + wear * .8, 0., 1.);
  d -= smoothstep(.0, .22, flake.y) * step(1. - lost * .4, flake.z) * (.03 + .13 * flake.z * lost);
  d -= smoothstep(.0, .2, crumb.y) * step(.62, crumb.z) * .03;
  vec2 far = vec2(h2(id + 5.) < .5 ? q.x : size.x - q.x, h2(id + 6.) < .55 ? size.y - q.y : q.y);
  float bite = far.x * mix(.5, 1.2, odd) + far.y - mix(.1, .66, h2(id + 7.)) + nick * .1 + (flake.z - .5) * .14;
  float open = min(d, mix(9., bite * .6, step(h2(id + 8.), .36)));
  const float seam = .02;                             // 줄눈의 반폭
  float k = clamp((open - seam) / .085, 0., 1.);
  float face = 1. - pow(1. - k, 2.4);                 // 둥글게 닳은 모서리
  float body = face * .055, mortar = 1. - smoothstep(0., .02, open - seam);
  // 둘레 한 뼘은 곱게 밀고, 가운데는 정으로 쪼아 남긴 면이 도톰하다. 오래 닳은 돌은 자국이 옅다
  float raw = smoothstep(.1, .17, d + nick * .03) * step(.26, pick), kept = mix(1., .3, old) * clamp(.75 + wear, .2, 1.2);
  vec2 t = spin(mix(-1., 1., odd) + (odd > .5 ? .3 : -.3)) * (q + id * 5.3);
  float veer = gn(t * 1.3, FREE, 9.);
  float dent = max(-gn(t * vec2(2.2, 13.) + vec2(veer, veer * 1.6), FREE, 31.) - .06, 0.) + max(-gn(t * vec2(5.1, 27.) + vec2(veer * 2., 0.), FREE, 32.) - .12, 0.) * .5;
  vec3 hole = cells(t * 8.5 + veer * .7, FREE, 41., 1.);
  float pit = (1. - smoothstep(.03, .1 + .34 * hole.z, hole.x)) * step(.3, hole.z);
  float chisel = mix(dent * 1.5, pit * .6, step(.74, pick)) * kept;
  body += raw * (.012 - chisel * .02) + grit * .0014 * face;
  // 얇게 떨어져 나간 겉. 한 번에 한 켜씩, 모난 테두리로 벗겨진다
  float skin = gf(uv, vec2(5.), 3, 47.) + (1. - smoothstep(0., .45, d)) * .2 + (flake.z - .5) * .16 + (old - .5) * .2;
  float spall = smoothstep(.36, .375, skin) * face, deep = smoothstep(.56, .575, skin) * face;
  body -= spall * (.013 + gf(uv, vec2(36.), 4, 53.) * .009) + deep * .016;
  // 돌을 가로지르는 금
  float path = q.x - size.x * mix(.3, .7, odd) - (q.y - size.y * .5) * mix(-.7, .7, h2(id + 9.)) - gn(vec2(q.y * 1.9, id.x * 7.), FREE, 61.) * .3 - gn(vec2(q.y * 7., id.y * 3.), FREE, 62.) * .07;
  float split = (1. - smoothstep(.005, .022, abs(path))) * step(.72, h2(id + 10.)) * smoothstep(.0, .4, .45 + gn(q * 1.1, FREE, 63.));
  body -= split * .03 * face;
  // 돌마다 앉은 깊이와 기울기가 조금씩 달라 낮은 해에 면마다 밝기가 갈린다
  vec2 lean = (h22(id + 29.) - .5) * vec2(.04, .05);
  body += face * ((h2(id + 12.) - .5) * .026 + dot(q - size * .5, lean));
  // 밝기: 돌마다 다른 바탕, 광물 알갱이, 물이 스민 윗변, 때가 낀 줄눈 둘레
  float tone = .53 + (h2(id + 2.) - .5) * .4 + gf(uv, vec2(4.), 5, 67.) * .2 + grit * .1 + gf(uv, vec2(46.), 3, 70.) * .07;
  tone += spall * .12 + deep * .07 - raw * chisel * .22 - split * .25;
  float damp = smoothstep(.05, .7, gn(vec2(uv.x * 26., q.y * .4), vec2(26., 4096.), 73.) + gn(vec2(uv.x * 71., q.y * .9), vec2(71., 4096.), 74.) * .4 + .24) * smoothstep(size.y * .1, size.y, q.y);
  tone -= (damp * .17 + (1. - smoothstep(0., .22, open + nick * .08)) * .14) * face;
  tone = mix(tone, .27 + nick * .16 + grit * .08, mortar);
  body = mix(body, .006 + nick * .008 + grit * .002, mortar);
  return vec4(body, tone, mortar, spall);
}
vec4 relief(vec2 uv){
  // 네 켜. 셋째 켜는 반 높이의 잔돌 두 줄이다
  float row = floor(uv.y * 4.), y = fract(uv.y * 4.), sub = 0., tall = 2.3;
  float n = row < .5 ? 2. : row < 1.5 ? 3. : row < 2.5 ? 4. : 2.;
  if (row > 1.5 && row < 2.5) { sub = floor(y * 2.); y = fract(y * 2.); tall = 1.15; n = sub < .5 ? 4. : 3.; }
  float line = row + sub * .5 + 1.;
  float x = uv.x * n + h1(line * 5.7), k = floor(x);
  float left = k + (h2(vec2(wrap(vec2(k), vec2(n)).x, line * 3.)) - .5) * .42, right = k + 1. + (h2(vec2(wrap(vec2(k + 1.), vec2(n)).x, line * 3.)) - .5) * .42;
  if (x < left) { right = left; k -= 1.; left = k + (h2(vec2(wrap(vec2(k), vec2(n)).x, line * 3.)) - .5) * .42; }
  else if (x > right) { left = right; k += 1.; right = k + 1. + (h2(vec2(wrap(vec2(k + 1.), vec2(n)).x, line * 3.)) - .5) * .42; }
  float wide = 9.2 / n;
  return ashlar(vec2((x - left) * wide, y * tall), vec2((right - left) * wide, tall), uv, vec2(wrap(vec2(k), vec2(n)).x + 1., line * 2.));
}
`,
  SLAB: /* glsl */ `
/** 광장의 판석 넉 장. 저마다 다르게 낡았다. 성한 것, 셋으로 깨져 내려앉은 것, 잔돌로 때운 것, 겉이 벗겨진 것. */
vec4 relief(vec2 uv){
  vec2 g = floor(uv * 2.), q = fract(uv * 2.) * 7.; float kind = g.x + g.y * 2.;
  vec2 id = g + 1.;
  float a = min(q.x, 7. - q.x), b = min(q.y, 7. - q.y);
  float nick = gf(uv, vec2(34.), 5, 81.), wear = gf(uv, vec2(5.), 3, 83.), grit = gf(uv, vec2(200.), 2, 84.);
  vec2 bent = uv + vec2(gn(uv * 50., vec2(50.), 85.), gn(uv * 50., vec2(50.), 86.)) * .005;
  vec3 flake = cells(bent * 34., vec2(34.), 87., .95), crumb = cells(bent * 110., vec2(110.), 88., .95);
  float chip = smoothstep(.0, .22, flake.y) * step(.66 - wear * .3, flake.z) * (.05 + .16 * flake.z) + smoothstep(.0, .2, crumb.y) * step(.6, crumb.z) * .035;
  float d = inBox(a, b, .07) + nick * .025 - .01 - chip;
  float open = d, sunk = 0., inner = 9.; vec2 lean = (h22(id + 3.) - .5) * .012; float shade = 0.;
  if (kind > .5 && kind < 1.5) {
    // 깨진 석장: 조각마다 다른 쪽으로 기울어 앉았다
    vec2 w = q + vec2(gn(q * 1.1, FREE, 5.), gn(q * 1.1, FREE, 6.)) * .3 + vec2(gn(q * 5., FREE, 7.), gn(q * 5., FREE, 8.)) * .05;
    vec3 part = cells(w / 7. * 2.05 + .3, FREE, 12., .95);
    inner = part.y * 3.4 - .018 - max(nick, 0.) * .03;
    sunk = (part.z - .5) * .06; lean = (vec2(h1(part.z * 91.), h1(part.z * 57.)) - .5) * .035; shade = (part.z - .5) * .12;
  } else if (kind > 1.5 && kind < 2.5) {
    // 잔돌로 때운 자리: 한 줄에 셋, 넉 줄
    float row = floor(q.y / 1.75), n = 3. + mod(row, 2.), x = q.x / 7. * n + (h1(row * 3.3 + 2.) - .5) * .3, k = clamp(floor(x), 0., n - 1.);
    vec2 s = vec2(q.x - (k - (h1(row * 3.3 + 2.) - .5) * .3) * 7. / n, q.y - row * 1.75);
    float l = k < .5 ? 9. : s.x, r = k > n - 1.5 ? 9. : 7. / n - s.x, lo = row < .5 ? 9. : s.y, hi = row > 2.5 ? 9. : 1.75 - s.y;
    inner = inBox(min(l, r), min(lo, hi), .06) + nick * .02 - .03 - chip * .7;
    vec2 one = vec2(k + 1., row + 7.); sunk = (h2(one) - .5) * .04; lean = (h22(one) - .5) * .03; shade = (h2(one + 9.) - .5) * .24;
  }
  open = min(open, inner);
  float e = clamp((open - .02) / .12, 0., 1.), face = 1. - pow(1. - e, 2.2), mortar = 1. - smoothstep(0., .03, open - .02);
  float body = face * .06;
  // 곧은 자국: 돌을 켠 톱날이 지나간 골과, 무거운 것을 끌고 간 긁힘
  vec2 t = spin(h2(id + 11.) * .5 - .25 + (kind > 2.5 ? 1.57 : 0.)) * q;
  float saw = gn(vec2(t.x * .28, t.y * 9.), FREE, 21.) * .5 + gn(vec2(t.x * .5, t.y * 23.), FREE, 22.) * .3;
  float drag = smoothstep(.34, .5, gn(vec2(dot(q, vec2(.21, .13)), dot(q, vec2(-3.1, 5.2))), FREE, 25.)) * smoothstep(.1, .4, wear + .2);
  body += face * (saw * .005 * (1. - smoothstep(-.3, .2, wear)) - drag * .006 + grit * .0016 + gf(uv, vec2(24.), 3, 27.) * .004);
  // 겉이 벗겨진 켜. 넷째 장은 거의 다 벗겨졌다
  float skin = gf(uv, vec2(6.), 4, 31.) + (flake.z - .5) * .12 + (kind > 2.5 ? .24 : -.06) + (1. - smoothstep(0., .5, open)) * .1;
  float spall = smoothstep(.3, .315, skin) * face, deep = smoothstep(.48, .495, skin) * face;
  body -= spall * (.012 + gf(uv, vec2(48.), 4, 33.) * .009) + deep * .014;
  // 테두리에 돌려 판 홈
  float groove = (1. - smoothstep(.028, .06, abs(min(a, b) - .56))) * (kind < .5 || kind > 2.5 ? 1. : 0.) * (1. - spall) * smoothstep(-.45, -.1, wear + .3);
  body -= groove * .022;
  // 곰보: 얼었다 녹으며 팬 자리
  vec3 hole = cells(bent * 62., vec2(62.), 35., 1.);
  float pit = (1. - smoothstep(.02, .08 + .36 * hole.z, hole.x)) * step(.74 - wear * .5, hole.z);
  body -= pit * .006 * face;
  body += face * (sunk + (h2(id + 13.) - .5) * .02 + dot(q - 3.5, lean));
  float tone = .5 + (h2(id + 15.) - .5) * .22 + shade + gf(uv, vec2(5.), 5, 37.) * .2 + grit * .09 + gf(uv, vec2(60.), 3, 39.) * .07;
  tone += spall * .1 + deep * .06 - pit * .12 - groove * .16 - drag * .05;
  tone -= (1. - smoothstep(0., .35, open + nick * .12)) * .16;
  tone = mix(tone, .24 + nick * .14 + grit * .08, mortar);
  body = mix(body, .004 + nick * .01 + grit * .003, mortar);
  return vec4(body, tone, mortar, spall);
}
`,
  GRAIN: /* glsl */ `
/** 돌의 잔결. 가까이 다가섰을 때만 큰 결 위에 얹는다. 정이 스친 골, 광물 알갱이, 작은 곰보. */
vec4 relief(vec2 uv){
  float veer = gf(uv, vec2(4.), 3, 101.), worn = gf(uv, vec2(7.), 3, 103.);
  // 정이 비스듬히 스친 골. 정수 배로만 기울여 네 변이 이어진다. 줄마다 끊기는 자리와 깊이가 다르다
  float line = uv.x * -14. + uv.y * 21. + veer * 1.5, lane = mod(floor(line) + .5, 7.) - .5, side = fract(line);
  float along = uv.x * 12. + uv.y * 8., bite = gn(vec2(along + h1(lane + 3.) * 9., lane), vec2(4., 7.), 104.);
  float cut = smoothstep(.0, .16, side) * (1. - smoothstep(.16, .62, side)) * smoothstep(-.25, .3, bite) * smoothstep(-.3, .1, worn);
  float body = -cut * .006 + gf(uv, vec2(20.), 5, 105.) * .006 + gf(uv, vec2(150.), 2, 107.) * .0018;
  vec3 hole = cells(uv * 34. + veer, vec2(34.), 109., 1.), seed = cells(uv * 92., vec2(92.), 111., 1.);
  float pit = (1. - smoothstep(.02, .06 + .36 * hole.z, hole.x + gn(uv * 128., vec2(128.), 112.) * .06)) * step(.6, hole.z);
  float speck = (1. - smoothstep(.12, .36, seed.x)) * step(.55, seed.z), mica = (1. - smoothstep(.1, .3, seed.x)) * step(seed.z, .08);
  body -= pit * .0045;
  float tone = .52 + gf(uv, vec2(10.), 6, 113.) * .34 - speck * .2 + mica * .32 - pit * .22 - cut * .12;
  return vec4(body, tone, 0., 0.);
}
`,
  DRIFT: /* glsl */ `
/** 바람에 쓸린 눈. u가 바람을 따라간다. 길게 깎인 등과 그 앞의 가파른 턱, 층층이 굳은 겉, 그 위를 가로지르는 잔물결. */
vec4 relief(vec2 uv){
  vec2 bend = vec2(gf(uv, vec2(2., 4.), 3, 121.), gf(uv, vec2(2., 5.), 3, 123.));
  vec2 p = uv + bend * vec2(.05, .024);
  // 바람을 따라 길게 선 등. 큰 등 사이로 잔 등이 갈라져 나온다. 높은 데일수록 바람 아래쪽으로 밀려 코가 선다
  float slow = gf(uv, vec2(2., 3.), 3, 142.), b0 = 1. - abs(gn(p * vec2(2., 9.), vec2(2., 9.), 125.));
  p.x -= b0 * b0 * .05;
  float b1 = 1. - abs(gn(p * vec2(2., 11.) + .37, vec2(2., 11.), 126.) + gn(p * vec2(7., 23.), vec2(7., 23.), 127.) * .22);
  float b2 = 1. - abs(gn(p * vec2(5., 29.) + .11, vec2(5., 29.), 128.) + gn(p * vec2(13., 61.), vec2(13., 61.), 129.) * .25);
  float body = pow(b1, 3.) * .1 + pow(b2, 3.) * .034 * smoothstep(.2, .8, b1) + slow * .07;
  // 굳은 겉이 켜로 깎인 턱. 바람을 맞는 코마다 한두 겹 진다
  float field = (gf(p, vec2(4., 13.), 3, 130.) * .6 + b1 * .5 + gn(p * vec2(31., 67.), vec2(31., 67.), 132.) * .035) * 4.2, level = fract(field), crust = smoothstep(-.05, .3, gf(uv, vec2(3.), 3, 131.));
  float shelf = smoothstep(.0, .1, level) - level;
  body += shelf * .022 * crust;
  // 잔물결: 바람을 가로질러 선다. 골은 넓고 등은 좁다. 등줄기에서는 지워진다
  float phase = uv.x * 46. + gf(uv, vec2(3., 9.), 3, 133.) * 2.6 + gn(uv * vec2(6., 38.), vec2(6., 38.), 135.) * .22, wave = .5 + .5 * cos(phase * 6.2831853);
  float still = smoothstep(-.12, .34, gf(uv, vec2(3., 4.), 3, 137.)) * (1. - crust * .6) * (1. - pow(b1, 4.));
  body += wave * wave * .012 * still;
  float grit = gf(uv, vec2(128.), 3, 139.);
  body += grit * .003 + gf(uv, vec2(38.), 3, 140.) * .006;
  // 밝기 자리에는 굳은 정도를 적는다. 굳은 겉은 매끈하고 어둡고, 갓 날린 가루는 거칠고 희다
  float hard = clamp(.46 + crust * .16 + shelf * .2 * crust + (pow(b1, 4.) - .3) * .22 - wave * .12 * still + grit * .1 + gf(uv, vec2(7.), 5, 143.) * .26, 0., 1.);
  return vec4(body, hard, crust, 0.);
}
`,
  PACK: /* glsl */ `
/** 밟혀 다져진 눈. 눌린 자리의 판판한 바닥과 부서진 턱, 썰매가 지나간 두 줄, 흩어진 덩이. */
vec4 relief(vec2 uv){
  vec2 bend = vec2(gf(uv, vec2(9.), 4, 151.), gf(uv, vec2(9.), 4, 153.)), w = uv + bend * .05;
  vec3 tread = cells(w * 8., vec2(8.), 155., .95), clod = cells(uv * 29. + bend * 1.6, vec2(29.), 157., 1.), crumb = cells(uv * 83. + bend, vec2(83.), 159., 1.);
  float soft = gf(uv, vec2(6.), 3, 160.);
  // 눌린 자리: 저마다 다른 깊이로 꺼지고 한쪽 턱만 또렷하다
  float pressed = smoothstep(.0, .05 + .2 * smoothstep(-.2, .3, soft), tread.y) * step(.3, tread.z), body = -pressed * (.008 + .034 * tread.z);
  // 썰매가 지나간 두 줄. 여러 번 지나가 겹친다
  float lane = uv.y * 8. + gn(vec2(uv.x * 2., .5), vec2(2., 1.), 161.) * .55, rut = 9.;
  for (int i = 0; i < 4; i++) { float at = i == 0 ? 2.1 : i == 1 ? 3.25 : i == 2 ? 2.42 : 3.57; rut = min(rut, abs(mod(lane + float(i / 2) * gn(vec2(uv.x * 3., 2.5), vec2(3., 4.), 162.) * .5 - at + 4., 8.) - 4.) + float(i / 2) * .035); }
  float worn = smoothstep(-.4, .05, gf(uv, vec2(5., 7.), 3, 163.) + .14), groove = (1. - smoothstep(.06, .1, rut)) * worn;
  body = mix(body, -.05, groove) + (smoothstep(.08, .13, rut) - smoothstep(.13, .3, rut)) * .016 * worn;
  float loose = 1. - groove, lump = (1. - smoothstep(.06, max(.55 * clod.z, .07), clod.x)) * step(.5, clod.z);
  body += (lump * .03 + (1. - smoothstep(.0, max(.62 * crumb.z, .01), crumb.x)) * step(.68, crumb.z) * .011) * loose;
  body += gf(uv, vec2(11.), 6, 165.) * .034 * (1. - groove * .8) + gf(uv, vec2(128.), 2, 167.) * .0026;
  float hard = clamp(.4 + pressed * .2 * tread.z + groove * .34 - lump * .24 + gf(uv, vec2(9.), 6, 169.) * .34, 0., 1.);
  return vec4(body, hard, 0., 0.);
}
`,
  ICE: /* glsl */ `
/** 얼음의 속. x 흰 금, y 기포, z 뿌연 정도, w 겉에 낀 성에. 읽을 때 금과 기포를 서로 다른 깊이에서 가져온다. */
vec4 relief(vec2 uv){
  vec2 bend = vec2(gf(uv, vec2(5.), 5, 181.), gf(uv, vec2(5.), 5, 183.)), w = uv + bend * .02;
  float n1 = gf(uv, vec2(3.), 4, 185.), n2 = gf(uv, vec2(17.), 4, 187.);
  // 길게 가로지르는 금. 정수로 잰 여섯 방향이라 네 변이 이어진다. 금마다 한쪽으로 흰 벽이 비쳐 내려간다
  float fine = 0., sheet = 0.;
  for (int i = 0; i < 6; i++) {
    vec2 to = i == 0 ? vec2(1., 2.) : i == 1 ? vec2(2., -1.) : i == 2 ? vec2(1., -3.) : i == 3 ? vec2(3., 2.) : i == 4 ? vec2(-2., 3.) : vec2(4., 1.);
    float at = dot(w, to) + h1(float(i) * 9.1 + 4.) + gf(uv, vec2(2.), 2, 170. + float(i)) * .1, off = (fract(at) - .5) / length(to);
    vec2 run = vec2(-to.y, to.x); float here = smoothstep(-.02, .26, gf(uv, vec2(3.), 3, 175. + float(i) * 7.) * 1.5);
    float thick = .0009 + .0016 * h1(float(i) * 3.3 + 1.);
    fine = max(fine, (1. - smoothstep(thick * .5, thick * 1.7, abs(off))) * here * (.7 + n2 * .6));
    sheet = max(sheet, smoothstep(-.001, .001, off) * exp(-max(off, 0.) * 42.) * here * smoothstep(-.3, .4, n2 + gn(vec2(dot(uv, run) * 60., off * 40.), vec2(60., 4096.), 178.) * .5));
  }
  vec3 mid = cells(w * 9. + n2 * .16, vec2(9.), 191., .95), tiny = cells(uv * 41. + n2 * .4, vec2(41.), 193., .95);
  float web = (1. - smoothstep(.004, .026, mid.y)) * smoothstep(.05, .3, n1 + (mid.z - .5) * .5), craze = (1. - smoothstep(.01, .08, tiny.y)) * smoothstep(.2, .46, n1 * .5 + n2 * .8);
  float crack = clamp(fine + sheet * .34 + web * .42 + craze * .34, 0., 1.);
  // 기포: 떼로 모여 층층이 얼었다. 큰 것은 납작한 원반이고 가장자리가 밝다
  float swarm = smoothstep(.02, .4, gf(uv, vec2(6.), 3, 195.) + .06), bubble = 0.;
  for (int i = 0; i < 3; i++) { float n = i == 0 ? 26. : i == 1 ? 57. : 118.; vec3 c = cells(uv * n + bend * (1. + float(i)), vec2(n), 197. + float(i) * 5., 1.); float r = .08 + .32 * c.z;
    bubble = max(bubble, ((1. - smoothstep(r * .82, r, c.x)) * .45 + (1. - smoothstep(.0, r * .3, abs(c.x - r * .8))) * .55) * step(.45, c.z) * (i == 0 ? .75 : 1.)); }
  bubble *= swarm;
  float milk = clamp(.4 + n1 * .5 + n2 * .22 + sheet * .2, 0., 1.);
  float frost = clamp(.5 + gf(uv, vec2(31.), 4, 211.) * .5 + gf(uv + bend * .05, vec2(4., 41.), 3, 213.) * .4, 0., 1.);
  return vec4(crack, bubble, milk, frost);
}
`,
  WEAR: /* glsl */ `
/** 어디에나 얹는 얼룩 넷. x 뭉게뭉게 퍼진 큰 얼룩, y 아래로 흐른 물자국(v가 위), z 그을음의 번짐과 튄 점, w 잘게 뜯긴 가장자리. 모두 0~1에 고르게 퍼진다. */
vec4 relief(vec2 uv){
  vec2 bend = vec2(gf(uv, vec2(4.), 4, 221.), gf(uv, vec2(4.), 4, 223.));
  float cloud = gf(uv + bend * .035, vec2(4.), 7, 225.);
  float drip = 0.;
  for (int i = 0; i < 3; i++) { float n = i == 0 ? 19. : i == 1 ? 47. : 101.; float x = uv.x * n + gf(uv, vec2(5., 9.), 3, 227. + float(i)) * (.5 + float(i) * .4); float lane = gn(vec2(x, uv.y * (i == 2 ? 3. : 2.)), vec2(n, i == 2 ? 3. : 2.), 229. + float(i) * 3.);
    drip += lane * (i == 0 ? .6 : i == 1 ? .5 : .3); }
  drip += gf(uv, vec2(23., 9.), 3, 231.) * .25;
  vec3 dot1 = cells(uv * 37. + bend, vec2(37.), 233., 1.), dot2 = cells(uv * 96., vec2(96.), 235., 1.);
  float soot = gf(uv + bend * .06, vec2(5.), 5, 237.) * .9 + (1. - smoothstep(0., .02 + .4 * dot1.z, dot1.x)) * step(.62, dot1.z) * .5 + (1. - smoothstep(.1, .4, dot2.x)) * step(.7, dot2.z) * .22;
  float torn = gf(uv + bend * .02, vec2(12.), 6, 239.);
  return clamp(.5 + vec4(cloud * .82, drip * .62, soot * .62, torn * .82), 0., 1.);
}
`,
  SCAR: /* glsl */ `
/** 내리친 자리. uv의 가운데가 맞은 곳이고 반지름 1이 폭의 절반의 1/1.4이다. x 높이, y 그을음, z 갈라진 틈. */
vec4 relief(vec2 uv){
  vec2 p = (uv - .5) * 2.8; float r = length(p), a = atan(p.y, p.x);
  float rim = 1. - smoothstep(1.02, 1.36, r), n = gf(uv, vec2(6.), 5, 251.), n2 = gf(uv, vec2(28.), 4, 253.);
  // 한가운데는 잘게 바스러지고, 바깥은 부채꼴로 크게 갈라진다. 바큇살과 고리가 만나 조각이 된다
  vec2 q = p + vec2(gn(p * 3., FREE, 1.), gn(p * 3., FREE, 2.)) * .07 + vec2(gn(p * 11., FREE, 3.), gn(p * 11., FREE, 4.)) * .018;
  float rq = length(q), aq = atan(q.y, q.x);
  float away = 9.; vec3 best = vec3(0.);
  for (int i = 0; i < 9; i++) { float at = (float(i) + (h1(float(i) * 7.1 + 2.) - .5) * .7) / 9. * 6.2831853, reach = .62 + .7 * h1(float(i) * 3.7 + 5.);
    float swing = at + gn(vec2(rq * 3.4, float(i) * 9.), FREE, 7.) * .13; float off = abs(sin((aq - swing) * .5)) * 2. * rq; float w = off / max(1. - rq / reach, .001) ; if (rq < reach && cos(aq - swing) > 0.) away = min(away, w); }
  vec3 part = cells(q * 3.1, FREE, 9., .9), fine = cells(q * 8.5, FREE, 11., .95);
  float web = part.y / 3.1 / max(1. - rq * 1.25, .001), dust = fine.y / 8.5 / max(1. - rq * 2.3, .001);
  float gap = min(away * .9, min(rq < .8 ? web : 9., rq < .42 ? dust * 1.3 : 9.));
  float fissure = (1. - smoothstep(.006, .03, gap)) * rim;
  // 가운데가 꺼지고 조각마다 들렸다
  float bowl = -.2 * (1. - smoothstep(.0, .62, r)) + .05 * smoothstep(.42, .66, r) * (1. - smoothstep(.66, 1.05, r));
  float heave = (part.z - .5) * .17 * (1. - smoothstep(.5, .95, rq)) + (fine.z - .5) * .1 * (1. - smoothstep(.2, .44, rq));
  vec2 lean = vec2(h1(part.z * 71.), h1(part.z * 43.)) - .5;
  float body = (bowl + heave + dot(lean, q - .0) * .1 * (1. - smoothstep(.4, .9, rq)) - fissure * .1 + n2 * .025 * (1. - smoothstep(.3, 1.1, r))) * rim;
  // 그을음은 바깥으로 뻗친다
  float streak = gn(vec2(a * 4.77465, r * 1.1), vec2(30., 4096.), 15.) * .5 + gn(vec2(a * 11.140846, r * 2.3), vec2(70., 4096.), 17.) * .35;
  float soot = clamp((1. - smoothstep(.12, 1.12 + streak * .5, r + n * .16)) * (.82 + n * .4) + streak * .18 * (1. - smoothstep(.5, 1.2, r)), 0., 1.) * rim;
  return vec4(body, soot, fissure, 0.);
}
`,
  ROCK: /* glsl */ `
/** 산의 바위. 켜가 비스듬히 기울어 드러나고, 물과 눈이 깎은 골이 내려간다. */
vec4 relief(vec2 uv){
  vec2 bend = vec2(gf(uv, vec2(4.), 4, 261.), gf(uv, vec2(4.), 4, 263.)), p = uv + bend * .05;
  float ridge = gr(p, vec2(5.), 7, 265.), chute = gr(p, vec2(9., 4.), 5, 267.);
  // 다섯 켜마다 굳기가 되풀이된다. 옆으로 다섯 켜를 오르므로 네 변이 이어진다
  float layer = (uv.y * 25. + uv.x * 5.) + gf(uv, vec2(4.), 5, 269.) * 2., in1 = fract(layer), hard = h1((mod(floor(layer) + .5, 5.) - .5) * 3.1 + 7.);
  float ledge = smoothstep(.0, .3, in1) * (1. - smoothstep(.72, 1., in1)) * hard;
  float body = ridge * 17. + chute * 9. + ledge * 3.6 + gf(uv, vec2(50.), 4, 271.) * 2.2;
  float tone = .42 + (hard - .5) * .34 + ridge * .3 + gf(uv, vec2(9.), 5, 273.) * .2 - (1. - smoothstep(.0, .14, in1)) * .12;
  return vec4(body, tone, 0., 0.);
}
`,
  FIELD: /* glsl */ `
${NOISE_GLSL}
/** 땅의 큰 배치. 얼룩과 얼음 고인 데와 눈둔덕이 어디에 있는지를 정한다. x 얼룩, y 물이 고이는 낮은 데, z 바람이 쌓은 눈의 높이, w 작은 얼룩이다. */
vec4 lie(vec2 p){
  vec2 w = mat2(.83, .56, -.56, .83) * p; float slow = vnoise(p * .05 + 3.), comb = 1. - abs(vnoise(vec2(w.x * .3, w.y * 1.15) + slow * 4.) * 2. - 1.);
  return vec4(fbm(p * .06), fbm(p * .042 + 14.), (slow * 1.5 + vnoise(w * vec2(.13, .34) + 7.) * .6 + comb * comb * .16) / 2.26, fbm(p * .5 + 9.));
}
/** 광장이 한가운데 온다. 네 변의 40미터에서 맞은편의 것으로 넘어가 이어지게 한다. */
vec4 relief(vec2 uv){
  vec2 p = (uv - .5) * 320., on = smoothstep(120., 160., p);
  vec4 sum = vec4(0.);
  for (int i = 0; i < 4; i++) { vec2 far = vec2(float(i & 1), float(i >> 1)), k = mix(1. - on, on, far); if (k.x * k.y > 0.) sum += lie(p - far * 320.) * k.x * k.y; }
  return sum;
}
`,
};

/** 높이의 기울기를 내고, 둘레보다 낮은 자리에 그늘을 넣어 한 장에 묶는다. */
export const COMPOSE_GLSL = /* glsl */ `
${pick('span', (k) => SPAN[k])}
${pick('steep', (k) => STEEP[k])}
${pick('low', (k) => DEEP[k][0])}
${pick('deep', (k) => DEEP[k][1])}
vec4 compose(sampler2D raw, ivec2 at, int k){
  int n = textureSize(raw, 0).x, m = n - 1; float px = span(k) / float(n);
  vec4 c = texelFetch(raw, at, 0);
  if (k == ICE || k == WEAR || k == FIELD) return c;
  float l = texelFetch(raw, ivec2((at.x - 1) & m, at.y), 0).x, r = texelFetch(raw, ivec2((at.x + 1) & m, at.y), 0).x;
  float d = texelFetch(raw, ivec2(at.x, (at.y - 1) & m), 0).x, u = texelFetch(raw, ivec2(at.x, (at.y + 1) & m), 0).x;
  vec2 slope = vec2(r - l, u - d) / (2. * px * steep(k)) * .5 + .5;
  if (k == SCAR) return vec4(slope, c.z, c.y);
  float high = (c.x - low(k)) / deep(k);
  if (k == DRIFT || k == PACK) return vec4(slope, high, c.y);
  // 여덟 쪽을 세 거리에서 올려다본 만큼 어둡다
  float shut = 0.;
  for (int i = 0; i < 24; i++) { float a = float(i) * .7853982 + .3, far = i < 8 ? 2.5 : i < 16 ? 7. : 17.; ivec2 o = ivec2(floor(vec2(cos(a), sin(a)) * far + .5));
    shut += clamp((texelFetch(raw, ivec2((at.x + o.x) & m, (at.y + o.y) & m), 0).x - c.x) / (far * px) - .06, 0., 1.4); }
  shut = clamp(shut / 24. * 1.5, 0., 1.);
  return vec4(slope, high, c.y * (1. - shut * .8));
}
`;

/** 구운 층을 읽는 식. 땅과 도시와 산이 함께 쓴다. NOISE_GLSL의 hash21과 hash22가 먼저 있어야 한다. */
export const READ_GLSL = /* glsl */ `
uniform sampler2DArray uStone;
${LAYER_GLSL}
/** 0~1에 담은 기울기를 되돌린다. 8비트에서 0은 128이다. */
vec2 slopeOf(vec4 t, float steep){ return (t.xy * 2. - 1.00392) * steep; }
/** 가지 안에서도 쓸 수 있게 변화량을 직접 주고 읽는다. span은 한 장이 덮는 폭(미터). */
vec4 stone(int layer, vec2 p, float span, vec2 gx, vec2 gy){ return textureGrad(uStone, vec3(p / span, float(layer)), gx / span, gy / span); }
/** 넓게 번진 얼룩은 비등방으로 거를 까닭이 없다. 픽셀이 덮는 가로와 세로의 가운데 크기로 밉맵을 골라 한 번만 읽는다. mid는 그 크기(미터)의 로그다. */
vec4 blot(int layer, vec2 p, float span, float mid){ return textureLod(uStone, vec3(p / span, float(layer)), mid + log2(${SIZE.toFixed(1)} / span)); }
/** 눈가루의 반짝임. 알갱이를 고르는 칸의 크기를 픽셀에 맞추므로 멀어져도 한 픽셀보다 작아지지 않는다. 카메라가 움직이면 서서히 켜지고 꺼진다. */
float glint(vec2 p, vec2 gx, vec2 gy, vec3 look){
  float level = log2(max(max(length(gx), length(gy)) * 3.2, .03)), base = floor(level), t = level - base, sum = 0.;
  mat2 toPixel = inverse(mat2(gx, gy));
  for (int i = 0; i < 2; i++) {
    float cell = exp2(base + float(i)); vec2 g = p / cell, id = floor(g), at = hash22(id + float(i) + base * 7.) * .7 + .15;
    vec2 off = toPixel * ((g - id - at) * cell);
    float turn = abs(fract(dot(look, vec3(3.1, 5.3, 4.2)) * 2.6 + hash21(id + 31. + base) * 9.) * 2. - 1.);
    sum += exp(-dot(off, off) * 1.7) * smoothstep(.945, 1., turn) * (i == 0 ? 1. - t : t);
  }
  return sum;
}
`;
