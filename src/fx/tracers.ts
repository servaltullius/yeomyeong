import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, type InstancedMesh, Matrix4, Mesh, Quaternion, Vector3, type IUniform, type Material } from 'three';
import type { Round, RoundKind, Rounds } from '../game/rounds';
import { weld } from '../geo/carve';
import { Sink, type Paint } from '../geo/solid';
import { herd } from '../gfx/herd';
import { NOISE_GLSL } from '../gfx/noise';
import { VEIL } from '../gfx/veil';
import { fxMaterial, SOFT_GLSL, WHITE_GLSL, type DepthUniforms } from './shared';

type Rgb = readonly [number, number, number];

/**
 * 줄기 하나가 어떻게 보이나. long은 꼬리(초), wide는 굵기, glow는 머리에 맺힌 빛의 크기.
 * body는 함께 날아가는 황동 몸이고 big은 그 크기다. 음조의 빛줄기로 나갈 때는 몸을 그리지 않는다.
 */
type Body = 'arrow' | 'orb' | 'chunk';
interface Look {
  long: number;
  wide: number;
  glow: number;
  heat: number;
  body?: Body;
  big?: number;
}
const LOOKS: Readonly<Record<RoundKind, Look | null>> = {
  slug: { long: 0.026, wide: 0.11, glow: 0.62, heat: 0.8, body: 'arrow', big: 1 },
  pellet: { long: 0.018, wide: 0.08, glow: 0.4, heat: 0.7, body: 'arrow', big: 0.62 },
  bolt: { long: 0.026, wide: 0.17, glow: 1.0, heat: 1, body: 'arrow', big: 1.3 },
  missile: { long: 0.012, wide: 0.2, glow: 1.0, heat: 0.8, body: 'orb', big: 0.85 },
  torpedo: { long: 0.016, wide: 0.42, glow: 2.0, heat: 0.9, body: 'orb', big: 1.75 },
  shell: { long: 0.034, wide: 0.4, glow: 2.2, heat: 1.1, body: 'orb', big: 1.2 },
  rail: { long: 0.05, wide: 0.6, glow: 2.6, heat: 1.2 },
  crescent: null,
  scrap: { long: 0.01, wide: 0.12, glow: 0.3, heat: 0.4, body: 'chunk', big: 1.9 },
};
/** 여명의 팔 포가 쏜 것. 제가 쏜 줄기가 상대의 것과 배경의 등불 사이에서 한눈에 읽히게 더 길고 굵고 밝다. */
const MINE: Readonly<Partial<Record<RoundKind, Look>>> = {
  slug: { long: 0.046, wide: 0.24, glow: 1.25, heat: 1.15, body: 'arrow', big: 1.3 },
  pellet: { long: 0.03, wide: 0.15, glow: 0.7, heat: 0.95, body: 'arrow', big: 0.8 },
  bolt: { long: 0.042, wide: 0.3, glow: 1.6, heat: 1.2, body: 'arrow', big: 1.6 },
};
/** 음조로 쏜 것인가. 꿰뚫는 포와 여명의 어깨 포가 그렇다. 몸 대신 떨리는 빛줄기로 날아간다. */
export const sung = (from: Round['from'], kind: RoundKind): boolean => kind === 'rail' || (kind === 'shell' && from === 'hero');
/** 음조의 빛줄기 1미터에 든 떨림의 수. */
const WAVES = 0.17;

const BEAMS = 360;
const ARROWS = 120;
const ORBS = 56;
const CHUNKS = 12;
const ARCS = 8;
const PLUMES = 56;
/** 자취 한 줄의 마디 수와, 마디 사이의 시간(초), 사라지기까지. */
const KNOTS = 30;
const KNOT = 0.034;
const LINGER = 1.05;
const RINGS = 3;
/** 여명이 쏜 것과 남이 쏜 것의 몸에 덧입히는 색. 남의 것은 그을린 쇠로 보인다. */
const COAT = { mine: new Color(1, 1, 1), theirs: new Color(0.44, 0.25, 0.21) } as const;

interface Plume {
  of: Round | null;
  color: Rgb;
  wide: number;
  /** 증기가 아니라 떨리는 현으로 남나. */
  sung: boolean;
  /** 남이 쏜 것인가. 증기 대신 붉게 타는 그을음을 끈다. */
  hostile: boolean;
  points: { p: Vector3; t: number }[];
}

