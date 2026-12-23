// 잔광. 황동 신을 짓기 전에 만들어 본 첫 시제품이다. 신의 심장 대신 가둔 불 여럿으로 움직이고, 오래 바다 밑에 잠겨 있었다.
// 여명과 뼈대가 같다. 떼어 낼 수 있는 자리는 부품으로 떨어지는 것과 같은 모양이고, 나머지도 이 몸에 맞게 깎는다.
import { Matrix4, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { repaint } from '../geo/repaint';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { BLADE, HERO_BODY } from './hero';
import { afterBlade, afterForeArm, afterPauldron, afterShin, afterWing, backFork, COPPER, curl, dial, fin, fork, lyre, peg, post, rib, ribbon, scale, smooth, tone, trumpet, twin, wire } from './lineAfter';
import { AFTER as A, GHOST as G, REVIVED } from './paints';
import type { RigSpec } from './pose';
import type { PartSet, Proportions } from './skeleton';

export const AFTER_BODY: Proportions = { ...HERO_BODY, neck: [0, 3.0, 0.3], tail: [0.62, -0.75, -0.7] };
/** 날개는 뻣뻣하고, 허리 뒤의 긴 판은 옷자락처럼 늦게 따라온다. */
export const AFTER_RIG: RigSpec = { offGrip: BLADE.offGrip, wing: [30, 26], fore: 36, tail: [9, 7] };

const revive = (sink: Sink): BufferGeometry => repaint(sink.toGeometry(), REVIVED);

/** 돌려 깎은 덩어리를 눌러 타원으로 만들고 제자리에 놓는다. */
function pressed(shape: BufferGeometry, [x, y, z]: Vec3, at: Vec3): BufferGeometry {
  return shape.applyMatrix4(new Matrix4().makeScale(x, y, z).setPosition(...at));
}

/** 가운데를 세로로 쪼개 좌우로 벌린다. 삼각형은 통째로 한쪽에 남는다. */
function cloven(g: BufferGeometry, gap: number): BufferGeometry {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i += 3) {
    const side = Math.sign(p.getX(i) + p.getX(i + 1) + p.getX(i + 2));
    for (let k = i; k < i + 3; k++) p.setX(k, p.getX(k) + side * gap);
  }
  return g;
}

/** 관종 하나. 위가 원점이고 -y로 드리운다. 겉(+z)에 소리 나는 입이 파였고, 아래 끝은 뚫려 있다. */
function chime(f: Frame, at: Vec3, rot: Vec3, r: number, long: number, paint: Paint): void {
  const g = new Frame(f.s, f.at(at), f.rot(rot));
  const mid = -long * 0.66;
  g.lathe([0, 0, 0], [
    [r * 0.68, -long + 0.5], [r * 0.7, -long], [r * 1.2, -long], [r * 1.2, -long + 0.12], [r, -long + 0.24], [r, mid], [r * 1.16, mid + 0.03], [r * 1.16, mid + 0.14], [r, mid + 0.17], [r, -0.3], [r * 1.18, -0.26], [r * 1.18, -0.08], [r * 0.7, -0.02], [r * 0.5, 0.14], [0, 0.16],
  ], paint, { seg: 12, paints: { 0: BR.dark, 1: A.silver, 2: A.silver, 3: A.silver, 5: BR.gold, 6: BR.gold, 7: BR.gold, 9: COPPER, 10: COPPER, 11: COPPER, 12: BR.iron, 13: BR.iron } });
  g.box([r * 1.1, 0.4, r], [0, -0.78, r * 0.52], BR.dark, { bevel: 0.02 });
  g.box([r * 1.3, 0.3, r * 0.5], [0, -1.08, r * 0.82], A.silver, { rot: [-14, 0, 0], top: [0.86, 0.5], bevel: 0.03 });
}

/** 정수리의 첨탑을 이루는 판. 외곽선은 (앞뒤, 위아래)고, 안쪽 면은 곧게 서고 바깥 면만 위로 가며 좁아진다. */
function spire(f: Frame, x: number, outline: readonly (readonly [number, number])[], thick: number, slim: number, paint: Paint, edgePaint: Paint = paint): void {
  const ys = outline.map(([, y]) => y);
  const [low, high] = [Math.min(...ys), Math.max(...ys)];
  const lean = Math.atan2(thick * slim * 0.5, high - low) / DEG;
  f.s.extrude({ outline: outline.map(([z, y]) => [z, y - low] as const), thick: (_, y) => thick * (1 - (slim * y) / (high - low)), bevel: 0.035, at: f.at([x + thick / 2, low, 0]), rot: f.rot([lean, -90, 0]), paint, edgePaint });
}

