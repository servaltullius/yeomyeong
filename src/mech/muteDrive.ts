// 묵언 계열의 추진기 「그을린 분사통」과 화로 「붉은 가마」. 남의 등에서 뜯은 화로와 갈비를 여명의 몸에 붙들어 맸다.
// 그을린 청동은 묵언의 것이고, 번쩍이는 황동 고리는 새로 끼운 이음이다.
import { arc, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { crack, lump, sinew } from './foeHeart';
import { bone, bulge, carve, chain, collar, flue, forge, gearShard, girdle, hoop, rivet, torn } from './foeKit';
import { MU, SPOIL, SPOIL_KIT } from './foePaint';
import { CORE } from './hero';
import { bolts, hose, ram } from './works';

// ---- 추진기 ----

/** 불꽃이 나가는 자리와 기울기. 계열이 달라도 같다. */
const NOZZLE: { at: Vec3; rot: Vec3 } = { at: [0.72, -1.24, -0.98], rot: [26, 0, 0] };

/** 쇠널로 엮은 분사통. 불꽃이 나가는 자리가 원점이고 입이 -y를 본다. 입술의 널 몇이 떨어져 나갔다. */
function pot(f: Frame): void {
  const j = f.sub(NOZZLE.at, NOZZLE.rot);
  flue(j, [[-0.86, 0.94], [-0.4, 0.78], [0.2, 0.66], [0.74, 0.66], [1.06, 0.48]], SPOIL.hull, { n: 10, bend: 11, thick: 0.16, lo: torn(0, [0, 0], [0.13, 0], [0.14, 0.1], [0.29, 0.12], [0.3, 0.01], [0.5, 0], [0.51, 0.06], [0.68, 0.08], [0.7, 0.18], [0.8, 0.15], [0.81, 0], [1, 0]) });
  hoop(j, 0.02, 0.66, 0.2, SPOIL.rim);
  hoop(j, 0.72, 0.64, 0.2, SPOIL.under);
  // 목구멍. 안으로 들수록 달아올랐고, 한가운데 마개가 불길을 벽으로 민다. 입에서 들여다보는 면이라 안에서 밖으로 적는다
  j.lathe([0, 0, 0], [[0, -0.02], [0.5, -0.04], [0.52, -0.2], [0.7, -0.34]], MU.fire, { seg: 18, paints: { 2: MU.hot } });
  j.lathe([0, 0, 0], [[0, -0.56], [0.14, -0.5], [0.3, -0.24], [0.26, -0.08], [0.16, 0.04]], SPOIL.iron, { seg: 14, paints: { 1: SPOIL.rim } });
  for (const a of [40, 130, 220, 310]) j.sub([0, 0, 0], [0, a, 0]).box([0.12, 0.2, 0.46], [0, -0.3, 0.42], SPOIL.iron, { bevel: 0.02 });
}

/** 등에 진 화덕. 배가 터진 종 모양 화로를 깨진 톱니바퀴가 어깨에서 붙들고, 양옆으로 분사통이 매달렸다. */
const hearth = (): Sink => {
  const s = carve((f) => {
    bone(f, [[0, 0, -0.08], [0, 0, -0.5], [0, 0, -1.0]], [[1.9, 1.8], [1.5, 1.4], [1.3, 1.2]], SPOIL.frame, [0, 1, 0], { pow: 3.4 });
    collar(f, [0, 0.02, -0.34], 0.94, [90, 0, 0]);
    // 화로. 뒤가 터져 창살로 막았다
    const g = f.sub([0, 0, -1.52], [0, 180, 0]);
    g.lathe([0, 0, 0], [[0.56, -0.7], [0.66, -0.56], [0.66, 0.5], [0.5, 0.66]], MU.fire, { seg: 20 });
    const drum = flue(g, [[-1.06, 0.52], [-0.66, 0.92], [0.42, 0.9]], SPOIL.hull, { n: 11, bend: 11, thick: 0.15, marks: [{ s: [0.41, 0.59], t: [0.38, 0.82], depth: 'open', corner: 0.06, paint: SPOIL.rim }] });
    flue(g, [[0.42, 0.84], [0.96, 0.56], [1.34, 0.54]], SPOIL.under, { n: 11, thick: 0.14, hi: torn(1, [0, 0.04], [0.16, 0], [0.18, 0.16], [0.36, 0.2], [0.38, 0.02], [0.62, 0.06], [0.64, 0.26], [0.8, 0.2], [0.82, 0], [1, 0.04]) });
    for (const [a, tilt] of [[-24, 0], [-2, -6], [20, 0]] as const) g.box([0.13, 0.98, 0.15], [Math.sin(a * DEG) * 0.86, -0.1, Math.cos(a * DEG) * 0.86], SPOIL.iron, { rot: [0, a, tilt], bevel: 0.03 });
    hoop(g, -0.64, 0.92, 0.22, SPOIL.iron);
    hoop(g, 0.44, 0.9, 0.24, SPOIL.rim);
    rivet(g, drum, [[0.66, 0.36], [0.66, 0.44], [0.66, 0.52]], 0.075, SPOIL.rim);
    g.lathe([0, 0, 0], [[0.4, 1.1], [0, 1.12]], MU.hot, { seg: 14 });
    // 재받이. 두 통 사이로 재를 흘린다
    g.lathe([0, 0, 0], [[0, -1.42], [0.24, -1.4], [0.34, -1.22], [0.34, -1.06], [0.5, -1.0]], SPOIL.under, { seg: 14, paints: { 0: MU.hot, 2: SPOIL.rim } });
    // 화로를 어깨에서 붙드는 톱니바퀴 토막
    gearShard(f, [0, -0.12, -1.06], [0, 0, 0], { R: 1.66, r: 1.02, thick: 0.4, count: 15, from: -112, to: 98, tall: 0.3, lost: [2, 7], paint: SPOIL.under, edge: SPOIL.rim });
    for (const side of [1, -1]) {
      // 화로의 김을 분사통으로 내리는 굵은 목
      bone(f, [[side * 0.34, 0.36, -1.1], [side * 0.72, 0.28, -0.98], [side * 0.74, -0.1, -0.62]], [[0.56, 0.6], [0.66, 0.66], [0.78, 0.78]], SPOIL.frame, [0, 0, -1], { pow: 2.4 });
      ram(f, [side * 0.5, 0.5, -1.86], [side * 0.74, -0.72, -1.5], 0.13, SPOIL_KIT);
      hose(f, [[side * 0.5, -0.86, -1.9], [side * 0.86, -0.5, -2.06], [side * 1.02, 0.1, -1.7], [side * 0.8, 0.5, -1.36]], 0.12, SPOIL_KIT, { steps: 16 });
      // 덮개의 굴대를 받치는 귀
      bone(f, [[side * 0.8, -0.3, -0.5], [side * 1.3, -0.46, -0.58]], [[0.44, 0.44], [0.46, 0.5]], SPOIL.iron, [0, 1, 0], { pow: 3 });
    }
  });
  const left = carve(pot);
  return s.append(left).append(carve(pot).mirrored());
};

/** 선 자세에서 꼬리뼈가 가 있는 자리와 각도(등짐 기준). 덮개는 등짐의 좌표로 그려 이 자리에 맞춰 옮긴다. */
const REST = new Frame(new Sink(), [0.85, -0.5, -0.6], [24, 0, 22]);

/** 분사통을 바깥에서 감싼 불막이. 굴대에 걸려 있다가 불을 뿜을 때 벌어진다. */
const shroud = (): Sink => carve((f) => {
  const p = f.sub(REST.back([0, 0, 0]), REST.undo([0, 0, 0]));
  p.lathe([0.85, -0.5, -0.6], [[0, 0], [0.18, 0], [0.18, 0.98], [0.26, 1.02], [0.26, 1.16], [0.16, 1.22], [0, 1.22]], SPOIL.iron, { rot: [0, 0, -90], seg: 14, paints: { 3: BR.brass, 4: BR.trim } });
  const q = p.sub(NOZZLE.at, NOZZLE.rot);
  // 굴대에서 판으로 내려온 팔
  forge(q, [[1.02, 0.9, 0.06], [1.12, 0.3, 0.02], [1.2, -0.44, 0]], [[0.4, 0.26], [0.44, 0.3], [0.32, 0.24]], SPOIL.iron, [1, 0, 0]);
  const fold = (from: number, to: number, r: number): Knot[] => arc(from, to, r, r, { n: 7 });
  q.shell({ thick: 0.12, paint: SPOIL.under, back: MU.pit, bevel: 0.035, bend: 11, plain: true, stations: [{ y: -0.72, ring: fold(28, 152, 1.02) }, { y: 0.36, ring: fold(34, 146, 0.94) }] });
  const plate = q.shell({
    thick: 0.17, paint: SPOIL.hull, back: MU.pit, bevel: 0.05, bend: 10, plain: true,
    stations: [{ y: -1.62, ring: fold(24, 158, 1.52) }, { y: -1.0, ring: fold(22, 160, 1.2) }, { y: -0.3, ring: fold(26, 156, 1.08) }],
    lo: torn(0, [0, 0.3], [0.12, 0.2], [0.2, 0.28], [0.34, 0.04], [0.46, 0.1], [0.56, 0], [0.7, 0.06], [0.8, 0.26], [0.9, 0.18], [1, 0.36]),
  });
  rivet(f, plate, [[0.44, 0.8], [0.5, 0.8], [0.56, 0.8]], 0.075, SPOIL.rim);
});

/** 그을린 분사통. */
export const muteJets = (): { pack: Sink; tailL: Sink } => ({ pack: hearth(), tailL: shroud() });

// ---- 화로 ----

/** 붉은 가마. 여명의 보석이 있던 자리에 깨진 톱니바퀴를 박고, 묵언의 갈비가 식어 가는 심장 조각을 움켜쥐었다. */
export const muteCore = (): { core: Sink } => ({
  core: carve((s) => {
    const f = s.sub(CORE.at, CORE.lean);
    f.lathe([0, 0, 0], [[1.16, -0.24], [1.2, -0.08], [1.04, 0.0], [0.86, -0.02], [0, -0.06]], SPOIL.frame, { rot: [90, 0, 0], seg: 28 });
    collar(f, [0, 0, 0.02], 1.18, [-90, 0, 0]);
    gearShard(f, [0, 0, 0.16], [0, 0, 0], { R: 1.42, r: 0.86, thick: 0.3, count: 16, from: -164, to: 118, tall: 0.24, lost: [3, 9], paint: SPOIL.hull, edge: SPOIL.rim });
    // 심장 조각. 두 덩이가 붙은 채 식어 가고, 갈라진 틈으로만 속불이 비친다
    const main = lump(f.sub([0.1, -0.02, 0.2], [0, 0, 16]), [[-0.84, 0.12, 0.1, 0, 0], [-0.66, 0.44, 0.34, 0, 0], [-0.2, 0.72, 0.52, 0, 0], [0.28, 0.7, 0.52, 0, 0], [0.64, 0.4, 0.34, 0, 0], [0.76, 0.12, 0.1, 0, 0]], MU.flesh, 14);
    lump(f.sub([-0.42, 0.04, 0.22], [0, 0, -14]), [[-0.72, 0.1, 0.1, 0, 0], [-0.54, 0.32, 0.3, 0, 0], [-0.08, 0.46, 0.44, 0, 0], [0.3, 0.4, 0.4, 0, 0], [0.56, 0.12, 0.12, 0, 0]], MU.clot);
    sinew(s, main, [[0.56, 0.86], [0.62, 0.6], [0.66, 0.34]], 0.34, 0.24, MU.flesh);
    sinew(s, main, [[0.4, 0.4], [0.46, 0.24], [0.54, 0.12]], 0.3, 0.2, MU.clot);
    crack(f, main, [[0.44, 0.88], [0.5, 0.66], [0.55, 0.46], [0.6, 0.18]], 0.085);
    crack(f, main, [[0.5, 0.66], [0.44, 0.54], [0.42, 0.42]], 0.055);
    crack(f, main, [[0.66, 0.84], [0.7, 0.6], [0.72, 0.34]], 0.07);
    crack(f, main, [[0.55, 0.46], [0.5, 0.34], [0.49, 0.24]], 0.05);
    // 갈비 다섯. 둘레의 갈래에서 나와 앞으로 굽고 끝이 뾰족하다. 하나는 부러졌다
    for (const [a, long] of [[62, 1], [104, 1], [-58, 1], [-98, 0.5], [-136, 1]] as const) {
      const [x, y] = [Math.sin(a * DEG), Math.cos(a * DEG)];
      const at = (r: number, z: number): Vec3 => [x * r, y * r - (1 - r) * 0.1, z];
      const path = [at(1.16, 0.22), at(1.12, 0.6), at(0.78, 0.86), at(0.34, 0.84)];
      forge(f, long < 1 ? [path[0]!, path[1]!, at(0.96, 0.78)] : path, long < 1 ? [[0.36, 0.3], [0.32, 0.26], [0.24, 0.2]] : [[0.36, 0.3], [0.32, 0.28], [0.24, 0.22], [0.06, 0.06]], SPOIL.hull, (i) => [x, y, [0.1, 0.5, 1, 1][i]!]);
      const root = f.sub(at(1.14, 0.24), [0, 0, -a]);
      root.box([0.5, 0.34, 0.26], [0, 0, 0], SPOIL.under, { bevel: 0.05 });
      if (long === 1) bolts(root.sub([0, 0, 0.13], [90, 0, 0]), [0, 0, 0], 0.17, 2, 0.055, SPOIL.rim, 90);
    }
    // 밑을 받치는 성벽 조각과, 갈비를 당겨 묶은 사슬
    const sill = girdle(f, [0, -1.0, 0.02], [70, -70], 1.0, 0.62, () => bulge(0.24, 0.12), SPOIL.under, { n: 6, thick: 0.13, back: MU.pit, plain: true, bend: 11 });
    rivet(f, sill, [[0.5, 0.42], [0.5, 0.5], [0.5, 0.58]], 0.065, SPOIL.rim);
    chain(f, [[-1.0, 0.62, 0.36], [-0.5, 0.3, 0.72], [0.1, 0.36, 0.76], [0.96, 0.6, 0.42]], 0.27, 0.045, SPOIL.rim);
  }),
});