/** 날아가는 것들을 그린다. 달아오른 황동 화살과 증기를 끄는 황동 구, 음조의 빛줄기, 초승달, 땅을 훑는 파동. */
export class Tracers {
  readonly meshes: Mesh[];
  /** 갑옷과 같은 재질로 그리는 몸체들. 그림자를 드리운다. */
  readonly solids: Readonly<Record<Body, InstancedMesh>>;
  private readonly beams: { mesh: Mesh; geometry: InstancedBufferGeometry; a: Float32Array; b: Float32Array; c: Float32Array };
  private readonly arcs: { mesh: Mesh; geometry: InstancedBufferGeometry; a: Float32Array; b: Float32Array; c: Float32Array };
  private readonly smoke: { mesh: Mesh; geometry: BufferGeometry; pos: Float32Array; side: Float32Array; info: Float32Array; tint: Float32Array };
  private readonly walls: { mesh: Mesh; at: IUniform<Vector3>; size: IUniform<Vector3>; color: IUniform<Vector3> }[] = [];
  private readonly plumes: Plume[] = Array.from({ length: PLUMES }, () => ({ of: null, color: [1, 1, 1], wide: 1, sung: false, hostile: false, points: [] }));
  private readonly uNow = { value: 0 };
  private readonly tmp = { m: new Matrix4(), q: new Quaternion(), roll: new Quaternion(), d: new Vector3(), s: new Vector3(), p: new Vector3() };

  /** plate는 황동 몸, trim은 닳은 테와 날개, hot은 달아오른 속의 물감이다. */
  constructor(shared: DepthUniforms, material: Material, plate: Paint, trim: Paint, hot: Paint) {
    this.beams = this.quads(BEAMS, 7, fxMaterial(
      /* glsl */ `
attribute vec4 aA, aB, aC; uniform vec2 uResolution; varying vec2 vP; varying vec3 vC; varying float vK, vZ, vLong;
void main(){
  vec4 a = projectionMatrix * viewMatrix * vec4(aA.xyz, 1.); vec4 b = projectionMatrix * viewMatrix * vec4(aB.xyz, 1.);
  // 카메라 뒤로 넘어간 꼬리는 앞에서 자른다
  if (a.w < .2 && b.w < .2) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (b.w < .2) b = mix(a, b, (a.w - .2) / (a.w - b.w)); if (a.w < .2) a = mix(b, a, (b.w - .2) / (b.w - a.w));
  float asp = uResolution.x / uResolution.y; vec2 d = (a.xy / a.w - b.xy / b.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  float px = 1.5 / uResolution.y; vec4 c = position.y > 0. ? a : b; float w = aA.w * projectionMatrix[1][1] / c.w; float thin = min(w / px, 1.); w = max(w, px);
  c.xy += (vec2(-d.y, d.x) * position.x + d * position.y) * w / vec2(asp, 1.) * c.w;
  vP = position.xy; vK = aB.w; vC = aC.rgb * thin; vLong = aC.w; vZ = c.w; gl_Position = c;
}`,
      /* glsl */ `
uniform float uTime; varying vec2 vP; varying vec3 vC; varying float vK, vZ, vLong; ${SOFT_GLSL}
void main(){
  vec3 c; float x = abs(vP.x), px = max(fwidth(vP.x), 1e-4);
  if (vK > 1.5) {
    // 음조의 빛줄기. 곧은 심을 두 가닥의 떨리는 현이 감고 간다
    float t = vP.y * .5 + .5, m = t * vLong * ${(WAVES * Math.PI * 2).toFixed(4)}, swell = .62 * sin(t * 3.1416);
    float wide = max(.045, px * .8), dim = min(.045 / wide, 1.);
    float one = abs(vP.x - sin(m - uTime * 60.) * swell), two = abs(vP.x + sin(m - uTime * 60.) * swell);
    float strings = (exp(-one * one / (wide * wide)) + exp(-two * two / (wide * wide))) * dim;
    float along = smoothstep(0., .5, t) * (1. - smoothstep(.97, 1., t));
    c = vC * (exp(-x * x * 90.) * 1.1 + strings * .55 + exp(-x * x * 7.) * .09) * along;
  } else if (vK > .5) {
    float r = length(vP); if (r > 1.) discard;
    c = vC * (exp(-r * r * 26.) * 1.5 + exp(-r * 5.5) * .4) * (1. - smoothstep(.55, 1., r));
  } else {
    // 달아오른 쇠가 끄는 꼬리. 앞은 뜨겁고 뒤로 갈수록 식는다. 옅은 금빛은 끝까지 금빛으로 남아 붉은 것과 갈린다
    vec3 cool = mix(vec3(1., .5, .28), vec3(1., .82, .6), smoothstep(.3, .7, vC.g / max(vC.r, 1e-3)));
    float along = smoothstep(-1., .9, vP.y) * (1. - smoothstep(.92, 1., vP.y));
    c = mix(vC * cool, vC, along) * (exp(-x * x * 5.) * .6 + exp(-x * x * 26.) * along) * along;
  }
  gl_FragColor = vec4(c * softFade(vZ, .5) * smoothstep(1.2, 5., vZ), 0.);
}`,
      { ...shared },
    ));
    this.arcs = this.crescents(shared);
    this.smoke = this.ribbons(shared);
    this.meshes = [this.smoke.mesh, this.beams.mesh, this.arcs.mesh];
    this.pulses(shared);

    this.solids = {
      arrow: this.cast(arrow(plate, trim, hot), material, ARROWS),
      orb: this.cast(orb(plate, trim, hot), material, ORBS),
      chunk: this.cast(chunk(plate, trim, hot), material, CHUNKS),
    };
  }

