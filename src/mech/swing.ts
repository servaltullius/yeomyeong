import { Matrix4, Quaternion, Vector3 } from 'three';
import { DEG, EASE, lerp } from '../core/math';
import { BLADE, HERO_BODY } from './hero';
import { Clip, eulerQ, STAND, type KeyFrame, type Pose, type PoseKey } from './pose';

/**
 * 칼을 벨 평면으로 적는다. 날은 언제나 가는 쪽을 본다.
 *
 * swing은 평면 안에서 칼끝이 있는 각도다. 0이면 정면이고, 음수에서 양수로 커지며 벤다.
 * tilt는 베어 나가는 쪽이다. 0이면 왼쪽, 90이면 위, 180이면 오른쪽, -90이면 아래.
 * dip은 평면을 앞으로 숙인 각도다. 모두 가슴이 아니라 기체가 보는 쪽을 기준으로 한다. 몸을 얼마나 틀고 숙이든 칼은 적은 자리를 지난다.
 */
export type Stroke = readonly [swing: number, tilt: number, dip: number];

export interface SwingKey extends KeyFrame {
  /** 없으면 pose의 az, el, ro로 칼을 둔다. */
  blade?: Stroke;
}

/** 두 다리의 움직임. feet는 땅을 딛고 벨 때, aloft는 떠서 벨 때 쓴다. */
export interface Legwork {
  feet: readonly KeyFrame[];
  aloft: readonly KeyFrame[];
}

/** 부위마다 칼보다 먼저 움직이는 정도. 골반에서 허리와 가슴을 지나 칼끝으로 힘이 옮겨 간다. */
const LEAD: ReadonlyMap<PoseKey, number> = new Map(([
  [1, 'px', 'py', 'pz', 'hx', 'hy', 'hz'], [0.85, 'nx', 'ny', 'nz'], [0.72, 'wx', 'wy', 'wz'], [0.44, 'cx', 'cy', 'cz'], [0.16, 'gx', 'gy', 'gz'],
] as const).flatMap(([share, ...keys]) => keys.map((key) => [key, share] as const)));
/** 몸이 칼을 다 앞지르기까지 걸리는 시간(초). */
const STIR = 0.11;
/** 가슴과 쥔 자리를 정하는 것. */
const BODY: readonly PoseKey[] = ['hx', 'hy', 'hz', 'wx', 'wy', 'wz', 'cx', 'cy', 'cz', 'gx', 'gy', 'gz'];
const LEGS: readonly PoseKey[] = ['lx', 'ly', 'lz', 'lw', 'lp', 'lf', 'rx', 'ry', 'rz', 'rw', 'rp', 'rf'];
const LEG_KEYS: ReadonlySet<PoseKey> = new Set(LEGS);
const BLADE_KEYS: ReadonlySet<PoseKey> = new Set(['az', 'el', 'ro']);
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
/** 정면을 겨누고 날이 왼쪽을 보는 칼. */
const AHEAD = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(Y, Z, X));

/** 칼날이 지나면 안 되는 가슴과 머리의 자리(가슴 기준)와 굵기, 그리고 골반의 굵기. */
const TORSO = [[new Vector3(0, HERO_BODY.neck[1] / 2, 0), 1.1], [new Vector3(...HERO_BODY.neck), 0.9]] as const;
const HIPS = 1;
/** 가슴 기준으로 적은 쥔 자리의 높이. */
const PALM = 1.6;
/**
 * 칼을 넘길 길을 고르는 기준. 칼날과 몸 사이에 clear(m)를 두려 하고, 살갗(skin)보다 가까우면 훨씬 꺼린다.
 * 칼끝은 땅에 sunk(m)까지 잠겨도 되고, 더 잠긴 1m는 몸에 dirt(m) 파고든 것으로 친다. 칼이 haste(라디안/초)보다 빨리 돌수록 꺼린다. 감는 칼이 베는 칼보다 빠르면 순간이동으로 보인다.
 */
