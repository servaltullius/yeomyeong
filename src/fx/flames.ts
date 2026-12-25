import { BufferAttribute, Color, Euler, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, PlaneGeometry, Quaternion, Vector3, type IUniform, type Object3D } from 'three';
import { follow, rng } from '../core/math';
import type { Vec3 } from '../geo/solid';
import { NOISE_GLSL } from '../gfx/noise';
import { VEIL } from '../gfx/veil';
import { fxMaterial, SOFT_GLSL, WHITE_GLSL, type DepthUniforms } from './shared';

/** 한 구멍에서 이어 나오는 증기 덩이의 수. */
const PUFFS = 15;
/** 구멍에 붙어 뻗는 곧은 줄기의 수. */
const SPEARS = 2;
/** 덩이가 구멍을 떠나 사라지기까지를 1초에 몇 번 되풀이하나. 클수록 세게 뿜는다. */
const RATE = 3.4;
/** 뿜고 지나간 자리에 증기를 떨구는 사이(초). */
const SHED = 0.032;

interface Jet<C extends string> {
  bone: Object3D;
  local: Matrix4;
  meshes: readonly [Mesh, Mesh];
  power: IUniform<number>;
  channel: C;
  radius: number;
  length: number;
  thick: number;
}

/** 떠나는 자리, 나가는 쪽, 구멍의 굵기, 세기. */
type Shed = (at: Vector3, dir: Vector3, radius: number, power: number) => void;

function puffs(): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const rnd = rng(311);
  const n = PUFFS + SPEARS;
  const data = new Float32Array(n * 4);
  // 떠나는 때를 고르게 흩어 줄기가 끊기지 않게 한다. 마지막 칸이 음수면 곧은 줄기다
  for (let i = 0; i < n; i++) data.set([(i + rnd() * 0.6) / PUFFS, rnd(), rnd(), i < PUFFS ? rnd() : -1 - rnd()], i * 4);
  g.setAttribute('aSeed', new InstancedBufferAttribute(data, 4));
  g.instanceCount = n;
  return g;
}

/**
 * 구멍에서 터져 나오는 눌린 증기. 뿌리는 곧고 가늘고, 멀어질수록 부풀며 찢어진다.
 * color는 구멍 속 아궁이의 불빛이다. 구멍에 맺히고, 갓 나온 증기의 밑동을 물들인다. 갈래마다 세기를 따로 준다.
 */
export class Flames<C extends string> {
  readonly meshes: Mesh[] = [];
  /** 큰 구멍이 뿜고 지나간 자리. 증기가 몸을 따라오지 않고 그 자리에 남게 한다. */
  onShed: Shed = () => {};
  private readonly jets: Jet<C>[] = [];
  private readonly steam = puffs();
  private readonly card = new PlaneGeometry(2, 2);
  /** 구멍이 뜯겨 나가 더는 뿜지 못하는 뼈. */
  private readonly dead = new Set<Object3D>();
  private shed = 0;
  private turn = 0;

  constructor(private readonly shared: DepthUniforms, private readonly color: Color) {}

