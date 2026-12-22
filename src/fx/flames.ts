import { Color, CylinderGeometry, Euler, Matrix4, Mesh, PlaneGeometry, Quaternion, Vector3, type IUniform, type Object3D } from 'three';
import { follow } from '../core/math';
import type { Vec3 } from '../geo/solid';
import { NOISE_GLSL } from '../gfx/world';
import { fxMaterial, SOFT_GLSL, type DepthUniforms } from './shared';

interface Jet<C extends string> {
  bone: Object3D;
  local: Matrix4;
  meshes: readonly [Mesh, Mesh];
  power: IUniform<number>;
  channel: C;
}

/** 분사구에서 뿜는 불꽃. 충격 마디가 보이는 가늘고 센 줄기와, 분사구에 맺히는 빛이다. 갈래마다 세기를 따로 준다. */
export class Flames<C extends string> {
  readonly meshes: Mesh[] = [];
  private readonly jets: Jet<C>[] = [];
  private readonly cone = new CylinderGeometry(1, 1, 1, 20, 24, true).translate(0, -0.5, 0);
  private readonly card = new PlaneGeometry(2, 2);

  constructor(private readonly shared: DepthUniforms, private readonly color: Color) {}

  /** rot은 분사구를 만들 때 쓴 각도. 불꽃은 그 -y로 나간다. */
  add(channel: C, bone: Object3D, at: Vec3, rot: Vec3, radius: number, length: number, mirrored = false): void {
    const s = mirrored ? -1 : 1;
    const q = new Quaternion().setFromEuler(new Euler((rot[0] * Math.PI) / 180, (s * rot[1] * Math.PI) / 180, (s * rot[2] * Math.PI) / 180, 'YXZ'));
    const local = new Matrix4().compose(new Vector3(at[0] * s, at[1], at[2]), q, new Vector3(1, 1, 1));
    const power = { value: 0 };
    const uniforms = { ...this.shared, uColor: { value: this.color }, uPower: power, uRadius: { value: radius }, uLength: { value: length } };
    const flame = fxMaterial(
      /* glsl */ `
uniform float uPower, uRadius, uLength, uTime; varying float vT, vZ; varying vec3 vN, vV;
void main(){
  vT = -position.y; float w = uRadius * mix(1.05, .06, pow(vT, .8)) * (1. + .3 * sin(vT * 3.1416) * uPower);
  vec3 p = vec3(position.x * w, position.y * uLength * uPower * (1. + .07 * sin(uTime * 71. + uRadius * 90.)) - uRadius * .55, position.z * w);
  vec4 v = modelViewMatrix * vec4(p, 1.); vN = normalize(normalMatrix * vec3(position.x, 0., position.z)); vV = normalize(-v.xyz); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
uniform vec3 uColor; uniform float uPower, uTime; varying float vT, vZ; varying vec3 vN, vV; ${SOFT_GLSL} ${NOISE_GLSL}
void main(){
  // 가장자리로 갈수록 옅어져 뿔이 아니라 기체처럼 보인다
  float face = pow(abs(dot(normalize(vN), normalize(vV))), 3.4);
  float n = vnoise(vec2(vT * 9. - uTime * 34., vN.x * 3.));
  float dia = .55 + .45 * cos(vT * 34. - .6); dia = mix(dia, 1., smoothstep(.1, .7, vT));
  float body = pow(max(1. - vT, 0.), 2.1) * (.5 + n * .8);
  vec3 c = mix(uColor, vec3(2.4, 2.6, 2.8), smoothstep(.3, 0., vT) * .6) * body * face * dia;
  gl_FragColor = vec4(c * 5.5 * smoothstep(0., .25, uPower) * softFade(vZ, .5), 0.);
}`,
      uniforms,
    );
    // 분사구에 맺히는 빛. 카메라를 보는 네모에 그린다
    const glow = fxMaterial(
      /* glsl */ `
uniform float uPower, uRadius; varying vec2 vP; varying float vZ;
void main(){
  vec4 v = modelViewMatrix * vec4(0., -uRadius * 1.1, 0., 1.); v.xy += position.xy * uRadius * (3.2 + 4.2 * uPower);
  vP = position.xy; vZ = -v.z - uRadius; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
uniform vec3 uColor; uniform float uPower, uTime; varying vec2 vP; varying float vZ; ${SOFT_GLSL}
void main(){
  float r = length(vP); if (r > 1.) discard;
  float k = exp(-r * r * 34.) * 3.4 + exp(-r * 6.5) * .5 * smoothstep(1., .5, r);
  gl_FragColor = vec4(mix(uColor, vec3(2.2), exp(-r * r * 40.) * .6) * k * uPower * (.93 + .07 * sin(uTime * 83.)) * softFade(vZ, 1.2), 0.);
}`,
      uniforms,
    );
    const meshes = [new Mesh(this.cone, flame), new Mesh(this.card, glow)] as const;
    for (const mesh of meshes) {
      mesh.matrixAutoUpdate = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 7;
      this.meshes.push(mesh);
    }
    this.jets.push({ bone, local, meshes, power, channel });
  }

  /** 뼈가 움직인 뒤에 부른다. */
  update(dt: number, levels: Readonly<Record<C, number>>): void {
    for (const j of this.jets) {
      const want = levels[j.channel];
      // 켜질 때는 확, 꺼질 때는 사그라들게
      j.power.value += (want - j.power.value) * follow(want > j.power.value ? 42 : 15, dt);
      const on = j.power.value > 0.02 && j.bone.visible;
      for (const mesh of j.meshes) {
        mesh.visible = on;
        if (!on) continue;
        mesh.matrix.multiplyMatrices(j.bone.matrixWorld, j.local);
        mesh.matrixWorldNeedsUpdate = true;
      }
    }
  }
}