/** 가면의 볼록한 꼴: 가운데에서 잰 거리와 앞으로 나온 깊이. */
const DOME = Array.from({ length: 11 }, (_, i): readonly [number, number] => {
  const a = (i / 10) * Math.PI * 0.5;
  return [0.55 * Math.cos(a) ** 0.9, 0.58 * Math.sin(a) ** 0.9];
});
const FACE = { size: [0.98, 1.98, 0.9] as Vec3, at: [0, 1.4, 0.2] as Vec3 };
/** 겹쳐 돌린 마디가 보이지 않게, 볼록한 꼴의 식에서 바로 구한 법선을 입힌다. */
function polished(g: BufferGeometry): BufferGeometry {
  const [p, n, surf] = [g.getAttribute('position'), g.getAttribute('normal'), g.getAttribute('aSurf')];
  const k = 2 / 0.9;
  for (let i = 0; i < p.count; i++) {
    const r = Math.max(Math.hypot(p.getX(i), p.getY(i)), 1e-5);
    const [side, front] = [r ** (k - 1) / 0.55 ** k, Math.max(p.getZ(i), 0) ** (k - 1) / 0.58 ** k];
    const d = Math.hypot(side, front);
    n.setXYZ(i, ((p.getX(i) / r) * side) / d, ((p.getY(i) / r) * side) / d, front / d);
    // 온 면이 고르게 닳았다
    surf.setW(i, 0.4);
  }
  return g;
}
/** 가면을 옆에서 본 단면. k는 줄인 비율이고 외곽선은 (앞뒤, 위아래)다. */
const brow = (k: number): [number, number][] =>
  [...DOME.map(([r, z]) => [z, -r] as const), ...[...DOME].reverse().slice(1).map(([r, z]) => [z, r] as const)].map(([z, y]) => [FACE.at[2] + z * k * FACE.size[2], FACE.at[1] + y * k * FACE.size[1]]);

/** 눈도 코도 없는 가면이 세로로 갈라졌고, 그 틈이 정수리의 첨탑까지 이어진다. */
function head(): BufferGeometry {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 피리 마디 같은 긴 목
  f.lathe([0, 0, -0.08], [[0.5, -0.5], [0.5, -0.36], [0.34, -0.3], [0.3, -0.12], [0.4, -0.08], [0.4, 0.02], [0.3, 0.06], [0.3, 0.24], [0.38, 0.28], [0.38, 0.38], [0.3, 0.44], [0.34, 0.8]], BR.iron, { seg: 18, paints: { 1: BR.gold, 4: BR.gold, 8: BR.gold } });
  f.box([0.7, 1.9, 0.6], [0, 1.4, 0.05], BR.dark, { cut: post(0.76), bevel: 0.03 });
  // 틈 속의 빛
  s.extrude({ outline: brow(0.84), thick: 0.05, bevel: 0.004, rot: [0, -90, 0], paint: G.eye });
  twin(s, (k) => {
    k.s.extrude({ outline: brow(0.985), thick: 0.05, bevel: 0.01, at: [0.08, 0, 0], rot: [0, -90, 0], paint: A.deep });
    // 정수리에서 솟은 첨탑. 금이 끝까지 갔고, 금 띠로 묶어 두었다
    spire(k, 0.025, [[0.56, 1.9], [0.64, 2.7], [0.54, 3.5], [0.3, 4.2], [-0.1, 4.44], [-0.36, 4.1], [-0.5, 3.2], [-0.62, 1.9]], 0.34, 0.6, A.indigo);
    spire(k, 0.3, [[0.42, 1.7], [0.5, 2.5], [0.38, 3.1], [0.12, 3.6], [-0.3, 3.74], [-0.58, 3.4], [-0.7, 2.6], [-0.78, 1.7]], 0.26, 0.66, A.deep, COPPER);
    spire(k, 0.3, [[0.26, 2.1], [0.3, 2.5], [0.2, 2.9], [0, 3.2], [-0.3, 3.2], [-0.46, 2.8], [-0.52, 2.1]], 0.276, 0.333, COPPER, BR.gold);
    for (const [y, z] of [[1.95, -0.36], [1.5, -0.46], [1.05, -0.42]] as const) peg(k, [0.6, y, z], [0, 0, -90], 0.62);
  });
  for (const [y, w, z0, z1] of [[2.9, 0.72, 0.7, -0.74], [3.6, 0.48, 0.6, -0.54]] as const) f.box([w, 0.13, z0 - z1], [0, y, (z0 + z1) / 2], BR.gold, { rot: [-4, 0, 0], cut: post(0.86), bevel: 0.035 });
  // 갈라진 끝을 하나로 문 물림쇠와 그 위의 꼭지
  f.box([0.52, 0.42, 0.86], [0, 4.2, -0.02], BR.gold, { top: [0.66, 0.56], cut: post(0.8), bevel: 0.045 });
  f.lathe([0, 4.4, -0.02], [[0.12, 0], [0.16, 0.08], [0.07, 0.16], [0.1, 0.3], [0.05, 0.62], [0, 0.7]], A.silver, { seg: 10 });
  // 두건은 앞으로 누인 종이고, 가면은 그 입을 막은 뚜껑이다
  const hood = new Sink();
  hood.lathe({ rot: [90, 0, 0], seg: 36, paint: A.indigo, paints: { 4: COPPER, 5: COPPER, 6: COPPER, 7: A.deep, 8: A.deep, 9: BR.gold, 10: BR.gold, 11: BR.dark }, profile: [[0, -0.86], [0.3, -0.8], [0.5, -0.6], [0.61, -0.26], [0.64, 0.0], [0.75, 0.04], [0.75, 0.14], [0.68, 0.17], [0.68, 0.25], [0.61, 0.28], [0.61, 0.36], [0.565, 0.38], [0.53, 0.1]] });
  const mask = new Sink();
  mask.lathe({ rot: [90, 0, 0], seg: 36, paint: A.pale, profile: DOME });
  return mergeGeometries([revive(s), pressed(revive(hood), [1.02, 2.05, 1], [0, 1.4, 0]), cloven(pressed(polished(revive(mask)), FACE.size, FACE.at), 0.05)]);
}