  /** rot은 분사구를 만들 때 쓴 각도. 증기는 그 -y로 나간다. thick은 증기의 짙기로, 1이 가장 짙다. */
  add(channel: C, bone: Object3D, at: Vec3, rot: Vec3, radius: number, length: number, mirrored = false, thick = 1): void {
    const s = mirrored ? -1 : 1;
    const q = new Quaternion().setFromEuler(new Euler((rot[0] * Math.PI) / 180, (s * rot[1] * Math.PI) / 180, (s * rot[2] * Math.PI) / 180, 'YXZ'));
    const local = new Matrix4().compose(new Vector3(at[0] * s, at[1], at[2]), q, new Vector3(1, 1, 1));
    const power = { value: 0 };
    const uniforms = { ...this.shared, uColor: { value: this.color }, uPower: power, uRadius: { value: radius }, uLength: { value: length }, uThick: { value: thick } };
    const steam = fxMaterial(
      /* glsl */ `
attribute vec4 aSeed; uniform float uPower, uRadius, uLength, uTime;
varying vec2 vP; varying vec3 vSun; varying vec4 vI; varying float vZ; ${WHITE_GLSL}
void main(){
  float reach = uLength * uPower * 1.3; bool spear = aSeed.w < 0.;
  // 화면에 비친 축의 방향. 끝에서 들여다보면 늘어진 덩이가 둥근 덩이로 보인다
  vec3 axis = normalize((modelViewMatrix * vec4(0., -1., 0., 0.)).xyz); float side = length(axis.xy);
  vec2 d = side > .001 ? axis.xy / side : vec2(0., 1.), n = vec2(-d.y, d.x);
  float s, away, wide, tall; vec2 stray = vec2(0.);
  if (spear) {
    s = 0.; tall = reach * (.3 + .1 * aSeed.y); away = tall * .94;
    wide = uRadius * mix(.62, 1.45, position.y * .5 + .5);
  } else {
    s = fract(aSeed.x + uTime * ${RATE.toFixed(1)} * (.85 + .3 * aSeed.y));
    // 나올 때는 빠르고, 부풀면서 느려진다
    float gone = 1. - pow(1. - s, 1.8); away = gone * reach * (.78 + .34 * aSeed.z);
    wide = uRadius * mix(.7, 2.5 + 1.5 * aSeed.w, pow(gone, .85)); tall = wide * mix(2.3, 1.2, gone);
    float a = aSeed.z * 6.283; stray = vec2(cos(a), sin(a)) * uRadius * gone * 1.1;
  }
  vec4 v = modelViewMatrix * vec4(stray.x, -away - uRadius * .15, stray.y, 1.);
  v.xyz += mat3(viewMatrix) * vec3(0., s * s * .9, 0.);
  v.xy += n * position.x * wide + d * position.y * mix(wide, tall, side);
  vec3 sun = mat3(viewMatrix) * TO_SUN; vSun = vec3(dot(sun.xy, n), dot(sun.xy, d), pow(clamp(.5 - sun.z * .5, 0., 1.), 3.));
  vP = position.xy; vI = vec4(s, aSeed.y * 53. + aSeed.z * 17., spear ? side : -1. - side, smoothstep(.03, .3, uPower)); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
uniform vec3 uColor; uniform float uTime, uThick; varying vec2 vP; varying vec3 vSun; varying vec4 vI; varying float vZ; ${SOFT_GLSL} ${NOISE_GLSL} ${WHITE_GLSL}
void main(){
  float s = clamp(vI.x, 0., 1.), r = length(vP), d, root, n;
  if (vI.z >= 0.) {
    // 곧은 줄기. 결이 구멍에서 바깥으로 빠르게 흐른다
    float t = clamp(vP.y * .5 + .5, 0., 1.); root = t * .42;
    n = vnoise(vec2(vP.x * 2.2 + vI.y, t * 3. - uTime * 15.)) * .6 + vnoise(vec2(vP.x * 5. - vI.y, t * 8. - uTime * 27.)) * .4;
    d = (1. - smoothstep(.25, 1., abs(vP.x) + (n - .4) * (.35 + t))) * smoothstep(0., .06, t) * pow(1. - t, .9) * .85 * smoothstep(.12, .5, vI.z);
  } else {
    if (r > 1.) discard;
    root = s;
    vec2 q = vP * vec2(1.25, .95) + vI.y;
    n = vnoise(q * 1.7) * .5 + vnoise(q * 3.9 + 5.) * .32 + vnoise(q * 8.6 + 2.) * .18;
    float body = (1. - smoothstep(.42, 1., r + (n - .5) * mix(.7, 1.5, s))) * (1. - smoothstep(.8, 1., r));
    // 멀어질수록 성긴 데부터 찢어진다
    float torn = smoothstep(s * .82 - .16, s * .82 + .12, n);
    // 끝에서 들여다보면 덩이가 한자리에 겹쳐 솜뭉치가 된다. 그만큼 옅게 한다
    d = body * torn * smoothstep(0., .07, s) * pow(1. - s, .75) * mix(.17, .58, smoothstep(.1, .8, -1. - vI.z));
  }
  float a = d * uThick * vI.w * softFade(vZ, .9) * smoothstep(3., 11., vZ);
  float lit = clamp(dot(vP + (n - .5) * 1.1, vSun.xy) * .55 + .55, 0., 1.);
  vec3 ember = uColor * (exp(-root * 13.) * 2.6 + exp(-root * 4.5) * .42);
  gl_FragColor = vec4((whiteLit(lit * lit * .4 + lit * .6 + vSun.z * (1. - d) * .8) + ember) * a, a);
}`,
      uniforms,
    );
    // 구멍 속 아궁이. 카메라를 보는 네모에 그린다
    const glow = fxMaterial(
      /* glsl */ `
uniform float uPower, uRadius; varying vec2 vP; varying float vZ;
void main(){
  vec4 v = modelViewMatrix * vec4(0., -uRadius * .35, 0., 1.); v.xy += position.xy * uRadius * (2.4 + 1.8 * uPower);
  vP = position.xy; vZ = -v.z - uRadius; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
uniform vec3 uColor; uniform float uPower, uTime; varying vec2 vP; varying float vZ; ${SOFT_GLSL}
void main(){
  float r = length(vP); if (r > 1.) discard;
  float k = exp(-r * r * 26.) * 2.6 + exp(-r * 6.) * .42 * (1. - smoothstep(.5, 1., r));
  gl_FragColor = vec4(uColor * k * uPower * (.9 + .1 * sin(uTime * 31. + sin(uTime * 13.) * 2.)) * softFade(vZ, 1.2), 0.);
}`,
      uniforms,
    );
    const meshes = [new Mesh(this.card, glow), new Mesh(this.steam, steam)] as const;
    for (const mesh of meshes) {
      mesh.matrixAutoUpdate = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 7;
      mesh.layers.set(VEIL);
      this.meshes.push(mesh);
    }
    this.jets.push({ bone, local, meshes, power, channel, radius, length, thick });
  }

