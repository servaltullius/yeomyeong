// 꺾어 놓은 몸에서 어긋난 곳을 되돌린다. 발이 땅에서 끌려 나오면 골반을 당기고, 떠 있는 발이 땅에 묻히면 발을 들고, 왼손이 땅에 닿으면 팔을 들고,
// 무기가 땅에 묻히면 묻힌 쪽을 들고, 무기 자루가 다리를 지나면 비켜 들고, 손이 무기에 닿지 않으면 무기를 손으로 가져온다.
// 규칙의 자세에서 이미 그랬던 것은 건드리지 않는다. 떠 있는 몸이 늘어뜨린 무기만은 규칙의 자세에서 묻혀 있어도 땅 위로 든다.
import { Quaternion, Vector3, type BufferGeometry } from 'three';
import { clamp, DEG, lerp } from '../core/math';
import type { Pose } from './pose';
import { SIDES, SOLE, type BoneName, type Side } from './skeleton';

interface Joint { p: Vector3; q: Quaternion }
/** 손의 한쪽에서 땅에 가장 깊이 묻힌 곳. arm은 손에서 거기까지의 수평 거리다. */
interface End { deep: number; side: number; arm: number }
type Joints = ReadonlyMap<BoneName, Joint>;

/** 무기의 윤곽. 무기 길이 방향의 자리와 거기서의 반지름이고, 이으면 무기가 다 들어간다. 자루의 아래 끝부터 적는다. */
export type Bulk = readonly (readonly [at: number, thick: number])[];

/** 기체 기준으로 본 땅. up은 위쪽이고, 점 p의 높이는 up·p + off다. */
export interface Ground { up: Vector3; off: number }

/** 쥔 무기를 비켜 든 것. turn은 손을 축으로 돌린 회전, shift는 손째로 옮긴 거리(가슴 기준)다. */
export interface Aside { turn: Quaternion; shift: Vector3 }

/** 꺾인 몸 하나. ruled는 규칙의 자세, shown은 그 자세를 꺾은 것이다. */
export interface Bent {
  ruled: Joints;
  shown: Joints;
  /** 쥔 무기의 규칙의 자리와 그리는 자리. */
  held: Readonly<Joint>;
  weapon: Readonly<Joint>;
  /** 두 다리가 다 펴져도 발이 디딜 자리까지 모자라는 만큼. */
  short: Readonly<Record<Side, Vector3>>;
  /** 무기의 윤곽과 왼손이 쥐는 자리. */
  bulk: Bulk;
  offGrip: number;
  ground: Ground;
  /** 땅을 딛지 않은 정도와, 무기를 규칙의 자리에 붙들어 둔 정도. */
  free: number;
  grip: number;
}

/** 이보다 작은 어긋남은 그대로 둔다(m). */
const SLACK = 0.04;
/** 왼손이 내려가도 되는 높이. 손목 아래에 단 포의 끝이 땅에 닿지 않는다. */
const PALM_LOW = 3.4;
/** 한 번에 팔을 드는 가장 큰 각도(도). */
const RAISE = 24;
/** 무기와 떠 있는 발이 땅에서 이만큼은 떠 있다. */
const EARTH = 0.3;
/** 발목에서 뒤꿈치와 발끝까지의 앞뒤 거리. */
const FOOT = [-1.6, 2.6] as const;
/** 자루 한가운데에서 다리뼈까지의 거리. 이보다 가까우면 장갑을 뚫는다. */
const CLEAR = 1.05;
/** 자루에서 손에 가려지는 곳. 이 아래만 다리와 견준다. */
const FIST = -0.8;
/** 자루를 비킬 때 땅과 나란히 도는 것에 견주어 기울이는 것을 허락하는 정도와, 돌리는 것을 손째로 옮기는 것과 견주는 길이(m). 길수록 덜 돌린다. */
const TILT = 0.1;
const REACH = 8;
/** 규칙의 자세에서 이만큼 땅에 묻혀 있으면 박아 둔 것으로 본다(m). */
const STUCK = 1;
/** 손이 규칙의 자세에서보다 손잡이에서 이만큼은 더 떨어져도 된다. */
const LOOSE = 0.1;
/** 무기의 윤곽을 재는 간격. */
const SLICE = 1;

