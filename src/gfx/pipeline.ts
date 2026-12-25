import {
  AddEquation, CustomBlending, DepthTexture, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter, OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera, PlaneGeometry, RGBAFormat, ShaderMaterial, UnsignedIntType, Vector2, Vector3, Vector4,
  WebGLRenderTarget, type PerspectiveCamera, type Scene, type Texture, type WebGLRenderer,
} from 'three';
import { HASH_GLSL } from './noise';
import { FREE_GLSL, PRESS_UNIFORMS } from './press';
import { Upscaler } from './upscale';
import { VEIL, VEIL_GLSL } from './veil';
import { SUN_DIR } from './world';

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const BLOOM_LEVELS = 6;
export const MAX_WAVES = 4;
/** 겹친 두 몸을 가르고, 여명을 뒤의 배경에서도 떼어 놓는다. 빛과 그늘이 번지는 폭과, 앞선 몸의 윤곽에 걸리는 빛의 두께(m). */
const HALO = 3;
const RIM = 0.34;
/** main의 알파에 적힌 번호를 푼다. armor.ts가 표본마다 1(그 밖), 2(여명), 17(상대)을 적고 MSAA가 넷을 평균 낸다. x 여명, y 상대가 덮은 몫. */
const WHO_GLSL = /* glsl */ `
vec2 who(float a){ float v = a - 1., f = floor(v * .25 + .5) * .25; return vec2(clamp(v - f * 16., 0., 1.), f); }`;
/** 화면의 바깥이 겨누는 곳에서 밀려나는 폭. */
const PULL_GLSL = /* glsl */ `
vec2 pullOf(vec2 uv){ vec2 d = uv - uRadialC; return d * uRadial * smoothstep(.1, .5, length(d * vec2(uAspect, 1.))); }`;
/** 마지막에 얹는 알갱이의 세기. */
const GRAIN = 0.018;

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
  /** 겹친 두 몸을 가르는 세기: x 상대에 지는 그늘, y 앞선 몸의 윤곽에 걸리는 빛, z 여명에 드는 빛. */
  apart: Vector3;
  /** 여명의 가슴이 있는 자리. */
  heart: Vector3;
  /** 상대의 불빛. 상대가 앞설 때 윤곽에 걸린다. */
  foeLight: Vector3;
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
    apart: new Vector3(1, 1, 1),
    heart: new Vector3(),
    foeLight: new Vector3(1, 0.16, 0.05),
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
  /** 뒤를 흐리는 것만 모은 한 장. */
  private veil!: WebGLRenderTarget;
  private aoA!: WebGLRenderTarget;
  private aoB!: WebGLRenderTarget;
  private haloA!: WebGLRenderTarget;
  private haloB!: WebGLRenderTarget;
  private rays!: WebGLRenderTarget;
  private raysB!: WebGLRenderTarget;
  private streak!: WebGLRenderTarget;
  private streakB!: WebGLRenderTarget;
  private down: WebGLRenderTarget[] = [];
  private up: WebGLRenderTarget[] = [];
  private readonly mAo: ShaderMaterial;
  private readonly mAoBlur: ShaderMaterial;
  private readonly mShare: ShaderMaterial;
  private readonly mHalo: ShaderMaterial;
  private readonly at = new Vector3();
  private readonly mApply: ShaderMaterial;
  private readonly mVeil: ShaderMaterial;
  private readonly mDown: ShaderMaterial;
  private readonly mUp: ShaderMaterial;
  private readonly mStreak: ShaderMaterial;
  private readonly mRays: ShaderMaterial;
  private readonly mSmear: ShaderMaterial;
  private readonly mFinal: ShaderMaterial;
  /** 화면보다 작게 그릴 때만 키운다. */
  private readonly upscaler: Upscaler;
  private small = false;
  private frame = 0;

  constructor(private readonly renderer: WebGLRenderer) {
    this.upscaler = new Upscaler(renderer, GRAIN);
    const mk = (fragmentShader: string, uniforms: ShaderMaterial['uniforms']): ShaderMaterial =>
      new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.mAo = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uInvProj; uniform vec2 uPx; uniform float uScale, uFrame, uCount;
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
    for (int i = 0; i < 9; i++) {
      if (float(i) >= uCount) break;
      float a = (float(i) + ign) * 2.399963;
      float r = sqrt((float(i) + .5) / uCount);
      vec2 o = vec2(cos(a), sin(a)) * r * px;
      o.x *= uPx.x / uPx.y;
      vec3 q = viewPos(vUv + o) - p;
      float d = length(q);
      float c = max(dot(n, q / max(d, 1e-4)) - .1, 0.);
      sum += c * (1. - smoothstep(radius * .3, radius * 1.5, d));
    }
    occ += sum / uCount * (ring == 0 ? 1.15 : 1.35);
  }
  gl_FragColor = vec4(clamp(1. - occ, 0., 1.), -p.z, 0., 1.);
}`,
      { tDepth: { value: null }, uInvProj: { value: new Matrix4() }, uPx: { value: new Vector2() }, uScale: { value: 1 }, uFrame: { value: 0 }, uCount: { value: 9 } },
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
    // 두 몸이 덮은 몫을 먼저 1/8로 줄인다. 싸서 적은 번호는 섞으면 풀 수 없어 한 점씩 읽는다
    this.mShare = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tColor;
${WHO_GLSL}
void main(){
  ivec2 at = ivec2(gl_FragCoord.xy) * 8, end = textureSize(tColor, 0) - 1; vec2 s = vec2(0.);
  for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) s += who(texelFetch(tColor, min(at + ivec2(i * 2 + (j & 1), j * 2 + (i & 1)), end), 0).a);
  gl_FragColor = vec4(s / 16., 0., 1.);
}`,
      { tColor: { value: null } },
    );
    this.mHalo = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uDir;
