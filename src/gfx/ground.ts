import {
  HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshStandardMaterial, PerspectiveCamera, Plane, PlaneGeometry, Scene, Vector3, Vector4, WebGLRenderTarget, type WebGLRenderer,
} from 'three';
import { NOISE_GLSL } from './world';

/** 눈이 덮인 신의 광장. 팔각으로 도는 돌바닥에 황동 띠가 박혀 있고, 얼음판이 장면을 거울처럼 비춘다. */
export class Ground {
  readonly mesh: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private readonly target: WebGLRenderTarget;
  private readonly mirror = new PerspectiveCamera();
  private readonly matrix = new Matrix4();
  private readonly uniforms = {
    uMirror: { value: null as unknown },
    uMirrorMatrix: { value: this.matrix },
    uTime: { value: 0 },
    /** 갈라진 자국: xz 자리, z 반지름, w 세기. */
    uScars: { value: Array.from({ length: 12 }, () => new Vector4(0, 0, 0, 0)) },
  };
  private scar = 0;

  constructor(size = 1024) {
    this.target = new WebGLRenderTarget(size, Math.round(size * 0.5625), {
      type: HalfFloatType, samples: 2, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter,
    });
    this.uniforms.uMirror.value = this.target.texture;
    const material = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec4 vMirror; uniform mat4 uMirrorMatrix;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz; vMirror = uMirrorMatrix * vec4(vW, 1.);`);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          /* glsl */ `#include <common>
varying vec3 vW; varying vec4 vMirror; uniform sampler2D uMirror; uniform float uTime; uniform vec4 uScars[12];
${NOISE_GLSL}
float gIce, gSnow, gBrass, gRough, gHeat, gGlint; vec2 gTilt;
float lineAt(float d, float w){ float aa = fwidth(d) + 1e-4; return 1. - smoothstep(w - aa, w + aa, abs(d)); }
float voroEdge(vec2 p){ vec2 n = floor(p), f = fract(p); vec2 mr; float md = 8.; vec2 mg;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j); vec2 o = hash22(n+g); vec2 r = g+o-f; float d = dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
  md = 8.;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g = mg+vec2(i,j); vec2 o = hash22(n+g); vec2 r = g+o-f; if(dot(mr-r,mr-r)>.00001) md = min(md, dot(.5*(mr+r), normalize(r-mr))); }
  return md; }
/** 팔각으로 잰 거리와, 그 변을 따라가는 자리. */
vec2 octagon(vec2 p){ vec2 a = abs(p); float straight = max(a.x, a.y), slant = (a.x + a.y) * .70711;
  if (straight > slant) return vec2(straight, a.x > a.y ? p.y : p.x);
  return vec2(slant, (a.x - a.y) * .70711 * sign(p.x * p.y)); }
