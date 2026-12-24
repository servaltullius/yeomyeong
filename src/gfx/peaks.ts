import { BufferAttribute, BufferGeometry, ShaderMaterial, Sphere, UniformsLib, UniformsUtils, Vector3 } from 'three';
import { NOISE_GLSL, NOISE_UNIFORMS } from './noise';
import { PRESS_GLSL, PRESS_UNIFORMS } from './press';
import { quarried } from './quarry';
import { Quilt, type Patch, type Sewn } from './quilt';
import { STONE_UNIFORMS } from './stone';
import { READ_GLSL } from './stone.glsl';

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

/** 둘레를 나누는 수. 등 뒤의 산은 그리지 않는다. */
const PARTS = 12;

/** 산이 시작하는 거리. 임무 전장이 있는 남쪽은 멀리 물러난다. */
const foot = (deg: number): number => 640 + 420 * Math.max(0, Math.cos(((deg - 180) * Math.PI) / 180)) ** 3;

/** 구름바다 위로 솟은 봉우리들의 모양. */
export function cutPeaks(): Sewn {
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
  const parts = Array.from({ length: PARTS }, (): number[] => []);
  for (let j = 0; j < deep; j++) {
    for (let i = 0; i < around; i++) {
      const p = j * (around + 1) + i;
      parts[Math.floor((i / around) * PARTS)]!.push(p, p + around + 2, p + 1, p, p + around + 1, p + around + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setIndex(parts.flat());
  geometry.computeVertexNormals();
  const patches: Patch[] = [];
  let start = 0;
  for (const index of parts) {
    patches.push({ start, count: index.length, ball: new Sphere().setFromPoints(index.map((i) => new Vector3().fromArray(position, i * 3))) });
    start += index.length;
  }
  return { geometry, patches };
}

/** 안개와 햇빛은 하늘과 같은 식을 쓴다. */
export function buildPeaks(): Quilt {
  const material = new ShaderMaterial({
    fog: true,
    uniforms: { ...UniformsUtils.clone(UniformsLib.fog), ...NOISE_UNIFORMS, ...STONE_UNIFORMS, ...PRESS_UNIFORMS },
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
${READ_GLSL}
${PRESS_GLSL}
#include <fog_pars_fragment>
varying vec3 vP; varying vec3 vN;
void main(){
  vec3 n = normalize(vN);
  vec3 base = n, gx = dFdx(vP), gy = dFdy(vP), dent = vec3(0.); vec2 hold = pow(abs(n.xz) + 1e-3, vec2(4.)); hold = max(hold / (hold.x + hold.y) - .06, 0.); hold /= hold.x + hold.y;
  // 구워 둔 바위를 옆에서 비춘다. 동서와 남북 가운데 비탈이 마주 보는 쪽을 쓰고, 모서리에서만 둘을 섞는다. 높이의 축은 늘 위라서 켜가 눕는다
  float high = 0., tone = 0.;
  if (hold.x > 0.) { vec4 t = stone(ROCK, vP.zy, 360., gx.zy, gy.zy); vec2 d = slopeOf(t, 2.5); dent += vec3(0., d.y, d.x) * hold.x; high += t.z * hold.x; tone += t.w * hold.x; }
  if (hold.y > 0.) { vec4 t = stone(ROCK, vP.xy + 130., 360., gx.xy, gy.xy); vec2 d = slopeOf(t, 2.5); dent += vec3(d, 0.) * hold.y; high += t.z * hold.y; tone += t.w * hold.y; }
  // 같은 장을 네 배 가까이 키워 한 번 더 읽는다. 큰 골과 벼랑이 생기고 360미터마다 되풀이되던 것이 묻힌다
  float east = smoothstep(.3, .7, hold.x); vec4 wide = vec4(0.);
  if (east > 0.) { vec4 t = stone(ROCK, vP.zy + 77., 1310., gx.zy, gy.zy); vec2 d = slopeOf(t, 2.5); dent += vec3(0., d.y, d.x) * .8 * east; wide += t * east; }
  if (east < 1.) { vec4 t = stone(ROCK, vP.xy + 77., 1310., gx.xy, gy.xy); dent += vec3(slopeOf(t, 2.5), 0.) * .8 * (1. - east); wide += t * (1. - east); }
  dent *= 1. - .75 * smoothstep(.7, .93, base.y); // 완만한 눈밭에는 옆에서 비춘 결이 늘어지므로 죽인다
  float broad = max(length(gx), length(gy)); n = normalize(n - (dent - n * dot(n, dent)) * mix(.62, .4, smoothstep(.4, 2., broad)));
  float strata = smoothstep(.2, .75, tone * .75 + wide.w * .3);
  // 눈은 완만한 데 두껍게 앉고, 벼랑에서는 팬 골과 턱 위에만 남는다. 등성이는 바람에 벗겨진다
  // 문턱의 폭은 픽셀이 덮는 만큼 넓힌다. 먼 봉우리에서 눈과 바위가 한 픽셀씩 엇갈리지 않는다
  float soft = .045 + .09 * smoothstep(.4, 2., broad), lie = base.y, snow = smoothstep(.515 - soft, .515 + soft, lie * .66 + n.y * .3 - (high - .37) * .75 - (wide.z - .37) * .55 + (stone(WEAR, vP.xz, 610., gx.xz, gy.xz).x - .5) * .3);
  float sun = max(dot(n, SUN_DIR), 0.) * smoothstep(-.25, .3, dot(base, SUN_DIR));
  vec3 rock = mix(vec3(.045, .048, .058), vec3(.2, .182, .162), strata);
  vec3 body = mix(rock, vec3(.8, .84, .92) * (.9 + .2 * tone), snow);
  vec3 shade = mix(vec3(.1, .15, .25), vec3(.2, .27, .4), n.y * .5 + .5);
  vec3 col = body * (vec3(2.5, 1.45, .72) * sun + shade);
  // 멀수록 공기에 물들고, 발치는 구름바다에 잠긴다
  vec3 dir = normalize(vFogWorld - cameraPosition);
  col = mix(col, fogTint(normalize(vec3(dir.x, dir.y * .35, dir.z))) * 1.05, .62 * smoothstep(500., 1800., length(vP.xz)) + .12);
  float mist = (1. - smoothstep(10., 210., vP.y + (vnoise(vP.xz * .004) - .5) * 150.));
  col = mix(col, fogTint(dir) * 1.12, mist * .92);
  gl_FragColor = vec4(col, 1.);
  #include <fog_fragment>
  gl_FragColor.rgb = pressed(gl_FragColor.rgb);
}`,
  });
  const { geometry, patches } = quarried('peaks') ?? cutPeaks();
  const all = new Quilt(geometry, patches, material);
  all.renderOrder = 60;
  return all;
}