  private cast(s: Sink, material: Material, capacity: number): InstancedMesh {
    const mesh = herd(weld(s.toGeometry()), material, capacity);
    mesh.castShadow = true;
    // 색을 처음부터 달아 두어야 첫 발에 재질을 다시 만들지 않는다
    mesh.setColorAt(0, COAT.mine);
    mesh.count = 0;
    return mesh;
  }

  private quads(capacity: number, order: number, material: Material): Tracers['beams'] {
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    return this.instanced(geometry, capacity, order, material);
  }

  private instanced(geometry: InstancedBufferGeometry, capacity: number, order: number, material: Material): Tracers['beams'] {
    const [a, b, c] = ['aA', 'aB', 'aC'].map((name) => {
      const data = new Float32Array(capacity * 4);
      geometry.setAttribute(name, new InstancedBufferAttribute(data, 4).setUsage(DynamicDrawUsage));
      return data;
    }) as [Float32Array, Float32Array, Float32Array];
    geometry.instanceCount = 0;
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    return { mesh, geometry, a, b, c };
  }

  /** 칼이 날려 보낸 초승달. 가운데가 앞서고 두 끝이 뒤로 휜다. */
  private crescents(shared: DepthUniforms): Tracers['beams'] {
    const geometry = new InstancedBufferGeometry();
    const steps = 40;
    const pos: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= steps; i++) {
      for (const v of [0, 1]) pos.push((i / steps) * 2 - 1, v, 0);
      if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    geometry.setIndex(index);
    // aA: 자리와 반너비, aB: 나가는 쪽과 섰는지, aC: 색과 나이
    return this.instanced(geometry, ARCS, 6, fxMaterial(
      /* glsl */ `
attribute vec4 aA, aB, aC; varying vec2 vP; varying vec4 vC; varying float vZ;
void main(){
  vec3 f = normalize(aB.xyz); vec3 side = normalize(cross(vec3(0., 1., 0.), f)); vec3 up = cross(f, side); vec3 across = aB.w > .5 ? up : side;
  float u = position.x; float bow = cos(u * 1.5); float deep = mix(.95, .06, abs(u)) * aA.w * .5;
  vec3 p = aA.xyz + across * sin(u * 1.5) * aA.w + f * ((bow - 1.) * aA.w * .72 - (1. - position.y) * deep);
  vP = vec2(u, position.y); vC = aC; vec4 v = viewMatrix * vec4(p, 1.); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
uniform float uTime; varying vec2 vP; varying vec4 vC; varying float vZ; ${SOFT_GLSL} ${NOISE_GLSL}
void main(){
  float v = clamp(vP.y, 0., 1.), tip = (1. - smoothstep(.55, 1., abs(vP.x)));
  // 앞선 날 뒤로 배음의 결이 겹겹이 따라온다
  float g = (v + sin(vP.x * 26. - uTime * 44.) * .012 * (1. - v)) * 9., px = max(fwidth(g), 1e-4), wide = max(.09, px * .8);
  float off = abs(fract(g) - .5), hair = exp(-off * off / (wide * wide)) * min(.09 / wide, 1.);
  float edge = smoothstep(.86, .97, v) * (1. - smoothstep(.985, 1., v));
  vec3 c = vC.rgb * (hair * pow(v, 1.6) * .75 + pow(v, 3.) * (.2 + vnoise(vec2(vP.x * 14., v * 3. - uTime * 9.)) * .3) + edge * 1.5);
  gl_FragColor = vec4(c * tip * smoothstep(0., .1, vC.a) * softFade(vZ, .8), pow(v, 2.) * tip * .15);
}`,
      { ...shared },
    ));
  }

