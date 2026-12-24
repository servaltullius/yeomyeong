import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RepeatWrapping, RGFormat } from 'three';

/** 표의 한 변. 2의 거듭제곱이라 비트로 되풀이를 접는다. */
const SIZE = 256;
/** 셋째 축으로 한 칸 오를 때 표 위에서 옮겨 가는 자리. */
const STEP = { x: 37, y: 17 };

let table: DataTexture | null = null;

/** 잡음 격자의 값을 미리 풀어 둔 표. g에는 STEP만큼 옮긴 자리의 값을 넣어, 3차원 잡음의 위아래 두 층을 한 번에 읽는다. */
function noiseTable(): DataTexture {
  if (table) return table;
  const grid = new Uint16Array(SIZE * SIZE);
  let seed = 0x2f6e2b1;
  for (let i = 0; i < grid.length; i++) {
    seed = (Math.imul(seed ^ (seed >>> 15), seed | 1) + 0x6d2b79f5) | 0;
    let t = seed ^ (seed >>> 14);
    t = Math.imul(t ^ (t >>> 7), t | 61) ^ t;
    grid[i] = DataUtils.toHalfFloat((t >>> 0) / 4294967296);
  }
  const data = new Uint16Array(SIZE * SIZE * 2);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const k = (y * SIZE + x) * 2;
    data[k] = grid[y * SIZE + x]!;
    data[k + 1] = grid[((y + STEP.y) % SIZE) * SIZE + ((x + STEP.x) % SIZE)]!;
  }
  table = new DataTexture(data, SIZE, SIZE, RGFormat, HalfFloatType);
  table.wrapS = table.wrapT = RepeatWrapping;
  table.minFilter = table.magFilter = LinearFilter;
  table.needsUpdate = true;
  return table;
}

/** NOISE_GLSL을 넣은 재질의 uniforms에 함께 넣는다. */
export const NOISE_UNIFORMS = { tNoise: { value: noiseTable() } };

export const HASH_GLSL = /* glsl */ `
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
`;

/**
 * 부드러운 잡음. 네 귀(3차원은 여덟 귀)의 난수를 풀어 섞는 대신, 섞인 값을 표에서 한 번에 읽는다.
 * 그래픽 카드는 칸 사이를 256단으로만 나눠 섞는다. 기울기를 재는 데는 계단이 드러나므로 even으로 시작하는 것을 쓴다.
 */
export const NOISE_GLSL = /* glsl */ `${HASH_GLSL}
uniform highp sampler2D tNoise;
float vnoise(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*f*(f*(f*6.-15.)+10.); return textureLod(tNoise, (i + f + .5) / ${SIZE}., 0.).r; }
float vnoise3(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*(3.-2.*f);
  vec2 t = textureLod(tNoise, (i.xy + f.xy + vec2(${STEP.x}., ${STEP.y}.) * i.z + .5) / ${SIZE}., 0.).rg; return mix(t.x, t.y, f.z); }
vec2 noiseAt(ivec2 k){ return texelFetch(tNoise, k & ${SIZE - 1}, 0).rg; }
float evenNoise(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*f*(f*(f*6.-15.)+10.); ivec2 k = ivec2(i);
  return mix(mix(noiseAt(k).r, noiseAt(k + ivec2(1, 0)).r, f.x), mix(noiseAt(k + ivec2(0, 1)).r, noiseAt(k + ivec2(1, 1)).r, f.x), f.y); }
float evenNoise3(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*(3.-2.*f); ivec2 k = ivec2(i.xy) + ivec2(${STEP.x}, ${STEP.y}) * int(i.z);
  vec2 t = mix(mix(noiseAt(k), noiseAt(k + ivec2(1, 0)), f.x), mix(noiseAt(k + ivec2(0, 1)), noiseAt(k + ivec2(1, 1)), f.x), f.y); return mix(t.x, t.y, f.z); }
float fbm(vec2 p){ float a = .5, s = 0.; mat2 m = mat2(.8,.6,-.6,.8); for(int i=0;i<5;i++){ s += a*vnoise(p); p = m*p*2.03; a *= .5; } return s; }
float fbm3(vec3 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vnoise3(p); p = p*2.02 + 7.3; a *= .5; } return s; }
`;
