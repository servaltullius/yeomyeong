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

export const NOISE_GLSL = /* glsl */ `
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float hash31(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash21(i), hash21(i+vec2(1,0)), f.x), mix(hash21(i+vec2(0,1)), hash21(i+vec2(1,1)), f.x), f.y); }
float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i), hash31(i+vec3(1,0,0)), f.x), mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x), mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec2 p){ float a = .5, s = 0.; mat2 m = mat2(.8,.6,-.6,.8); for(int i=0;i<5;i++){ s += a*vnoise(p); p = m*p*2.03; a *= .5; } return s; }
float fbm3(vec3 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vnoise3(p); p = p*2.02 + 7.3; a *= .5; } return s; }
`;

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
    float dist = length(toP);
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
