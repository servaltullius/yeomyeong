import { LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, ShaderMaterial, Vector2, WebGLRenderTarget, type Texture, type WebGLRenderer } from 'three';
import { HASH_GLSL } from './noise';

/*
 * 아래 두 셰이더는 AMD FidelityFX Super Resolution 1.0의 EASU와 RCAS(ffx_fsr1.h)를 GLSL ES 3.0으로 옮긴 것이다.
 * textureGather가 없는 WebGL2에 맞춰 열두 점을 하나씩 읽는다.
 *
 * Copyright (c) 2021 Advanced Micro Devices, Inc. All rights reserved.
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation
 * files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy,
 * modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
 * Software is furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
 * WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
 * ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
export const EASU = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uIn, uOut;
vec3 at(ivec2 p){ return texelFetch(tSrc, clamp(p, ivec2(0), ivec2(uIn) - 1), 0).rgb; }
float luma(vec3 c){ return c.b * .5 + (c.r * .5 + c.g); }
void tap(inout vec3 sum, inout float w, vec2 off, vec2 dir, vec2 len, float lob, float clp, vec3 c){
  vec2 v = vec2(off.x * dir.x + off.y * dir.y, off.x * -dir.y + off.y * dir.x) * len;
  float d2 = min(dot(v, v), clp), b = .4 * d2 - 1., a = lob * d2 - 1.;
  b *= b; a *= a; b = 1.5625 * b - .5625;
  sum += c * (b * a); w += b * a;
}
void lean(inout vec2 dir, inout float len, float w, float a, float b, float c, float d, float e){
  float dx = d - b, lx = clamp(abs(dx) / max(max(abs(d - c), abs(c - b)), 1e-5), 0., 1.);
  float dy = e - a, ly = clamp(abs(dy) / max(max(abs(e - c), abs(c - a)), 1e-5), 0., 1.);
  dir += vec2(dx, dy) * w; len += (lx * lx + ly * ly) * w;
}
void main(){
  vec2 pp = gl_FragCoord.xy * uIn / uOut - .5, fp = floor(pp); pp -= fp; ivec2 o = ivec2(fp);
  vec3 b = at(o + ivec2(0,-1)), c = at(o + ivec2(1,-1)), e = at(o + ivec2(-1,0)), f = at(o), g = at(o + ivec2(1,0)), h = at(o + ivec2(2,0));
  vec3 i = at(o + ivec2(-1,1)), j = at(o + ivec2(0,1)), k = at(o + ivec2(1,1)), l = at(o + ivec2(2,1)), n = at(o + ivec2(0,2)), q = at(o + ivec2(1,2));
  float bL = luma(b), cL = luma(c), eL = luma(e), fL = luma(f), gL = luma(g), hL = luma(h), iL = luma(i), jL = luma(j), kL = luma(k), lL = luma(l), nL = luma(n), qL = luma(q);
  vec2 dir = vec2(0.); float len = 0.;
  lean(dir, len, (1. - pp.x) * (1. - pp.y), bL, eL, fL, gL, jL);
  lean(dir, len, pp.x * (1. - pp.y), cL, fL, gL, hL, kL);
  lean(dir, len, (1. - pp.x) * pp.y, fL, iL, jL, kL, nL);
  lean(dir, len, pp.x * pp.y, gL, jL, kL, lL, qL);
  float r = dot(dir, dir); dir = r < 1. / 32768. ? vec2(1., 0.) : dir * inversesqrt(r);
  len *= .5; len *= len;
  float stretch = 1. / max(abs(dir.x), abs(dir.y));
  vec2 len2 = vec2(1. + (stretch - 1.) * len, 1. - .5 * len);
  float lob = .5 + (.21 - .5) * len, clp = 1. / lob, w = 0.; vec3 s = vec3(0.);
  tap(s, w, vec2(0.,-1.) - pp, dir, len2, lob, clp, b); tap(s, w, vec2(1.,-1.) - pp, dir, len2, lob, clp, c);
  tap(s, w, vec2(-1.,1.) - pp, dir, len2, lob, clp, i); tap(s, w, vec2(0.,1.) - pp, dir, len2, lob, clp, j);
  tap(s, w, -pp, dir, len2, lob, clp, f); tap(s, w, vec2(-1.,0.) - pp, dir, len2, lob, clp, e);
  tap(s, w, vec2(1.,1.) - pp, dir, len2, lob, clp, k); tap(s, w, vec2(2.,1.) - pp, dir, len2, lob, clp, l);
  tap(s, w, vec2(2.,0.) - pp, dir, len2, lob, clp, h); tap(s, w, vec2(1.,0.) - pp, dir, len2, lob, clp, g);
  tap(s, w, vec2(1.,2.) - pp, dir, len2, lob, clp, q); tap(s, w, vec2(0.,2.) - pp, dir, len2, lob, clp, n);
  // 고리가 생기지 않게 가장 가까운 네 점의 폭 안에 묶는다
  gl_FragColor = vec4(clamp(s / w, min(min(f, g), min(j, k)), max(max(f, g), max(j, k))), 1.);
}`;

/** 끝에 필름 알갱이를 더한다. 알갱이는 키우거나 또렷하게 하기 전에 넣으면 거칠어진다. */
export const RCAS = /* glsl */ `
uniform sampler2D tSrc; uniform float uSharp, uTime, uGrain;
${HASH_GLSL}
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy), m = textureSize(tSrc, 0) - 1;
  vec3 b = texelFetch(tSrc, clamp(p + ivec2(0,-1), ivec2(0), m), 0).rgb, d = texelFetch(tSrc, clamp(p + ivec2(-1,0), ivec2(0), m), 0).rgb, e = texelFetch(tSrc, p, 0).rgb;
  vec3 f = texelFetch(tSrc, clamp(p + ivec2(1,0), ivec2(0), m), 0).rgb, h = texelFetch(tSrc, clamp(p + ivec2(0,1), ivec2(0), m), 0).rgb;
  vec3 lo = min(min(b, d), min(f, h)), hi = max(max(b, d), max(f, h));
  vec3 hitMin = min(lo, e) / max(4. * hi, 1e-4), hitMax = (1. - max(hi, e)) / min(4. * lo - 4., -1e-4);
  vec3 each = max(-hitMin, hitMax);
  float lobe = max(-.1875, min(max(each.r, max(each.g, each.b)), 0.)) * uSharp;
  vec3 c = (lobe * (b + d + h + f) + e) / (4. * lobe + 1.);
  gl_FragColor = vec4(c + (hash21(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * uGrain, 1.);
}`;

