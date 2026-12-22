import { BufferAttribute, BufferGeometry, CylinderGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3, type IUniform, type Material } from 'three';
import type { Round, RoundKind, Rounds } from '../game/rounds';
import { Sink, type Paint } from '../geo/solid';
import { NOISE_GLSL } from '../gfx/world';
import { fxMaterial, SOFT_GLSL, type DepthUniforms } from './shared';

type Rgb = readonly [number, number, number];

/** 줄기 하나가 어떻게 보이나. long은 꼬리(초), wide는 굵기, glow는 머리에 맺힌 빛의 크기. */
interface Look {
  long: number;
  wide: number;
  glow: number;
  heat: number;
}
const LOOKS: Readonly<Record<RoundKind, Look | null>> = {
  slug: { long: 0.036, wide: 0.17, glow: 0.8, heat: 1 },
  pellet: { long: 0.026, wide: 0.12, glow: 0.5, heat: 0.9 },
  bolt: { long: 0.034, wide: 0.3, glow: 1.7, heat: 1.25 },
  missile: { long: 0.02, wide: 0.24, glow: 1.5, heat: 1.1 },
  torpedo: { long: 0.034, wide: 0.5, glow: 2.8, heat: 1.2 },
  shell: { long: 0.034, wide: 0.46, glow: 2.6, heat: 1.3 },
  rail: { long: 0.05, wide: 0.55, glow: 3.4, heat: 1.9 },
  crescent: null,
};

const BEAMS = 360;
const BODIES = 56;
const ARCS = 8;
const PLUMES = 56;
/** 연기 줄 하나의 마디 수와, 마디 사이의 시간(초), 사라지기까지. */
const KNOTS = 30;
const KNOT = 0.034;
const LINGER = 1.05;
const RINGS = 3;

interface Plume {
  of: Round | null;
  color: Rgb;
  wide: number;
  points: { p: Vector3; t: number }[];
}

/** 날아가는 것들을 그린다. 줄기와 빛, 유도탄의 몸과 연기 줄, 초승달, 땅을 훑는 파동. */
export class Tracers {
  readonly meshes: Mesh[];
  /** 갑옷과 같은 재질로 그리는 몸체들. 그림자를 드리운다. */
  readonly solid: InstancedMesh;
  private readonly beams: { mesh: Mesh; geometry: InstancedBufferGeometry; a: Float32Array; b: Float32Array; c: Float32Array };
  private readonly arcs: { mesh: Mesh; geometry: InstancedBufferGeometry; a: Float32Array; b: Float32Array; c: Float32Array };
  private readonly smoke: { mesh: Mesh; geometry: BufferGeometry; pos: Float32Array; side: Float32Array; info: Float32Array; tint: Float32Array };
  private readonly walls: { mesh: Mesh; at: IUniform<Vector3>; size: IUniform<Vector3>; color: IUniform<Vector3> }[] = [];
  private readonly plumes: Plume[] = Array.from({ length: PLUMES }, () => ({ of: null, color: [1, 1, 1], wide: 1, points: [] }));
  private readonly uNow = { value: 0 };
  private readonly tmp = { m: new Matrix4(), q: new Quaternion(), d: new Vector3(), s: new Vector3(), p: new Vector3() };