const outlines = new WeakMap<BufferGeometry, Bulk>();

/** 무기 모양을 길이 방향으로 잘라 토막마다 가장 굵은 곳을 잰다. 한 모양은 한 번만 잰다. */
export function outline(geometry: BufferGeometry): Bulk {
  const known = outlines.get(geometry);
  if (known) return known;
  const { position } = geometry.attributes, { index } = geometry;
  geometry.computeBoundingBox();
  const { min: { y: from }, max: { y: to } } = geometry.boundingBox!;
  const count = Math.max(Math.ceil((to - from) / SLICE), 1), step = (to - from) / count;
  const thick = new Array<number>(count).fill(0);
  const total = index ? index.count : position!.count;
  const corner = (i: number): number => (index ? index.getX(i) : i);
  for (let i = 0; i < total; i += 3) for (let k = 0; k < 3; k++) {
    const a = corner(i + k), b = corner(i + ((k + 1) % 3));
    const [ax, ay, az, bx, by, bz] = [position!.getX(a), position!.getY(a), position!.getZ(a), position!.getX(b), position!.getY(b), position!.getZ(b)];
    // 긴 모서리는 지나가는 토막마다 두 경계에서 잰다
    const [low, high] = [Math.min(ay, by), Math.max(ay, by)];
    const last = Math.min(Math.floor((high - from) / step), count - 1);
    for (let n = Math.min(Math.floor((low - from) / step), count - 1); n <= last; n++) {
      for (const y of [Math.max(low, from + n * step), Math.min(high, from + (n + 1) * step)]) {
        const t = by === ay ? 0 : (y - ay) / (by - ay);
        thick[n] = Math.max(thick[n]!, Math.hypot(lerp(ax, bx, t), lerp(az, bz, t)));
      }
      if (by === ay) thick[n] = Math.max(thick[n]!, Math.hypot(bx, bz));
    }
  }
  const bulk = Array.from({ length: count + 1 }, (_, n) => [from + n * step, Math.max(thick[n - 1] ?? 0, thick[n] ?? 0)] as const);
  outlines.set(geometry, bulk);
  return bulk;
}

/** 떠 있는 몸이 늘어뜨린 무기가 규칙의 자세에서 이미 땅에 묻혀 있나. */
export function sunk({ held, bulk, ground, free, grip }: Pick<Bent, 'held' | 'bulk' | 'ground' | 'free' | 'grip'>): boolean {
  if (free <= 0 || grip >= 1) return false;
  const low = lowest(held, ground);
  return bulk.some(([at, thick]) => low(at, thick) < -SLACK);
}

/** 어긋난 만큼 pose와 aside를 고친다. 고친 것이 있으면 다시 풀어야 한다. */
export function settle(bent: Bent, pose: Pose, aside: Aside): boolean {
  return [plant(bent, pose), hover(bent, pose), lift(bent, pose), raise(bent, aside), part(bent, aside), clasp(bent, pose, aside)].some(Boolean);
}

/** 다리가 다 펴져 발이 디딜 자리에 닿지 못한 만큼 골반을 그쪽으로 당긴다. */
function plant({ short, free }: Bent, pose: Pose): boolean {
  if (free >= 1) return false;
  const pull = new Vector3();
  for (const s of SIDES) if (short[s].length() > SLACK) pull.add(short[s]);
  if (pull.lengthSq() === 0) return false;
  pull.multiplyScalar(1 - free);
  pose.px += pull.x;
  pose.py += pull.y;
  pose.pz += pull.z;
  return true;
}

/** 떠 있는 몸이 내려앉아 발이 땅에 묻히면 그 발을 든다. */
function hover({ ruled, shown, ground, free }: Bent, pose: Pose): boolean {
  if (free <= 0) return false;
  let moved = false;
  for (const side of SIDES) {
    const low = (joints: Joints): number => {
      const { p, q } = joints.get(`foot${side}`)!;
      return Math.min(...FOOT.map((z) => height(ground, new Vector3(0, -SOLE, z).applyQuaternion(q).add(p))));
    };
    const deep = Math.min(EARTH, low(ruled)) - low(shown);
    if (deep <= SLACK) continue;
    pose[side === 'L' ? 'ly' : 'ry'] += deep * free;
    moved = true;
  }
  return moved;
}