/** 벌집의 칸. 위에서부터 한 줄씩, 오른쪽 가슴에서 왼쪽으로 적는다. H는 타는 돌, h는 사그라드는 돌, d는 꺼진 돌, o는 빠진 칸이다. */
const COMB = ['Hho', 'hHHo', 'HHd', 'Hh', 'd'] as const;

/** 가슴을 안는 수금의 팔. 아래 가운데서 갈라져 어깨로 솟는다. */
const HARP = smooth([[0.12, -0.1], [0.86, 0.06], [1.36, 0.66], [1.42, 1.46], [1.36, 2.1], [1.62, 2.6]], 14);

/** 가둔 불 여럿을 담은 벌집 우리. */
function comb(): Sink {
  const s = new Sink();
  const c = new Frame(s, [0, 1.25, 1.02], [-5, 0, 0]);
  const R = 0.32;
  COMB.forEach((row, j) => [...row].forEach((kind, i) => {
    const x = (i - (row.length - 1) / 2) * R * 1.8;
    const g = new Frame(s, c.at([x, (2 - j) * R * 1.56, -0.24 * x * x]), c.rot([0, x * 26, 0]));
    g.lathe([0, 0, 0], [[R * 1.03, -0.4], [R * 1.03, 0.08], [R * 0.92, 0.18], [R * 0.74, 0.18], [R * 0.68, -0.1], [0, -0.12]], COPPER, { rot: [90, 0, 0], seg: 6, paints: { 0: A.deep, 2: BR.gold, 3: BR.dark, 4: BR.dark } });
    if (kind === 'o') return;
    const paint = kind === 'H' ? G.heart : kind === 'h' ? G.line : A.deep;
    g.gem([0, 0, 0.05], R * 0.64, 0.42, paint, [90, 0, 0]);
  }));
  return s;
}

