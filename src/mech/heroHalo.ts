import { facets, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { vent } from './plates';
import { bolts, link, pivot, ram, slew } from './works';

/** 후광이 서는 자리(가슴 기준)와, 선 자세에서 날개뼈가 가 있는 자리와 각도. */
const HALO = { at: [0, 3.9, -2.75] as Vec3, lean: [-4, 0, 0] as Vec3, radius: 3.7, bone: [0.95, 2.5, -1.9] as Vec3, turn: [-34, 0, -38] as Vec3, vents: [66, 104] as const };

/** 후광에 달린 증기 구멍. 불꽃을 다는 곳과 모델이 함께 읽는다(왼쪽 날개뼈 기준). */
export const HALO_JETS: readonly { at: Vec3; rot: Vec3 }[] = HALO.vents.map((deg) => {
  const rest = new Frame(new Sink(), HALO.bone, HALO.turn);
  const ring = new Frame(new Sink(), HALO.at, HALO.lean);
  return { at: rest.back(ring.at([Math.sin(deg * DEG) * HALO.radius, Math.cos(deg * DEG) * HALO.radius, -0.6])), rot: rest.undo([78, 0, 0]) };
});

/** 고리가 시작하고 부러진 자리. 위에서 시계 방향으로 잰 도. */
const SPAN = [3, 150] as const;
/** 톱니가 남아 있는 구간. 그 사이는 닳거나 부러져 비었다. */
const TEETH: readonly (readonly [number, number])[] = [[24, 5], [58, 4], [92, 6], [128, 3]];
/** 바깥 위쪽에 선 칼날. [각도, 길이, 눕는 각도] */
const RAYS: readonly (readonly [number, number, number])[] = [[7, 2.5, 3], [19, 1.35, 8], [37, 1.9, 12], [52, 1.05, 16], [77, 1.45, 24]];

/** 등 뒤에 선 부서진 후광의 반쪽. 선 자세에서 두 쪽이 머리를 두르는 고리가 되고, 분사할 때는 좌우로 벌어진다. */
export function wing(): Sink {
  const s = new Sink();
  // 뼈 좌표로 옮기기 전, 가슴 기준으로 고리를 그린다. 선 자세에서 날개뼈는 HALO.turn만큼 돌아 있다
  const rest = new Frame(new Sink(), HALO.bone, HALO.turn);
  const f = new Frame(s, rest.back(HALO.at), rest.undo(HALO.lean));
  const on = (deg: number, r: number, z = 0): Vec3 => [Math.sin(deg * DEG) * r, Math.cos(deg * DEG) * r, z];
  const R = HALO.radius;
  /** 아래로 갈수록 굵어지는 몫. */
  const heft = (deg: number): number => 0.55 + 0.45 * Math.min(Math.max((deg - 10) / 110, 0), 1);
  /** 고리를 따라 단면을 놓는다. 단면의 x는 고리의 안쪽이다. */
  const hoop = (from: number, to: number, step: number, r: number, ring: (k: number) => Knot[]) => {
    const n = Math.max(2, Math.ceil((to - from) / step));
    return Array.from({ length: n + 1 }, (_, i) => {
      const deg = from + ((to - from) * i) / n;
      return { at: on(deg, r), rot: [0, 0, -(90 + deg)] as Vec3, ring: ring(heft(deg)) };
    });
  };
  // 바깥 테. 밖으로 능선이 서고 옆면은 민 판이다. 끝은 이가 빠진 채 부러졌다
  f.shell({
    closed: true, paint: BR.brass, bevel: 0.05, bend: 9, caps: [BR.bronze, BR.dark],
    stations: hoop(SPAN[0], SPAN[1], 14, R, (k) => [[0.16 * k, 0.3 * k, 0.04], [-0.3 * k, 0.32 * k, 0.05], [-0.46 * k, 0, 0.05], [-0.3 * k, -0.32 * k, 0.05], [0.16 * k, -0.3 * k, 0.04]]),
  });
  // 가운데의 어두운 홈. 바닥에서 심장의 힘이 한 줄로 돈다
  f.shell({ closed: true, plain: true, paint: BR.dark, bevel: 0.02, bend: 11, stations: hoop(SPAN[0] + 1, SPAN[1] - 5, 16, R - 0.3, (k) => facets([[0.22 * k, 0.17 * k], [-0.2, 0.17 * k], [-0.2, -0.17 * k], [0.22 * k, -0.17 * k]], 0.02)) });
  for (const [from, to] of [[8, 34], [40, 60], [73, 97], [111, 138]] as const) f.shell({ closed: true, plain: true, paint: BR.vein, bevel: 0.008, bend: 11, stations: hoop(from, to, 16, R - 0.33, (k) => facets([[0.03, 0.17 * k + 0.025], [-0.03, 0.17 * k + 0.025], [-0.03, -0.17 * k - 0.025], [0.03, -0.17 * k - 0.025]], 0.008)) });
  // 안쪽의 가는 눈금 고리
  const inner = R - 0.66;
  f.shell({ closed: true, plain: true, paint: BR.gold, bevel: 0.018, bend: 10, stations: hoop(SPAN[0], SPAN[1] - 12, 16, inner, () => facets([[0.07, 0.11], [-0.05, 0.13], [-0.05, -0.13], [0.07, -0.11]], 0.018)) });
  for (let deg = 6; deg < SPAN[1] - 13; deg += 4) {
    const long = Math.round((deg - 6) / 4) % 5 === 0;
    f.box([0.045, long ? 0.26 : 0.13, 0.2], on(deg, inner - (long ? 0.16 : 0.1)), BR.gold, { rot: [0, 0, -deg], bevel: 0 });
  }
  // 두 고리를 잇는 살
  for (const deg of [12, 38, 66, 104, 132]) f.box([0.16, 0.42, 0.3], on(deg, R - 0.48), BR.bronze, { rot: [0, 0, -deg], top: [1.5, 1.1], bevel: 0.03 });
  // 이음매를 문 띠. 부러진 끝에는 거멀못이 남았다
  for (const deg of [31, 85, 121, 144]) {
    const k = heft(deg);
    f.shell({ closed: true, plain: true, paint: BR.bronze, bevel: 0.03, bend: 30, stations: hoop(deg - 2.4, deg + 2.4, 3, R, () => facets([[0.2 * k, 0.35 * k], [-0.34 * k, 0.37 * k], [-0.52 * k, 0], [-0.34 * k, -0.37 * k], [0.2 * k, -0.35 * k]], 0.03)) });
    for (const z of [1, -1]) f.sub(on(deg, R + 0.02, z * 0.37 * k), [z * 90, 0, 0]).lathe([0, 0, 0], [[0.075, -0.03], [0.075, 0.05], [0.05, 0.08], [0, 0.08]], BR.trim, { seg: 8 });
  }
  // 남은 톱니
  for (const [from, n] of TEETH) for (let i = 0; i < n; i++) {
    const deg = from + i * 5.4, k = heft(deg);
    const w = 0.2 * k + 0.03;
    f.sub(on(deg, R + 0.34 * k), [0, 0, -deg]).extrude([[-w * 1.25, 0], [w * 1.25, 0], [w * 1.1, 0.12 * k], [w * 0.62, 0.52 * k], [-w * 0.62, 0.52 * k], [-w * 1.1, 0.12 * k]], 0.34 * k, [0, 0, 0], BR.bronze, { bevel: 0.03, edgePaint: BR.trim });
  }
  // 바깥 위쪽의 칼날. 부서진 해의 빛살이다
  for (const [deg, long, lean] of RAYS) {
    const g = f.sub(on(deg, R + 0.12), [0, 0, -deg - lean]);
    const w = 0.13 + long * 0.045;
    const ring = (k: number, d: number): Knot[] => [[0, d, 0.012], [w * k, 0, 0.012], [0, -d, 0.012], [-w * k, 0, 0.012]];
    g.shell({ closed: true, plain: true, paint: BR.brass, bevel: 0.02, bend: 40, stations: [{ y: 0, ring: ring(0.8, 0.1) }, { at: [-long * 0.02, long * 0.3, 0], ring: ring(1, 0.09) }, { at: [long * 0.03, long * 0.72, 0], ring: ring(0.6, 0.055) }, { at: [long * 0.13, long, 0], ring: ring(0.06, 0.01) }] });
    f.sub(on(deg, R + 0.2), [0, 0, -deg - lean]).shell({ closed: true, plain: true, paint: BR.gold, bevel: 0.025, stations: [{ y: 0, ring: facets([[0.24, 0.17], [-0.24, 0.17], [-0.24, -0.17], [0.24, -0.17]], 0.03) }, { y: 0.26, ring: facets([[0.17, 0.12], [-0.17, 0.12], [-0.17, -0.12], [0.17, -0.12]], 0.03) }] });
  }
  // 증기 구멍과 그것을 문 굴레. 굴레의 입은 구멍 뒤에서 막혀 있다
  for (const deg of HALO.vents) {
    const g = f.sub(on(deg, R, 0), [-90, 0, 0]);
    g.lathe([0, 0, 0], [[0.3, -0.42], [0.42, -0.4], [0.46, -0.3], [0.46, 0.34], [0.52, 0.38], [0.52, 0.5], [0.4, 0.56], [0, 0.5]], BR.bronze, { seg: 24, paints: { 3: BR.trim, 4: BR.trim, 6: BR.dark } });
    g.lathe([0, -0.4, 0], [[0, -0.06], [0.2, -0.06], [0.3, 0]], BR.iron, { seg: 20 });
    bolts(g, [0, 0.5, 0], 0.46, 6, 0.035);
  }
  for (const j of HALO_JETS) vent(new Frame(s, [0, 0, 0]), j.at, j.rot, 0.36, 0.56);

  // 등에서 고리로 뻗는 크랭크 팔. 팔꿈치에서 꺾이고 유압 통이 그것을 편다
  const b = new Frame(s, [0, 0, 0]);
  for (const [deg, out, wide] of [[50, 0.62, 0.34], [118, 0.5, 0.42]] as const) {
    const root: Vec3 = [0.3, deg < 90 ? 0.34 : -0.3, -0.1];
    const end = f.at(on(deg, R - 0.62, -0.12));
    const mid = f.at(on(deg + (deg < 90 ? 14 : -12), R * out, -0.62));
    link(b, root, mid, wide, wide * 1.15, wide * 0.72, wide * 0.8, BR.bronze);
    link(b, mid, end, wide * 0.72, wide * 0.8, wide * 0.5, wide * 0.6, BR.iron);
    pivot(b.sub(mid, rest.undo([0, 90, 0])), [0, 0, 0], wide * 0.52, wide * 1.7, undefined, { studs: 0 });
    b.toward(end, mid).lathe([0, 0, 0], [[0.12, -0.16], [0.26, -0.12], [0.28, 0.08], [0.18, 0.2]], BR.trim, { seg: 14 });
    const lift = (p: Vec3, q: Vec3, t: number, dz: number): Vec3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + dz];
    ram(b, lift(root, mid, 0.18, -0.3), lift(mid, end, 0.55, -0.2), 0.09);
  }
  // 날개뼈의 굴대
  const hub = b.sub([0.16, 0.05, 0], [0, 0, -90]);
  slew(hub, [0, 0, 0], 0.62, 0.34, undefined, { rollers: 0, studs: 8 });
  hub.lathe([0, 0, 0], [[0, -0.42], [0.42, -0.42], [0.46, -0.36], [0.46, 0.36], [0.36, 0.44], [0.2, 0.44], [0.16, 0.38], [0, 0.38]], BR.iron, { seg: 26, paints: { 4: BR.trim, 5: BR.trim } });
  return s;
}
