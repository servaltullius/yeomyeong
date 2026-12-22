import { Mesh, PlaneGeometry, Vector3, type IUniform } from 'three';
import { clamp, follow } from '../core/math';
import { NOISE_GLSL } from '../gfx/world';
import { GRADES, type Grade } from '../parts/catalog';
import type { Wreck } from './debris';
import { fxMaterial, SOFT_GLSL, type DepthUniforms } from './shared';

/** 한 판에 떨어지는 부품보다 넉넉하게. */
const COUNT = 6;

interface Beacon {
  mesh: Mesh;
  at: IUniform<Vector3>;
  power: IUniform<number>;
  high: IUniform<number>;
  color: IUniform<Vector3>;
  wreck: Wreck | null;
  grade: Grade;
  landed: boolean;
}

/** 떨어진 부품 위에 서는 빛기둥. 땅에 닿은 다음에 솟고, 좋은 등급일수록 높다. */
export class Beacons {
  readonly meshes: Mesh[] = [];
  /** 부품이 땅에 닿아 빛이 솟기 시작할 때. */
  onLand: (at: Vector3, grade: Grade) => void = () => {};
  private readonly list: Beacon[] = [];

  constructor(shared: DepthUniforms) {
    const card = new PlaneGeometry(2, 2);
    for (let i = 0; i < COUNT; i++) {
      const at = { value: new Vector3() };
      const power = { value: 0 };
      const high = { value: 1 };
      const color = { value: new Vector3() };
      const mesh = new Mesh(card, fxMaterial(
        /* glsl */ `
uniform vec3 uAt; uniform float uPower, uHigh; varying vec2 vP; varying float vZ;
void main(){
  vec3 side = normalize(cross(vec3(0., 1., 0.), cameraPosition - uAt));
  vec3 p = uAt + side * position.x * 2.6 + vec3(0., (position.y * .5 + .5) * uHigh * uPower, 0.);
  vec4 v = viewMatrix * vec4(p, 1.); vP = vec2(position.x, position.y * .5 + .5); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
        /* glsl */ `
uniform vec3 uColor; uniform float uPower, uTime; varying vec2 vP; varying float vZ; ${SOFT_GLSL} ${NOISE_GLSL}
void main(){
  float x = abs(vP.x); float up = vP.y;
  float core = exp(-x * x * 420.) * 1.5 + exp(-x * 9.) * .42 + exp(-x * x * 5.) * .1;
  float n = vnoise(vec2(vP.x * 9., up * 7. - uTime * 1.6));
  float foot = exp(-up * 16.) * exp(-x * x * 3.) * .8;
  float body = core * (.7 + n * .6) * pow(1. - up, 1.7) + foot;
  gl_FragColor = vec4(uColor * body * smoothstep(1., .7, x) * uPower * softFade(vZ, 1.2), 0.);
}`,
        { ...shared, uAt: at, uPower: power, uHigh: high, uColor: color },
      ));
      mesh.frustumCulled = false;
      mesh.renderOrder = 6;
      mesh.visible = false;
      this.meshes.push(mesh);
      this.list.push({ mesh, at, power, high, color, wreck: null, grade: 'stock', landed: false });
    }
  }

  add(wreck: Wreck, grade: Grade, color: readonly [number, number, number]): void {
    const b = this.list.find((x) => !x.wreck);
    if (!b) return;
    wreck.kept = true;
    Object.assign(b, { wreck, grade, landed: false });
    b.power.value = 0;
    b.high.value = 9 + GRADES.indexOf(grade) * 8;
    b.color.value.set(...color);
  }

  clear(): void {
    for (const b of this.list) {
      b.wreck = null;
      b.mesh.visible = false;
    }
  }

  update(dt: number): void {
    for (const b of this.list) {
      const w = b.wreck;
      if (!w) continue;
      const p = w.object.position;
      // 땅에 닿은 조각은 튀거나 멈춰 있다
      if (!b.landed && w.v.y > -4 && (w.rest || w.bounced)) {
        b.landed = true;
        this.onLand(p, b.grade);
      }
      if (b.landed) b.power.value = clamp(b.power.value + (1.02 - b.power.value) * follow(4, dt), 0, 1);
      b.at.value.set(p.x, p.y - w.radius + 0.05, p.z);
      b.mesh.visible = b.power.value > 0.01;
    }
  }
}
