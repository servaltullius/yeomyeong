import { Color, InstancedMesh, Matrix4, Mesh, Object3D, Vector3 } from 'three';
import { NOISE_GLSL } from '../gfx/noise';
import { fxMaterial, SOFT_GLSL, type DepthUniforms } from './shared';

const COUNT = 7;
/** 이만큼 움직일 때마다 한 장 남긴다. */
const STRIDE = 5;
/** 한 장이 사라지기까지(초). */
const LIFE = 0.46;
const NEVER = -1e3;
/** 저도, 저를 품은 것도 모두 보이는가. 뜯긴 무기는 품은 쪽만 숨는다. */
const shown = (o: Object3D): boolean => o.visible && (!o.parent || shown(o.parent));

/** 빠르게 움직인 몸이 지나온 자리에 남기는 열기. 그 순간의 자세 그대로 윤곽만 달아 있다가, 김처럼 위로 뜯기며 사라진다. */
export class Ghosts {
  readonly group = new Object3D();
  private readonly copies: readonly (readonly [Mesh, InstancedMesh])[];
  private readonly born = { value: new Array<number>(COUNT).fill(NEVER) };
  private readonly uNow = { value: 0 };
  private readonly last = new Vector3();
  private readonly none = new Matrix4().makeScale(0, 0, 0);
  private head = 0;

  constructor(shared: DepthUniforms, parts: readonly Mesh[], color: Color) {
    const material = fxMaterial(
      /* glsl */ `
uniform float uBorn[${COUNT}]; uniform float uNow, uLife; varying vec3 vN, vV, vW; varying float vA, vZ;
void main(){
  vA = 1. - (uNow - uBorn[gl_InstanceID]) / uLife;
  // 다 사라진 장은 화면 밖으로 보내 그리지 않는다
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vW = w.xyz;
  vec4 v = viewMatrix * w; vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * mat3(instanceMatrix) * normal); vV = normalize(-v.xyz); vZ = -v.z;
  gl_Position = vA > 0. ? projectionMatrix * v : vec4(2., 2., 2., 1.);
}`,
      /* glsl */ `
uniform vec3 uColor; uniform float uNow; varying vec3 vN, vV, vW; varying float vA, vZ; ${SOFT_GLSL} ${NOISE_GLSL}
void main(){
  float rim = pow(max(1. - abs(dot(normalize(vN), normalize(vV))), 0.), 2.8);
  float a = clamp(vA, 0., 1.);
  float n = vnoise(vec2((vW.x + vW.z) * .9, vW.y * .55 - uNow * 5.)) * .65 + vnoise(vec2((vW.x - vW.z) * 2.6, vW.y * 1.4 - uNow * 9.)) * .35;
  float torn = smoothstep(.75 - a, 1.25 - a, n);
  // 카메라 코앞을 지나가도 화면을 덮지 않게 가까울수록 옅다
  gl_FragColor = vec4(uColor * (rim * .95 + .03) * torn * a * a * softFade(vZ, .4) * smoothstep(8., 26., vZ), 0.);
}`,
      { ...shared, uColor: { value: color }, uNow: this.uNow, uLife: { value: LIFE }, uBorn: this.born },
    );
    this.copies = parts.map((part) => {
      const mesh = new InstancedMesh(part.geometry, material, COUNT);
      mesh.frustumCulled = false;
      mesh.renderOrder = 4;
      this.group.add(mesh);
      return [part, mesh] as const;
    });
    this.group.visible = false;
  }

  /** 몸의 모양이 바뀌었다. 지금 떠 있는 것까지 새 모양이 되지만 금방 사라진다. */
  match(): void {
    for (const [part, mesh] of this.copies) mesh.geometry = part.geometry;
  }

  /** 몸의 행렬을 맞춘 뒤에 부른다. at은 몸의 자리다. */
  trace(now: number, at: Vector3): void {
    if (this.last.distanceTo(at) < STRIDE) return;
    this.last.copy(at);
    this.born.value[this.head] = now;
    for (const [part, mesh] of this.copies) {
      mesh.setMatrixAt(this.head, shown(part) ? part.matrixWorld : this.none);
      mesh.instanceMatrix.needsUpdate = true;
    }
    this.head = (this.head + 1) % COUNT;
    this.group.visible = true;
  }

  update(now: number): void {
    this.uNow.value = now;
    if (this.group.visible && this.born.value.every((t) => now - t > LIFE)) this.group.visible = false;
  }

  clear(): void {
    this.born.value.fill(NEVER);
    this.group.visible = false;
  }
}