  /** 유도탄이 지나온 자리에 남는 증기 줄과, 음조로 쏜 것이 지나온 자리에서 떨리는 현. */
  private ribbons(shared: DepthUniforms): Tracers['smoke'] {
    const count = PLUMES * KNOTS * 2;
    const geometry = new BufferGeometry();
    const make = (name: string, size: number): Float32Array => {
      const data = new Float32Array(count * size);
      geometry.setAttribute(name, new BufferAttribute(data, size).setUsage(DynamicDrawUsage));
      return data;
    };
    const [pos, side, info, tint] = [make('position', 3), make('aSide', 3), make('aInfo', 4), make('aTint', 4)];
    const index: number[] = [];
    for (let k = 0; k < PLUMES; k++) for (let i = 0; i < KNOTS - 1; i++) {
      const o = (k * KNOTS + i) * 2;
      index.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
    }
    geometry.setIndex(index);
    geometry.setDrawRange(0, 0);
    // aInfo: 태어난 때, 왼쪽(-1)이냐 오른쪽(1)이냐, 굵기, 줄을 따라 잰 거리. aTint: 색과, 현인지(1) 남이 쏜 것의 그을음인지(0.3)
    const mesh = new Mesh(geometry, fxMaterial(
      /* glsl */ `
attribute vec3 aSide; attribute vec4 aInfo, aTint; uniform float uNow; varying vec4 vT, vI; varying float vZ;
void main(){
  float age = clamp((uNow - aInfo.x) / ${LINGER.toFixed(2)}, 0., 1.); vec3 to = cameraPosition - position;
  vec3 s = normalize(cross(aSide, to)); vec3 p = position;
  if (aTint.w > .5) p += s * aInfo.y * aInfo.z;
  else {
    // 갓 나온 증기는 가늘고 곧다. 곧 부풀며 바람에 쓸린다
    p += s * aInfo.y * aInfo.z * (.3 + 2.3 * sqrt(age)) + vec3(1.5, age * 1.2, -.8) * age;
    p += vec3(sin(aInfo.w * .21 + uNow), cos(aInfo.w * .17), sin(aInfo.w * .13)) * age * .8;
  }
  vT = aTint; vI = vec4(age, aInfo.y, aInfo.z, aInfo.w); vec4 v = viewMatrix * vec4(p, 1.); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
uniform float uNow; varying vec4 vT, vI; varying float vZ; ${SOFT_GLSL} ${NOISE_GLSL} ${WHITE_GLSL}
void main(){
  float age = clamp(vI.x, 0., 1.), y = clamp(vI.y, -1., 1.), x = abs(y), px = max(fwidth(vI.y), 1e-4);
  if (vT.w > .5) {
    // 지나간 자리의 공기가 현처럼 떨다 멎는다
    float left = 1. - min(age * 2.6, 1.), wide = max(.035, px * .8), sum = 0.;
    for (int i = 0; i < 3; i++) {
      float k = float(i), at = sin(vI.w * (.16 + k * .11) - uNow * (46. + k * 23.)) * (.16 + k * .24) * left, off = y - at;
      sum += exp(-off * off / (wide * wide)) * (1. - k * .28);
    }
    gl_FragColor = vec4(vT.rgb * sum * min(.035 / wide, 1.) * left * left * .5 * softFade(vZ, .6) * smoothstep(3., 12., vZ), 0.); return;
  }
  float n = vnoise(vec2(vI.w * .5, y * 1.5 + 3.)) * .5 + vnoise(vec2(vI.w * 1.3, y * 2.8 + 7.)) * .32 + vnoise(vec2(vI.w * 3.1, y * 6.)) * .18;
  float body = (1. - smoothstep(.45, 1., x + (n - .5) * 1.2)) * smoothstep(age * .85 - .14, age * .85 + .12, n) * (1. - smoothstep(.5, 1., age));
  float a = body * .78 * softFade(vZ, 1.4) * smoothstep(3., 12., vZ);
  vec3 lit = whiteLit(clamp(.5 + y * .35 + (n - .5) * .7, 0., 1.));
  vec3 c = vT.w > .1 ? lit * vec3(.26, .19, .17) + vT.rgb * exp(-age * 5.) * n * .2 : lit + vT.rgb * exp(-age * 26.) * .22;
  gl_FragColor = vec4(c * a, a);
}`,
      { ...shared, uNow: this.uNow },
    ));
    mesh.frustumCulled = false;
    mesh.renderOrder = 4;
    mesh.layers.set(VEIL);
    return { mesh, geometry, pos, side, info, tint };
  }