/** 몸이 주저앉아 왼손이 땅에 닿으려 하면 어깨에서 팔을 든다. */
function lift({ ruled, shown, free }: Bent, pose: Pose): boolean {
  if (free > 0.5 || pose.two > 0.5) return false;
  const hand = shown.get('handL')!.p, shoulder = shown.get('armL')!.p;
  const low = Math.min(PALM_LOW, ruled.get('handL')!.p.y);
  if (hand.y > low - SLACK) return false;
  // 앞으로 드는 것과 옆으로 벌리는 것 가운데 손을 더 높이는 쪽으로 더 든다. 몸이 숙었으면 뒤로, 누웠으면 옆으로 간다
  const reach = hand.clone().sub(shoulder), { q } = shown.get('chest')!;
  const ahead = -new Vector3(1, 0, 0).applyQuaternion(q).cross(reach).y;
  const out = new Vector3(0, Math.sin(pose.af * DEG), Math.cos(pose.af * DEG)).applyQuaternion(q).cross(reach).y;
  const step = (low - hand.y) / Math.max(ahead * ahead + out * out, 1) / DEG;
  pose.af += clamp(ahead * step, -RAISE, RAISE);
  pose.ao += clamp(out * step, -RAISE, RAISE);
  return true;
}

/** 몸을 따라 처진 무기가 땅에 묻히면 손을 축으로 그쪽을 든다. 그러면 반대쪽이 묻힐 만큼 손이 낮으면 손째로 든다. */
function raise({ shown, held, weapon, bulk, ground, free, grip }: Bent, aside: Aside): boolean {
  if (grip >= 1) return false;
  const axis = new Vector3(0, 1, 0).applyQuaternion(weapon.q).cross(ground.up);
  const level = Math.max(axis.length(), 0.1);
  const [was, now] = [lowest(held, ground), lowest(weapon, ground)];
  // 손의 양쪽에서 가장 깊이 묻힌 곳. 아직 떠 있으면 deep이 음수다
  const [head, haft] = [1, -1].map((side) => {
    const end = { deep: -Infinity, side, arm: 1 };
    let stuck = 0;
    for (const [at, thick] of bulk) {
      if (at * side <= 0) continue;
      const ruled = was(at, thick), deep = clamp(ruled, 0, EARTH) - now(at, thick);
      stuck = Math.max(stuck, -ruled);
      if (deep > end.deep) Object.assign(end, { deep, arm: Math.abs(at) * level });
    }
    // 딛고 선 몸이 일부러 땅에 박아 둔 쪽은 꺼내지 않는다
    if (end.deep > 0) end.deep *= 1 - Math.min(stuck / STUCK, 1) * (1 - free);
    return end;
  }) as [End, End];
  const [low, far] = head.deep > haft.deep ? [head, haft] : [haft, head];
  if (low.deep <= SLACK) return false;
  const rise = Math.max((low.deep * far.arm + far.deep * low.arm) / (low.arm + far.arm), 0);
  carry(shown, aside, ground.up.clone().multiplyScalar(rise * (1 - grip)));
  // 곧게 아래를 가리키면 어느 쪽으로 들어도 같다
  if (axis.length() > 0.01) axis.normalize().multiplyScalar(low.side);
  else axis.set(1, 0, 0);
  aside.turn.premultiply(new Quaternion().setFromAxisAngle(axis, Math.min((low.deep - rise) / low.arm, 0.6) * (1 - grip)));
  return true;
}

