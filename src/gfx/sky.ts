import { BackSide, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, type Texture, type WebGLRenderer } from 'three';
import { NOISE_GLSL, SKY_GLSL } from './world';

function skyMaterial(forEnvironment: boolean): ShaderMaterial {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    depthTest: !forEnvironment,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.);
  gl_Position = p.xyww;
}`,
    fragmentShader: /* glsl */ `
varying vec3 vDir; uniform float uTime;
${NOISE_GLSL}
${SKY_GLSL}
void main(){
  vec3 d = normalize(vDir);
  vec3 c = skyBase(d);
  float sun = max(dot(d, SUN_DIR), 0.);
  if (d.y > 0.) {
    // 낮게 깔린 폭풍 구름
    vec2 p = d.xz / (d.y + .13);
    float t = uTime * .004;
    vec2 w = vec2(fbm(p * .55 + t), fbm(p * .55 + 5.2 - t));
    float n = fbm(p * .85 + w * 1.7 + vec2(t * 2., 0.));
    float dens = smoothstep(.42, .74, n);
    float thick = smoothstep(.5, .86, n);
    // 해 쪽으로 조금 옮긴 자리의 밀도로 가장자리 빛을 어림한다
    vec2 toSun = normalize(SUN_DIR.xz) * .16;
    float n2 = fbm((p + toSun) * .85 + w * 1.7 + vec2(t * 2., 0.));
    float rim = clamp((n - n2) * 3.2 + .35, 0., 1.);
    float az = max(dot(normalize(d.xz), normalize(SUN_DIR.xz)), 0.);
    vec3 dark = mix(vec3(.05, .066, .09), vec3(.19, .105, .09), az * az);
    vec3 lit = mix(vec3(.17, .19, .235), vec3(1.7, .66, .24), pow(az, 2.4));
    vec3 cloud = mix(lit, dark, clamp(thick * .95 + (1. - rim) * .45, 0., 1.));
    cloud += vec3(2., .8, .28) * pow(sun, 14.) * (1. - thick) * .9;
    float fade = smoothstep(.0, .11, d.y);
    c = mix(c, cloud, dens * fade * .93);
  } else {
    c = mix(skyBase(vec3(d.x, .01, d.z)), vec3(.05, .05, .058), smoothstep(0., -.12, d.y));
  }
  ${forEnvironment
    ? /* glsl */ `
  // 기체를 다듬는 조명판. 눈에 보이는 하늘에는 없고 반사에만 비친다.
  float cardA = smoothstep(.1, .0, abs(d.y - .42) - .1) * smoothstep(.75, .93, dot(normalize(d.xz), normalize(vec2(.9, -.45))));
  float cardB = smoothstep(.05, .0, abs(d.y - .62) - .07) * smoothstep(.7, .95, dot(normalize(d.xz), normalize(vec2(-.75, -.7))));
  c += vec3(.72, .84, 1.) * cardA * 2.2 + vec3(.85, .9, 1.) * cardB * 1.8;
  c += vec3(4.5, 1.9, .7) * smoothstep(.985, .998, sun);`
    : /* glsl */ `
  float disc = smoothstep(.99915, .9995, sun);
  c += vec3(34., 15., 5.) * disc;`}
  gl_FragColor = vec4(c, 1.);
}`,
  });
}

export class Sky {
  readonly mesh: Mesh<SphereGeometry, ShaderMaterial>;
  readonly environment: Texture;

  constructor(renderer: WebGLRenderer) {
    this.mesh = new Mesh(new SphereGeometry(1, 48, 32), skyMaterial(false));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -100;
    const pmrem = new PMREMGenerator(renderer);
    const scene = new Scene();
    const dome = new Mesh(new SphereGeometry(10, 64, 32), skyMaterial(true));
    dome.frustumCulled = false;
    scene.add(dome);
    this.environment = pmrem.fromScene(scene, 0, 0.1, 100).texture;
    dome.geometry.dispose();
    dome.material.dispose();
    pmrem.dispose();
  }

  update(time: number): void {
    this.mesh.material.uniforms['uTime']!.value = time;
  }
}
