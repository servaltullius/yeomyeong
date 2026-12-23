import {
  DepthTexture, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter, OrthographicCamera, PlaneGeometry, RGBAFormat, ShaderMaterial, UnsignedIntType, Vector2, Vector3, Vector4,
  WebGLRenderTarget, type PerspectiveCamera, type Scene, type Texture, type WebGLRenderer,
} from 'three';
import { NOISE_GLSL, SUN_DIR } from './world';

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const BLOOM_LEVELS = 6;
export const MAX_WAVES = 4;

/** 빛의 세기를 화면의 밝기로 옮기는 곡선. */
export const TONE_GLSL = /* glsl */ `
vec3 tone(vec3 x){ // AgX를 어림한 곡선에 대비를 더한다
  const mat3 inM = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  const mat3 outM = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
  x = inM * x; x = clamp((log2(max(x, 1e-6)) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = x*x, x4 = x2*x2;
  x = 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + .4298*x2 + .1191*x - .00232;
  float l = dot(x, vec3(.2126, .7152, .0722));
  x = pow(max(x, 0.), vec3(1.28)); x = mix(vec3(l), x, 1.3);
  x = outM * x; return pow(max(x, 0.), vec3(2.2));
}`;

/** 화면 효과의 세기. 게임이 매 프레임 채운다. */
export interface ScreenFx {
  exposure: number;
  /** 화면 가장자리 쪽으로 번지는 세기와 중심(0~1). */
  radial: number;
  radialCenter: Vector2;
  /** 색 어긋남. */
  split: number;
  /** 시간이 벌어진 정도. 세계가 조금 전과 아직 오지 않은 때로 어긋나 비친다. */
  rift: number;
  vignette: number;
  /** 충격파: xy 중심, z 반지름, w 세기(화면 높이 비율). */
  waves: Vector4[];
  desaturate: number;
  tint: Vector3;
}

export class Pipeline {
  readonly fx: ScreenFx = {
    exposure: 1.06,
    radial: 0,
    radialCenter: new Vector2(0.5, 0.5),
    split: 0,
    rift: 0,
    vignette: 1,
    waves: Array.from({ length: MAX_WAVES }, () => new Vector4(0, 0, 0, 0)),
    desaturate: 0,
    tint: new Vector3(1, 1, 1),
  };
  /** 불꽃, 연기처럼 깊이를 직접 읽는 재질이 함께 쓰는 값. */
  readonly shared = {
    uDepth: { value: null as Texture | null },
    uResolution: { value: new Vector2(1, 1) },
    uNear: { value: 0.1 },
    uFar: { value: 1000 },
    uTime: { value: 0 },
    /** 1이면 물에 비친 모습을 그리는 중이라 화면 깊이를 읽지 않는다. */
    uMirrored: { value: 0 },
  };

  private readonly quad = new Mesh(new PlaneGeometry(2, 2));
  private readonly ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private main!: WebGLRenderTarget;
  private lit!: WebGLRenderTarget;
  private aoA!: WebGLRenderTarget;
  private aoB!: WebGLRenderTarget;
  private rays!: WebGLRenderTarget;
  private raysB!: WebGLRenderTarget;
  private streak!: WebGLRenderTarget;
  private streakB!: WebGLRenderTarget;
  private down: WebGLRenderTarget[] = [];
  private up: WebGLRenderTarget[] = [];
  private readonly mAo: ShaderMaterial;
  private readonly mAoBlur: ShaderMaterial;
  private readonly mApply: ShaderMaterial;
  private readonly mDown: ShaderMaterial;
  private readonly mUp: ShaderMaterial;
  private readonly mStreak: ShaderMaterial;
  private readonly mRays: ShaderMaterial;
  private readonly mFinal: ShaderMaterial;
  private frame = 0;

