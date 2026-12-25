import {
  HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, NoColorSpace, OrthographicCamera, PlaneGeometry, RepeatWrapping, RGBAFormat, ShaderMaterial, UnsignedByteType,
  WebGLArrayRenderTarget, WebGLRenderTarget, type DataArrayTexture, type WebGLRenderer,
} from 'three';
import { NOISE_GLSL, NOISE_UNIFORMS } from './noise';

/**
 * 쇠의 결. 불러올 때 그래픽 카드로 한 번 굽고, 그 뒤로는 밉맵과 비등방 거르기로 읽기만 한다.
 *
 * 층은 다루는 방법으로 나눈다. 색은 굽지 않는다. 색은 도장이 정하고, 결은 그 위에 얹힌다.
 * - 0 판: 두드려 편 황동. 자국이 겹쳐 능선이 서고, 문지른 결이 옆으로 난다
 * - 1 주물: 부어 만든 청동. 모래 자국이 오톨도톨하고 작은 구멍이 있다
 * - 2 단조: 검은 쇠. 크게 눌린 자국 위에 검은 껍질이 앉았다가 군데군데 벗겨졌다
 * - 3 윤: 닳아서 번쩍이는 테두리. 가는 결과 드문 흠이 있다
 *
 * 질감은 두 장이고 둘 다 8비트 선형이다.
 * - relief: xy 기울기, z 기울기 제곱의 평균, w 거칠기의 잔 변화
 * - age: x 때가 앉을 자리, y 먼저 닳을 자리, z 흘러내린 줄기, w 빛깔의 얼룩
 */
const GRAIN = { sheet: 0, cast: 1, forged: 2, burnished: 3 } as const;
const LAYERS = 4;

/** 한 장이 덮는 폭(미터). 조각의 면마다 좌표가 19.3미터의 배수만큼 어긋나 있다(geo/solid.ts의 fan). 그 약수여야 넓은 면의 테두리와 안쪽이 끊기지 않는다. */
export const SPREAD = { body: 19.3 / 5, site: 19.3 / 2 } as const;
/** 얼룩을 한 번 더 크게 읽을 때 결보다 몇 배 넓게 펴는가. 이것도 19.3미터의 약수가 되어야 한다. */
export const WIDE = { body: 2.5, site: 2 } as const;
/** 기울기를 0~1에 담을 때의 끝. 이보다 가파른 것은 여기서 잘린다. */
const STEEP = 0.4;

/** 굽는 동안 높이를 재는 자. 한 장이 거신의 몸에 붙었을 때의 밀리미터다. */
const SPAN_MM = (SPREAD.body * 1000).toFixed(1);

const TILED = /* glsl */ `
const float SPAN = ${SPAN_MM};
// 나눗셈을 역수로 바꿔 셈하는 기기에서는 mod(41., 41.)이 41이 된다. 반 칸 밀어 나눠 이음매를 지킨다
vec2 pick(vec2 i, vec2 n, float s){ return hash22(i - n * floor((i + .5) / n) + s * 37.7 + 1.5); }
float slopeAt(vec2 i, vec2 f, vec2 n, float s){ return dot(pick(i, n, s) * 2. - 1., f); }
/** 되풀이되는 물결. n칸마다 처음으로 돌아온다. 대략 -1에서 1. */
float swell(vec2 uv, vec2 n, float s){
  vec2 p = uv * n, i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return 1.5 * mix(mix(slopeAt(i, f, n, s), slopeAt(i + vec2(1., 0.), f - vec2(1., 0.), n, s), u.x),
                   mix(slopeAt(i + vec2(0., 1.), f - vec2(0., 1.), n, s), slopeAt(i + vec2(1., 1.), f - vec2(1., 1.), n, s), u.x), u.y);
}
/** 기울어진 물결. 격자가 축과 나란하면 잔결에서 줄이 비친다. 실제 칸 수는 n의 2.24배다. */
float slant(vec2 uv, float n, float s){ return swell(vec2(2. * uv.x + uv.y, 2. * uv.y - uv.x), vec2(n), s); }
/** 물결을 다섯 겹 쌓는다. 대략 -1에서 1. */
float billow(vec2 uv, vec2 n, float s){
  float a = .55, sum = 0.;
  for (int k = 0; k < 5; k++) { sum += a * swell(uv, n, s + float(k) * 3.1); n *= 2.; a *= .5; }
  return sum;
}
`;

