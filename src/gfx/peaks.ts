import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import { NOISE_GLSL } from './world';

/** 격자 난수를 이은 부드러운 잡음. */
function noise(x: number, y: number): number {
  const at = (i: number, j: number): number => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [f, g] = [x - i, y - j];
  const [u, v] = [f * f * (3 - 2 * f), g * g * (3 - 2 * g)];
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}

/** 칼등처럼 선 산줄기. 앞 마디의 높이가 뒤 마디를 눌러 골짜기는 매끈하고 등성이만 거칠다. */
function ridged(x: number, y: number): number {
  let [sum, amp, keep] = [0, 0.5, 1];
  for (let i = 0; i < 6; i++) {
    const n = (1 - Math.abs(noise(x, y) * 2 - 1)) ** 2;
    sum += n * amp * keep;
    keep = Math.min(n * 1.6, 1);
    amp *= 0.5;
    [x, y] = [x * 1.62 + y * 1.21 + 3.1, y * 1.62 - x * 1.21 - 7.7];
  }
  return sum;
}

/** 봉우리: 방향(도, 0이 +z), 거리, 높이, 너비. */
const PEAKS: readonly (readonly [number, number, number, number])[] = [
  [45, 1500, 720, 700], [9, 1950, 620, 620], [-24, 1700, 560, 560], [66, 1350, 470, 480], [84, 1650, 640, 640], [-58, 1500, 330, 520],
  [-88, 1800, 420, 620], [118, 1450, 560, 560], [-122, 1600, 600, 600], [150, 1750, 700, 640], [-155, 1850, 640, 620], [180, 2000, 760, 700],
];

/** 산이 시작하는 거리. 임무 전장이 있는 남쪽은 멀리 물러난다. */
const foot = (deg: number): number => 640 + 420 * Math.max(0, Math.cos(((deg - 180) * Math.PI) / 180)) ** 3;

/** 구름바다 위로 솟은 봉우리들. 안개와 햇빛은 하늘과 같은 식을 쓴다. */
export function buildPeaks(): Mesh {
  const [around, deep] = [760, 110];
  const position = new Float32Array((around + 1) * (deep + 1) * 3);
  const tops = PEAKS.map(([deg, r, h, w]) => [Math.sin((deg * Math.PI) / 180) * r, Math.cos((deg * Math.PI) / 180) * r, h, w] as const);
  let k = 0;
  for (let j = 0; j <= deep; j++) {
    for (let i = 0; i <= around; i++) {
      const deg = (i / around) * 360;
      const a = (deg * Math.PI) / 180;
      const near = foot(deg);
      const r = near + (2480 - near) * (j / deep) ** 1.15;
      const [x, z] = [Math.sin(a) * r, Math.cos(a) * r];
      let lift = 0;
      for (const [px, pz, h, w] of tops) {
        const d = Math.hypot(x - px, z - pz) / w;
        if (d < 1) lift = Math.max(lift, h * (1 - d) ** 1.25);
      }
      const rough = ridged(x / 520 + 4, z / 520 - 9);
      const rise = Math.min((r - near) / 260, 1);
      const y = rise * rise * (3 - 2 * rise) * (rough * 210 + lift * (0.5 + rough * 0.78)) - 6;
      position.set([x, y, z], k);
      k += 3;
    }
  }
  const index: number[] = [];
  for (let j = 0; j < deep; j++) {
    for (let i = 0; i < around; i++) {
      const p = j * (around + 1) + i;
      index.push(p, p + around + 2, p + 1, p, p + around + 1, p + around + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const material = new ShaderMaterial({
    fog: true,
    uniforms: UniformsUtils.merge([UniformsLib.fog]),
    vertexShader: /* glsl */ `
#include <common>
#include <fog_pars_vertex>
varying vec3 vP; varying vec3 vN;
void main(){
  vec3 transformed = position;
  vP = position; vN = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.);
  #include <fog_vertex>
}`,
    fragmentShader: /* glsl */ `
#include <common>
${NOISE_GLSL}
#include <fog_pars_fragment>
varying vec3 vP; varying vec3 vN;
void main(){
  vec3 n = normalize(vN);
  // 가는 등성이와 골을 법선에만 새긴다. 벼랑에서 늘어지지 않게 세 축을 모두 쓴다
  vec3 q = vP * .021; const vec2 e = vec2(.13, 0.);
  float a = fbm3(q);
  vec3 g = vec3(a - fbm3(q + e.xyy), a - fbm3(q + e.yxy), a - fbm3(q + e.yyx));
  float grit = vnoise3(vP * .19) - .5;
  n = normalize(n + (g - n * dot(g, n)) * 4.6 + grit * .16);
  float strata = vnoise(vec2(vP.y * .09 + a * 5., (vP.x + vP.z) * .004));
  // 눈은 완만한 데 두껍게 앉고, 벼랑에는 비탈을 따라 흘러내린 줄기만 남는다
  float lie = normalize(vN).y, chute = vnoise3(vec3(vP.x * .05, vP.y * .009 + a, vP.z * .05)) * .65 + vnoise3(vec3(vP.x * .13, vP.y * .02, vP.z * .13)) * .35;
  float snow = smoothstep(.4, .62, lie * .62 + n.y * .34 + (chute - .5) * .34 + (a - .5) * .16 + grit * .07);
  float sun = max(dot(n, SUN_DIR), 0.) * smoothstep(-.25, .3, dot(normalize(vN), SUN_DIR));
  vec3 rock = mix(vec3(.07, .072, .082), vec3(.16, .145, .13), strata);
  vec3 body = mix(rock, vec3(.8, .84, .92), snow);
  vec3 shade = mix(vec3(.1, .15, .25), vec3(.2, .27, .4), n.y * .5 + .5);
  vec3 col = body * (vec3(2.5, 1.45, .72) * sun + shade);
  // 멀수록 공기에 물들고, 발치는 구름바다에 잠긴다
  vec3 dir = normalize(vFogWorld - cameraPosition);
  col = mix(col, fogTint(dir) * 1.05, .3 * smoothstep(700., 2100., length(vP.xz)) + .08);
  float mist = (1. - smoothstep(10., 210., vP.y + (vnoise(vP.xz * .004) - .5) * 150.));
  col = mix(col, fogTint(dir) * 1.12, mist * .92);
  gl_FragColor = vec4(col, 1.);
  #include <fog_fragment>
}`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
}