  /** 땅을 훑으며 퍼지는 울림의 담. 밑동에서는 눈이 밀려 솟고, 위로는 떨리는 결이 층층이 선다. 높이가 뛰어넘어야 할 높이다. */
  private pulses(shared: DepthUniforms): void {
    const wall = new CylinderGeometry(1, 1, 1, 160, 1, true).translate(0, 0.5, 0);
    for (let i = 0; i < RINGS; i++) {
      const at = { value: new Vector3() };
      const size = { value: new Vector3(1, 1, 0) };
      const color = { value: new Vector3() };
      const mesh = new Mesh(wall, fxMaterial(
        /* glsl */ `
uniform vec3 uAt, uSize; varying vec3 vP; varying float vZ;
void main(){ vec3 p = uAt + vec3(position.x * (uSize.x - position.y * 1.6), position.y * uSize.y, position.z * (uSize.x - position.y * 1.6)); vP = vec3(position.xz * uSize.x, position.y); vec4 v = viewMatrix * vec4(p, 1.); vZ = -v.z; gl_Position = projectionMatrix * v; }`,
        /* glsl */ `
uniform vec3 uColor, uSize; uniform float uTime; varying vec3 vP; varying float vZ; ${SOFT_GLSL} ${NOISE_GLSL} ${WHITE_GLSL}
void main(){
  float y = clamp(vP.z, 0., 1.), a = atan(vP.y, vP.x), soft = softFade(vZ, .6);
  float sway = sin(a * 48. - uTime * 31.) * sin(a * 7. + uTime * 5.);
  float g = (y + sway * .02 * (.3 + y)) * 6., px = max(fwidth(g), 1e-4), wide = max(.07, px * .8), off = abs(fract(g) - .5);
  float hair = exp(-off * off / (wide * wide)) * min(.07 / wide, 1.) * (1. - y * .55);
  // 높이를 알아볼 수 있게 윗선을 한 줄 긋는다
  float lip = smoothstep(.9, .97, y) * (1. - smoothstep(.97, 1., y)) * .4, foot = exp(-y * 7.);
  float n = vnoise(vec2(a * 46., y * 3. - uTime * 5.)) * .6 + vnoise(vec2(a * 150., y * 8. - uTime * 9.)) * .4;
  float snow = smoothstep(y * 1.5, y * 1.5 + .3, n) * .72 * uSize.z * soft;
  // 주인공을 지나 카메라 앞까지 온 담은 걷어서 화면을 덮지 않게 한다
  gl_FragColor = vec4(uColor * (hair * .08 + foot * .16 + lip) * uSize.z * soft + (whiteLit(.55) + uColor * foot * .05) * snow, snow) * smoothstep(8., 22., vZ);
}`,
        { ...shared, uAt: at, uSize: size, uColor: color },
      ));
      mesh.frustumCulled = false;
      mesh.renderOrder = 5;
      mesh.visible = false;
      this.meshes.push(mesh);
      this.walls.push({ mesh, at, size, color });
    }
  }