const PASS = { clear: 1.2, skin: 0.3, sunk: 1, dirt: 0.1, haste: 30 };
/** 칼이 제 몸을 지나게 될 때 돌려 넘길 쪽(기체 기준)과, 그쪽으로 돌리는 정도, 가장 크게 돌리는 때(0~1). */
const WAYS = [[0, 0, 1], [0, 0.7, 0.7], [0, 1, 0.2], [0, -0.6, 0.8], [0.7, 0.2, 0.7], [-0.7, 0.2, 0.7], [0.8, 0.6, 0], [-0.8, 0.6, 0]].map(([x, y, z]) => new Vector3(x, y, z).normalize());
const SHARES = [0.25, 0.5, 0.75, 1];
const CRESTS = [0.35, 0.6];
/** 지날 길을 짚어 보는 때(첫 자세까지의 0~1). 성기면 그 사이에 몸을 스치고 지나간다. */
const PROBES = Array.from({ length: 24 }, (_, i) => (i + 0.75) / 25);

/** 칼을 곧장 돌리지 않고 넘기는 길. turn만큼 더 돌리고, 길의 crest 지점에서 가장 크게 돌린다. */
interface Route {
  readonly turn: Quaternion;
  readonly crest: number;
}
const STRAIGHT: Route = { turn: new Quaternion(), crest: 0.5 };

/** 길의 k 지점에서 더 돌아가 있는 회전. 두 끝에서는 없다. */
function swerve({ turn, crest }: Route, k: number, out: Quaternion): Quaternion {
  return out.identity().slerp(turn, Math.sin((Math.PI / 2) * (k < crest ? k / crest : (1 - k) / (1 - crest))));
}

/** 가슴이 기체에서 돌아간 정도. */
function chestOf(p: Pose, out: Quaternion): Quaternion {
  const q = new Quaternion();
  return eulerQ(p.hx, p.hy, p.hz, out).multiply(eulerQ(p.wx, p.wy, p.wz, q)).multiply(eulerQ(p.cx, p.cy, p.cz, q));
}

/** 골반에서 가슴까지(기체 기준). */
function spineOf(p: Pose, out: Vector3): Vector3 {
  const hips = eulerQ(p.hx, p.hy, p.hz, new Quaternion());
  const waist = eulerQ(p.wx, p.wy, p.wz, new Quaternion());
  return out.set(0, HERO_BODY.chest, 0).applyQuaternion(waist).setY(out.y + HERO_BODY.waist).applyQuaternion(hips);
}

/** 평면으로 적은 칼을 기체 기준 회전으로. */
function planeQ([swing, tilt, dip]: Stroke, out: Quaternion): Quaternion {
  const q = new Quaternion();
  return out.setFromAxisAngle(X, dip * DEG).multiply(q.setFromAxisAngle(Z, tilt * DEG)).multiply(q.setFromAxisAngle(Y, swing * DEG)).multiply(AHEAD);
}

/** 가슴 앞 공간의 각도로 적은 칼을 그 공간의 회전으로. */
export function bladeQ(az: number, el: number, ro: number, out: Quaternion): Quaternion {
  const [sa, ca, se, ce] = [Math.sin(az * DEG), Math.cos(az * DEG), Math.sin(el * DEG), Math.cos(el * DEG)];
  const dir = new Vector3(sa * ce, se, ca * ce);
  const edge = new Vector3(sa * se, -ce, ca * se).multiplyScalar(Math.cos(ro * DEG)).addScaledVector(new Vector3(ca, 0, -sa), Math.sin(ro * DEG)).normalize();
  return out.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(dir, edge), dir, edge));
}

/** bladeQ를 거꾸로 푼다. */
function anglesOf(q: Quaternion, out: Pose): void {
  const dir = new Vector3(0, 1, 0).applyQuaternion(q), edge = new Vector3(0, 0, 1).applyQuaternion(q);
  const flat = Math.hypot(dir.x, dir.z);
  // 칼이 곧추서면 좌우 각이 정해지지 않는다. 그때는 날이 보는 쪽으로 정한다
  const az = flat > 1e-4 ? Math.atan2(dir.x, dir.z) : 0;
  const el = Math.atan2(dir.y, flat);
  const [sa, ca] = [Math.sin(az), Math.cos(az)];
  const down = new Vector3(sa * Math.sin(el), -Math.cos(el), ca * Math.sin(el)), turn = new Vector3(ca, 0, -sa);
  out.az = az / DEG;
  out.el = el / DEG;
  out.ro = Math.atan2(edge.dot(turn), edge.dot(down)) / DEG;
}

