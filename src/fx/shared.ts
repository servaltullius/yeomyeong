import { AddEquation, BufferAttribute, CustomBlending, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, type IUniform } from 'three';
import { NOISE_UNIFORMS } from '../gfx/noise';
import { SUN_COLOR, SUN_DIR } from '../gfx/world';

export type DepthUniforms = Record<'uDepth' | 'uResolution' | 'uNear' | 'uFar' | 'uTime' | 'uMirrored', IUniform>;

/** 화면 깊이를 읽어, 물체와 만나는 자리를 부드럽게 지운다. */
export const SOFT_GLSL = /* glsl */ `
uniform sampler2D uDepth; uniform vec2 uResolution; uniform float uNear, uFar, uMirrored;
float softFade(float viewZ, float range){
  if (uMirrored > .5) return 1.;
  float z = texture2D(uDepth, gl_FragCoord.xy / uResolution).x * 2. - 1.;
  float scene = 2. * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
  return clamp((scene - viewZ) / range, 0., 1.);
}`;

const vec3 = (x: number, y: number, z: number): string => `vec3(${x.toFixed(4)}, ${y.toFixed(4)}, ${z.toFixed(4)})`;

/** 증기와 눈처럼 흰 것이 받는 빛. lit은 볕을 받는 정도(0~1)다. 볕은 해의 금빛이고 그늘은 하늘의 푸른빛이다. */
export const WHITE_GLSL = /* glsl */ `
const vec3 TO_SUN = ${vec3(SUN_DIR.x, SUN_DIR.y, SUN_DIR.z)};
vec3 whiteLit(float lit){ return vec3(.27, .33, .43) + ${vec3(SUN_COLOR.r * 1.3, SUN_COLOR.g * 1.3, SUN_COLOR.b * 1.3)} * lit; }`;

/** 색은 더하고 알파만큼 뒤를 가리는 재질. 알파 0이면 빛, 1이면 연기다. */
export function fxMaterial(vertexShader: string, fragmentShader: string, uniforms: Record<string, IUniform>): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader, fragmentShader, uniforms: { ...uniforms, ...NOISE_UNIFORMS },
    // 진행 방향에 맞춰 펼친 조각은 감긴 방향이 뒤집힌다
    side: DoubleSide,
    transparent: true, depthWrite: false, depthTest: true,
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
  });
}

/** 정해진 수의 네모 조각을 돌려쓴다. 움직임은 셰이더가 태어난 때의 값으로 계산한다. */
export class SpriteRing {
  readonly mesh: Mesh;
  private readonly data: Float32Array[] = [];
  private readonly attrs: InstancedBufferAttribute[] = [];
  private head = 0;

  constructor(readonly capacity: number, names: readonly string[], material: ShaderMaterial, order: number) {
    const g = new InstancedBufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const name of names) {
      const a = new Float32Array(capacity * 4);
      const attr = new InstancedBufferAttribute(a, 4);
      this.data.push(a);
      this.attrs.push(attr);
      g.setAttribute(name, attr);
    }
    // 태어난 적 없는 조각은 수명이 0이라 그려지지 않는다
    g.instanceCount = capacity;
    this.mesh = new Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = order;
  }

  push(...rows: readonly (readonly [number, number, number, number])[]): void {
    const at = this.head * 4;
    rows.forEach((row, i) => this.data[i]!.set(row, at));
    // 그래픽 카드에는 새로 넣은 칸만 올린다. 잇닿은 칸은 한 묶음으로 잇는다
    for (const a of this.attrs) {
      const last = a.updateRanges.at(-1);
      if (last && last.start + last.count === at) last.count += 4;
      else a.addUpdateRange(at, 4);
      a.needsUpdate = true;
    }
    this.head = (this.head + 1) % this.capacity;
  }

  clear(): void {
    for (const d of this.data) d.fill(0);
    for (const a of this.attrs) {
      // 올리기 전에 새것이 태어나도 비운 칸이 함께 올라가게 통째로 적어 둔다
      a.clearUpdateRanges();
      a.addUpdateRange(0, a.array.length);
      a.needsUpdate = true;
    }
  }
}