function chest(): BufferGeometry {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 가슴 속의 어두운 종
  const core = new Sink();
  core.lathe({ seg: 30, paint: BR.dark, paints: { 0: BR.gold, 1: BR.gold, 2: BR.gold }, profile: [[0.7, -0.12], [0.98, -0.1], [0.98, 0.08], [0.86, 0.14], [0.9, 0.5], [1.06, 1.1], [1.3, 1.9], [1.34, 2.3], [1.1, 2.7], [0.6, 2.95], [0.5, 3.1]] });

  // 벌집 앞을 가로지른 하프의 줄. 목가리개와 아래 받침에 매었고, 왼쪽 것은 끊어져 말렸다
  const bridge = (a: number, r: number): [number, number] => [Math.sin(a * DEG) * r, Math.cos(a * DEG) * r];
  for (let i = 0; i < 6; i++) {
    const [[x0, z0], [x1, z1]] = [bridge(-36 + i * 13, 1.42), bridge(-26 + i * 9.6, 1.4)];
    if (i < 4) wire(f, [x0, 2.6, z0], [x1, 0.02, z1], 0.03);
    else curl(f, [[x0, 2.6, z0], [x0, 2.2, z0 + 0.04], [x0 + 0.12, 1.92, z0 + 0.2], [x0 + 0.02, 1.78, z0 + 0.34], [x0 - 0.12, 1.94, z0 + 0.26]], 0.03);
  }
  curl(f, [[0.5, 0.02, 1.26], [0.5, 0.42, 1.38], [0.68, 0.66, 1.54], [0.8, 0.5, 1.6]], 0.03);
  // 층층이 물러나며 목을 감싸는 목가리개
  for (const [y, rx, rz, deep, high, paint, top] of [[2.6, 1.26, 1.3, 0.36, 0.24, A.deep, A.silver], [2.8, 1.1, 1.1, 0.34, 0.22, A.indigo, A.indigo], [2.98, 0.92, 0.88, 0.3, 0.2, COPPER, BR.gold]] as const) rib(f, [0, y, 0.06], [5, 0, 0], [rx, rz], [-94, 94], deep, high, paint, top, 0, 14);
  // 아래 받침
  rib(f, [0, 0.04, 0.02], [0, 0, 0], [1.02, 1.26], [-84, 84], 0.26, 0.2, A.deep, A.silver, 0);
  rib(f, [0, -0.12, 0.02], [0, 0, 0], [0.96, 1.16], [-84, 84], 0.24, 0.18, COPPER, COPPER, 0);

  // 휘어진 갈비. 왼쪽 위 셋은 뜯겨 나갔다
  for (const k of [1, -1]) {
    const one = new Sink();
    const g = new Frame(one, [0, 0, 0]);
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const gone = k > 0 && i > 2;
      rib(g, [0, 0.36 + i * 0.4, -0.08], [9, 0, 7], [0.98 + t * 0.62, 0.9 + t * 0.26], [172, gone ? 118 - (i % 2) * 14 : 54], 0.17, 0.62, i % 2 ? A.deep : A.indigo);
    }
    // 수금의 팔. 주석판 위에 구리판이 겹쳤고, 왼쪽은 허리께에서 부러졌다
    const h = new Frame(one, [0, 0, 1.5], [-3, 27, 0]);
    const arm = k > 0 ? HARP.slice(0, 7) : HARP;
    const jag = k > 0 ? ([[0.34, 0.2], [-0.1, 0.08], [-0.5, 0.36]] as const) : [];
    const wide = (w: number) => (t: number): number => w * (0.74 + 0.5 * Math.sin(Math.PI * Math.min(t * (k > 0 ? 0.55 : 1), 1)));
    h.extrude(ribbon(arm, wide(0.76), jag), 0.16, [0, 0, 0.02], A.silver, { bevel: 0.05, edgePaint: A.silver });
    h.extrude(ribbon(arm, wide(0.62), jag), 0.5, [0, 0, 0], COPPER, { bevel: 0.1, edgePaint: COPPER });
    h.extrude(ribbon(k > 0 ? arm.slice(0, 6) : arm, wide(0.2)), 0.6, [0, 0, 0], A.deep, { bevel: 0.05, edgePaint: BR.gold });
    s.append(k > 0 ? one : one.mirrored());
  }
  // 두 팔이 갈라지는 매듭
  f.lathe([0, -0.02, 1.42], [[0.44, -0.2], [0.44, 0.2], [0.34, 0.26], [0.34, 0.34], [0.22, 0.4], [0, 0.4]], A.deep, { rot: [90, 0, 0], seg: 6, paints: { 1: A.silver, 2: COPPER, 3: BR.gold, 4: BR.gold } });
  // 뜯긴 자리에 드러난 쇠테
  for (const [y, r] of [[1.62, 1.26], [2.06, 1.36]] as const) rib(f, [0, y, -0.05], [9, 0, 7], [r, r * 0.76], [150, 36], 0.09, 0.12, BR.iron, BR.iron);

  twin(s, (k) => {
    // 목 뒤에서 어깨로 흘러내리는 두 겹의 깃
    k.extrude([[0.3, 2.5], [1.0, 2.56], [1.5, 2.36], [1.62, 2.62], [1.34, 2.84], [1.0, 3.06], [0.72, 3.36], [0.5, 3.62], [0.3, 3.62]], 0.4, [0, 0, -0.52], A.indigo, { bevel: 0.1, edgePaint: A.indigo });
    k.extrude([[0.3, 2.5], [0.96, 2.56], [1.36, 2.4], [1.44, 2.58], [1.16, 2.76], [0.84, 2.98], [0.6, 3.24], [0.44, 3.38], [0.3, 3.38]], 0.34, [0, 0, -0.24], COPPER, { bevel: 0.08, edgePaint: COPPER });
    k.lathe([1.36, 2.3, 0], [[0.62, 0], [0.62, 0.3], [0.52, 0.36], [0.52, 0.8], [0, 0.8]], BR.iron, { rot: [0, 0, -90], seg: 20, paints: { 1: BR.gold } });
    // 허리 유압의 윗머리를 무는 까치발
    k.box([0.34, 0.24, 0.96], [0.6, -0.02, -0.6], A.silver, { rot: [0, -45, 0], cut: [[0, -1, 1, 0.8], [0, -1, -1, 0.8]], bevel: 0.05 });
    k.box([0.42, 0.56, 0.42], [0.8, -0.24, -0.8], A.deep, { rot: [0, -45, 0], cut: post(0.8), bevel: 0.05 });
    k.lathe([0.8, -0.5, -0.8], [[0.22, -0.05], [0.26, 0], [0.22, 0.05]], BR.gold, { seg: 14 });
  });
  return mergeGeometries([revive(s), pressed(revive(core), [1, 1, 0.8], [0, 0, -0.06])]);
}