/**
 * 높이를 빚는다. x 높이(mm), y 거칠기의 잔 변화(-1~1), z 새로 긁혀 속이 드러난 곳, w 껍질이나 얼룩.
 * 결마다 셰이더를 따로 만든다. 셰이더 하나는 코어 하나로만 만들어지므로, 넷을 하나로 묶으면 처음 켤 때 이것 하나를 3초 넘게 기다린다.
 */
const clayOf = (grain: number): string => /* glsl */ `
const int uGrain = ${grain}; uniform float uSize;
${NOISE_GLSL}
${TILED}
/** 겹친 망치 자국. n은 짝수다(절반짜리 물결로 비틀기 때문이다). 한 번 칠 때마다 둥글게 눌리고, 겹친 곳은 더 낮은 쪽만 남는다. 치지 않은 곳은 편평하다. x 높이(mm), y 자국과 자국이 만난 능선. */
vec2 hammer(vec2 uv, float n, float s, float deep, float often){
  vec2 p = uv * n + vec2(swell(uv, vec2(n * .5), s + 20.), swell(uv, vec2(n * .5), s + 21.)) * .22, i = floor(p), f = p - i;
  float sum = 1., low = 0., next = 0., soft = 4.5 / deep;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), r = pick(i + g, vec2(n), s), t = pick(i + g, vec2(n), s + 4.), q = pick(i + g, vec2(n), s + 9.);
    if (q.x > often) continue;
    vec2 d = f - g - r; float a = .5 + (t.x - .5) * 1.5, c = cos(a), e = sin(a);
    d = vec2(d.x * c + d.y * e, (d.y * c - d.x * e) * mix(1., 1.5, t.y)) / mix(.55, .98, q.y);
    // often은 자리마다 달라진다. 문턱에서 자국이 뚝 끊기지 않고 얕아지며 사라진다
    float z = min(dot(d, d) - 1., 0.) * deep * clamp((often - q.x) * 6., 0., 1.) * mix(.4, 1., fract(q.x * 53.)) * (1. + .7 * dot(d, vec2(t.y - .5, t.x - .5) * 2.));
    sum += exp(-z * soft) - 1.;
    if (z < low) { next = low; low = z; } else next = min(next, z);
  }
  return vec2(-log(sum) / soft, (1. - smoothstep(0., deep * .3, next - low)) * smoothstep(0., deep * .5, -low));
}
/** 긁힌 줄. 칸마다 많아야 하나씩 난다. 길이와 깊이와 기운 각도가 제각각이다. x 파인 깊이, y 옆으로 밀려 솟은 살. */
vec2 scratch(vec2 uv, vec2 n, float s, float often, float lie, float stray, float reach, float wide){
  vec2 p = uv * n, i = floor(p), f = p - i, cell = SPAN / n; vec2 cut = vec2(0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), r = pick(i + g, n, s), t = pick(i + g, n, s + 6.), q = pick(i + g, n, s + 12.);
    if (q.x > often) continue;
    vec2 d = (f - g - r) * cell; float a = lie + (t.x - .5) * stray, c = cos(a), e = sin(a);
    float along = (d.x * c + d.y * e) / (reach * mix(.18, 1., t.y * t.y)), off = d.y * c - d.x * e;
    off += along * along * (q.y - .5) * wide * 5.;
    float taper = 1. - along * along; if (taper <= 0.) continue;
    float w = wide * mix(.45, 1., fract(q.y * 5.7)) * (.35 + .65 * taper), k = mix(.3, 1., fract(q.x * 91.7));
    cut.x = max(cut.x, (1. - smoothstep(w * .25, w, abs(off))) * k * smoothstep(0., .25, taper));
    cut.y = max(cut.y, smoothstep(w * .7, w * 1.15, abs(off)) * (1. - smoothstep(w * 1.15, w * 2.1, abs(off))) * k * taper);
  }
  return cut;
}
/** 찍힌 자국. 둥글지 않고 한쪽으로 길며 둘레가 고르지 않다. x 깊이(0~1), y 밀려 솟은 둘레. */
vec2 pit(vec2 uv, float n, float s, float often, float least, float most){
  vec2 p = uv * n, i = floor(p), f = p - i; vec2 hole = vec2(0.);
  float ragged = swell(uv, vec2(n * 5.), s + 30.) * .3;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), r = pick(i + g, vec2(n), s), q = pick(i + g, vec2(n), s + 8.);
    if (q.x > often) continue;
    vec2 d = (f - g - r) * SPAN / n; float a = q.y * 40., c = cos(a), e = sin(a);
    d = vec2(d.x * c + d.y * e, (d.y * c - d.x * e) * mix(1.1, 2.6, fract(q.y * 9.1)));
    float k = length(d) / mix(least, most, q.y * q.y) + ragged;
    float there = clamp((often - q.x) * 12., 0., 1.);
    hole.x = max(hole.x, (1. - smoothstep(0., 1., k)) * there * mix(.4, 1., fract(q.x * 37.)));
    hole.y = max(hole.y, smoothstep(.75, 1.05, k) * (1. - smoothstep(1.05, 1.6, k)) * there * smoothstep(-.4, .4, d.y / most));
  }
  return hole;
}
/** 벗겨지는 껍질. n은 짝수다. 모난 조각으로 갈라져 있고 약한 곳부터 떨어진다. x 남은 정도(0이면 떨어졌다), y 금. */
vec2 crust(vec2 uv, float n, float s, float loss){
  vec2 p = uv * n + vec2(billow(uv, vec2(n * .5), s + 11.), billow(uv, vec2(n * .5), s + 12.)) * .55, i = floor(p), f = p - i;
  float low = 8., next = 8., kept = 0., other = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), r = pick(i + g, vec2(n), s), d = g + r - f; float z = dot(d, d), on = step(loss, pick(i + g, vec2(n), s + 5.).x);
    if (z < low) { next = low; other = kept; low = z; kept = on; } else if (z < next) { next = z; other = on; }
  }
  float seam = sqrt(next) - sqrt(low);
  return vec2(mix(mix(kept, other, .5), kept, smoothstep(0., .12, seam)), 1. - smoothstep(.0, .09, seam));
}
/** 문지른 결. 옆으로 길고 살짝 휜다. 대략 -1에서 1. */
float rub(vec2 uv, float s){
  vec2 q = uv + vec2(0., swell(uv, vec2(3., 4.), s) * .012);
  float bands = .5 + .5 * swell(uv, vec2(4., 26.), s + 1.);
  return (swell(q, vec2(5., 128.), s + 2.) * .5 + swell(q, vec2(9., 256.), s + 3.) * .7) * (.35 + .9 * bands);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uSize;
  float h = 0., rough = 0., bare = 0., skin = 0.;
  // 큰 판은 어느 것이나 조금씩 울어 있다. 그래서 반사가 곧게 서지 않는다
  float sag = swell(uv, vec2(3., 2.), 1.) + .5 * swell(uv, vec2(5., 6.), 2.);
  if (uGrain == 0) {
    float worked = smoothstep(-.4, .4, billow(uv, vec2(3.), 5.));
    // 자국이 깊으면 볕이 비스듬할 때 비늘처럼 보인다. 두드린 뒤 다시 밀어 편 만큼만 남긴다
    vec2 blow = hammer(uv, 34., 3., 2.3, mix(.45, .9, worked)), tap = hammer(uv, 72., 7., 1.1, .8);
    vec2 slash = scratch(uv, vec2(5., 15.), 11., .5, .1, .5, 620., 8.), nick = scratch(uv, vec2(17.), 13., .42, 0., 6.28, 90., 6.);
    vec2 dent = pit(uv, 11., 17., .3, 14., 52.);
    float grain = rub(uv, 21.);
    h = sag * 6. + swell(uv, vec2(9., 11.), 4.) * 2.6 + blow.x * mix(.45, 1., worked) + tap.x * mix(.3, .9, 1. - worked) + grain * .15 - slash.x * 1.6 + slash.y * .5 - nick.x * 1.2 + nick.y * .4 - dent.x * 3.4 + dent.y * .6;
    rough = grain * .34 - blow.y * .3 + slant(uv, 17., 23.) * .2 + billow(uv, vec2(6., 5.), 24.) * .5;
    bare = max(slash.x, nick.x * .8); skin = blow.y;
  } else if (uGrain == 1) {
    float sand = slant(uv, 38., 5.) * .5 + abs(slant(uv, 67., 6.)) * .6 + slant(uv, 107., 7.) * .3;
    float dressed = smoothstep(.05, .4, billow(uv, vec2(4., 3.), 8.));
    vec2 hole = pit(uv, 41., 9., .34 * (1. - dressed * .7), 8., 26.), sink = pit(uv, 9., 10., .32, 40., 140.);
    vec2 slash = scratch(uv, vec2(6., 13.), 14., .34, -.2, .9, 480., 8.);
    float filed = rub(uv.yx, 25.);
    h = sag * 6. + swell(uv, vec2(9., 8.), 3.) * 5. + slant(uv, 9., 4.) * 2.4 + sand * mix(1.7, .4, dressed) - hole.x * 3. + hole.y * .35 - sink.x * 3.4 + filed * dressed * .22 - slash.x * 1.6 + slash.y * .5;
    rough = mix(sand * .5 + .25, filed * .4 - .5, dressed) + hole.x * .4 + billow(uv, vec2(5., 7.), 26.) * .3;
    bare = max(slash.x, dressed * .3 * (.5 + .5 * filed)); skin = dressed;
  } else if (uGrain == 2) {
    vec2 blow = hammer(uv, 8., 4., 13., 1.), tap = hammer(uv, 22., 8., 3., .85);
    float weak = billow(uv, vec2(4., 5.), 6.);
    vec2 scale = crust(uv, 24., 9., .2 + max(weak, 0.) * 1.5 + blow.y * .3), thin = crust(uv, 54., 10., .45 + weak * .7);
    vec2 slash = scratch(uv, vec2(5., 9.), 15., .6, .35, .7, 600., 9.), nick = scratch(uv, vec2(15.), 16., .36, 0., 6.28, 100., 6.);
    float rot = slant(uv, 43., 11.) * .6 + slant(uv, 81., 12.) * .5;
    h = sag * 4. + blow.x + tap.x * .5 + scale.x * 1.1 + thin.x * .45 * scale.x - scale.y * .3 * scale.x + rot * mix(.75, .14, scale.x) - slash.x * 1.9 + slash.y * .6 - nick.x * 1.4;
    rough = mix(.5 + rot * .4, -.1 - thin.x * .2 + rot * .1, scale.x) + scale.y * .15 - blow.y * .25 + weak * .35;
    bare = max(slash.x, nick.x * .7); skin = scale.x * (.6 + .4 * thin.x);
  } else {
    float grain = rub(uv, 27.);
    vec2 slash = scratch(uv, vec2(5., 19.), 12., .6, .04, .24, 560., 6.), nick = scratch(uv, vec2(19.), 18., .3, 0., 6.28, 70., 6.);
    vec2 dent = pit(uv, 13., 19., .42, 12., 60.);
    float hair = scratch(uv, vec2(7., 41.), 22., .8, 0., .3, 420., 5.).x;
    h = sag * 4. + swell(uv, vec2(11., 9.), 3.) * 3.4 + swell(uv, vec2(23., 19.), 5.) * 1.1 + hammer(uv, 28., 31., 2., .6).x + grain * .16 - slash.x * 1.1 + slash.y * .35 - nick.x + nick.y * .3 - dent.x * 2.8 + dent.y * .5 - hair * .35;
    rough = grain * .5 + billow(uv, vec2(5., 7.), 29.) * .5 + slant(uv, 17., 28.) * .12;
    bare = max(slash.x, hair * .5); skin = .5 + .5 * swell(uv, vec2(5., 4.), 30.);
  }
  gl_FragColor = vec4(h, rough, bare, skin);
}`;