/** 자루의 아래 토막이 다리를 지나면 가까운 쪽으로 비켜 든다. 손 가까이에서 걸린 것을 돌려서 비키면 무기 끝이 몇 미터씩 휘둘리므로, 손째로 옮기는 것과 돌리는 것을 나눠 쓴다. */
function part({ ruled, shown, held, weapon, bulk, ground: { up }, grip }: Bent, aside: Aside): boolean {
  if (grip >= 1) return false;
  const butt = bulk[0]![0];
  let worst = SLACK;
  const axis = new Vector3(), shift = new Vector3();
  let turn = 0;
  for (const s of SIDES) for (const [from, to] of [[`thigh${s}`, `shin${s}`], [`shin${s}`, `foot${s}`]] as const) {
    const was = apart(held, butt, ruled.get(from)!.p, ruled.get(to)!.p).away.length();
    const { at, away } = apart(weapon, butt, shown.get(from)!.p, shown.get(to)!.p);
    const short = Math.min(CLEAR, was) - away.length();
    if (short <= worst) continue;
    worst = short;
    const arm = at.clone().sub(weapon.p);
    // 자루의 그 점을 away 쪽으로 short만큼 옮긴다. 기울이면 무기가 다시 땅에 묻히므로 되도록 땅과 나란히 돌린다
    const lever = arm.cross(away.normalize()), level = up.dot(lever);
    axis.copy(lever).multiplyScalar(TILT).addScaledVector(up, level * (1 - TILT));
    const swing = axis.dot(lever) / (REACH * REACH);
    shift.copy(away).multiplyScalar(short / (1 + swing));
    turn = (axis.length() / (REACH * REACH)) * (short / (1 + swing));
    axis.normalize();
  }
  if (worst === SLACK) return false;
  carry(shown, aside, shift.multiplyScalar(1 - grip));
  aside.turn.premultiply(new Quaternion().setFromAxisAngle(axis, turn * (1 - grip)));
  return true;
}

/** 팔이 다 펴져 손이 손잡이에 닿지 못하면 무기를 손으로 가져온다. */
function clasp({ ruled, shown, held, weapon, offGrip, grip }: Bent, pose: Pose, aside: Aside): boolean {
  if (grip >= 1) return false;
  const pull = new Vector3();
  for (const [hand, at] of [['handR', 0], ['handL', offGrip]] as const) {
    if (hand === 'handL' && pose.two < 0.95) continue;
    const gap = (joints: Joints, { p, q }: Readonly<Joint>): Vector3 => joints.get(hand)!.p.clone().sub(new Vector3(0, at, 0).applyQuaternion(q).add(p));
    const now = gap(shown, weapon), over = now.length() - gap(ruled, held).length() - LOOSE;
    if (over > SLACK) pull.addScaledVector(now, over / now.length());
  }
  if (pull.lengthSq() === 0) return false;
  carry(shown, aside, pull.multiplyScalar(1 - grip));
  return true;
}

/** 쥔 무기를 by만큼 옮긴다. */
function carry(shown: Joints, aside: Aside, by: Vector3): void {
  aside.shift.add(by.applyQuaternion(shown.get('chest')!.q.clone().invert()));
}

const height = ({ up, off }: Ground, p: Vector3): number => up.dot(p) + off;

/** 무기 길이 방향의 자리 at에서 반지름이 thick인 곳의 가장 낮은 높이. 무기가 누울수록 굵기만큼 더 내려온다. */
function lowest({ p, q }: Readonly<Joint>, ground: Ground): (at: number, thick: number) => number {
  const climb = new Vector3(0, 1, 0).applyQuaternion(q).dot(ground.up), flat = Math.sqrt(Math.max(1 - climb * climb, 0)), hand = height(ground, p);
  return (at, thick) => hand + climb * at - flat * thick;
}

/** 자루 아래 토막과 뼈가 가장 가까운 곳. at은 자루의 점, away는 뼈에서 그 점으로 가는 길이다. */
function apart({ p, q }: Readonly<Joint>, butt: number, from: Vector3, to: Vector3): { at: Vector3; away: Vector3 } {
  const along = (y: number): Vector3 => new Vector3(0, y, 0).applyQuaternion(q).add(p);
  const top = along(FIST), haft = along(butt).sub(top), bone = to.clone().sub(from), gap = top.clone().sub(from);
  const [hh, bb, hb, hg, bg] = [haft.lengthSq(), bone.lengthSq(), haft.dot(bone), haft.dot(gap), bone.dot(gap)];
  const flat = hh * bb - hb * hb;
  let h = flat > 1e-6 ? clamp((hb * bg - hg * bb) / flat, 0, 1) : 0;
  const b = clamp((hb * h + bg) / bb, 0, 1);
  h = clamp((hb * b - hg) / hh, 0, 1);
  const at = top.addScaledVector(haft, h);
  return { at, away: at.clone().sub(from).addScaledVector(bone, -b) };
}
