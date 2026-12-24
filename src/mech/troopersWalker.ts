// 파수병. 긴 다리로 순찰하는 등불이다. 배 부른 화덕 위에 낮은 갓을 쓴 등 하나를 얹고, 포는 어깨 축을 따라 함께 든다.
import { arc, facets, oval, type Knot } from '../geo/shell';
import { Sink } from '../geo/solid';
import { DEG, Frame } from './brass';
import { sym } from './plates';
import { axle, band, bow, chunk, EMBER, EYE, flow, gear, HOT, mouth, pipe, rivets, strut, swell, taper, TR, type Flat } from './troopersKit';

/** 몸. 심장 높이(7)가 원점이다. */
export function walkerBody(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 화덕: 어깨가 부르고 허리가 잘록한 항아리
  const pot = swell(f, [0, 0, 0], [[0.96, -1.5], [1.24, -1.08], [1.6, -0.4], [1.77, 0.22], [1.64, 0.74], [1.16, 1.08], [0.5, 1.2]], TR.shell, { bend: 14 });
  // 화덕의 이음매를 덮은 쇠띠 넷
  for (const x of [0.345, 0.655, 0.13, 0.87]) {
    f.ribbon(pot, { path: [0.04, 0.2, 0.36, 0.5, 0.62, 0.72, 0.8].map((t) => [x, t] as const), width: 0.2, height: 0.045, paint: TR.cast });
    rivets(f, pot, [0.1, 0.17, 0.66].map((t) => [x, t]), 0.07);
  }
  f.lathe([0, 0, 0], [[0.8, -1.86], [0.98, -1.72], [1.06, -1.6], [1.06, -1.44], [0.96, -1.4]], TR.trim, { seg: 20, paints: { 0: TR.cast } });
  // 골반과 엉덩이 축
  f.shell({ closed: true, plain: true, paint: TR.cast, bevel: 0.05, bend: 20, stations: [{ y: -2.62, ring: oval(0.34, 0.3, 3, 6) }, { at: [0, -2.25, -0.05], ring: oval(0.86, 0.46, 3, 6) }, { y: -1.7, ring: oval(0.84, 0.8, 2.3, 6) }] });
  axle(f, [0, -2.25, -0.1], 0.36, 2.3, { seg: 12 });
  // 앞치마 하나. 가운데에 능선이 서고 끝이 뾰족하다
  const apron = (w: number, d: number, k: number): Knot[] => [...arc(-34, -8, w, d, { n: 3 }), [0, d + k, 0.05], ...arc(8, 34, w, d, { n: 3 })];
  f.shell({
    thick: 0.11, plain: true, paint: TR.shell, back: TR.dark, bevel: 0.045, bend: 18,
    stations: [{ y: -3.05, ring: apron(1.36, 1.34, 0.12) }, { y: -2.3, ring: apron(1.2, 1.2, 0.1) }, { y: -1.56, ring: apron(1.1, 1.1, 0.03) }],
    lo: [[0, 0.22], [0.5, 0, 1], [1, 0.22]], hem: { width: [0, 0, 0.12, 0], height: 0.05, paint: TR.trim },
  });
  // 엉덩이 축을 덮은 둥근 흙받기
  sym(s, (k) => void k.shell({
    at: [0, -2.25, -0.1], rot: [0, 0, 90], thick: 0.09, plain: true, paint: TR.shell, back: TR.dark, bevel: 0.035, bend: 20,
    stations: [{ y: -2.06, ring: arc(28, 152, 0.62, 0.66, { n: 5 }) }, { y: -1.5, ring: arc(16, 164, 0.66, 0.7, { n: 5 }) }, { y: -0.9, ring: arc(16, 164, 0.66, 0.7, { n: 5 }) }],
    hem: { width: [0.08, 0.08, 0.1, 0], height: 0.04, paint: TR.trim },
  }));
  // 배의 화구. 홍예 꼴 아궁이를 두꺼운 창살 넷이 막고, 밑에 재받이 턱이 나왔다
  const fire = f.sub([0, -0.62, 1.7], [10, 0, 0]);
  const oven = (r: number, low: number): Flat[] => [[-r, low], ...bow(-90, 90, r, 10, 0, 0.12), [r, low]];
  fire.extrude(oven(0.76, -0.86), 0.9, [0, 0, -0.42], TR.cast, { bevel: 0.03 });
  fire.extrude(oven(0.58, -0.76), 0.02, [0, 0, 0.04], HOT, { bevel: 0 });
  fire.extrude(oven(0.42, -0.6), 0.02, [0, 0, 0.06], EMBER, { bevel: 0 });
  fire.extrude(band(oven(0.68, -0.84), () => 0.2), 0.32, [0, 0, 0.16], TR.trim, { bevel: 0.05 });
  for (const x of [-0.42, -0.14, 0.14, 0.42]) chunk(fire, [0.12, 1.5 - Math.abs(x) * 0.8, 0.14], [x, -0.12 - Math.abs(x) * 0.24, 0.16], TR.iron, { bevel: 0.03 });
  chunk(fire, [1.76, 0.2, 0.62], [0, -0.92, 0.12], TR.cast, { edge: TR.trim, bevel: 0.05 });
  for (const y of [-0.5, 0.1]) fire.lathe([-0.82, y, 0.06], [[0, -0.16], [0.1, -0.14], [0.1, 0.14], [0, 0.16]], TR.iron, { seg: 8 });
  chunk(fire, [0.2, 0.16, 0.24], [0.84, -0.2, 0.18], TR.iron, { bevel: 0.04 });
  // 등: 불 켜진 유리통에 기둥 여섯, 앞에 렌즈 하나, 위에 앞을 살짝 든 갓. 기둥도 갓을 따라 앞이 높다
  const lamp = f.sub([0, 0, 0.42]);
  lamp.lathe([0, 0, 0], [[1.14, 0.78], [1.1, 1.06], [0.86, 1.14], [0.74, 1.14], [0.7, 1.575]], TR.cast, { seg: 18, paints: { 0: TR.trim, 1: TR.trim, 3: HOT } });
  for (const a of [52, 100, 148, 212, 260, 308]) chunk(lamp, [0.13, 0.5, 0.12], [Math.sin(a * DEG) * 0.76, 1.3 + Math.cos(a * DEG) * 0.1, Math.cos(a * DEG) * 0.76], TR.iron, { rot: [0, a, 0], bevel: 0 });
  const brim = (r: number): Knot[] => arc(-180, 135, r, r * 1.1, { n: 8 });
  lamp.shell({
    closed: true, plain: true, paint: TR.shell, caps: [TR.dark, true], bevel: 0.04, bend: 16, at: [0, 1.5, 0.12], rot: [-7, 0, 0],
    stations: [{ y: 0, ring: brim(1.12) }, { y: 0.09, ring: brim(1.02) }, { y: 0.24, ring: brim(0.7) }, { y: 0.34, ring: brim(0.3) }],
    hem: { width: [0, 0, 0.1, 0], height: 0.04, paint: TR.trim },
  });
  const eye = f.sub([0, 1.24, 1.56]);
  eye.lathe([0, 0, 0], [[0.33, -0.6], [0.35, -0.04], [0.4, 0], [0.4, 0.1], [0.33, 0.14], [0.28, 0.1], [0.25, -0.04]], TR.cast, { rot: [90, 0, 0], seg: 18, paints: { 1: TR.trim, 2: TR.trim, 3: TR.trim, 4: TR.trim, 5: TR.dark } });
  eye.lathe([0, 0, 0], [[0.26, -0.04], [0.17, 0.05], [0, 0.09]], EYE, { rot: [90, 0, 0], seg: 12 });
  // 어깨: 포의 축을 감싼 둥근 덮개. 축을 따라 깎아 포가 돌아도 닿지 않는다
  sym(s, (k) => {
    swell(k, [0, 0, 0], [[1.04, 1.24], [1.0, 1.5], [0.8, 1.8], [0.5, 1.96]], TR.shell, { rot: [0, 0, -90], bend: 17 });
    k.lathe([0, 0, 0], [[1.02, 1.3], [1.12, 1.32], [1.12, 1.46], [1.0, 1.5]], TR.trim, { rot: [0, 0, -90], seg: 22 });
    k.lathe([0, 0, 0], [[0.5, 1.9], [0.36, 1.98], [0.36, 2.1]], TR.iron, { rot: [0, 0, -90], seg: 12 });
  });
  // 등 뒤: 굵은 굴뚝과 가는 굴뚝은 오른쪽에, 석탄통은 왼쪽에 몰았다
  const flue = f.sub([-1.22, -0.5, -1.3], [-9, 0, 5]);
  flue.lathe([0, 0, 0], [[0, -0.3], [0.2, -0.3], [0.38, 0], [0.38, 0.5], [0.3, 0.66], [0.28, 2.3], [0.36, 2.42], [0.44, 2.86], [0.36, 2.9], [0.24, 2.5], [0, 2.4]], TR.cast, { seg: 14, paints: { 3: TR.trim, 6: TR.shell, 7: TR.trim, 8: TR.dark, 9: HOT } });
  pipe(f, [[-0.86, -0.7, -1.3], [-0.84, -0.3, -1.78], [-0.86, 0.7, -1.82], [-0.86, 1.5, -1.94]], 0.13, TR.iron, 7, 7);
  f.lathe([-0.86, 1.4, -1.92], [[0.13, 0], [0.21, 0.06], [0.21, 0.24], [0.14, 0.26], [0, 0.1]], TR.trim, { rot: [-6, 0, 0], seg: 10, paints: { 3: TR.dark } });
  const bin = f.sub([0, 0, 0], [0, 149, 0]);
  bin.shell({ closed: true, plain: true, paint: TR.shell, caps: [true, TR.dark], bevel: 0.05, bend: 24, stations: [{ at: [0, -1.24, 1.34], ring: oval(0.4, 0.26, 3, 6) }, { at: [0, -0.8, 1.66], ring: oval(0.52, 0.34, 3, 6) }, { at: [0, -0.2, 1.84], ring: oval(0.56, 0.36, 3, 6) }], hem: { width: [0, 0, 0, 0.1], height: 0.05, paint: TR.trim } });
  for (const [x, z, r] of [[-0.24, 1.86, 0.2], [0.1, 1.74, 0.24], [0.3, 1.96, 0.16]] as const) bin.lathe([x, -0.2, z], [[r, -0.02], [r * 0.86, r * 0.5], [r * 0.3, r * 0.86], [0, r * 0.8]], TR.dark, { rot: [12, x * 200, 10], seg: 5 });
  // 재를 긁어내는 문
  const ash = f.onto(pot.hang(0.995, 0.19, 0.1));
  ash.lathe([0, 0, 0], [[0.46, -0.3], [0.46, 0.08], [0.38, 0.13], [0.32, 0.08], [0, 0.12]], TR.cast, { rot: [90, 0, 0], seg: 16, paints: { 1: TR.trim } });
  chunk(ash, [0.7, 0.11, 0.1], [0.06, 0, 0.17], TR.rod);
  return s;
}

