import { Color, ShaderChunk, Vector3 } from 'three';

/** 낮은 해. 옆에서 들어와 황동의 단마다 금빛과 그늘을 가른다. */
export const SUN_DIR = new Vector3(-0.8, 0.27, 0.44).normalize();
export const SUN_COLOR = new Color(1.0, 0.7, 0.42);

/** 두 달. 해와 떨어진 쪽 하늘에 뜬다. */
export const MOONS = [
  { dir: new Vector3(0.36, 0.4, 0.86).normalize(), size: 0.17, color: [0.62, 0.23, 0.15], seed: 3.7 },
  { dir: new Vector3(0.13, 0.55, 0.86).normalize(), size: 0.052, color: [0.66, 0.68, 0.72], seed: 11.2 },
] as const;

const v = (c: Vector3 | Color): string => {
  const [x, y, z] = c instanceof Color ? [c.r, c.g, c.b] : [c.x, c.y, c.z];
  return `vec3(${x.toFixed(5)}, ${y.toFixed(5)}, ${z.toFixed(5)})`;
};

/** 하늘 색. 하늘 그림과 안개가 같은 식을 쓴다. */
export const SKY_GLSL = /* glsl */ `
const vec3 SUN_DIR = ${v(SUN_DIR)};
vec3 skyBase(vec3 d){
  float sun = max(dot(d, SUN_DIR), 0.);
  float az = max(dot(normalize(d.xz + 1e-5), normalize(SUN_DIR.xz)), 0.);
  float h = clamp(d.y, 0., 1.);
  // 높은 산의 맑고 찬 하늘. 해 쪽 지평선만 금빛으로 탄다
  vec3 zenith = vec3(.012, .034, .088);
  vec3 mid = mix(vec3(.05, .1, .185), vec3(.3, .245, .25), az * az);
  vec3 low = mix(vec3(.2, .235, .33), vec3(1.5, .72, .3), pow(az, 2.6));
  vec3 c = mix(low, mid, smoothstep(0., .24, h));
  c = mix(c, zenith, smoothstep(.14, .8, h));
  c += vec3(1.7, .85, .34) * pow(sun, 28.) * .7;
  c += vec3(1., .55, .22) * pow(sun, 5.) * .2;
  return c;
}
vec3 fogTint(vec3 d){ return skyBase(normalize(vec3(d.x, max(d.y, .015) , d.z))) * vec3(.94, .97, 1.02); }
`;

/** 거리와 높이, 해의 방향을 함께 보는 안개로 three의 기본 안개를 바꾼다. */
export function installFog(): void {
  ShaderChunk.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vFogWorld;
#endif`;
  ShaderChunk.fog_vertex = /* glsl */ `
#ifdef USE_FOG
  vec4 fogWorld = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
    fogWorld = instanceMatrix * fogWorld;
  #endif
  vFogWorld = (modelMatrix * fogWorld).xyz;
#endif`;
  ShaderChunk.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
  uniform vec3 fogColor;
  uniform float fogDensity;
  varying vec3 vFogWorld;
  ${SKY_GLSL}
  float fogAmount(vec3 p){
    vec3 toP = p - cameraPosition;
    float dist = max(length(toP) - 24., 0.); // 곁의 것은 공기에 물들지 않는다
    float k = .045;
    float dy = toP.y;
    float base = exp(-max(cameraPosition.y, 0.) * k);
    float integral = abs(dy) > .01 ? (1. - exp(-dy * k)) / (dy * k) : 1.;
    return 1. - exp(-fogDensity * dist * (base * integral * .75 + .25));
  }
#endif`;
  ShaderChunk.fog_fragment = /* glsl */ `
#ifdef USE_FOG
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogTint(normalize(vFogWorld - cameraPosition)), fogAmount(vFogWorld));
#endif`;
}