  clear(): void {
    for (const p of this.plumes) {
      p.of = null;
      p.points.length = 0;
    }
    for (const mesh of Object.values(this.solids)) mesh.count = 0;
    this.beams.geometry.instanceCount = this.arcs.geometry.instanceCount = 0;
    this.smoke.geometry.setDrawRange(0, 0);
    for (const w of this.walls) w.mesh.visible = false;
  }

  /** 규칙이 한 걸음 나아갈 때마다 자취를 이어 둔다. */
  trace(now: number, rounds: Rounds, color: (round: Round) => Rgb): void {
    for (const r of rounds.live) {
      const sings = sung(r.from, r.spec.kind);
      if (!sings && r.spec.kind !== 'missile' && r.spec.kind !== 'torpedo') continue;
      let plume = this.plumes.find((p) => p.of === r);
      if (!plume) {
        plume = this.plumes.find((p) => !p.of && p.points.length === 0);
        if (!plume) continue;
        Object.assign(plume, { of: r, color: color(r), sung: sings, hostile: r.from !== 'hero', wide: sings ? 0.8 : r.spec.kind === 'torpedo' ? 1.05 : 0.46 });
        plume.points.push({ p: r.was.clone(), t: now });
      }
      const last = plume.points.at(-1)!;
      // 맨 끝의 마디는 늘 유도탄을 따라간다
      if (plume.points.length > 1 && now - plume.points.at(-2)!.t < KNOT) {
        last.p.copy(r.at);
        last.t = now;
      } else plume.points.push({ p: r.at.clone(), t: now });
      if (plume.points.length > KNOTS) plume.points.shift();
    }
    for (const p of this.plumes) {
      if (p.of?.gone) p.of = null;
      while (p.points.length > 0 && now - p.points[0]!.t > LINGER) p.points.shift();
      if (p.points.length < 2 && !p.of) p.points.length = 0;
    }
  }

  update(now: number, rounds: Rounds, color: (round: Round) => Rgb, wave: Rgb): void {
    this.uNow.value = now;
    this.shine(rounds, color);
    this.puff();
    this.walls.forEach((w, i) => {
      const ring = rounds.rings[i];
      w.mesh.visible = ring !== undefined;
      if (!ring) return;
      w.at.value.copy(ring.at).setY(0.05);
      w.size.value.set(ring.r, ring.high, Math.min(1, (ring.most - ring.r) / 14));
      w.color.value.set(...wave);
    });
  }

  private shine(rounds: Rounds, color: (round: Round) => Rgb): void {
    const { beams, arcs, solids, tmp: { m, q, roll, d, s, p } } = this;
    let n = 0;
    let arc = 0;
    for (const mesh of Object.values(solids)) mesh.count = 0;
    const beam = (tail: Vector3, head: Vector3, wide: number, how: 'tail' | 'glow' | 'song', c: Rgb, k: number): void => {
      if (n >= BEAMS) return;
      beams.a.set([head.x, head.y, head.z, wide], n * 4);
      beams.b.set([tail.x, tail.y, tail.z, how === 'song' ? 2 : how === 'glow' ? 1 : 0], n * 4);
      beams.c.set([c[0] * k, c[1] * k, c[2] * k, head.distanceTo(tail)], n * 4);
      n++;
    };
    for (const r of rounds.live) {
      const c = color(r);
      const sings = sung(r.from, r.spec.kind);
      const look = sings ? LOOKS.rail : (r.from === 'hero' && MINE[r.spec.kind]) || LOOKS[r.spec.kind];
      if (!look) {
        if (arc >= ARCS) continue;
        const { girth, tall = girth } = r.spec;
        arcs.a.set([r.at.x, r.at.y, r.at.z, Math.max(girth, tall)], arc * 4);
        arcs.b.set([r.v.x, r.v.y, r.v.z, tall > girth ? 1 : 0], arc * 4);
        arcs.c.set([...c, r.age], arc * 4);
        arc++;
        continue;
      }
      const speed = r.v.length();
      d.copy(r.v).divideScalar(speed || 1);
      p.copy(r.at);
      if (look.body) {
        const mesh = solids[look.body];
        const big = look.big ?? 1;
        // 날아가는 축으로 돌며 간다. 쳐 날린 조각은 앞으로 구른다
        q.setFromUnitVectors(s.set(0, 1, 0), d);
        if (look.body === 'chunk') q.multiply(roll.setFromAxisAngle(s.set(0.92, 0.2, 0.34).normalize(), r.age * 11));
        else q.multiply(roll.setFromAxisAngle(s, r.age * 15));
        if (mesh.count < mesh.instanceMatrix.count) {
          mesh.setColorAt(mesh.count, r.from === 'hero' ? COAT.mine : COAT.theirs);
          mesh.setMatrixAt(mesh.count++, m.compose(r.at, q, s.set(big, big, big)));
        }
        // 화살은 촉이, 구는 꽁무니의 구멍이 달아 있다. 조각은 온몸이 구르므로 한가운데에 둔다
        if (look.body !== 'chunk') p.addScaledVector(d, look.body === 'arrow' ? big : -big * 0.62);
      }
      // 막 나온 줄기의 꼬리가 총구 뒤로 삐져나오지 않게 한다
      const tail = s.copy(p).addScaledVector(d, -speed * Math.min(look.long, r.age + 0.004) - look.wide);
      beam(tail, p, look.wide, sings ? 'song' : 'tail', c, look.heat);
      beam(p, p, look.glow, 'glow', c, look.heat * 0.6);
    }
    beams.geometry.instanceCount = n;
    arcs.geometry.instanceCount = arc;
    for (const mesh of Object.values(solids)) if (mesh.count > 0) mesh.instanceMatrix.needsUpdate = mesh.instanceColor!.needsUpdate = true;
    for (const g of [n > 0 ? beams.geometry : null, arc > 0 ? arcs.geometry : null]) if (g) for (const name of ['aA', 'aB', 'aC']) g.attributes[name]!.needsUpdate = true;
  }