/** 층진 두 받침 사이에 줄을 팽팽히 맨 기둥이 허리다. */
function waist(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const [low, high] = [-0.1, 1.34];
  for (const [y, k] of [[low, 1], [high, -1]] as const) f.lathe([0, y, 0], k > 0
    ? [[0.8, -0.3], [1.28, -0.28], [1.28, -0.1], [1.18, -0.06], [1.18, 0.06], [1.08, 0.1], [0.7, 0.12]]
    : [[0.7, -0.12], [1.06, -0.1], [1.14, -0.06], [1.14, 0.06], [1.04, 0.1], [0.8, 0.14]], A.deep, { seg: 28, paints: k > 0 ? { 1: COPPER, 2: COPPER, 3: A.silver, 4: A.silver } : { 1: A.silver, 2: A.silver } });
  f.lathe([0, 0, 0], [[0.5, -0.3], [0.56, 0.1], [0.46, 0.18], [0.46, 0.42], [0.56, 0.5], [0.56, 0.74], [0.46, 0.82], [0.46, 1.06], [0.56, 1.14], [0.56, 1.5]], BR.iron, { seg: 16, paints: { 3: BR.gold, 4: BR.gold, 5: BR.gold } });
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    wire(f, [Math.sin(a) * 1.02, low, Math.cos(a) * 1.02], [Math.sin(a + 0.72) * 0.98, high, Math.cos(a + 0.72) * 0.98], 0.045, A.silver);
  }
  return s;
}

function hips(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.box([1.7, 1.1, 1.5], [0, -0.16, 0], BR.dark, { cut: post(0.8), bevel: 0.05 });
  // 층층이 벌어지는 골반의 테. 관종이 여기에 매달린다
  f.lathe([0, 0.3, 0], [[1.0, -0.42], [1.56, -0.38], [1.62, -0.3], [1.62, -0.16], [1.54, -0.1], [1.44, -0.08], [1.4, 0.2], [1.48, 0.24], [1.48, 0.36], [1.2, 0.42], [0.8, 0.44]], A.indigo, { seg: 32, paints: { 0: A.deep, 1: A.silver, 2: A.silver, 3: A.silver, 4: A.deep, 6: BR.gold, 7: BR.gold, 8: BR.gold, 9: A.deep } });
  tone(f, 0.36, 1.41, 0.24, 48);
  // 다리 사이로 드리운 굽쇠
  const g = new Frame(s, [0, 0.12, 1.5], [-2, 0, 180]);
  const bow = { half: 0.3, belly: 0.05, flare: -0.06 } as const;
  lyre(g, [0, 0, 0], [0, 0, 0], { ...bow, wide: 0.48, thick: 0.14, long: [3.6, 3.6], slim: 0.4 }, A.silver, A.silver, 6);
  lyre(g, [0, 0, 0], [0, 0, 0], { ...bow, wide: 0.36, thick: 0.4, long: [3.5, 3.5], slim: 0.4 }, COPPER, COPPER, 6);
  f.lathe([0, 0.22, 1.5], [[0.46, -0.2], [0.46, 0.12], [0.36, 0.18], [0.36, 0.26], [0.24, 0.32], [0.16, 0.26], [0, 0.26]], A.deep, { rot: [90, 0, 0], seg: 6, paints: { 1: A.silver, 2: COPPER, 3: BR.gold, 4: BR.gold } });
  f.gem([0, 0.22, 1.76], 0.13, 0.3, G.core, [90, 0, 0]);
  twin(s, (k) => k.lathe([0.7, -0.35, 0], [[0.56, 0], [0.56, 0.36], [0.44, 0.44], [0.44, 0.74], [0, 0.74]], BR.iron, { rot: [0, 0, -90], seg: 20, paints: { 1: BR.gold } }));
  return s;
}

/** 골반을 둘러 매단 관종. 앞이 짧고 뒤로 갈수록 길어진다. 각도는 앞이 0이고 바깥이 90이며, from은 뼈가 놓인 자리다. */
function chimes(f: Frame, from: Vec3, row: readonly (readonly [number, number, Paint])[], band: readonly [number, number]): void {
  for (const [turn, long, paint] of row) chime(f, [Math.sin(turn * DEG) * 1.42 - from[0], 0.12 - from[1], Math.cos(turn * DEG) * 1.34 - from[2]], [-4, turn, 0], 0.2, long, paint);
  rib(f, [-from[0], -0.36 - from[1], -from[2]], [0, 0, 0], [1.66, 1.58], band, 0.1, 0.2, COPPER, COPPER, 0, 8);
}