/** 바람이 쌓은 눈의 높이. 큰 둔덕 위에 바람 결이 비스듬히 얹힌다. */
float drift(vec2 p){ vec2 w = mat2(.83, .56, -.56, .83) * p; float slow = vnoise(p * .05 + 3.);
  float comb = 1. - abs(vnoise(vec2(w.x * .3, w.y * 1.15) + slow * 4.) * 2. - 1.);
  return slow * 1.5 + vnoise(w * vec2(.13, .34) + 7.) * .6 + comb * comb * .16 + vnoise(p * 3.1) * .035; }`,
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `
{
  vec2 p = vW.xz; float far = length(vW - cameraPosition);
  float detail = 1. - smoothstep(60., 220., far);
  float n1 = fbm(p * .06), n2 = fbm(p * .5 + 9.), n3 = vnoise(p * 9.);
  // 돌바닥: 팔각 고리를 따라 놓은 큰 판석
  vec2 o = octagon(p); float r = o.x;
  float ring = floor(r / 7.), across = fract(r / 7.) * 7.;
  float len = 6.2 + hash11(ring * 7.3) * 2.6, along = o.y / len + .5 * mod(ring, 2.);
  vec2 sid = vec2(floor(along) + floor((atan(p.y, p.x) + .3927) / .7854) * 31., ring);
  float inX = (.5 - abs(fract(along) - .5)) * len, inY = min(across, 7. - across);
  float worn = (n2 - .45) * .16;
  float joint = max(lineAt(inX, .1 + worn), lineAt(inY, .13 + worn));
  float tone = hash21(sid + 3.);
  vec3 c = mix(vec3(.06, .066, .08), vec3(.215, .212, .208), n1 * .3 + tone * .62 + n2 * .16);
  // 모서리가 닳아 둥글어진 판석
  c *= .72 + .28 * smoothstep(.05, .7, min(inX, inY));
  c *= .84 + .3 * n3 * detail;
  // 판석마다 안쪽으로 파 놓은 테두리 홈
  float bevel = lineAt(min(inX, inY) - .55, .05) * step(.35, tone);
  float crack = 1. - smoothstep(.0, .022, voroEdge(p * .16 + n2 * .7)); crack *= smoothstep(.46, .62, fbm(p * .035 + 3.)) * detail;
  // 황동 띠: 멀리서도 빠르기와 거리를 읽게 하는 고리와 살
  float brass = max(max(lineAt(r - 28., .6), lineAt(r - 26.4, .2)), max(lineAt(r - 56., .5), max(lineAt(r - 83.4, .16), lineAt(r - 87.8, .16))));
  brass = max(brass, lineAt(r - 105., .7));
  float spoke = abs(fract((atan(p.y, p.x) + .3927) / .7854) - .5) * .7854 * length(p);
  brass = max(brass, lineAt(spoke, .32) * step(28., r) * step(r, 105.));
  // 83에서 88까지는 꺾임무늬 띠
  float band = (r - 83.9) / 3.4;
  if (band > 0. && band < 1.) { float u = o.y / 4.6; float cell = floor(u); vec2 q = vec2(fract(u), mod(cell, 2.) > .5 ? 1. - band : band);
    float line = .06; float k = step(abs(q.x - .1), line) * step(.06, q.y);
    k = max(k, step(abs(q.y - .92), line) * step(.06, q.x) * step(q.x, .86)); k = max(k, step(abs(q.x - .8), line) * step(.24, q.y));
    k = max(k, step(abs(q.y - .28), line) * step(.42, q.x) * step(q.x, .86)); k = max(k, step(abs(q.x - .45), line) * step(.22, q.y) * step(q.y, .66));
    brass = max(brass, k * step(28., r)); }
  // 가운데 원판: 톱니와 눈금
  float d0 = length(p); float ang = atan(p.y, p.x);
  float tooth = 17.6 + .9 * smoothstep(-.25, .25, sin(ang * 48.));
  float disc = (1. - smoothstep(tooth - .06, tooth + .06, d0)) * smoothstep(15.6, 15.7, d0);
  disc = max(disc, lineAt(d0 - 12.4, .5)); disc = max(disc, lineAt(d0 - 14.2, .5) * step(.55, fract(ang * 72. / 6.28318)));
  disc = max(disc, lineAt(abs(fract(ang * 8. / 6.28318) - .5) * .7854 * d0, .3) * step(5.4, d0) * step(d0, 12.4));
  disc = max(disc, 1. - smoothstep(4.9, 5., d0)); disc *= 1. - .8 * lineAt(d0 - 3.6, .12);
  brass = max(brass, disc);
  brass *= 1. - crack * .6;
  float tarnish = smoothstep(.3, .62, n2 * .6 + n1 * .5);
  vec3 metal = mix(vec3(.62, .4, .17), vec3(.07, .17, .135), tarnish * .5) * (.75 + .4 * n3);
  gHeat = 0.; float bare = 0.;
  for (int i = 0; i < 12; i++) { vec4 s = uScars[i]; if (s.w <= 0.) continue;
    vec2 q = p - s.xy; float d = length(q); if (d > s.z * 1.4) continue;
    float a = atan(q.y, q.x); float rays = voroEdge(vec2(a * 2.6 + s.x, log(d + .35) * 1.9) );
    float fissure = (1. - smoothstep(.0, .05 + .05 * (1. - d / s.z), rays)) * (1. - smoothstep(s.z * .2, s.z * 1.25, d));
    crack = max(crack, fissure); c *= 1. - .5 * (1. - smoothstep(0., s.z * .8, d)) * (.6 + .4 * n3);
    bare = max(bare, (1. - smoothstep(s.z * .5, s.z * (1.05 + .3 * n2), d)));
    gHeat = max(gHeat, fissure * s.w * (1. - smoothstep(0., s.z * .75, d))); }
  c *= 1. - max(joint * .75, max(crack * .85, bevel * .4));
  // 띠의 두 가장자리는 돌과의 틈이라 검고, 가운데가 볼록하다
  float lipped = fwidth(brass); c *= 1. - .8 * clamp(lipped * 1.4, 0., 1.) * detail;
  gBrass = brass * (1. - joint * .5) * (1. - tarnish * .34);
  c = mix(c, metal, brass);
  gRough = mix(.82, mix(.34, .7, tarnish), brass);
  // 얼음: 낮은 자리에 고여 언 물. 속에 흰 금이 갔다
  float low = fbm(p * .042 + 14.) + (n2 - .5) * .1;
  gIce = smoothstep(.605, .625, low) * (1. - bare);
  float veins = 1. - smoothstep(.0, .035, voroEdge(p * .3 + n2 * 1.3));
  vec3 ice = mix(vec3(.018, .042, .055), vec3(.12, .2, .24), n1 * .35 + veins * .5 * detail + n3 * .06);
  c = mix(c, ice, gIce * .86); gBrass *= 1. - gIce; gRough = mix(gRough, .07 + veins * .3, gIce);
  // 눈: 광장 밖은 모두 덮이고, 안은 바람이 쓸어 간 자리만 돌이 드러난다
  float h = drift(p);
  float open = (1. - smoothstep(96., 112., r));
  float fill = h * .62 + n2 * .22 - open * .46 - (1. - smoothstep(12., 34., d0)) * .22 - gIce * .5 + (1. - smoothstep(0., .5, min(inX, inY))) * .045;
  gSnow = smoothstep(.56, .72, fill) * (1. - bare * .96);
  float dust = smoothstep(.3, .62, fill + (n3 - .5) * .1) * .42 * (1. - bare); // 돌 위에 얇게 깔린 가루눈
  vec3 white = mix(vec3(.62, .69, .82), vec3(.86, .885, .93), smoothstep(.2, .8, h * .5 + n3 * .12));
  float cover = max(gSnow, dust);
  c = mix(c, white, cover); gBrass *= 1. - cover; gRough = mix(gRough, .92, cover);
  gIce *= 1. - cover;
  // 눈의 결은 가까울 때만 자세히
  float e1 = mix(.14, 1.2, smoothstep(30., 260., far)); vec2 e = vec2(e1, 0.);
  vec2 slope = vec2(drift(p + e) - drift(p - e), drift(p + e.yx) - drift(p - e.yx)) / (2. * e1);
  gTilt = slope * .85 * gSnow;
  gTilt += (1. - max(gIce, gSnow)) * vec2(vnoise((p + vec2(.06, 0.)) * 5.) - vnoise((p - vec2(.06, 0.)) * 5.), vnoise((p + vec2(0., .06)) * 5.) - vnoise((p - vec2(0., .06)) * 5.)) * .16 * (1. - smoothstep(12., 55., far));
  gTilt += gIce * vec2(vnoise(p * .8) - .5, vnoise(p * .8 + 40.) - .5) * .02;
  // 눈밭의 반짝임: 보는 자리에 따라 켜지고 꺼지는 결정
  vec2 grid = p * 26.; vec3 look = normalize(cameraPosition - vW);
  float spark = fract(hash21(floor(grid)) * 7. + dot(look, vec3(3.1, 5.3, 4.2)) * 2.2);
  gGlint = smoothstep(.985, 1., spark) * (1. - smoothstep(.1, .42, length(fract(grid) - .5))) * gSnow * (1. - smoothstep(14., 48., far));
  diffuseColor.rgb = c;
}`,
        )
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(gRough, .05, 1.);`)
        .replace('#include <metalnessmap_fragment>', `float metalnessFactor = gBrass * .92;`)
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(normalize(vec3(-gTilt.x, 1., -gTilt.y)), 0.)).xyz);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(5., 1.25, .22) * gHeat * gHeat * 3. + vec3(5., 4.6, 4.) * gGlint;`,
        )
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= gBrass;`)
        .replace(
          '#include <opaque_fragment>',
          /* glsl */ `
{
  vec3 V = normalize(cameraPosition - vW);
  vec2 uv = vMirror.xy / vMirror.w + gTilt * vec2(.55, .9);
  float lod = 1.1;
  // 얼음의 잔결은 비친 빛을 세로로 늘인다. 밝은 등이 얼룩이 아니라 줄기로 보인다
  vec3 refl = vec3(0.); float sum = 0.;
  float reach = .03, jit = hash21(gl_FragCoord.xy) - .5;
  for (int i = -3; i <= 3; i++) {
    float k = (float(i) + jit) / 3.; float w = exp(-k * k * 2.2);
    refl += min(textureLod(uMirror, uv + vec2(0., k * reach), lod).rgb, 9.) * w; sum += w;
  }
  refl /= sum;
  float f = .025 + .975 * pow(1. - clamp(V.y, 0., 1.), 4.5);
  outgoingLight = mix(outgoingLight, refl, (f * .8 + .1) * gIce);
  // 황동 띠는 비친 빛을 제 색으로 물들여 되쏜다
  outgoingLight = mix(outgoingLight, refl * vec3(1.05, .74, .38), gBrass * (.42 + f * .4));
}
#include <opaque_fragment>`,
        );
    };
    this.mesh = new Mesh(new PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), material);
    this.mesh.receiveShadow = true;
  }

  /** 바닥이 갈라진다. */
  crack(x: number, z: number, radius: number): void {
    this.uniforms.uScars.value[this.scar]!.set(x, z, radius, 1);
    this.scar = (this.scar + 1) % this.uniforms.uScars.value.length;
  }

  clearScars(): void {
    for (const s of this.uniforms.uScars.value) s.set(0, 0, 0, 0);
  }

  update(dt: number, time: number): void {
    this.uniforms.uTime.value = time;
    for (const s of this.uniforms.uScars.value) if (s.w > 0) s.w = Math.max(0.0001, s.w - dt * 0.45);
  }

  /** 얼음과 황동 띠에 비친 모습을 그린다. */
  reflect(renderer: WebGLRenderer, scenes: readonly Scene[], camera: PerspectiveCamera): void {
    const eye = camera.getWorldPosition(new Vector3());
    if (eye.y < 0.02) return;
    const m = this.mirror;
    const look = camera.getWorldDirection(new Vector3());
    const up = new Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    m.position.set(eye.x, -eye.y, eye.z);
    m.up.set(-up.x, up.y, -up.z);
    m.lookAt(eye.x + look.x, -(eye.y + look.y), eye.z + look.z);
    m.near = camera.near;
    m.far = camera.far;
    m.updateMatrixWorld();
    m.projectionMatrix.copy(camera.projectionMatrix);
    this.matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    this.matrix.multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    // 물 아래는 자른다
    const plane = new Plane(new Vector3(0, 1, 0), 0.02).applyMatrix4(m.matrixWorldInverse);
    const clip = new Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = m.projectionMatrix.elements;
    const q = new Vector4((Math.sign(clip.x) + e[8]!) / e[0]!, (Math.sign(clip.y) + e[9]!) / e[5]!, -1, (1 + e[10]!) / e[14]!);
    clip.multiplyScalar(2 / clip.dot(q));
    e[2] = clip.x;
    e[6] = clip.y;
    e[10] = clip.z + 1;
    e[14] = clip.w;
    this.mesh.visible = false;
    const auto = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.target);
    renderer.autoClear = true;
    scenes.forEach((scene, i) => {
      renderer.autoClear = i === 0;
      renderer.render(scene, m);
    });
    renderer.autoClear = true;
    renderer.shadowMap.autoUpdate = auto;
    this.mesh.visible = true;
  }
}
