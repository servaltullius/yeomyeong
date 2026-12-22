import {
  HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshStandardMaterial, PerspectiveCamera, Plane, PlaneGeometry, Scene, Vector3, Vector4, WebGLRenderTarget, type WebGLRenderer,
} from 'three';
import { AXIS, DOORS } from '../game/field';
import { NOISE_GLSL } from './world';

const f = (n: number): string => n.toFixed(1);
/** 가장 가까운 문까지의 앞뒤 거리. */
const TO_DOOR = DOORS.map((d) => `abs(p.y - ${f(d.z)})`).reduce((a, b) => `min(${a}, ${b})`);

/** 비에 젖은 발진장 바닥. 물웅덩이가 장면을 거울처럼 비춘다. */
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
float gWetness, gPuddle, gHeat; vec2 gTilt;
float lineAt(float d, float w){ float aa = fwidth(d) + 1e-4; return 1. - smoothstep(w - aa, w + aa, abs(d)); }
float voroEdge(vec2 p){ vec2 n = floor(p), f = fract(p); vec2 mr; float md = 8.; vec2 mg;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j); vec2 o = hash22(n+g); vec2 r = g+o-f; float d = dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
  md = 8.;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g = mg+vec2(i,j); vec2 o = hash22(n+g); vec2 r = g+o-f; if(dot(mr-r,mr-r)>.00001) md = min(md, dot(.5*(mr+r), normalize(r-mr))); }
  return md; }`,
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `
{
  vec2 p = vW.xz; float far = length(vW - cameraPosition);
  float detail = 1. - smoothstep(60., 220., far);
  float n1 = fbm(p * .06), n2 = fbm(p * .5 + 9.), n3 = vnoise(p * 9.);
  vec2 slab = p / 12.; vec2 sid = floor(slab); vec2 sf = (.5 - abs(fract(slab) - .5)) * 12.;
  float joint = lineAt(min(sf.x, sf.y), .055);
  vec3 c = mix(vec3(.105, .108, .112), vec3(.2, .196, .186), n1 * .55 + hash21(sid) * .28 + n2 * .22);
  c *= .84 + .3 * n3 * detail;
  float crack = 1. - smoothstep(.0, .022, voroEdge(p * .16 + n2 * .7)); crack *= smoothstep(.5, .66, fbm(p * .035 + 3.)) * detail;
  // 발진장 표식
  float r = length(p); float worn = smoothstep(.3, .52, n2 * .65 + n3 * .35);
  float mark = max(lineAt(r - 27., .28), lineAt(r - 25.6, .09));
  float ang = atan(p.y, p.x);
  mark = max(mark, lineAt(r - 24., .8) * step(.5, fract(ang * 36. / 6.28318)) );
  // 멀리서도 빠르기와 거리를 읽게 하는 큰 고리와 살
  mark = max(mark, lineAt(r - 56., .22));
  mark = max(mark, lineAt(r - 72., .5) * step(.5, fract(ang * 72. / 6.28318)));
  mark = max(mark, lineAt((fract(ang * 12. / 6.28318) - .5) * r * .5236, .16) * step(58., r) * step(r, 98.) * step(.4, fract(r / 8.)));
  // 발진장의 남쪽은 임무 전장의 큰길이다. 길의 가운데가 옮겨 가고 차선이 넓어진다
  float road = step(p.y, -118.), u = p.x - road * ${f(AXIS)};
  float lane = lineAt(abs(u) - mix(7.5, 15., road), mix(.16, .22, road)) * step(27., abs(p.y));
  float dash = lineAt(u, .22) * step(.5, fract(p.y / 9.)) * step(29., abs(p.y));
  dash = max(dash, road * lineAt(abs(u) - 7.5, .14) * step(.55, fract(p.y / 14.)));
  float door = ${TO_DOOR};
  dash = max(dash, road * lineAt(door - 26., 2.) * step(.5, fract(u / 2.6)) * step(abs(u), 15.));
  c = mix(c, vec3(.62, .6, .55), max(lane, dash) * worn * .8);
  c = mix(c, vec3(.66, .4, .06), mark * worn * .82);
  float hz = max(abs(p.x), abs(p.y)); float stripe = step(.5, fract((p.x + p.y) / 3.2)) ;
  float band = max(lineAt(hz - 46., .9) * step(min(abs(p.x), abs(p.y)), 14.), lineAt(r - 106., 1.3));
  band = max(band, road * lineAt(door - 17., .9) * step(abs(u), 22.));
  c = mix(c, mix(vec3(.03), vec3(.62, .4, .06), stripe), band * worn * .85);
  float tire = smoothstep(.62, .8, fbm(vec2(p.x * .9, p.y * .05) + 20.)) * .4;
  c *= 1. - tire * detail;
  gHeat = 0.;
  for (int i = 0; i < 12; i++) { vec4 s = uScars[i]; if (s.w <= 0.) continue;
    vec2 q = p - s.xy; float d = length(q); if (d > s.z * 1.4) continue;
    float a = atan(q.y, q.x); float rays = voroEdge(vec2(a * 2.6 + s.x, log(d + .35) * 1.9) );
    float fissure = (1. - smoothstep(.0, .05 + .05 * (1. - d / s.z), rays)) * smoothstep(s.z * 1.25, s.z * .2, d);
    crack = max(crack, fissure); c *= 1. - .5 * smoothstep(s.z * .8, 0., d) * (.6 + .4 * n3);
    gHeat = max(gHeat, fissure * s.w * smoothstep(s.z * .75, 0., d)); }
  c *= 1. - max(joint * .7, crack * .85);
  float pud = fbm(p * .042 + 14.) + (n2 - .5) * .13 - joint * .03;
  gPuddle = smoothstep(.5, .565, pud);
  gWetness = max(gPuddle, smoothstep(.36, .55, pud) * .55);
  c *= mix(1., .42, gWetness);
  vec2 e = vec2(.06, 0.);
  float tm = uTime * .5;
  gTilt = vec2(vnoise((p + e) * 2.2 + tm) - vnoise((p - e) * 2.2 + tm), vnoise((p + e.yx) * 2.2 + tm) - vnoise((p - e.yx) * 2.2 + tm)) * .05;
  gTilt += (1. - gPuddle) * vec2(vnoise((p + e) * 5.) - vnoise((p - e) * 5.), vnoise((p + e.yx) * 5.) - vnoise((p - e.yx) * 5.)) * .13 * (1. - smoothstep(12., 55., far));
  diffuseColor.rgb = c;
}`,
        )
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(.78, .07, gPuddle); roughnessFactor = mix(roughnessFactor, .3, (gWetness - gPuddle) * .9);`)
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(normalize(vec3(-gTilt.x, 1., -gTilt.y)), 0.)).xyz);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(5., 1.25, .22) * gHeat * gHeat * 3.;`,
        )
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.indirectSpecular = vec3(0.);`)
        .replace(
          '#include <opaque_fragment>',
          /* glsl */ `
{
  vec3 V = normalize(cameraPosition - vW);
  vec2 uv = vMirror.xy / vMirror.w + gTilt * vec2(.55, .9) * (.4 + 2. * gPuddle * .3);
  float lod = mix(4.2, .4, gPuddle);
  // 젖은 바닥의 잔결은 비친 빛을 세로로 길게 늘인다. 밝은 등이 얼룩이 아니라 줄기로 보인다
  vec3 refl = vec3(0.); float sum = 0.;
  float reach = mix(.05, .026, gPuddle), jit = hash21(gl_FragCoord.xy) - .5;
  for (int i = -3; i <= 3; i++) {
    float k = (float(i) + jit) / 3.; float w = exp(-k * k * 2.2);
    refl += min(textureLod(uMirror, uv + vec2(0., k * reach), lod).rgb, 9.) * w; sum += w;
  }
  refl /= sum;
  float f = .025 + .975 * pow(1. - clamp(V.y, 0., 1.), 4.5);
  outgoingLight = mix(outgoingLight, refl, f * mix(gWetness * .75, 1., gPuddle) * .92);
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

  /** 물에 비친 모습을 그린다. */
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