function skirtFront(): Sink {
  const s = new Sink();
  chimes(new Frame(s, [0, 0, 0]), [0.72, 0.2, 0.8], [[29, 2.2, A.indigo], [48, 2.5, A.indigo]], [20, 57]);
  return s;
}

function skirtSide(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  chimes(f, [1.25, 0.25, 0], [[67, 2.8, A.indigo], [86, 3.2, A.indigo], [105, 3.6, A.indigo], [124, 4.0, A.deep]], [58, 133]);
  trumpet(f, [1.0, -0.5, 0], [0, 0, 84], 0.3, 0.4);
  for (const y of [-0.42, -1.16]) trumpet(f, [0.6, y, -1.0], [76, 0, 4], 0.28, 0.4);
  return s;
}

function skirtBack(): Sink {
  const s = new Sink();
  chimes(new Frame(s, [0, 0, 0]), [0, 0.1, -0.85], [[144, 4.2, A.deep], [163, 3.8, A.indigo], [-163, 3.8, A.indigo], [-144, 4.2, A.deep]], [134, 226]);
  return s;
}

/** 물에 해진 황동 깃발. 지느러미처럼 살이 막을 잡고, 막은 갈래마다 다른 길이로 찢겼다. */
function tail(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0.16, 0, 0], [0, 200, 0]);
  f.lathe([0, -0.1, 0], [[0.16, -0.62], [0.22, -0.5], [0.22, 0.5], [0.16, 0.62]], BR.iron, { rot: [0, 0, 90], seg: 12, paints: { 0: BR.gold, 2: BR.gold } });
  const torn: readonly (readonly [number, number])[] = [[5.6, 0.5], [7.9, 0.9], [6.7, 0.4], [8.3, 1.2]];
  // 막과 살은 내려가며 벌어지고 뒤로 휜다
  const spot = (k: number, y: number): Vec3 => [k * (0.42 + y * 0.062), -y, 0.16 * Math.sin(y * 0.5) + 0.014 * y * y + Math.abs(k) * 0.12];
  for (let i = 0; i < 4; i++) {
    const [long, bite] = torn[i]!;
    const [k0, k1] = [(i - 2) / 2, (i - 1) / 2];
    const cuts = [0, 1.7, 3.4, 5.0, long];
    for (let j = 0; j + 1 < cuts.length; j++) {
      const [y0, y1] = [cuts[j]!, cuts[j + 1]!];
      const [a, b, c] = [spot(k0, y0), spot(k1, y0), spot((k0 + k1) / 2, y1)];
      const [w0, w1] = [(b[0] - a[0]) / 2 + 0.03, (spot(k1, y1)[0] - spot(k0, y1)[0]) / 2 + 0.03];
      const mid: Vec3 = [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2];
      const h = y1 - y0;
      // 물에 삭은 구멍. 살과 막 사이가 뜯겼고, 아래로 갈수록 크다
      const deep = 0.35 + j * 0.42;
      const side: [number, number][] = (i * 3 + j * 5) % 3 === 1 && j > 0 ? [[-w1, -h * 0.12], [w1 * (deep - 1), -h * 0.3], [w1 * (deep - 0.74), -h * 0.46], [w1 * (deep - 1.1), -h * 0.62], [-w1, -h * 0.86]] : [];
      const end: [number, number][] = j + 2 < cuts.length ? [...side, [-w1, -h - 0.05], [w1, -h - 0.05]] : [[-w1 * 0.9, -h + bite], [-w1 * 0.55, -h + bite * 0.5], [-w1 * 0.3, -h], [0, -h + bite * 0.8], [w1 * 0.4, -h + bite * 0.2], [w1 * 0.9, -h + bite * 1.3]];
      const g = new Frame(s, f.at(mid), f.rot([-Math.atan2(c[2] - mid[2], h) / DEG, 0, Math.atan2(c[0] - mid[0], h) / DEG]));
      g.extrude([[w0, 0], [-w0, 0], ...end], 0.09, [0, 0, 0], j > 1 + ((i + 1) % 2) ? A.deep : A.indigo, { bevel: 0.02, ...(j + 2 < cuts.length ? {} : { edgePaint: A.pale }) });
    }
  }
  // 깃발을 문 집게와 가로대
  for (const x of [0.5, -0.5]) fin(s, [[0.24, 0.12], [0.3, -0.5], [0.2, -1.5], [0.04, -2.1], [-0.1, -1.5], [-0.26, -0.5], [-0.24, 0.12]], f.at([x, 0, 0.06]), f.rot([-6, 0, x * 7]), 0.16, A.indigo);
  for (const y of [1.0, 2.6, 4.2]) f.tube([-1, -0.5, 0, 0.5, 1].map((k) => { const [x, h, z] = spot(k * 1.06, y); return [x, h, z - 0.08] as Vec3; }), 0.06, BR.gold, { steps: 8, seg: 6 });
  for (let i = 0; i <= 4; i++) {
    const k = (i - 2) / 2;
    const long = [5.2, 7.4, 6.4, 7.9, 6.2][i]!;
    f.tube(Array.from({ length: 6 }, (_, j) => spot(k, (long * j) / 5)), 0.065, A.silver, { steps: 10, seg: 6 });
  }
  return s;
}

function upperArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.46], [0.5, -0.46], [0.62, -0.3], [0.62, 0.3], [0.5, 0.46], [0, 0.46]], BR.iron, { rot: [0, 0, 90], seg: 20 });
  f.lathe([0, 0, 0], [[0.28, -2.7], [0.28, -0.3]], BR.iron, { seg: 12 });
  fork(f, [0, -0.5, 0], [0, 90, 180], { gap: 0.56, wide: 0.26, thick: 0.62, long: [2.16, 2.16], taper: 1 }, A.indigo, A.deep);
  for (const k of [1, -1]) f.box([0.26, 1.5, 0.14], [0, -1.66, k * 0.52], COPPER, { cut: dial(0.86), bevel: 0.035 });
  for (const y of [-1.4, -2.44]) f.lathe([0, y, 0], [[0.3, -0.1], [0.5, -0.09], [0.54, 0], [0.5, 0.09], [0.3, 0.1]], BR.gold, { seg: 16 });
  return s;
}

/** 가늘고 긴 손. 자루가 [0, -0.9, 0]을 z로 지나간다. */
function hand(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.3], [0.32, -0.3], [0.38, -0.18], [0.38, 0.08], [0.28, 0.2]], BR.iron, { seg: 14, paints: { 2: BR.gold } });
  f.box([0.36, 0.72, 0.94], [0.26, -0.52, 0], A.indigo, { top: [1, 0.8], cut: [[1, 0, 1, 0.82], [1, 0, -1, 0.82]], bevel: 0.05 });
  for (let i = 0; i < 4; i++) {
    const z = 0.36 - i * 0.24;
    f.box([0.24, 0.5, 0.2], [0.27, -1.06, z], A.silver, { rot: [0, 0, -6], cut: [[1, 1, 0, 0.84]], bevel: 0.035 });
    f.box([0.52, 0.22, 0.2], [0, -1.32, z], A.indigo, { rot: [0, 0, 6], cut: [[1, -1, 0, 0.78], [-1, -1, 0, 0.78]], bevel: 0.03 });
    f.box([0.18, 0.46, 0.18], [-0.32, -1.12, z], A.silver, { rot: [0, 0, 12], top: [0.6, 0.7], bevel: 0.03 });
  }
  f.box([0.22, 0.52, 0.24], [-0.14, -0.62, 0.44], A.indigo, { rot: [18, 0, 30], bevel: 0.035 });
  f.box([0.18, 0.42, 0.2], [-0.34, -0.94, 0.38], A.silver, { rot: [8, 0, 8], cut: [[-1, -1, 0, 0.8]], bevel: 0.03 });
  return s;
}

/** 비늘 판이 겹쳐 내려가는 허벅지. */
function thigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0.44, -3.7], [0.44, -0.2]], BR.iron, { seg: 14 });
  f.box([1.1, 2.7, 1.16], [0.04, -1.7, 0], A.deep, { top: [1.06, 1.06], cut: post(0.78), bevel: 0.06 });
  for (const [turn, z, x] of [[0, 0.56, 0], [90, 0, 0.56]] as const) {
    for (let i = 0; i < 3; i++) scale(f, [0.04 + x, -0.4 - i * 0.8, z], [-7, turn, 0], 1.02 - i * 0.03, 1.16, i < 2 ? A.indigo : A.deep, 0.22, 0.74);
  }
  for (const [y, w, h, paint] of [[-2.98, 1.4, 0.2, COPPER], [-3.16, 1.18, 0.18, BR.gold]] as const) f.box([w, h, w * 1.04], [0.04, y, 0], paint, { cut: post(0.78), bevel: 0.045 });
  return s;
}