/** 빚은 높이에서 기울기를 잰다. z에는 기울기의 제곱을 따로 담는다. 멀어져 결이 뭉개지면 그 차이가 흩어짐이고, 흩어진 만큼 거칠어진다. */
const RELIEF_GLSL = /* glsl */ `
uniform sampler2D uClay; uniform float uSize;
void main(){
  ivec2 at = ivec2(gl_FragCoord.xy), last = ivec2(int(uSize) - 1); float cell = ${SPAN_MM} / uSize;
  vec4 mid = texelFetch(uClay, at, 0);
  float l = texelFetch(uClay, (at + ivec2(-1, 0)) & last, 0).x, r = texelFetch(uClay, (at + ivec2(1, 0)) & last, 0).x;
  float d = texelFetch(uClay, (at + ivec2(0, -1)) & last, 0).x, u = texelFetch(uClay, (at + ivec2(0, 1)) & last, 0).x;
  vec4 rise = vec4(mid.x - l, r - mid.x, mid.x - d, u - mid.x) / cell;
  vec2 slope = clamp(.5 * vec2(rise.x + rise.y, rise.z + rise.w), -STEEP, STEEP);
  float spread = max(dot(slope, slope), min(.5 * dot(rise, rise), STEEP * STEEP));
  gl_FragColor = vec4(slope / STEEP * .5 + .5, spread / (STEEP * STEEP), clamp(.5 + .5 * mid.y, 0., 1.));
}`.replaceAll('STEEP', STEEP.toFixed(2));