  /** 이 뼈의 구멍들이 뜯겨 나갔다. */
  kill(bone: Object3D): void {
    this.dead.add(bone);
  }

  /** 뜯긴 구멍을 되살린다. 뼈를 주지 않으면 모두다. */
  revive(bone?: Object3D): void {
    if (bone) this.dead.delete(bone);
    else this.dead.clear();
  }

  /** 뼈가 움직인 뒤에 부른다. */
  update(dt: number, levels: Readonly<Record<C, number>>): void {
    for (const j of this.jets) {
      const want = levels[j.channel];
      // 켜질 때는 확, 꺼질 때는 사그라들게
      j.power.value += (want - j.power.value) * follow(want > j.power.value ? 42 : 15, dt);
      const on = j.power.value > 0.02 && !this.dead.has(j.bone);
      for (const mesh of j.meshes) {
        mesh.visible = on;
        if (!on) continue;
        mesh.matrix.multiplyMatrices(j.bone.matrixWorld, j.local);
        mesh.matrixWorldNeedsUpdate = true;
      }
    }
    this.shed += dt;
    if (this.shed < SHED) return;
    this.shed = 0;
    this.leave();
  }

  /** 세게 뿜는 구멍을 돌아가며 하나 골라, 줄기 끝에 증기를 떨군다. */
  private leave(): void {
    for (let i = 0; i < this.jets.length; i++) {
      this.turn = (this.turn + 1) % this.jets.length;
      const j = this.jets[this.turn]!;
      if (j.power.value < 0.3 || this.dead.has(j.bone)) continue;
      const m = j.meshes[0].matrix;
      const dir = new Vector3(0, -1, 0).transformDirection(m);
      this.onShed(new Vector3().setFromMatrixPosition(m).addScaledVector(dir, j.length * j.power.value * 0.7), dir, j.radius, Math.min(j.power.value, 1) * j.thick);
      return;
    }
  }
}