/** 두 갈래로 갈라진 발. 땅을 짚은 굽쇠 위로 단이 층층이 물러난다. */
function foot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.5], [0.42, -0.5], [0.5, -0.4], [0.5, 0.4], [0.42, 0.5], [0, 0.5]], BR.iron, { rot: [0, 0, 90], seg: 18, paints: { 1: BR.gold, 3: BR.gold } });
  const bow = { half: 0.46, belly: 0.06, flare: 0.02 } as const;
  // 바닥에 누운 굽쇠
  lyre(f, [0, -0.9, -1.24], [90, 0, 0], { ...bow, wide: 0.76, thick: 0.34, long: [3.2, 3.2], slim: 0.3 }, A.deep, A.deep, 7);
  lyre(f, [0, -1.0, -1.3], [90, 0, 0], { ...bow, wide: 0.88, thick: 0.13, long: [3.36, 3.36], slim: 0.3 }, A.silver, A.silver, 7);
  for (const [y, w, d, h, paint] of [[-0.74, 1.62, 1.8, 0.3, A.indigo], [-0.5, 1.34, 1.44, 0.26, COPPER], [-0.28, 1.08, 1.1, 0.26, A.deep]] as const) f.box([w, h, d], [0, y, -0.12], paint, { top: [0.92, 0.92], cut: post(0.78), bevel: 0.05 });
  twin(s, (k) => {
    // 갈래마다 얹힌 발등. 끝으로 갈수록 낮아지는 세 토막이다
    for (const [z, y, h, w] of [[0.8, -0.54, 0.56, 0.64], [1.4, -0.62, 0.46, 0.58], [1.92, -0.68, 0.36, 0.52]] as const) k.box([w, h, 0.74], [0.49, y, z], A.indigo, { rot: [7, 0, 0], top: [0.72, 0.9], cut: [[1, 0, 1, 0.84], [-1, 0, 1, 0.84]], bevel: 0.06 });
    k.box([0.18, 0.2, 1.7], [0.49, -0.38, 1.3], A.deep, { rot: [8, 0, 0], top: [0.6, 1], bevel: 0.04 });
  });
  return s;
}

/** 류트의 등을 닮은 울림통. 울림구멍의 격자 뒤에서 가둔 불이 탄다. */
function pack(): BufferGeometry {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const PEAR: readonly (readonly [number, number])[] = [[0, -1.5], [0.5, -1.42], [0.92, -1.1], [1.1, -0.6], [1.08, -0.05], [0.9, 0.5], [0.66, 0.94], [0.5, 1.28], [0.3, 1.5], [0, 1.56]];
  const body = new Sink();
  body.lathe({ seg: 26, paint: A.indigo, profile: PEAR });
  // 널을 이어 붙인 자리
  for (let i = 0; i < 7; i++) {
    const a = (180 + (i - 3) * 26) * DEG;
    f.tube(PEAR.slice(1, 9).map(([r, y]) => [Math.sin(a) * r * 1.01, y, Math.cos(a) * r * 0.86 - 0.35] as Vec3), 0.05, A.silver, { steps: 14, seg: 5 });
  }
  const rose = new Frame(s, [0, -0.42, -1.3], [3, 180, 0]);
  rose.lathe([0, 0, 0], [[0.62, -0.1], [0.62, 0.06], [0.54, 0.12], [0.44, 0.1], [0.42, -0.04], [0, -0.06]], BR.gold, { rot: [90, 0, 0], seg: 24, paints: { 3: BR.dark, 4: G.line } });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    rose.lathe([Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0.02], [[0.17, -0.04], [0.17, 0.05], [0.12, 0.05], [0.12, -0.04]], A.silver, { rot: [90, 0, 0], seg: 6 });
  }
  twin(s, (k) => {
    trumpet(k, [0.72, -1.24, -0.98], [26, 0, 0], 0.62, 0.5);
    k.box([0.7, 0.6, 0.6], [0.72, 0.72, -0.4], BR.iron, { cut: post(0.8), bevel: 0.05 });
  });
  return mergeGeometries([revive(s), pressed(revive(body), [1, 1, 0.85], [0, 0, -0.35])]);
}

export function afterParts(): PartSet {
  const out: PartSet = { head: head(), chest: chest(), core: revive(comb()), waist: revive(waist()), hips: revive(hips()), pack: pack(), skirtB: revive(skirtBack()) };
  const pairs = {
    arm: upperArm(), fore: afterForeArm(), hand: hand(), pauldron: afterPauldron(), thigh: thigh(), shin: afterShin(), foot: foot(), skirtF: skirtFront(), skirtS: skirtSide(), tail: tail(),
  };
  for (const [name, sink] of Object.entries(pairs) as [keyof typeof pairs, Sink][]) {
    out[`${name}L`] = revive(sink);
    out[`${name}R`] = revive(sink.mirrored());
  }
  out.wingL = revive(backFork(true));
  out.wingR = revive(afterWing().mirrored());
  return out;
}

export const afterSword = (): BufferGeometry => revive(afterBlade());