  constructor(private readonly renderer: WebGLRenderer) {
    const mk = (fragmentShader: string, uniforms: ShaderMaterial['uniforms']): ShaderMaterial =>
      new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.mAo = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uInvProj; uniform vec2 uPx; uniform float uScale; uniform float uFrame;
vec3 viewPos(vec2 uv){ float z = texture2D(tDepth, uv).x; vec4 p = uInvProj * vec4(vec3(uv, z) * 2. - 1., 1.); return p.xyz / p.w; }
void main(){
  float z0 = texture2D(tDepth, vUv).x;
  if (z0 >= .99999) { gl_FragColor = vec4(1., 1e4, 0., 1.); return; }
  vec3 p = viewPos(vUv);
  vec3 pr = viewPos(vUv + vec2(uPx.x, 0.)), pl = viewPos(vUv - vec2(uPx.x, 0.));
  vec3 pt = viewPos(vUv + vec2(0., uPx.y)), pb = viewPos(vUv - vec2(0., uPx.y));
  vec3 dx = abs(pr.z - p.z) < abs(p.z - pl.z) ? pr - p : p - pl;
  vec3 dy = abs(pt.z - p.z) < abs(p.z - pb.z) ? pt - p : p - pb;
  vec3 n = normalize(cross(dx, dy));
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFrame * 5.588238, vec2(.06711056, .00583715))));
  float occ = 0.;
  // 가까운 틈과 큰 덩어리 그늘을 두 반지름으로 나눠 본다
  for (int ring = 0; ring < 2; ring++) {
    float radius = ring == 0 ? .55 : 2.6;
    float px = min(radius * uScale / -p.z, .22);
    float sum = 0.;
    const int N = 9;
    for (int i = 0; i < N; i++) {
      float a = (float(i) + ign) * 2.399963;
      float r = sqrt((float(i) + .5) / float(N));
      vec2 o = vec2(cos(a), sin(a)) * r * px;
      o.x *= uPx.x / uPx.y;
      vec3 q = viewPos(vUv + o) - p;
      float d = length(q);
      float c = max(dot(n, q / max(d, 1e-4)) - .1, 0.);
      sum += c * (1. - smoothstep(radius * .3, radius * 1.5, d));
    }
    occ += sum / float(N) * (ring == 0 ? 1.15 : 1.35);
  }
  gl_FragColor = vec4(clamp(1. - occ, 0., 1.), -p.z, 0., 1.);
}`,
      { tDepth: { value: null }, uInvProj: { value: new Matrix4() }, uPx: { value: new Vector2() }, uScale: { value: 1 }, uFrame: { value: 0 } },
    );
    this.mAoBlur = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tAo; uniform vec2 uDir;
void main(){
  vec2 c = texture2D(tAo, vUv).xy; float s = c.x, w = 1.;
  for (int i = -4; i <= 4; i++) { if (i == 0) continue;
    vec2 q = texture2D(tAo, vUv + uDir * float(i)).xy;
    float k = exp(-float(i*i) * .09) * exp(-abs(q.y - c.y) * 3.5 / max(c.y * .05, .4)); s += q.x * k; w += k; }
  gl_FragColor = vec4(s / w, c.y, 0., 1.);
}`,
      { tAo: { value: null }, uDir: { value: new Vector2() } },
    );
    this.mApply = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tColor, tAo;
void main(){
  vec3 c = texture2D(tColor, vUv).rgb; float ao = texture2D(tAo, vUv).x;
  float l = dot(c, vec3(.2126, .7152, .0722));
  float k = mix(ao * ao * .55 + ao * .45, 1., smoothstep(.7, 3., l));
  gl_FragColor = vec4(max(c * mix(vec3(1.), vec3(k) * mix(vec3(1.), vec3(.94, .97, 1.05), 1. - k), .95), 0.), 1.);
}`,
      { tColor: { value: null }, tAo: { value: null } },
    );
    this.mDown = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uPx; uniform float uFirst;
vec3 tap(vec2 o){ vec3 c = min(texture2D(tSrc, vUv + o * uPx).rgb, 60.); if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= max(l - .95, 0.) / max(l, 1e-4); } return c; }
float wt(vec3 c){ return uFirst > .5 ? 1. / (1. + max(c.r, max(c.g, c.b))) : 1.; }
void main(){
  vec3 a = tap(vec2(-1.,-1.)), b = tap(vec2(1.,-1.)), c = tap(vec2(-1.,1.)), d = tap(vec2(1.,1.)), e = tap(vec2(0.));
  vec3 f = tap(vec2(-2.,0.)), g = tap(vec2(2.,0.)), h = tap(vec2(0.,-2.)), i = tap(vec2(0.,2.));
  float wa = wt(a), wb = wt(b), wc = wt(c), wd = wt(d), we = wt(e), wf = wt(f)*.5, wg = wt(g)*.5, wh = wt(h)*.5, wi = wt(i)*.5;
  gl_FragColor = vec4((a*wa+b*wb+c*wc+d*wd+e*we+f*wf+g*wg+h*wh+i*wi) / (wa+wb+wc+wd+we+wf+wg+wh+wi), 1.);
}`,
      { tSrc: { value: null }, uPx: { value: new Vector2() }, uFirst: { value: 0 } },
    );
    this.mUp = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc, tBase; uniform vec2 uPx; uniform float uMix;