  constructor(shared: DepthUniforms, material: Material, body: Paint, nose: Paint, fin: Paint) {
    this.beams = this.quads(BEAMS, 7, fxMaterial(
      /* glsl */ `
attribute vec4 aA, aB, aC; uniform vec2 uResolution; varying vec2 vP; varying vec3 vC; varying float vK, vZ;
void main(){
  vec4 a = projectionMatrix * viewMatrix * vec4(aA.xyz, 1.); vec4 b = projectionMatrix * viewMatrix * vec4(aB.xyz, 1.);
  // 카메라 뒤로 넘어간 꼬리는 앞에서 자른다
  if (a.w < .2 && b.w < .2) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (b.w < .2) b = mix(a, b, (a.w - .2) / (a.w - b.w)); if (a.w < .2) a = mix(b, a, (b.w - .2) / (b.w - a.w));
  float asp = uResolution.x / uResolution.y; vec2 d = (a.xy / a.w - b.xy / b.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  float px = 1.5 / uResolution.y; vec4 c = position.y > 0. ? a : b; float w = aA.w * projectionMatrix[1][1] / c.w; float thin = min(w / px, 1.); w = max(w, px);
  c.xy += (vec2(-d.y, d.x) * position.x + d * position.y) * w / vec2(asp, 1.) * c.w;
  vP = position.xy; vK = aB.w; vC = aC.rgb * thin; vZ = c.w; gl_Position = c;
}`,
      /* glsl */ `
varying vec2 vP; varying vec3 vC; varying float vK, vZ; ${SOFT_GLSL}
void main(){
  vec3 c;
  if (vK > .5) { float r = length(vP); if (r > 1.) discard; c = vC * (exp(-r * r * 26.) * 1.6 + exp(-r * 5.5) * .5) * smoothstep(1., .55, r) + vec3(2.6) * exp(-r * r * 90.); }
  else { float x = abs(vP.x); float along = smoothstep(-1., .8, vP.y) * smoothstep(1., .9, vP.y); c = (vC * exp(-x * x * 5.) + vec3(6.) * exp(-x * x * 26.) * smoothstep(.1, .9, vP.y)) * along; }
  gl_FragColor = vec4(c * softFade(vZ, .5) * smoothstep(1.2, 5., vZ), 0.);
}`,
      { ...shared },
    ));
    this.arcs = this.crescents(shared);
    this.smoke = this.ribbons(shared);
    this.meshes = [this.smoke.mesh, this.beams.mesh, this.arcs.mesh];
    this.pulses(shared);

    // 앞(+y)으로 뾰족한 유도탄. 굵은 것도 크기만 키워 쓴다
    const s = new Sink();
    s.lathe({ seg: 12, paint: body, paints: { 0: fin, 1: fin, 5: nose, 6: nose }, profile: [[0, -1], [0.17, -1], [0.2, -0.9], [0.2, 0.3], [0.23, 0.32], [0.23, 0.4], [0.2, 0.44], [0.12, 0.82], [0, 1]] });
    for (let i = 0; i < 4; i++) s.box({ size: [0.04, 0.5, 0.36], at: [Math.sin((i * Math.PI) / 2) * 0.3, -0.72, Math.cos((i * Math.PI) / 2) * 0.3], rot: [0, i * 90, 0], top: [1, 0.4], shift: [0, -0.1], bevel: 0.01, paint: fin });
    this.solid = new InstancedMesh(s.toGeometry(), material, BODIES);
    this.solid.castShadow = true;
    this.solid.frustumCulled = false;
    this.solid.count = 0;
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
  float v = clamp(vP.y, 0., 1.); float tip = smoothstep(1., .55, abs(vP.x));
  float n = vnoise(vec2(vP.x * 22., v * 3. - uTime * 9.));
  vec3 c = vC.rgb * (pow(v, 2.6) * (.6 + n * 1.1) + smoothstep(.72, .97, v) * 1.6) + vec3(5., 4.4, 4.8) * smoothstep(.88, .985, v) * smoothstep(1., .985, v);
  gl_FragColor = vec4(c * tip * smoothstep(0., .1, vC.a) * softFade(vZ, .8), pow(v, 2.) * tip * .25);
}`,
      { ...shared },
    ));
  }

  /** 유도탄이 지나온 자리에 남는 연기 줄. */
  private ribbons(shared: DepthUniforms): Tracers['smoke'] {
    const count = PLUMES * KNOTS * 2;
    const geometry = new BufferGeometry();
    const make = (name: string, size: number): Float32Array => {
      const data = new Float32Array(count * size);
      geometry.setAttribute(name, new BufferAttribute(data, size).setUsage(DynamicDrawUsage));
      return data;
    };
    const [pos, side, info, tint] = [make('position', 3), make('aSide', 3), make('aInfo', 4), make('aTint', 3)];
    const index: number[] = [];
    for (let k = 0; k < PLUMES; k++) for (let i = 0; i < KNOTS - 1; i++) {
      const o = (k * KNOTS + i) * 2;
      index.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
    }
    geometry.setIndex(index);
    geometry.setDrawRange(0, 0);
    // aInfo: 태어난 때, 왼쪽(-1)이냐 오른쪽(1)이냐, 굵기, 줄을 따라 잰 거리
    const mesh = new Mesh(geometry, fxMaterial(
      /* glsl */ `
attribute vec3 aSide, aTint; attribute vec4 aInfo; uniform float uNow; varying vec3 vT; varying vec4 vI; varying float vZ;
void main(){
  float age = clamp((uNow - aInfo.x) / ${LINGER.toFixed(2)}, 0., 1.); vec3 to = cameraPosition - position;
  vec3 s = normalize(cross(aSide, to)); float w = aInfo.z * (.28 + 1.9 * sqrt(age));
  vec3 p = position + s * aInfo.y * w + vec3(0., age * 1.3, 0.) + vec3(sin(aInfo.w * .21 + uNow), cos(aInfo.w * .17), sin(aInfo.w * .13)) * age * .8;
  vT = aTint; vI = vec4(age, aInfo.y, aInfo.z, aInfo.w); vec4 v = viewMatrix * vec4(p, 1.); vZ = -v.z; gl_Position = projectionMatrix * v;
}`,
      /* glsl */ `
varying vec3 vT; varying vec4 vI; varying float vZ; ${SOFT_GLSL} ${NOISE_GLSL}
void main(){
  float age = clamp(vI.x, 0., 1.); float x = clamp(abs(vI.y), 0., 1.);
  float n = vnoise(vec2(vI.w * .55, vI.y * 1.6 + 3.)) * .6 + vnoise(vec2(vI.w * 1.7, vI.y * 3.)) * .4;
  float body = smoothstep(1., .1, x + (n - .5) * .9) * (1. - age) * (1. - age); float a = body * .62 * softFade(vZ, 1.4) * smoothstep(3., 12., vZ);
  vec3 smoke = vec3(.36, .37, .4) + vec3(.42, .24, .13) * (vI.y * .5 + .5);
  gl_FragColor = vec4(smoke * a + vT * exp(-age * 16.) * exp(-x * x * 3.) * .8, a);
}`,
      { ...shared, uNow: this.uNow },
    ));
    mesh.frustumCulled = false;
    mesh.renderOrder = 4;
    return { mesh, geometry, pos, side, info, tint };
  }

  /** 땅을 훑으며 퍼지는 빛의 담. 높이가 뛰어넘어야 할 높이다. */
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
uniform vec3 uColor, uSize; uniform float uTime; varying vec3 vP; varying float vZ; ${SOFT_GLSL} ${NOISE_GLSL}
void main(){
  float y = clamp(vP.z, 0., 1.); float a = atan(vP.y, vP.x) * 24.;
  float n = vnoise(vec2(a * 2., y * 3. - uTime * 7.)) * .6 + vnoise(vec2(a * 6., y * 8. - uTime * 15.)) * .4;
  float flame = smoothstep(y * .95, y * .95 + .32, n * 1.05 + .14 * (1. - y)); float foot = exp(-y * 9.);
  // 높이를 알아볼 수 있게 윗선을 한 줄 긋는다
  float lip = smoothstep(.9, .97, y) * smoothstep(1., .97, y) * .5;
  gl_FragColor = vec4(uColor * (flame * (1. - y * .8) * .17 + foot * .34 + lip * .3) * uSize.z * softFade(vZ, .6), 0.);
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
    this.solid.count = this.beams.geometry.instanceCount = this.arcs.geometry.instanceCount = 0;
    this.smoke.geometry.setDrawRange(0, 0);
    for (const w of this.walls) w.mesh.visible = false;
  }

  /** 규칙이 한 걸음 나아갈 때마다 연기의 자리를 이어 둔다. */
  trace(now: number, rounds: Rounds, color: (round: Round) => Rgb): void {
    for (const r of rounds.live) {
      if (r.spec.kind !== 'missile' && r.spec.kind !== 'torpedo') continue;
      let plume = this.plumes.find((p) => p.of === r);
      if (!plume) {
        plume = this.plumes.find((p) => !p.of && p.points.length === 0);
        if (!plume) continue;
        Object.assign(plume, { of: r, color: color(r), wide: r.spec.kind === 'torpedo' ? 1.15 : 0.52 });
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
    const { beams, arcs, solid, tmp: { m, q, d, s, p } } = this;
    let n = 0;
    let arc = 0;
    let body = 0;
    const beam = (tail: Vector3, head: Vector3, wide: number, glow: boolean, c: Rgb, k: number): void => {
      if (n >= BEAMS) return;
      beams.a.set([head.x, head.y, head.z, wide], n * 4);
      beams.b.set([tail.x, tail.y, tail.z, glow ? 1 : 0], n * 4);
      beams.c.set([c[0] * k, c[1] * k, c[2] * k, 0], n * 4);
      n++;
    };
    for (const r of rounds.live) {
      const c = color(r);
      const look = LOOKS[r.spec.kind];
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
      const rides = r.spec.kind === 'missile' || r.spec.kind === 'torpedo';
      const big = r.spec.kind === 'torpedo' ? 1.7 : r.spec.kind === 'shell' ? 1.1 : 0.72;
      p.copy(r.at);
      if (rides || r.spec.kind === 'shell') {
        if (body < BODIES) solid.setMatrixAt(body++, m.compose(r.at, q.setFromUnitVectors(s.set(0, 1, 0), d), s.set(big, big, big)));
        // 유도탄의 빛은 꽁무니에 맺힌다
        if (rides) p.addScaledVector(d, -big);
      }
      // 막 나온 줄기의 꼬리가 총구 뒤로 삐져나오지 않게 한다
      const tail = s.copy(p).addScaledVector(d, -speed * Math.min(look.long, r.age + 0.004) - look.wide);
      beam(tail, p, look.wide, false, c, look.heat);
      beam(p, p, look.glow, true, c, look.heat * 0.6);
    }
    beams.geometry.instanceCount = n;
    arcs.geometry.instanceCount = arc;
    solid.count = body;
    solid.instanceMatrix.needsUpdate = true;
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
          tint.set(plume.color, o * 3);
        }
      }
      used++;
    }
    geometry.setDrawRange(0, used * (KNOTS - 1) * 6);
    if (used > 0) for (const name of ['position', 'aSide', 'aInfo', 'aTint']) geometry.attributes[name]!.needsUpdate = true;
  }

  /** 첫 발을 쏠 때 재질을 만드느라 멈칫하지 않게, 하나씩 켜 둔다. */
  warm(on: boolean): void {
    this.beams.geometry.instanceCount = this.arcs.geometry.instanceCount = this.solid.count = on ? 1 : 0;
    this.solid.setMatrixAt(0, new Matrix4().makeScale(0, 0, 0));
    this.smoke.geometry.setDrawRange(0, on ? 6 : 0);
    for (const w of this.walls) w.mesh.visible = on;
  }
}

