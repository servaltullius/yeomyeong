import { CustomBlending, HalfFloatType, Mesh, OneMinusSrcAlphaFactor, OrthographicCamera, PlaneGeometry, RGBAFormat, ShaderMaterial, SrcAlphaFactor, WebGLRenderTarget, type Texture, type WebGLRenderer } from 'three';
import { NOISE_GLSL, NOISE_UNIFORMS } from './noise';
import { SUN_DIR } from './world';

/** 한 변의 점. 가장 가는 빛살 하나에 여섯 점쯤 든다. */
const SIZE = 1024;
/** 한 변을 나눈 칸 수. 한 장면에 한 칸씩 다시 굽고, 예순네 장면이면 한 바퀴다. */
const SIDE = 8;
/** 하늘의 방향을 평면에 펴는 식에서 지평선 쪽 끝의 값. 이보다 낮은 하늘에는 오로라가 없다. */
const REACH = 3.85;
/** 쌓는 겹. 점마다 자리를 흔들지 않아도 띠가 계단으로 보이지 않는 수다. */
const STEPS = 48;

/** 방향 d의 오로라. 지평선과 하늘 꼭대기에서는 읽는 쪽이 지운다. */
export const AURORA_GLSL = /* glsl */ `uniform sampler2D uAurora;
vec3 auroraAt(vec3 d){ return textureLod(uAurora, d.xz / (d.y + .16) / ${(REACH * 2).toFixed(2)} + .5, 0.).rgb; }`;

export const AURORA_UNIFORMS = { uAurora: { value: null as Texture | null } };

const CURTAIN_GLSL = /* glsl */ `
uniform float uTime, uFresh;
${NOISE_GLSL}
void main(){
  vec2 q0 = (gl_FragCoord.xy / ${SIZE.toFixed(1)} - .5) * ${(REACH * 2).toFixed(2)}; float r = length(q0), t = uTime * .004;
  // 하늘이 닿지 않는 모서리와, 해 가까이라 읽는 쪽이 지우는 곳은 셈하지 않는다
  float az = dot(q0 / max(r, 1e-4), normalize(vec2(${SUN_DIR.x.toFixed(5)}, ${SUN_DIR.z.toFixed(5)})));
  if (r > ${REACH.toFixed(2)} || az > .935) { gl_FragColor = vec4(0., 0., 0., 1.); return; }
  // 가는 빛의 띠를 여러 높이에 겹쳐 쌓는다. 띠의 밝은 점이 위로 이어져 세로 빛살이 된다
  vec3 glow = vec3(0.);
  for (int k = 0; k < ${STEPS}; k++) {
    float up = (float(k) + .5) / ${STEPS.toFixed(1)};
    vec2 q = q0 * (1. + up * .62), w = q * .62 + vec2(t * 1.3, -t * .8);
    float band = vnoise(w + vec2(vnoise(w * 1.9 + 4.7), vnoise(w * 1.9 + 11.3)) * .9);
    float curtain = pow(max(1. - abs(band - .5) * 6., 0.), 1.7);
    if (curtain <= 0.) continue;
    float ray = .3 + 1.1 * vnoise(q * 9. + vec2(t * 14., 0.)) * vnoise(q * 23. - t * 9.) * 2.;
    vec3 tone = mix(mix(vec3(.1, .95, .55), vec3(.1, .62, .72), smoothstep(0., .5, up)), vec3(.42, .2, .7), smoothstep(.45, 1., up));
    glow += tone * curtain * ray * exp(-up * 2.1) * smoothstep(-.02, .1, up + .06);
  }
  gl_FragColor = vec4(glow * ${(3.41 / STEPS).toFixed(5)}, uFresh);
}`;

/**
 * 오로라를 펴서 구워 둔 한 장. 하늘의 점마다 스무 겹 넘게 쌓던 것을 한 번 읽는 것으로 바꾼다.
 * 아주 느리게 흐르므로 한 장면에 한 칸씩만 고치고, 고친 칸이 튀지 않게 앞의 것에 조금씩 섞는다.
 */
export class Aurora {
  private readonly sheet = new WebGLRenderTarget(SIZE, SIZE, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false });
  private readonly material = new ShaderMaterial({
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: CURTAIN_GLSL,
    uniforms: { ...NOISE_UNIFORMS, uTime: { value: 0 }, uFresh: { value: 1 } },
    blending: CustomBlending,
    blendSrc: SrcAlphaFactor,
    blendDst: OneMinusSrcAlphaFactor,
    depthTest: false,
    depthWrite: false,
  });
  private readonly quad = new Mesh(new PlaneGeometry(2, 2), this.material);
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private turn = 0;

  /** 셰이더를 걸기만 한다. 다 된 다음에 bake로 굽는다. */
  constructor(private readonly renderer: WebGLRenderer) {
    AURORA_UNIFORMS.uAurora.value = this.sheet.texture;
    this.quad.frustumCulled = false;
    renderer.setRenderTarget(this.sheet);
    renderer.compile(this.quad, this.camera);
    renderer.setRenderTarget(null);
  }

  /** 처음 한 장을 통째로 굽는다. */
  bake(): void {
    this.sheet.scissorTest = false;
    this.draw(0, 1);
    this.sheet.scissorTest = true;
  }

  /** 한 칸을 지금 시각의 것으로 고친다. */
  step(time: number): void {
    const wide = SIZE / SIDE;
    this.sheet.scissor.set((this.turn % SIDE) * wide, Math.floor(this.turn / SIDE) * wide, wide, wide);
    this.turn = (this.turn + 1) % (SIDE * SIDE);
    this.draw(time, 0.35);
  }

  private draw(time: number, fresh: number): void {
    const { renderer, material } = this;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    material.uniforms['uTime']!.value = time;
    material.uniforms['uFresh']!.value = fresh;
    renderer.setRenderTarget(this.sheet);
    renderer.render(this.quad, this.camera);
    renderer.setRenderTarget(null);
    renderer.autoClear = auto;
  }
}