/** 때와 닳음과 녹청이 어디서 시작하는지 정한다. 모두 0.5가 보통이고, 문턱은 읽는 쪽이 고른다. */
const AGE_GLSL = /* glsl */ `
uniform sampler2D uClay; uniform int uGrain; uniform float uSize;
${NOISE_GLSL}
${TILED}
/** 둘레의 평균 높이. 이보다 낮으면 우묵한 곳이다. reach는 밀리미터. */
float around(vec2 uv, float reach, float lod){
  float sum = 0.;
  for (int k = 0; k < 8; k++) { float a = float(k) * .7854 + reach; sum += textureLod(uClay, uv + vec2(cos(a), sin(a)) * reach / SPAN, lod).x; }
  return sum / 8.;
}
/** 흘러내린 줄기. n은 짝수다. 위의 한 점에서 시작해 아래로 가며 가늘고 옅어진다. */
float runs(vec2 uv, float n, float s, float often, float least, float most){
  float bend = swell(uv, vec2(n * .5, 7.), s + 3.) * .55 + swell(uv, vec2(n, 23.), s + 4.) * .16;
  float p = uv.x * n + bend, i = floor(p), f = p - i, sum = 0.;
  for (int x = -1; x <= 1; x++) for (int k = 0; k < 2; k++) {
    vec2 r = pick(vec2(i + float(x), float(k)), vec2(n, 2.), s), q = pick(vec2(i + float(x), float(k)), vec2(n, 2.), s + 6.);
    if (q.x > often) continue;
    float t = fract(r.y - uv.y) / mix(least, most, q.y * q.y); if (t > 1.) continue;
    float w = mix(.16, .5, fract(q.x * 61.)) * (1. - .62 * t) * sqrt(min(t * 14., 1.)), off = abs(f - float(x) - r.x);
    sum = max(sum, (1. - smoothstep(w * .3, w, off)) * smoothstep(0., .05, t) * (1. - t) * mix(.5, 1., fract(q.y * 23.)));
  }
  return sum;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uSize; vec4 clay = textureLod(uClay, uv, 0.);
  // 층마다 파인 깊이가 다르므로 그 깊이로 나눠 견준다
  float deep = uGrain == 2 ? 6. : uGrain == 0 ? 2.2 : uGrain == 1 ? 4.4 : 2.6;
  float close = clamp((around(uv, 26., 1.5) - clay.x) / (deep * .45), -1.5, 1.5), broad = clamp((around(uv, 120., 3.5) - clay.x) / deep, -1.5, 1.5);
  float stain = .6 * billow(uv, vec2(15., 4.), 41.) + .5 * billow(uv, vec2(6., 5.), 40.), crumb = billow(uv, vec2(23., 21.), 42.), fleck = slant(uv, 41., 43.);
  float seat = .45 + .13 * close + .1 * broad + .32 * stain + .28 * crumb + .1 * fleck;
  float worn = .45 - .14 * close - .12 * broad + .42 * billow(uv, vec2(8., 7.), 44.) + .32 * billow(uv, vec2(29., 27.), 45.) + .5 * clay.z;
  float drip = max(runs(uv, 16., 46. + float(uGrain), .5, .12, .62) * .9, runs(uv, 36., 56. + float(uGrain), .5, .08, .42));
  drip = clamp(drip * (.72 + .5 * swell(uv, vec2(71., 13.), 48.)) + .16 * stain + .1 * crumb + .1 * broad + .08, 0., 1.);
  float tone = .5 + .34 * billow(uv, vec2(10., 3.), 49.) + .2 * billow(uv, vec2(5., 6.), 50.) + .1 * crumb - .06 * broad + (uGrain == 2 ? (clay.w - .5) * .3 : uGrain == 1 ? (clay.w - .4) * .12 : 0.);
  gl_FragColor = vec4(clamp(vec3(seat, worn, drip), 0., 1.), clamp(tone, 0., 1.));
}`;