/** 두 팔과 등의 포. 심장 높이가 원점이고 어깨 축을 따라 함께 위아래로 든다. */
export function walkerGuns(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 등의 포. 왼 어깨에서 휘어 오른 팔 하나가 받친다
  const top = f.sub([0, 2.6, 0]);
  top.lathe([0, 0, 0], [[0, -1.78], [0.2, -1.74], [0.24, -1.6], [0.46, -1.5], [0.5, -1.3], [0.5, -0.6], [0.36, -0.42], [0.32, 1.5], [0.28, 2.7]], TR.cast, { rot: [90, 0, 0], seg: 16, paints: { 0: TR.trim, 1: TR.trim, 3: TR.trim, 4: TR.shell, 5: TR.trim } });
  mouth(f, [0, 2.6, 3.4], 0.42, 1.0, { seg: 16, paint: TR.shell, neck: 0.74 });
  for (const z of [0.9, 1.9]) top.lathe([0, 0, z], [[0.3, -0.09], [0.38, -0.07], [0.38, 0.07], [0.3, 0.09]], TR.trim, { rot: [90, 0, 0], seg: 16 });
  const yoke: readonly Flat[] = [[2.32, -0.5], [2.36, 0.2], [2.24, 1.0], [1.78, 1.86], [1.1, 2.42], [0.3, 2.62]];
  f.extrude(band(flow(yoke, 2), (t) => 0.62 - t * 0.12), 0.34, [0, 0, 0], TR.shell, { edgePaint: TR.shell, bevel: 0.07 });
  top.lathe([0, 0, 0], [[0.34, -0.3], [0.47, -0.26], [0.47, 0.26], [0.34, 0.3]], TR.shell, { rot: [90, 0, 0], seg: 16, paints: { 0: TR.trim, 2: TR.trim } });
  strut(f, [2.2, 0.9, -0.34], [0.42, 2.5, -1.0], 0.12, { sleeve: 0.5, seg: 8 });
  // 어깨 축의 통
  for (const x of [-2.26, 2.36]) f.lathe([x, 0, 0], [[0, -0.36], [0.5, -0.36], [0.56, -0.28], [0.56, 0.28], [0.5, 0.36], [0.24, 0.36], [0.2, 0.46], [0, 0.46]], TR.cast, { rot: [0, 0, x > 0 ? -90 : 90], seg: 16, paints: { 1: TR.trim, 3: TR.trim, 5: TR.trim, 6: TR.trim } });
  // 오른팔: 앞으로 내지르는 증기 망치. 네모난 머리가 팔뚝의 두 배로 굵고, 한가운데를 총열이 꿰었다
  const ham = f.sub([-2.5, -0.1, 0]);
  ham.shell({ closed: true, plain: true, paint: TR.shell, bevel: 0.05, bend: 20, rot: [90, 0, 0], stations: [{ y: -0.66, ring: oval(0.34, 0.42, 2.4, 6) }, { y: 0.0, ring: oval(0.48, 0.58, 2.4, 6) }, { y: 1.3, ring: oval(0.3, 0.34, 2.4, 6) }] });
  const block = (x: number, z: number): Knot[] => facets([[-x, -z * 0.6], [-x, z * 0.6], [-x * 0.6, z], [x * 0.6, z], [x, z * 0.6], [x, -z * 0.6], [x * 0.6, -z], [-x * 0.6, -z]], 0.04);
  ham.shell({
    closed: true, plain: true, paint: TR.shell, bevel: 0.06, bend: 20, rot: [90, 0, 0],
    stations: [{ y: 1.0, ring: block(0.4, 0.5) }, { y: 1.24, ring: block(0.56, 0.72) }, { y: 2.26, ring: block(0.62, 0.84) }],
    hem: { width: [0, 0, 0, 0.2], height: 0.07, paint: TR.trim },
  });
  chunk(ham, [0.94, 1.3, 0.16], [0, 0, 2.28], TR.iron, { bevel: 0.05 });
  mouth(ham, [0, 0, 2.6], 0.34, 0.7, { seg: 14, neck: 0.9 });
  // 머리를 밀고 당기는 막대
  for (const y of [-0.6, 0.6]) strut(ham, [0, y * 0.8, -0.3], [0, y, 1.3], 0.13, { sleeve: 0.5, seg: 8 });
  // 왼팔: 활짝 편 쇠뇌. 활대가 비스듬해서 앞에서도 폭이 보인다
  const arm = f.sub([2.5, -0.1, 0], [0, 0, -52]);
  chunk(arm, [0.3, 0.34, 2.5], [0, 0, 1.05], TR.shell, { bevel: 0.06 });
  mouth(arm, [0, 0, 2.6], 0.26, 0.5, { seg: 12 });
  const bend: readonly Flat[] = [[0, 0], [0.5, -0.02], [1.0, -0.2], [1.45, -0.5], [1.72, -0.66], [1.94, -0.6]];
  for (const k of [1, -1]) {
    const limb = arm.sub([0, 0, 2.0], [0, 0, 90 * k]);
    taper(limb, band(bend, (t) => 0.24 - t * 0.12), (x) => 0.5 - x * 0.13, TR.trim, TR.shell, 0.03, [90, 0, 0]);
    taper(limb, band(bend.slice(0, 4).map(([x, z]): Flat => [x, z - 0.2]), (t) => 0.18 - t * 0.08), (x) => 0.58 - x * 0.13, TR.trim, TR.cast, 0.03, [90, 0, 0]);
    chunk(limb, [0.16, 0.62, 0.62], [0.72, 0, -0.18], TR.trim, { rot: [0, 14, 0], bevel: 0.03 });
    const tip = arm.back(limb.at([1.84, 0, -0.68]));
    arm.tube([tip, [0, 0.12 * k, 0.32]], 0.035, TR.rod, { steps: 1, seg: 5 });
  }
  gear(arm, [0.3, 0, 0.9], 0.42, 0.14, 12, { rot: [0, 90, 0], spokes: 0 });
  return s;
}