void main(){
  vec3 s = texture2D(tSrc, vUv).rgb * 4.;
  s += (texture2D(tSrc, vUv + uPx*vec2(1.,0.)).rgb + texture2D(tSrc, vUv - uPx*vec2(1.,0.)).rgb + texture2D(tSrc, vUv + uPx*vec2(0.,1.)).rgb + texture2D(tSrc, vUv - uPx*vec2(0.,1.)).rgb) * 2.;
  s += texture2D(tSrc, vUv + uPx).rgb + texture2D(tSrc, vUv - uPx).rgb + texture2D(tSrc, vUv + uPx*vec2(1.,-1.)).rgb + texture2D(tSrc, vUv + uPx*vec2(-1.,1.)).rgb;
  gl_FragColor = vec4(texture2D(tBase, vUv).rgb + s / 16. * uMix, 1.);
}`,
      { tSrc: { value: null }, tBase: { value: null }, uPx: { value: new Vector2() }, uMix: { value: 1 } },
    );
    // 아주 밝은 빛만 렌즈를 따라 옆으로 길게 번진다
    this.mStreak = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform float uStep, uFloor;
void main(){
  vec3 s = vec3(0.); float w = 0.;
  for (int i = -14; i <= 14; i++) { float k = exp(-abs(float(i)) * .17); vec3 c = texture2D(tSrc, vUv + vec2(float(i) * uStep, 0.)).rgb;
    float l = max(c.r, max(c.g, c.b)); s += c * max(l - uFloor, 0.) / max(l, 1e-4) * k; w += k; }
  gl_FragColor = vec4(s / w, 1.);
}`,
      { tSrc: { value: null }, uStep: { value: 0 }, uFloor: { value: 0 } },
    );
    this.mRays = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tColor, tDepth; uniform vec2 uSun; uniform float uOn, uPass, uAspect;