/** 정점에서 도장의 색과 거칠기로 어떻게 다룬 쇠인지 고른다. 도장을 갈아 칠하면 결도 따라 바뀐다. */
export const GRAIN_GLSL = /* glsl */ `
float grainOf(vec3 c, float rough){
  float high = max(c.r, max(c.g, c.b)), low = min(c.r, min(c.g, c.b)), lum = dot(c, vec3(.2126, .7152, .0722));
  if (rough < .34) return ${GRAIN.burnished}.;
  if (lum < .02 || (lum < .08 && high - low < high * .5)) return ${GRAIN.forged}.;
  return rough >= .45 && lum < .12 ? ${GRAIN.cast}. : ${GRAIN.sheet}.;
}`;

/** 조각에서 결을 읽는다. on은 면 위의 자리(미터)다. */
export const METAL_GLSL = /* glsl */ `
uniform sampler2DArray uRelief, uAge; flat varying float vGrain;
/** 기울기와, 뭉개진 결이 흩어진 정도. */
vec3 bentAt(vec4 relief){ vec2 s = (relief.xy * 2. - 1.) * ${STEEP.toFixed(2)}; return vec3(s, max(relief.z * ${(STEEP * STEEP).toFixed(4)} - dot(s, s), 0.)); }
/** 흩어진 기울기를 거칠기에 더한다. three의 알파는 거칠기의 제곱이다. 흩어짐의 절반 넘게는 드문 흠의 가파른 벽에서 온다. 그대로 더하면 반사가 지나치게 퍼지므로 0.4만 더한다. */
float scatter(float rough, float spread){ float a = rough * rough; return sqrt(sqrt(a * a + spread * .4)); }
`;