/** 허벅지. 엉덩이가 원점이고 -y 쪽에 무릎이 있다. 두 다리가 같은 조각을 쓰므로 좌우가 같다. */
export function walkerThigh(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  axle(f, [0, 0, 0], 0.48, 0.94, { seg: 16, body: TR.shell });
  f.shell({ closed: true, plain: true, paint: TR.shell, bevel: 0.05, bend: 20, stations: [{ at: [0, -0.2, -0.04], ring: oval(0.3, 0.4, 2.4, 6) }, { at: [0, -0.72, -0.1], ring: oval(0.38, 0.46, 2.4, 6) }, { at: [0, -1.36, -0.08], ring: oval(0.32, 0.36, 2.4, 6) }, { at: [0, -1.78, 0], ring: oval(0.24, 0.24, 2.4, 6) }] });
  strut(f, [0, -0.42, 0.46], [0, -2.0, 0.42], 0.13, { seg: 8 });
  sym(s, (k) => k.extrude([[-0.16, 0.22], [0.2, 0.22], ...bow(80, 280, 0.38, 6, 0, -0.98)], 0.1, [0.28, -1.72, 0], TR.cast, { rot: [0, -90, 0], bevel: 0.03 }));
  // 무릎 톱니를 돌리는 작은 톱니
  gear(f, [0, -1.92, 0], 0.27, 0.34, 8, { rot: [0, 90, 0], spokes: 0 });
  return s;
}