/** 온몸으로 휘두르는 칼 하나. 칼이 지나는 평면과 두 발의 디딤을 몸과 따로 적는다. */
export class Swing extends Clip {
  private readonly strokes: readonly { t: number; blade: Stroke | null; q: Quaternion }[];
  private readonly feet: Clip;
  /** 마지막으로 고른 넘길 길. */
  private known: { key: readonly number[]; route: Route } | null = null;
  private readonly sky: Clip;
  /** 이때까지는 적어 둔 발만 움직인다. 그 뒤로는 평소처럼 걸어서 선 자세로 돌아온다. */
  readonly footed: number;

  constructor(name: string, keys: readonly SwingKey[], { feet, aloft }: Legwork, lead = 0.07) {
    super(name, keys, lead);
    this.feet = new Clip(name, feet, 0);
    this.sky = new Clip(name, aloft, 0);
    this.footed = feet[feet.length - 1]!.t;
    this.strokes = this.frames.map(({ t, pose }, i) => {
      const blade = keys[i]!.blade ?? null;
      const q = new Quaternion();
      if (blade) planeQ(blade, q);
      else chestOf(pose, q).multiply(bladeQ(pose.az, pose.el, pose.ro, new Quaternion()));
      return { t, blade, q };
    });
  }

  override sample(t: number, from: Pose, out: Pose): Pose {
    this.stir(t, from, out);
    const { i, k } = this.seat(t, from);
    const to = this.strokes[i]!, was = this.strokes[i - 1];
    const q = new Quaternion();
    if (to.blade && was?.blade) planeQ([lerp(was.blade[0], to.blade[0], k), lerp(was.blade[1], to.blade[1], k), lerp(was.blade[2], to.blade[2], k)], q);
    else {
      if (was) q.copy(was.q);
      else chestOf(from, q).multiply(bladeQ(from.az, from.el, from.ro, new Quaternion()));
      const route = was || k >= 1 ? STRAIGHT : this.route(from, q);
      q.slerp(to.q, k);
      if (route !== STRAIGHT) q.premultiply(swerve(route, k, new Quaternion()));
    }
    anglesOf(chestOf(out, new Quaternion()).invert().multiply(q), out);
    return this.step(this.feet, t, from, out);
  }

  /** 다리와 칼을 뺀 몸. 골반에서 손으로 갈수록 덜 앞서 간다. */
  private stir(t: number, from: Pose, out: Pose): void {
    const { lead, duration } = this;
    const seats = new Map<number, ReturnType<Swing['seat']>>();
    const at = (share: number): ReturnType<Swing['seat']> => {
      let seat = seats.get(share);
      // 꺼낸 순간부터 앞서 있으면 몸이 한 장 만에 튄다. 앞서는 만큼은 조금씩 벌린다
      if (!seat) seats.set(share, (seat = this.seat(Math.min(t + lead * share * Math.min(t / STIR, 1), duration), from)));
      return seat;
    };
    for (const key of Object.keys(from) as PoseKey[]) {
      if (LEG_KEYS.has(key) || BLADE_KEYS.has(key)) continue;
      const { a, b, k } = at(LEAD.get(key) ?? 0);
      out[key] = lerp(a[key], b[key], k);
    }
  }

