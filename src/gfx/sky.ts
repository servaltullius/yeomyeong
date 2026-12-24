import { BackSide, Mesh, PerspectiveCamera, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, WebGLRenderTarget, type Texture, type WebGLRenderer } from 'three';
import { Aurora, AURORA_GLSL, AURORA_UNIFORMS } from './aurora';
import { NOISE_GLSL, NOISE_UNIFORMS } from './noise';
import { PRESS_GLSL, PRESS_UNIFORMS } from './press';
import { MOONS, SKY_GLSL } from './world';

function skyMaterial(forEnvironment: boolean): ShaderMaterial {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    depthTest: !forEnvironment,
    uniforms: { uTime: { value: 0 }, ...NOISE_UNIFORMS, ...PRESS_UNIFORMS, ...AURORA_UNIFORMS },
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
${AURORA_GLSL}
${PRESS_GLSL}
${SKY_GLSL}
/** 달 하나. 진짜 해의 방향으로 밝은 쪽이 갈리고, 어두운 쪽은 하늘에 잠긴다. */
void moon(inout vec3 c, vec3 d, vec3 at, float size, vec3 tint, float seed){
  float near = dot(d, at); if (near < cos(size * 1.6)) return;
  vec3 off = (d - at * near) / sin(size); float r = length(off);
  float disc = 1. - smoothstep(1. - max(fwidth(r) * 1.5, 1e-5), 1., r);
  vec3 n = normalize(off - at * sqrt(max(1. - r * r, 0.)));
  float lit = smoothstep(-.06, .5, dot(n, SUN_DIR));
  float seas = fbm3(n * 2.1 + seed), pits = fbm3(n * 7. + seed * 2.);
  float face = (.42 + .75 * smoothstep(.3, .62, seas)) * (.72 + .5 * pits);
  float rim = smoothstep(.55, 1., r);
  vec3 body = tint * face * (.03 + 1.15 * lit) * (1. - rim * .35);
  c = mix(c, c * .8 + body, disc);
  c += tint * .12 * exp(-max(r - 1., 0.) * 7.) * (1. - disc) * .6;
}
void main(){
  vec3 d = normalize(vDir);
  vec3 c = skyBase(d);
  float sun = max(dot(d, SUN_DIR), 0.);
  if (d.y > 0.) {
    float az = max(dot(normalize(d.xz), normalize(SUN_DIR.xz)), 0.);
    float t = uTime * .004;
    // 별: 해에서 먼 높은 곳에만 희미하게
    float deep = smoothstep(.2, .7, d.y) * (1. - az * .8);
    vec2 sp = d.xz / (d.y + .4) * 130.; vec2 si = floor(sp); float sh = hash21(si);
    vec2 so = hash22(si + 3.) * .7 + .15;
    c += vec3(.8, .9, 1.) * smoothstep(.975, 1., sh) * (1. - smoothstep(.02, .13, length(fract(sp) - so))) * deep * .8;
    // 오로라. 해 가까이와 지평선과 꼭대기에서는 사라진다. 그 경계가 줄로 보이지 않게 미리 옅어진다
    if (d.y > .1 && az < .93) c += auroraAt(d) * (1. - az * az) * (1. - smoothstep(.7, .93, az)) * smoothstep(.1, .34, d.y) * (1. - smoothstep(.75, 1., d.y));
${MOONS.map((m) => `    moon(c, d, vec3(${m.dir.toArray().map((x) => x.toFixed(5)).join(', ')}), ${m.size.toFixed(4)}, vec3(${m.color.map((x) => x.toFixed(3)).join(', ')}), ${m.seed.toFixed(1)});`).join('\n')}
    // 바람에 찢긴 높은 구름과, 지평선에 깔린 구름 둑
    vec2 p = d.xz / (d.y + .13);
    vec2 w = vec2(fbm(p * .5 + t), fbm(p * .5 + 5.2 - t));
    vec2 wind = mat2(.8, .6, -.6, .8) * p;
    float n = fbm(vec2(wind.x * .34, wind.y * 1.25) + w * 1.3 + vec2(t * 2.4, 0.));
    float dens = smoothstep(.47, .8, n) * .8;
    float thick = smoothstep(.55, .9, n);
    vec2 toSun = normalize(SUN_DIR.xz) * .16;
    float n2 = fbm(vec2((mat2(.8, .6, -.6, .8) * (p + toSun)).x * .34, (mat2(.8, .6, -.6, .8) * (p + toSun)).y * 1.25) + w * 1.3 + vec2(t * 2.4, 0.));
    float rim = clamp((n - n2) * 3.2 + .45, 0., 1.);
    vec3 dark = mix(vec3(.08, .11, .17), vec3(.3, .19, .17), az * az);
    vec3 lit = mix(vec3(.3, .33, .42), vec3(1.9, .92, .42), pow(az, 2.));
    vec3 cloud = mix(lit, dark, clamp(thick * .8 + (1. - rim) * .4, 0., 1.));
    cloud += vec3(2., 1., .4) * pow(sun, 14.) * (1. - thick) * .9;
    c = mix(c, cloud, dens * smoothstep(.02, .16, d.y) * .85);
    float bank = (1. - smoothstep(.0, .16, d.y - (fbm(normalize(d.xz) * 3.2 + vec2(t, d.y * 5.)) - .42) * .22));
    c = mix(c, mix(lit * .8, skyBase(vec3(d.x, .02, d.z)), .45), bank * .55);
  } else {
    // 아래는 눈밭이다. 황동의 아랫면이 이 빛을 받는다
    c = mix(skyBase(vec3(d.x, .01, d.z)), vec3(.2, .22, .275), (1. - smoothstep(-.2, 0., d.y)));
  }
  ${forEnvironment
    ? /* glsl */ `
  // 몸을 다듬는 조명판. 눈에 보이는 하늘에는 없고 반사에만 비친다.
  float cardA = (1. - smoothstep(.0, .16, abs(d.y - .4) - .12)) * smoothstep(.6, .95, dot(normalize(d.xz), normalize(vec2(.9, -.45))));
  float cardB = (1. - smoothstep(.0, .08, abs(d.y - .62) - .09)) * smoothstep(.6, .95, dot(normalize(d.xz), normalize(vec2(-.75, -.7))));
  float cardC = (1. - smoothstep(.0, .1, abs(d.y - .16) - .1)) * smoothstep(.75, .97, dot(normalize(d.xz), normalize(vec2(-.5, -.86))));
  c += vec3(.55, .74, 1.) * cardA * 1.5 + vec3(1., .86, .68) * cardB * 1.9 + vec3(1., .72, .42) * cardC * 1.7;
  c += vec3(5., 2.7, 1.2) * smoothstep(.982, .998, sun);`
    : /* glsl */ `
  // 원반의 가는 테와, 해를 싼 공기의 붉은 무리
  float disc = smoothstep(.99965, .9998, sun);
  c += vec3(26., 11., 3.2) * disc * (.55 + .45 * smoothstep(.9998, 1., sun)) + vec3(2.2, 1.05, .38) * exp(-(1. - sun) * 420.);`}
  gl_FragColor = vec4(pressed(c), 1.);
}`,
  });
}

export class Sky {
  readonly mesh: Mesh<SphereGeometry, ShaderMaterial>;

  private readonly aurora: Aurora;
  private readonly pmrem: PMREMGenerator;
  private readonly studio = new Scene();

  constructor(renderer: WebGLRenderer) {
    this.aurora = new Aurora(renderer);
    this.mesh = new Mesh(new SphereGeometry(1, 48, 32), skyMaterial(false));
    this.mesh.frustumCulled = false;
    // 가장 무거운 그림이다. 건물과 거신이 가린 자리는 계산하지 않게 맨 나중에 그린다
    this.mesh.renderOrder = 100;
    const dome = new Mesh(new SphereGeometry(10, 64, 32), skyMaterial(true));
    dome.frustumCulled = false;
    this.studio.add(dome);
    this.pmrem = new PMREMGenerator(renderer);
    // 굽는 셰이더도 무겁다. 여기서는 걸기만 하고, 다 된 다음에 bake로 굽는다
    const sheet = new WebGLRenderTarget(1, 1);
    renderer.setRenderTarget(sheet);
    renderer.compile(this.studio, new PerspectiveCamera());
    renderer.setRenderTarget(null);
    sheet.dispose();
  }

  /** 반사에 비칠 하늘을 굽는다. 한 번만 부른다. */
  bake(): Texture {
    this.aurora.bake();
    const { texture } = this.pmrem.fromScene(this.studio, 0, 0.1, 100);
    for (const dome of this.studio.children as Mesh<SphereGeometry, ShaderMaterial>[]) {
      dome.geometry.dispose();
      dome.material.dispose();
    }
    this.pmrem.dispose();
    return texture;
  }

  update(time: number): void {
    this.mesh.material.uniforms['uTime']!.value = time;
    this.aurora.step(time);
  }
}