/** 정강이. 무릎이 원점이다. */
export function walkerShin(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  gear(f, [0, 0, 0], 0.62, 0.26, 16, { rot: [0, 90, 0], spokes: 0, from: -5, to: 7 });
  axle(f, [0, 0, 0], 0.3, 1.0, { seg: 12 });
  // 가는 기둥과, 그 앞을 덮은 휜 판
  f.shell({ closed: true, plain: true, paint: TR.iron, bevel: 0.03, bend: 26, stations: [{ y: -0.4, ring: oval(0.17, 0.26, 3, 4) }, { y: -1.4, ring: oval(0.17, 0.2, 3, 4) }, { y: -2.86, ring: oval(0.15, 0.17, 3, 4) }] });
  const guard = (w: number, d: number, k: number): Knot[] => [...arc(-104, -22, w, d, { n: 3 }), [0, d + k, 0.04], ...arc(22, 104, w, d, { n: 3 })];
  f.shell({
    thick: 0.09, plain: true, paint: TR.shell, back: TR.dark, bevel: 0.04, bend: 22,
    stations: [{ at: [0, -2.62, 0.02], ring: guard(0.24, 0.26, 0.04) }, { at: [0, -1.5, 0.06], ring: guard(0.33, 0.38, 0.08) }, { at: [0, -0.62, 0.12], ring: guard(0.38, 0.4, 0.06) }],
    hi: [[0, 0.9], [0.5, 1], [1, 0.9]], hem: { width: [0, 0, 0.1, 0.1], height: 0.045, paint: TR.trim },
  });
  strut(f, [0, -0.52, -0.42], [0, -2.72, -0.2], 0.14, { seg: 8 });
  axle(f, [0, -3.1, 0], 0.25, 0.74, { seg: 10 });
  return s;
}