  /**
   * 앞의 칼이 끝난 자리에서 곧장 돌리면 칼날이 제 몸이나 땅속을 지나는 수가 있다. 그럴 때 넘길 길이다.
   * 갈 수 있는 길을 미리 짚어 가장 걸리는 것이 적은 길을 고른다. from이 그대로면 언제나 같은 길이다.
   */
  private route(from: Pose, start: Quaternion): Route {
    const key = BODY.map((k) => from[k]).concat(start.toArray());
    if (this.known && key.every((v, i) => v === this.known!.key[i])) return this.known.route;
    const { t: until, ease } = this.frames[0]!, { q: end } = this.strokes[0]!;
    const mid = { ...from }, q = new Quaternion(), chest = new Quaternion(), dir = new Vector3(), at = new Vector3(), was = new Vector3();
    const marks = PROBES.map((s) => {
      this.stir(until * s, from, mid);
      const k = EASE[ease](s);
      const spine = spineOf(mid, new Vector3());
      const inward = chestOf(mid, chest).clone().invert();
      const palm = new Vector3(mid.gx, mid.gy + PALM, mid.gz);
      const high = HERO_BODY.hipHeight + mid.py + spine.y + at.copy(palm).applyQuaternion(chest).y;
      const flesh = [...TORSO, [spine.negate().applyQuaternion(inward), HIPS] as const];
      return { t: until * s, k, palm, high, flesh, inward, way: new Quaternion().slerpQuaternions(start, end, k) };
    });
    // 칼끝이 이미 땅에 박혀 있었으면 거기서부터 친다
    const ground = Math.min(marks[0]!.high + at.copy(Y).applyQuaternion(start).y * BLADE.tip, 0) - PASS.sunk;
    /** 길이 얼마나 걸리나. 몸이나 땅에 가장 가까운 틈과, 그때를 함께 돌려준다. most보다 더 걸리는 길은 끝까지 셈하지 않는다. */
    const weigh = (route: Route, most: number): { cost: number; gap: number; k: number } => {
      let [gap, near, fast, then, cost] = [Infinity, 0, 0, 0, 0];
      was.copy(Y).applyQuaternion(start);
      for (const { t, k, palm, high, flesh, inward, way } of marks) {
        dir.copy(Y).applyQuaternion(way).applyQuaternion(swerve(route, k, q));
        fast = Math.max(fast, was.angleTo(dir) / (t - then));
        [then] = [t, was.copy(dir)];
        let left = Math.min((high + dir.y * BLADE.tip - ground) * PASS.dirt, 0) || Infinity;
        dir.applyQuaternion(inward);
        for (const [spot, girth] of flesh) {
          const along = Math.min(Math.max(at.copy(spot).sub(palm).dot(dir), BLADE.base), BLADE.tip);
          left = Math.min(left, at.copy(palm).addScaledVector(dir, along).distanceTo(spot) - girth);
        }
        if (left < gap) [gap, near] = [left, k];
        cost = Math.max(PASS.skin - gap, 0) * 8 + Math.max(PASS.clear - gap, 0) / 2 + Math.max(fast - PASS.haste, 0) / 25;
        if (cost >= most) break;
      }
      return { cost, gap, k: near };
    };
    const straight = weigh(STRAIGHT, Infinity);
    let [route, least] = [STRAIGHT, straight.cost];
    if (straight.gap < PASS.clear) {
      const worst = Y.clone().applyQuaternion(new Quaternion().slerpQuaternions(start, end, straight.k));
      for (const way of WAYS) {
        const full = new Quaternion().setFromUnitVectors(worst, way);
        for (const share of SHARES) for (const crest of CRESTS) {
          const other = { turn: new Quaternion().slerp(full, share), crest };
          const { cost } = weigh(other, least);
          if (cost < least) [route, least] = [other, cost];
        }
      }
    }
    this.known = { key, route };
    return route;
  }

  /** 떠 있을 때의 다리. */
  hang(t: number, from: Pose, out: Pose): Pose {
    return this.step(this.sky, t, from, out);
  }

  private step(legs: Clip, t: number, from: Pose, out: Pose): Pose {
    const pose = legs.sample(Math.min(t, legs.duration), from, { ...STAND });
    for (const key of LEGS) out[key] = pose[key];
    return out;
  }

  private seat(t: number, from: Pose): { i: number; a: Pose; b: Pose; k: number } {
    const { frames } = this;
    let i = 0;
    while (i < frames.length - 1 && t > frames[i]!.t) i++;
    const b = frames[i]!, a = i > 0 ? frames[i - 1]! : { t: 0, pose: from };
    const span = b.t - a.t;
    return { i, a: a.pose, b: b.pose, k: EASE[b.ease](span > 0 ? Math.min(Math.max((t - a.t) / span, 0), 1) : 1) };
  }
}