void main(){
  if (uPass < .5) {
    float sky = step(.99999, texture2D(tDepth, vUv).x);
    vec3 c = min(texture2D(tColor, vUv).rgb, 6.) * sky;
    vec2 d = (vUv - uSun) * vec2(uAspect, 1.);
    gl_FragColor = vec4(c * (1. - smoothstep(.0, .75, length(d))) * uOn, 1.); return;
  }
  vec2 delta = (uSun - vUv) / 40. * .92; vec2 uv = vUv; vec3 s = vec3(0.); float w = 1.;
  uv += delta * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  for (int i = 0; i < 40; i++) { s += texture2D(tColor, uv).rgb * w; w *= .955; uv += delta; }
  gl_FragColor = vec4(s / 40., 1.);
}`,
      { tColor: { value: null }, tDepth: { value: null }, uSun: { value: new Vector2() }, uOn: { value: 0 }, uPass: { value: 0 }, uAspect: { value: 1 } },
    );
    this.mFinal = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tColor, tBloom, tRays, tStreak; uniform float uTime, uAspect, uExposure, uRadial, uSplit, uRift, uVignette, uDesat;
uniform vec2 uRadialC; uniform vec4 uWaves[${MAX_WAVES}]; uniform vec3 uTint;
${NOISE_GLSL}
${TONE_GLSL}
vec3 grab(vec2 uv){ return texture2D(tColor, uv).rgb; }
void main(){
  vec2 uv = vUv;
  float ring = 0.;
  for (int i = 0; i < ${MAX_WAVES}; i++) {
    vec4 w = uWaves[i]; if (w.w <= 0.) continue;
    vec2 d = (uv - w.xy) * vec2(uAspect, 1.); float r = length(d);
    float away = (r - w.z) / (.022 + w.z * .12), k = exp(-away * away) * w.w;
    uv -= d / max(r, 1e-4) / vec2(uAspect, 1.) * k; ring += k;
  }
  vec2 fromC = uv - uRadialC;
  vec3 c;
  if (uRadial > .0005) {
    c = vec3(0.); float w = 0.; float j = hash21(gl_FragCoord.xy + uTime);
    for (int i = 0; i < 12; i++) { float t = (float(i) + j) / 12.; float k = 1. - t * .6; c += grab(uv - fromC * t * uRadial) * k; w += k; }
    c /= w;
  } else c = grab(uv);
  // 색 어긋남은 테두리에 비칠 만큼만 둔다. 방사 흐림이 도는 동안에는 흐린 화면 위에 또렷한 색 테가 얹히므로 끈다
  float sp = min(uSplit + ring * .05, .003), sharp = .85 * (1. - smoothstep(.0005, .006, uRadial));
  if (sp * sharp > .0002) { vec2 o = fromC * sp; c.r = mix(c.r, grab(uv + o).r, sharp); c.b = mix(c.b, grab(uv - o).b, sharp); }
  // 갈라진 두 때. 하나는 작고 차갑게, 하나는 크고 뜨겁게 어긋난다. 겨누는 곳에서 멀수록 더 벌어져 겨눔은 흐려지지 않는다
  if (uRift > .01) {
    float far = smoothstep(.06, .34, length(fromC * vec2(uAspect, 1.)));
    vec2 slip = vec2(.017, -.006) * uRift;
    vec3 past = grab(uRadialC + fromC * (1. + .05 * uRift) + slip), next = grab(uRadialC + fromC * (1. - .065 * uRift) - slip);
    c = mix(c, max(c * .72, max(past * vec3(.42, .95, 1.12), next * vec3(1.2, .82, .46))), min(uRift, 1.) * (.25 + .75 * far));
  }
  c += texture2D(tBloom, uv).rgb * .105;
  c += texture2D(tRays, uv).rgb * .62;
  vec3 line = texture2D(tStreak, uv).rgb; c += mix(line, vec3(dot(line, vec3(.34))) * vec3(.5, .85, 1.3), .45) * .3;
  vec2 q = (vUv - .5) * vec2(mix(1., uAspect, .55), 1.);
  c *= mix(1., (1. - smoothstep(.3, 1.02, length(q))), .52 * uVignette);
  c *= uExposure * uTint;
  c = tone(c);
  float l = dot(c, vec3(.2126, .7152, .0722));
  c = mix(c, vec3(l), uDesat);
  // 그늘은 푸르게, 밝은 곳은 따뜻하게
  c = mix(c, c * vec3(.9, 1.0, 1.13), (1. - smoothstep(0., .3, l)) * .6);
  c = mix(c, c * vec3(1.05, 1.0, .94), smoothstep(.35, .9, l) * .5);
  c = mix(12.92 * c, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (hash21(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .018;
  gl_FragColor = vec4(c, 1.);
}`,
      {
        tColor: { value: null }, tBloom: { value: null }, tRays: { value: null }, tStreak: { value: null }, uTime: { value: 0 }, uAspect: { value: 1 }, uExposure: { value: 1 }, uRadial: { value: 0 },
        uRadialC: { value: this.fx.radialCenter }, uSplit: { value: 0 }, uRift: { value: 0 }, uVignette: { value: 1 }, uDesat: { value: 0 }, uWaves: { value: this.fx.waves }, uTint: { value: this.fx.tint },
      },
    );
    this.quad.frustumCulled = false;
  }

  resize(width: number, height: number): void {
    const w = Math.max(2, Math.floor(width));
    const h = Math.max(2, Math.floor(height));
    for (const t of [this.main, this.lit, this.aoA, this.aoB, this.rays, this.raysB, this.streak, this.streakB, ...this.down, ...this.up]) {
      t?.depthTexture?.dispose();
      t?.dispose();
    }
    const opts = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false } as const;
    const depth = new DepthTexture(w, h, UnsignedIntType);
    depth.minFilter = NearestFilter;
    depth.magFilter = NearestFilter;
    this.main = new WebGLRenderTarget(w, h, { ...opts, depthBuffer: true, depthTexture: depth, samples: 4 });
    this.lit = new WebGLRenderTarget(w, h, opts);
    const hw = Math.ceil(w / 2);
    const hh = Math.ceil(h / 2);
    this.aoA = new WebGLRenderTarget(hw, hh, opts);
    this.aoB = new WebGLRenderTarget(hw, hh, opts);
    this.rays = new WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), opts);
    this.raysB = new WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), opts);
    this.streak = new WebGLRenderTarget(Math.ceil(w / 8), Math.ceil(h / 8), opts);
    this.streakB = new WebGLRenderTarget(Math.ceil(w / 8), Math.ceil(h / 8), opts);
    this.down = [];
    this.up = [];
    for (let i = 0; i < BLOOM_LEVELS; i++) {
      const s = 2 ** (i + 1);
      this.down.push(new WebGLRenderTarget(Math.max(2, Math.ceil(w / s)), Math.max(2, Math.ceil(h / s)), opts));
      if (i < BLOOM_LEVELS - 1) this.up.push(new WebGLRenderTarget(Math.max(2, Math.ceil(w / s)), Math.max(2, Math.ceil(h / s)), opts));
    }
    this.shared.uResolution.value.set(w, h);
    this.shared.uDepth.value = depth;
  }

  private pass(material: ShaderMaterial, target: WebGLRenderTarget | null): void {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quad, this.ortho);
  }

  render(scene: Scene, fxScene: Scene, camera: PerspectiveCamera, time: number): void {
    const { renderer, fx } = this;
    const w = this.main.width;
    const h = this.main.height;
    this.frame = (this.frame + 1) % 64;
    this.shared.uTime.value = time;
    this.shared.uNear.value = camera.near;
    this.shared.uFar.value = camera.far;

    renderer.setRenderTarget(this.main);
    renderer.autoClear = true;
    renderer.render(scene, camera);
    renderer.autoClear = false;
    const depth = this.main.depthTexture;

    const ao = this.mAo.uniforms;
    ao['tDepth']!.value = depth;
    ao['uInvProj']!.value.copy(camera.projectionMatrixInverse);
    ao['uPx']!.value.set(1 / w, 1 / h);
    ao['uScale']!.value = camera.projectionMatrix.elements[5]! * 0.5;
    ao['uFrame']!.value = 0;
    this.pass(this.mAo, this.aoA);
    this.mAoBlur.uniforms['tAo']!.value = this.aoA.texture;
    this.mAoBlur.uniforms['uDir']!.value.set(1 / this.aoA.width, 0);
    this.pass(this.mAoBlur, this.aoB);
    this.mAoBlur.uniforms['tAo']!.value = this.aoB.texture;
    this.mAoBlur.uniforms['uDir']!.value.set(0, 1 / this.aoA.height);
    this.pass(this.mAoBlur, this.aoA);
    this.mApply.uniforms['tColor']!.value = this.main.texture;
    this.mApply.uniforms['tAo']!.value = this.aoA.texture;
    this.pass(this.mApply, this.lit);

    renderer.setRenderTarget(this.lit);
    renderer.render(fxScene, camera);

    let src: Texture = this.lit.texture;
    let sw = w;
    let sh = h;
    for (let i = 0; i < BLOOM_LEVELS; i++) {
      const u = this.mDown.uniforms;
      u['tSrc']!.value = src;
      u['uPx']!.value.set(1 / sw, 1 / sh);
      u['uFirst']!.value = i === 0 ? 1 : 0;
      this.pass(this.mDown, this.down[i]!);
      src = this.down[i]!.texture;
      sw = this.down[i]!.width;
      sh = this.down[i]!.height;
    }
    let low = this.down[BLOOM_LEVELS - 1]!;
    for (let i = BLOOM_LEVELS - 2; i >= 0; i--) {
      const u = this.mUp.uniforms;
      u['tSrc']!.value = low.texture;
      u['tBase']!.value = this.down[i]!.texture;
      u['uPx']!.value.set(1 / low.width, 1 / low.height);
      u['uMix']!.value = 0.92;
      this.pass(this.mUp, this.up[i]!);
      low = this.up[i]!;
    }

    const s = this.mStreak.uniforms;
    s['tSrc']!.value = this.down[2]!.texture;
    s['uStep']!.value = 0.0022;
    s['uFloor']!.value = 3;
    this.pass(this.mStreak, this.streakB);
    s['tSrc']!.value = this.streakB.texture;
    s['uStep']!.value = 0.0125;
    s['uFloor']!.value = 0;
    this.pass(this.mStreak, this.streak);

    const sun = new Vector3().copy(SUN_DIR).multiplyScalar(500).add(camera.position);
    const facing = new Vector3().copy(SUN_DIR).dot(camera.getWorldDirection(new Vector3()));
    sun.project(camera);
    const r = this.mRays.uniforms;
    r['uSun']!.value.set(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5);
    r['uOn']!.value = Math.min(Math.max((facing - 0.1) * 2, 0), 1);
    r['uAspect']!.value = w / h;
    r['tDepth']!.value = depth;
    r['tColor']!.value = this.lit.texture;
    r['uPass']!.value = 0;
    this.pass(this.mRays, this.raysB);
    r['tColor']!.value = this.raysB.texture;
    r['uPass']!.value = 1;
    this.pass(this.mRays, this.rays);

    const f = this.mFinal.uniforms;
    f['tColor']!.value = this.lit.texture;
    f['tBloom']!.value = this.up[0]!.texture;
    f['tRays']!.value = this.rays.texture;
    f['tStreak']!.value = this.streak.texture;
    f['uTime']!.value = time;
    f['uAspect']!.value = w / h;
    f['uExposure']!.value = fx.exposure;
    f['uRadial']!.value = fx.radial;
    f['uSplit']!.value = fx.split;
    f['uRift']!.value = fx.rift;
    f['uVignette']!.value = fx.vignette;
    f['uDesat']!.value = fx.desaturate;
    this.pass(this.mFinal, null);
    renderer.autoClear = true;
  }
}