/** 작게 그린 화면을 캔버스 크기로 키우고 또렷하게 한다. */
export class Upscaler {
  /** 색까지 다 입힌 작은 화면. */
  readonly graded = new WebGLRenderTarget(2, 2, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
  private readonly grown = new WebGLRenderTarget(2, 2, { depthBuffer: false });
  private readonly quad = new Mesh(new PlaneGeometry(2, 2));
  private readonly ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly easu: ShaderMaterial;
  private readonly rcas: ShaderMaterial;

  constructor(private readonly renderer: WebGLRenderer, grain: number) {
    const mk = (fragmentShader: string, uniforms: ShaderMaterial['uniforms']): ShaderMaterial =>
      new ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.easu = mk(EASU, { tSrc: { value: null as Texture | null }, uIn: { value: new Vector2() }, uOut: { value: new Vector2() } });
    this.rcas = mk(RCAS, { tSrc: { value: null as Texture | null }, uSharp: { value: 1 }, uTime: { value: 0 }, uGrain: { value: grain } });
    this.quad.frustumCulled = false;
  }

  resize(inW: number, inH: number, outW: number, outH: number): void {
    this.graded.setSize(inW, inH);
    this.grown.setSize(outW, outH);
    this.easu.uniforms['uIn']!.value.set(inW, inH);
    this.easu.uniforms['uOut']!.value.set(outW, outH);
  }

  /** 쓰지 않는 동안 자리를 돌려준다. */
  idle(): void {
    this.graded.dispose();
    this.grown.dispose();
  }

  /** stops는 또렷하게 하는 세기. 0이 가장 세고 1 늘 때마다 절반이 된다. */
  draw(time: number, stops = 0.4): void {
    this.easu.uniforms['tSrc']!.value = this.graded.texture;
    this.pass(this.easu, this.grown);
    this.rcas.uniforms['tSrc']!.value = this.grown.texture;
    this.rcas.uniforms['uSharp']!.value = 2 ** -stops;
    this.rcas.uniforms['uTime']!.value = time;
    this.pass(this.rcas, null);
  }

  private pass(material: ShaderMaterial, target: WebGLRenderTarget | null): void {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quad, this.ortho);
  }
}