/** METAL_GLSL을 넣은 재질의 uniforms에 함께 넣는다. Metal을 만들 때 채운다. */
export const METAL_UNIFORMS = { uRelief: { value: null as DataArrayTexture | null }, uAge: { value: null as DataArrayTexture | null } };

const VERT = 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }';

/** 한 장의 크기. 여덟 장에 1024면 밉맵까지 45MB다. */
const SIZE = 1024;

const book = (): WebGLArrayRenderTarget => {
  const t = new WebGLArrayRenderTarget(SIZE, SIZE, LAYERS, { depthBuffer: false });
  // 생성자가 넘겨받은 설정은 새로 만든 배열 질감에 옮겨지지 않는다
  Object.assign(t.texture, { type: UnsignedByteType, format: RGBAFormat, colorSpace: NoColorSpace, wrapS: RepeatWrapping, wrapT: RepeatWrapping, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, anisotropy: 8, generateMipmaps: false });
  return t;
};

/** 쇠의 결. 그래픽 카드로 한 번 굽고, 거신과 시설이 같은 것을 나눠 쓴다. */
export class Metal {
  private readonly clay = new WebGLRenderTarget(SIZE, SIZE, { type: HalfFloatType, format: RGBAFormat, wrapS: RepeatWrapping, wrapT: RepeatWrapping, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false });
  private readonly relief = book();
  private readonly age = book();
  private readonly grain = { value: 0 };
  private readonly quad = new Mesh(new PlaneGeometry(2, 2));
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly shapes: readonly ShaderMaterial[];
  private readonly slope: ShaderMaterial;
  private readonly years: ShaderMaterial;