void main(){
  vec2 s = vec2(0.); float w = 0.;
  for (int i = -8; i <= 8; i++) { float t = float(i) / 8., k = exp(-t * t * 2.6); s += texture2D(tSrc, vUv + uDir * t).xy * k; w += k; }
  gl_FragColor = vec4(s / w, 0., 1.);
}`,
      { tSrc: { value: null }, uDir: { value: new Vector2() } },
    );
    this.mApply = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tColor, tAo, tHalo, tDepth; uniform vec3 uApart, uFoeLight; uniform vec2 uRim, uClip; uniform float uHeart;
${WHO_GLSL}
${FREE_GLSL}
float away(ivec2 at){ float z = texelFetch(tDepth, at, 0).x * 2. - 1.; return 2. * uClip.x * uClip.y / (uClip.y + uClip.x - z * (uClip.y - uClip.x)); }
void main(){
  ivec2 here = ivec2(gl_FragCoord.xy); vec4 raw = texelFetch(tColor, here, 0); vec3 c = freed(raw.rgb); float ao = texture2D(tAo, vUv).x;
  float l = dot(c, vec3(.2126, .7152, .0722));
  float k = mix(ao * ao * .55 + ao * .45, 1., smoothstep(.7, 3., l));
  c *= mix(vec3(1.), vec3(k) * mix(vec3(1.), vec3(.94, .97, 1.05), 1. - k), .95);
  vec2 body = who(raw.a), near = texture2D(tHalo, gl_FragCoord.xy / (8. * vec2(textureSize(tHalo, 0)))).xy;
  if (body.x + body.y > 0.) {
    // 맞닿은 둘레에서는 앞뒤가 어떻든 여명이 밝고 상대가 어둡다. 한쪽만 바뀌므로 엎치락뒤치락해도 깜빡이지 않는다
    float dim = 1. - smoothstep(.3, 1.6, l);
    float shade = body.y * sqrt(body.y) * smoothstep(.02, .45, near.x) * (1. - smoothstep(1.5, 5., l)) * uApart.x;
    float light = body.x * sqrt(body.x) * smoothstep(.02, .45, near.y) * dim * uApart.z;
    c = c * mix(vec3(1.), vec3(.36, .4, .48), shade) + vec3(.0125, .0165, .024) * shade; // 찬 눈안개가 옅게 섞인 그늘
    c *= 1. + vec3(1., 1.1, 1.3) * light; // 제 색에 곱해 상아빛이 상아빛으로 남는다
    // 앞선 몸의 윤곽. 여명에는 해의 반대쪽 하늘이 위에서, 상대에는 제 불빛이 아래에서 걸린다. 여명은 뒤가 배경이어도 걸리되 상대 앞에서보다 여리다
    bool mine = body.x >= body.y; float touch = smoothstep(.04, .3, mine ? near.y : near.x) * dim * uApart.y;
    if (touch > 0. || (mine && dim > 0.)) {
      vec2 lean = mine ? uRim : -uRim; ivec2 end = textureSize(tColor, 0) - 1; float open = 0., clear = 0., z = away(here);
      for (int i = 1; i <= 4; i++) {
        ivec2 at = clamp(here + ivec2(round(lean * float(i) * .25)), ivec2(0), end); vec2 there = who(texelFetch(tColor, at, 0).a); float far = away(at);
        open += (mine ? there.y : there.x) * step(z - .3, far);
        clear += (1. - there.x) * step(z + 1.5, far);
      }
      float edge = max(pow(open * .25, 1.4) * touch, mine ? pow(clear * .25, 1.2) * dim * uApart.y * .85 : 0.) * (mine ? body.x : body.y);
      c += (mine ? vec3(.036, .074, .12) + l * vec3(.75, 1., 1.25) : uFoeLight * (.35 + 1.6 * l) * .5) * edge;
    }
  } else {
    // 여명의 둘레에서는 뒤로 물러난 배경이 어둡고 차게 가라앉는다. 발이 닿은 땅과 여명 앞에 있는 것은 그대로다
    float back = smoothstep(0., .5, near.x) * smoothstep(uHeart + 1., uHeart + 12., away(here));
    c = mix(c, l * vec3(.8, .95, 1.2), back * .5) * (1. - back * .45);
  }
  gl_FragColor = vec4(max(c, 0.), 1.);
}`,
      { tColor: { value: null }, tAo: { value: null }, tHalo: { value: null }, tDepth: { value: null }, uApart: { value: this.fx.apart }, uFoeLight: { value: this.fx.foeLight }, uRim: { value: new Vector2() }, uClip: { value: new Vector2() }, uHeart: { value: 0 } },
    );
    // 흐린 것이 몸 앞에 몇 겹으로 쌓여도 몸이 읽히게 걷어서 얹는다. 몸이 없는 자리는 모인 그대로다
    this.mVeil = mk(
      /* glsl */ `
uniform sampler2D tVeil, tWho, tHalo;
${WHO_GLSL}
${VEIL_GLSL}
void main(){
  ivec2 here = ivec2(gl_FragCoord.xy); vec4 c = texelFetch(tVeil, here, 0); if (c.a + c.r + c.g + c.b <= 0.) discard;
  vec2 own = who(texelFetch(tWho, here, 0).a), near = texture2D(tHalo, gl_FragCoord.xy / (8. * vec2(textureSize(tHalo, 0)))).xy;
  gl_FragColor = parted(c, max(min(own.x + own.y, 1.), hem(near.x + near.y)));
}`,
      { tVeil: { value: null }, tWho: { value: null }, tHalo: { value: null } },
    );
    Object.assign(this.mVeil, { transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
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
    // 여섯 번씩 두 번 읽어 서른여섯 번 읽은 만큼 고르게 흐린다. 처음에는 촘촘히, 다음에는 성기게 읽는다
    this.mSmear = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tSrc; uniform float uAspect, uRadial, uWide; uniform vec2 uRadialC;
${PULL_GLSL}
void main(){
  vec2 pull = pullOf(vUv); vec3 c = vec3(0.); float w = 0.;
  for (int i = 0; i < 6; i++) {
    float t = uWide > .5 ? float(i) / 6. : (float(i) + .5) / 36., k = uWide > .5 ? 1. - t * .6 : 1.;
    c += texture2D(tSrc, vUv - pull * t).rgb * k; w += k;
  }
  gl_FragColor = vec4(c / w, 1.);
}`,
      { tSrc: { value: null }, uAspect: { value: 1 }, uRadial: { value: 0 }, uWide: { value: 0 }, uRadialC: { value: this.fx.radialCenter } },
    );
    this.mFinal = mk(
      /* glsl */ `
varying vec2 vUv; uniform sampler2D tColor, tBloom, tRays, tStreak, tSmear, tWho; uniform float uTime, uAspect, uExposure, uRadial, uSplit, uRift, uVignette, uDesat, uGrain;
uniform vec2 uRadialC; uniform vec4 uWaves[${MAX_WAVES}]; uniform vec3 uTint;
${HASH_GLSL}
${TONE_GLSL}
${WHO_GLSL}
${PULL_GLSL}
vec3 grab(vec2 uv){ return texture2D(tColor, uv).rgb; }
/** 뿌연 막을 걷고 가운데를 세운다. 검은 끝은 잘라 내지 않고 눕혀, 그늘 속의 생김새가 남는다. 흰 끝은 그대로 둔다. */
float crisp(float x){ x = clamp(x, 0., 1.); x = max(x - .04 * (1. - exp(-x * 14.)) * (1. - x), 0.); return x + (x * x * (3. - 2. * x) - x) * .24; }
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
  vec3 c = grab(uv);
  if (uRadial > .0005) {
    // 겨누는 곳과 두 몸은 또렷하게 두고 바깥만 흐른다
    vec2 size = vec2(textureSize(tColor, 0)), body = who(texelFetch(tWho, ivec2(clamp(uv, 0., .9999) * size), 0).a);
    c = mix(c, texture2D(tSmear, uv).rgb, smoothstep(.5, 3., length(pullOf(uv) * size)) * (1. - .8 * min(body.x + body.y, 1.)));
  }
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
  // 밝기로 건 것과 색마다 건 것을 반씩 섞는다. 밝기만 쓰면 색이 죽고, 색마다만 쓰면 지나치게 짙어진다
  float y = dot(c, vec3(.2126, .7152, .0722));
  c = .5 * (c * crisp(y) / max(y, 1e-3) + vec3(crisp(c.r), crisp(c.g), crisp(c.b)));
  c += (hash21(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * uGrain;
  gl_FragColor = vec4(c, 1.);
}`,
      {
        tColor: { value: null }, tBloom: { value: null }, tRays: { value: null }, tStreak: { value: null }, tSmear: { value: null }, tWho: { value: null }, uTime: { value: 0 }, uAspect: { value: 1 }, uExposure: { value: 1 }, uRadial: { value: 0 },
        uRadialC: { value: this.fx.radialCenter }, uSplit: { value: 0 }, uRift: { value: 0 }, uVignette: { value: 1 }, uDesat: { value: 0 }, uGrain: { value: GRAIN }, uWaves: { value: this.fx.waves }, uTint: { value: this.fx.tint },
      },
    );
    this.quad.frustumCulled = false;
  }

  /** width와 height는 화면의 크기, scale은 그 가운데 실제로 그릴 비율. */
  resize(width: number, height: number, scale: number, samples: number): void {
    const w = Math.max(2, Math.floor(width * scale));
    const h = Math.max(2, Math.floor(height * scale));
    this.small = scale < 1;
    if (this.small) this.upscaler.resize(w, h, Math.floor(width), Math.floor(height));
    else this.upscaler.idle();
    this.mFinal.uniforms['uGrain']!.value = this.small ? 0 : GRAIN;
    for (const t of [this.main, this.lit, this.veil, this.aoA, this.aoB, this.haloA, this.haloB, this.rays, this.raysB, this.streak, this.streakB, ...this.down, ...this.up]) {
      t?.depthTexture?.dispose();
      t?.dispose();
    }
    const opts = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false } as const;
    const depth = new DepthTexture(w, h, UnsignedIntType);
    depth.minFilter = NearestFilter;
    depth.magFilter = NearestFilter;
    this.main = new WebGLRenderTarget(w, h, { ...opts, depthBuffer: true, depthTexture: depth, samples });
    this.lit = new WebGLRenderTarget(w, h, opts);
    this.veil = new WebGLRenderTarget(w, h, opts);
    const hw = Math.ceil(w / 2);
    const hh = Math.ceil(h / 2);
    this.aoA = new WebGLRenderTarget(hw, hh, opts);
    this.aoB = new WebGLRenderTarget(hw, hh, opts);
    this.haloA = new WebGLRenderTarget(Math.ceil(w / 8), Math.ceil(h / 8), opts);
    this.haloB = new WebGLRenderTarget(Math.ceil(w / 8), Math.ceil(h / 8), opts);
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

  /** 틈새 그늘을 볼 때 둘레를 읽는 수. */
  set taps(n: number) {
    this.mAo.uniforms['uCount']!.value = n;
  }

  /** 두 장면과 화면 처리가 쓸 셰이더를 모두 건다. 그리지 않으므로 기다리지 않고 돌아온다. */
  link(scene: Scene, fxScene: Scene, camera: PerspectiveCamera): void {
    const { renderer, quad } = this;
    // 무엇에 그리는지에 따라 셰이더가 갈리므로, 그릴 때와 같은 곳을 걸어 둔다
    renderer.setRenderTarget(this.main);
    renderer.compile(scene, camera);
    renderer.setRenderTarget(this.lit);
    renderer.compile(fxScene, camera);
    for (const material of [this.mAo, this.mAoBlur, this.mShare, this.mHalo, this.mApply, this.mVeil, this.mDown, this.mUp, this.mStreak, this.mRays, this.mSmear]) {
      quad.material = material;
      renderer.compile(quad, this.ortho);
    }
    renderer.setRenderTarget(null);
    quad.material = this.mFinal;
    renderer.compile(quad, this.ortho);
  }

  private pass(material: ShaderMaterial, target: WebGLRenderTarget | null): void {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quad, this.ortho);
  }

  /** 뒤를 흐리는 것을 따로 한 장에 모아, 두 몸이 읽히게 걷어서 얹는다. 불꽃과 궤적은 그 위에 그린다. */
  private mist(fxScene: Scene, camera: PerspectiveCamera): void {
    const { renderer } = this;
    const { mask } = camera.layers;
    const alpha = renderer.getClearAlpha();
    renderer.setRenderTarget(this.veil);
    renderer.setClearAlpha(0);
    renderer.clear(true, false, false);
    renderer.setClearAlpha(alpha);
    camera.layers.set(VEIL);
    renderer.render(fxScene, camera);
    camera.layers.mask = mask;
    const { uniforms } = this.mVeil;
    uniforms['tVeil']!.value = this.veil.texture;
    uniforms['tWho']!.value = this.main.texture;
    uniforms['tHalo']!.value = this.haloA.texture;
    this.pass(this.mVeil, this.lit);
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
    PRESS_UNIFORMS.uPress.value = 1;
    renderer.render(scene, camera);
    PRESS_UNIFORMS.uPress.value = 0;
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
    // 여명까지의 깊이로 미터를 화면의 크기로 옮긴다
    const heart = -this.at.copy(fx.heart).applyMatrix4(camera.matrixWorldInverse).z;
    const metre = (camera.projectionMatrix.elements[5]! * 0.5) / Math.max(heart, 8);
    const reach = Math.min(HALO * metre, 0.12);
    this.mShare.uniforms['tColor']!.value = this.main.texture;
    this.pass(this.mShare, this.haloA);
    const halo = this.mHalo.uniforms;
    halo['tSrc']!.value = this.haloA.texture;
    halo['uDir']!.value.set((reach * h) / w, 0);
    this.pass(this.mHalo, this.haloB);
    halo['tSrc']!.value = this.haloB.texture;
    halo['uDir']!.value.set(0, reach);
    this.pass(this.mHalo, this.haloA);
    const apply = this.mApply.uniforms;
    apply['tHalo']!.value = this.haloA.texture;
    apply['tDepth']!.value = depth;
    apply['uClip']!.value.set(camera.near, camera.far);
    apply['uHeart']!.value = heart;
    // 해의 반대쪽 위. 해가 화면 가운데를 지나도 이어진다
    apply['uRim']!.value.set(-this.at.copy(SUN_DIR).transformDirection(camera.matrixWorldInverse).x, 0.62).setLength(Math.min(RIM * metre, 0.02) * h);
    this.mApply.uniforms['tColor']!.value = this.main.texture;
    this.mApply.uniforms['tAo']!.value = this.aoA.texture;
    this.pass(this.mApply, this.lit);

    this.mist(fxScene, camera);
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

    if (fx.radial > 0.0005) {
      const m = this.mSmear.uniforms;
      m['uAspect']!.value = w / h;
      m['uRadial']!.value = fx.radial;
      m['tSrc']!.value = this.lit.texture;
      m['uWide']!.value = 0;
      // 틈새 그늘은 이미 썼으니 그 그림판을 다시 쓴다
      this.pass(this.mSmear, this.aoB);
      m['tSrc']!.value = this.aoB.texture;
      m['uWide']!.value = 1;
      this.pass(this.mSmear, this.aoA);
    }

    const f = this.mFinal.uniforms;
    f['tColor']!.value = this.lit.texture;
    f['tSmear']!.value = this.aoA.texture;
    f['tWho']!.value = this.main.texture;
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
    this.pass(this.mFinal, this.small ? this.upscaler.graded : null);
    if (this.small) this.upscaler.draw(time);
    renderer.autoClear = true;
  }
}