  private puff(): void {
    const { pos, side, info, tint, geometry } = this.smoke;
    const { d } = this.tmp;
    let used = 0;
    for (const plume of this.plumes) {
      const { points } = plume;
      if (points.length < 2) continue;
      let run = 0;
      for (let i = 0; i < KNOTS; i++) {
        // 남는 마디는 마지막 자리에 겹쳐 두어 그려지지 않게 한다
        const at = points[Math.min(i, points.length - 1)]!;
        const prev = points[Math.max(Math.min(i, points.length - 1) - 1, 0)]!;
        const next = points[Math.min(i + 1, points.length - 1)]!;
        d.subVectors(next.p, prev.p);
        if (i > 0 && i < points.length) run += at.p.distanceTo(prev.p);
        // 화면마다 마디 수천 개를 쓰므로 새 배열을 만들지 않는다
        for (let edge = 0; edge < 2; edge++) {
          const o = (used * KNOTS + i) * 2 + edge;
          at.p.toArray(pos, o * 3);
          d.toArray(side, o * 3);
          info[o * 4] = at.t;
          info[o * 4 + 1] = edge * 2 - 1;
          info[o * 4 + 2] = plume.wide;
          info[o * 4 + 3] = run;
          tint.set(plume.color, o * 4);
          tint[o * 4 + 3] = plume.sung ? 1 : plume.hostile ? 0.3 : 0;
        }
      }
      used++;
    }
    geometry.setDrawRange(0, used * (KNOTS - 1) * 6);
    if (used > 0) for (const name of ['position', 'aSide', 'aInfo', 'aTint']) geometry.attributes[name]!.needsUpdate = true;
  }

  /** 첫 발을 쏠 때 재질을 만드느라 멈칫하지 않게, 하나씩 켜 둔다. */
  warm(on: boolean): void {
    this.beams.geometry.instanceCount = this.arcs.geometry.instanceCount = on ? 1 : 0;
    for (const mesh of Object.values(this.solids)) {
      mesh.count = on ? 1 : 0;
      mesh.setMatrixAt(0, new Matrix4().makeScale(0, 0, 0));
    }
    this.smoke.geometry.setDrawRange(0, on ? 6 : 0);
    for (const w of this.walls) w.mesh.visible = on;
  }
}