  /** 굽는 셰이더를 걸기만 한다. 다 된 다음에 bake로 굽는다. */
  constructor(private readonly renderer: WebGLRenderer) {
    METAL_UNIFORMS.uRelief.value = this.relief.texture as unknown as DataArrayTexture;
    METAL_UNIFORMS.uAge.value = this.age.texture as unknown as DataArrayTexture;
    const paint = (fragmentShader: string, more: ShaderMaterial['uniforms'] = {}): ShaderMaterial =>
      new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: { ...NOISE_UNIFORMS, uGrain: this.grain, uSize: { value: SIZE }, ...more }, depthTest: false, depthWrite: false, blending: NoBlending });
    // 높이를 그리는 동안에는 높이를 읽지 않는다. 그리는 곳을 함께 읽으면 그림이 비어 버린다
    const read = { uClay: { value: this.clay.texture } };
    this.shapes = Array.from({ length: LAYERS }, (_, k) => paint(clayOf(k)));
    this.slope = paint(RELIEF_GLSL, read);
    this.years = paint(AGE_GLSL, read);
    this.quad.frustumCulled = false;
    renderer.setRenderTarget(this.clay);
    for (const material of [...this.shapes, this.slope, this.years]) {
      this.quad.material = material;
      renderer.compile(this.quad, this.camera);
    }
    renderer.setRenderTarget(null);
  }

  /** 한 번만 부른다. */
  bake(): void {
    const { renderer, clay, relief, age, quad } = this;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    const draw = (material: ShaderMaterial, into: WebGLRenderTarget, layer = 0): void => {
      quad.material = material;
      renderer.setRenderTarget(into, layer);
      renderer.render(quad, this.camera);
    };
    for (let k = 0; k < LAYERS; k++) {
      this.grain.value = k;
      draw(this.shapes[k]!, clay);
      // 밉맵은 마지막 층까지 채운 다음에 한 번만 만든다
      relief.texture.generateMipmaps = age.texture.generateMipmaps = k === LAYERS - 1;
      draw(this.slope, relief, k);
      draw(this.years, age, k);
    }
    renderer.setRenderTarget(null);
    renderer.autoClear = auto;
    for (const material of [...this.shapes, this.slope, this.years]) material.dispose();
    quad.geometry.dispose();
    clay.dispose();
  }
}