/** 발. 발목이 원점이고 바닥은 0.75 아래다. 앞발톱 둘과 뒷발톱 하나로 땅을 움킨다. */
export function walkerFoot(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.75], [0.5, -0.75], [0.56, -0.68], [0.5, -0.5], [0.3, -0.36], [0.24, -0.1]], TR.cast, { seg: 14, paints: { 0: TR.iron, 1: TR.iron } });
  sym(s, (k) => k.extrude([[0.3, -0.42], ...bow(80, -80, 0.27, 6), [-0.3, -0.42]], 0.12, [0.3, 0, 0], TR.shell, { rot: [0, -90, 0], bevel: 0.03 }));
  // 발가락은 짧은 지렛대다. 뿌리는 핀에 물리고 끝은 좁아져 땅을 찍는다
  const toe = (w: number, d: number): Knot[] => facets([[-w, -d], [-w, d * 0.2], [0, d], [w, d * 0.2], [w, -d]], 0.03);
  for (const [a, k] of [[32, 1], [-32, 1], [180, 0.84]] as const) {
    const g = f.sub([0, 0, 0], [0, a, 0]);
    g.shell({ closed: true, plain: true, paint: TR.shell, bevel: 0.035, bend: 30, stations: [
      { at: [0, -0.36, 0.28], rot: [90, 0, 0], ring: toe(0.18, 0.17) }, { at: [0, -0.34, 0.74 * k], rot: [100, 0, 0], ring: toe(0.2, 0.2) },
      { at: [0, -0.5, 1.14 * k], rot: [116, 0, 0], ring: toe(0.22, 0.18) }, { at: [0, -0.68, 1.42 * k], rot: [112, 0, 0], ring: toe(0.12, 0.08) },
    ] });
    g.lathe([0, -0.3, 0.4], [[0, -0.32], [0.13, -0.32], [0.13, 0.32], [0, 0.32]], TR.trim, { rot: [0, 0, 90], seg: 8 });
  }
  return s;
}