/** 앞(+y)으로 나가는 황동 화살. 네모진 살대에 층진 촉과 짧은 깃이 달렸다. 촉의 이음매가 달아 있다. */
function arrow(plate: Paint, trim: Paint, hot: Paint): Sink {
  const s = new Sink();
  s.lathe({ seg: 6, paint: plate, paints: { 0: hot, 5: trim, 6: trim }, profile: [[0, -1.35], [0.07, -1.35], [0.055, -1.2], [0.055, 0.42], [0.13, 0.46], [0.13, 0.56], [0.07, 0.6]] });
  s.lathe({ seg: 4, paint: trim, paints: { 0: hot, 1: hot }, profile: [[0.07, 0.58], [0.1, 0.6], [0.1, 0.68], [0.2, 0.72], [0.15, 0.98], [0, 1.42]] });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    s.box({ size: [0.03, 0.5, 0.17], at: [Math.sin(a) * 0.12, -1.02, Math.cos(a) * 0.12], rot: [0, i * 90, 0], top: [1, 0.3], shift: [0, -0.05], bevel: 0.008, paint: trim });
  }
  return s;
}

/** 황동 구. 허리에 톱니 띠를 둘렀고, 꽁무니(-y)의 구멍에서 증기를 뿜는다. */
function orb(plate: Paint, trim: Paint, hot: Paint): Sink {
  const s = new Sink();
  s.lathe({
    seg: 18, paint: plate, paints: { 0: hot, 1: trim, 2: trim, 3: trim, 7: trim, 8: hot, 9: trim, 10: trim, 11: trim, 12: hot, 13: trim, 17: trim, 18: trim, 19: trim },
    profile: [[0, -0.5], [0.15, -0.52], [0.17, -0.7], [0.25, -0.7], [0.28, -0.56], [0.44, -0.43], [0.55, -0.27], [0.61, -0.12], [0.55, -0.1], [0.55, -0.08], [0.64, -0.06], [0.64, 0.06], [0.55, 0.08], [0.55, 0.1], [0.61, 0.12], [0.55, 0.27], [0.44, 0.43], [0.24, 0.58], [0.2, 0.68], [0.08, 0.7], [0, 0.78]],
  });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    s.box({ size: [0.16, 0.13, 0.12], at: [Math.sin(a) * 0.66, 0, Math.cos(a) * 0.66], rot: [0, (a * 180) / Math.PI, 0], bevel: 0.02, paint: trim });
  }
  return s;
}

/** 몸에서 떨어진 황동 덩어리. 휜 장갑판 두 장 사이에 부러진 톱니바퀴와 끊긴 관이 물려 있고, 끊긴 자리가 아직 달아 있다. */
function chunk(plate: Paint, trim: Paint, hot: Paint): Sink {
  const s = new Sink();
  s.box({ size: [1.1, 0.16, 0.86], at: [0, -0.2, 0], rot: [8, 0, 14], top: [0.82, 0.9], shift: [0.06, 0.04], bevel: 0.04, paint: plate });
  s.box({ size: [0.74, 0.14, 0.66], at: [-0.2, 0.26, 0.08], rot: [-22, 18, -30], top: [0.7, 0.86], shift: [-0.05, 0], bevel: 0.035, paint: plate });
  s.box({ size: [0.2, 0.62, 0.2], at: [0.34, 0.08, -0.22], rot: [0, 12, -24], bevel: 0.03, paint: trim });
  // 톱니바퀴는 반만 남았다
  for (let i = 0; i < 6; i++) {
    const a = (i / 11) * Math.PI * 2 - 0.5;
    s.box({ size: [0.3, 0.2, 0.17], at: [Math.cos(a) * 0.5 + 0.12, Math.sin(a) * 0.5 + 0.04, 0.42], rot: [0, 0, (a * 180) / Math.PI], bevel: 0.02, paint: trim });
    s.box({ size: [0.13, 0.13, 0.12], at: [Math.cos(a) * 0.7 + 0.12, Math.sin(a) * 0.7 + 0.04, 0.42], rot: [0, 0, (a * 180) / Math.PI], bevel: 0.015, paint: trim });
  }
  // 끊긴 자리
  s.box({ size: [0.12, 0.1, 0.5], at: [0.52, -0.14, 0.04], rot: [8, 0, 14], bevel: 0.01, paint: hot });
  s.box({ size: [0.15, 0.06, 0.15], at: [0.22, 0.36, -0.28], rot: [0, 12, -24], bevel: 0.01, paint: hot });
  return s;
}
