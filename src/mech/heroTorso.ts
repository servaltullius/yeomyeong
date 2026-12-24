import { arc, oval, shape, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { BR, DEG, Frame } from './brass';
import { drape, keeled, sym, vent } from './plates';
import { bolt, bolts, boot, cog, fins, hose, pivot, ram, slew } from './works';

/** 화로가 박히는 자리(가슴뼈 기준)와 기운 각도. 어느 계열의 화로든 여기에 맞춘다. */
export const CORE = { at: [0, 1.38, 1.5] as Vec3, lean: [-3, 0, 0] as Vec3 } as const;

/** 가슴에 박은 화로: 팔각 틀, 조리개 날, 눈금 고리, 어두운 우물, 네 발톱이 문 보석. */
export function heroCore(): Sink {
  const s = new Sink();
  const core = new Frame(s, CORE.at, CORE.lean).sub([0, 0, 0], [90, 0, 0]);
  core.lathe([0, -0.2, 0], [[1.32, 0], [1.4, 0.06], [1.4, 0.24], [1.32, 0.34], [1.2, 0.34], [1.16, 0.46], [1.06, 0.5], [0.98, 0.44], [0.96, 0.1]], BR.bronze, { rot: [0, 22.5, 0], seg: 8, paints: { 0: BR.gold, 2: BR.gold, 3: BR.brass, 5: BR.gold, 6: BR.gold, 7: BR.dark } });
  bolts(core, [0, 0.14, 0], 1.26, 4, 0.055, BR.gold, 45);
  // 안으로 감겨드는 조리개 날. 겹친 채로 심장을 죈다
  for (let i = 0; i < 9; i++) {
    const g = core.sub([0, 0.1, 0], [0, (i / 9) * 360, 0]);
    g.extrude([[-0.36, 0.98], [0.3, 1.0], [0.44, 0.74], [0.3, 0.5], [0.02, 0.46], [-0.2, 0.62]], 0.05, [0, 0, 0], i % 3 ? BR.bronze : BR.brass, { rot: [-90 + 7, 0, 5], bevel: 0.015, edgePaint: BR.gold });
  }
  // 세 단으로 좁아지는 우물. 안쪽 단일수록 심장의 빛을 많이 받는다
  core.lathe([0, 0, 0], [[0.8, 0.26], [0.78, 0.12], [0.68, 0.1], [0.64, -0.04], [0.54, -0.06], [0.5, -0.2], [0.34, -0.28], [0, -0.3]], BR.dark, { seg: 28, paints: { 1: BR.trim, 3: BR.bronze, 5: BR.vein } });
  core.lathe([0, 0.24, 0], [[0.84, 0], [0.82, 0.07], [0.75, 0.09], [0.7, 0.05], [0.7, 0]], BR.gold, { seg: 32 });
  // 우물 속에서 도는 톱니의 이
  for (let i = 0; i < 20; i++) core.box([0.1, 0.08, 0.1], [Math.sin((i / 20) * Math.PI * 2) * 0.66, 0.16, Math.cos((i / 20) * Math.PI * 2) * 0.66], BR.trim, { rot: [0, (i / 20) * 360, 0], bevel: 0 });
  // 심장. 깎은 면마다 품은 빛이 다르다
  [9, 4.6, 7, 3.4, 8, 4, 6, 5].forEach((glow, i) => {
    const edge = (k: number, r: number): Knot => [Math.sin(((i + k) / 8) * Math.PI * 2) * r, Math.cos(((i + k) / 8) * Math.PI * 2) * r];
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    core.shell({ plain: true, paint: { ...BR.heart, glow }, bevel: 0, bend: 90, out: [Math.sin(a), 0.3, Math.cos(a)], stations: [[-0.26, 0.34], [0.08, 0.5], [0.34, 0.27]].map(([y, r]) => ({ y: y!, crease: 0.012, ring: [edge(0, r!), edge(1, r!)] })) });
  });
  core.lathe([0, 0.34, 0], [[0.27, 0], [0.12, 0.09], [0, 0.09]], BR.heart, { seg: 8 });
  for (let i = 0; i < 4; i++) {
    const g = core.sub([0, 0.3, 0], [0, i * 90 + 45, 0]);
    g.shell({ closed: true, plain: true, bevel: 0.025, paint: BR.gold, stations: [{ at: [0, 0.04, 0.86], rot: [-20, 0, 0], ring: oval(0.12, 0.1, 3) }, { at: [0, 0.24, 0.72], rot: [-60, 0, 0], ring: oval(0.1, 0.09, 3) }, { at: [0, 0.3, 0.5], rot: [-96, 0, 0], ring: oval(0.075, 0.06, 3) }, { at: [0, 0.24, 0.34], rot: [-120, 0, 0], ring: oval(0.04, 0.03, 3) }] });
  }
  return s;
}

/** 화로를 품은 가슴. 앞판 한가운데에 여덟 모로 난 창으로 화로가 들여다보인다. */
export function chest(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 속통. 판 사이의 그늘이 된다
  f.shell({ closed: true, plain: true, paint: BR.dark, bevel: 0.05, bend: 16, stations: [{ y: 0, ring: oval(1.0, 0.86, 3) }, { y: 0.9, ring: oval(1.42, 1.1, 3) }, { y: 2.2, ring: oval(1.72, 1.16, 3) }, { y: 2.95, ring: oval(1.3, 0.94, 3) }] });
  // 화로가 박히는 어두운 자리. 화로를 뽑으면 드러난다. 뒤를 막아야 허리 쪽에서 심장이 비치지 않는다
  f.sub(CORE.at, CORE.lean).lathe([0, 0, -0.24], [[0, -0.1], [1.24, -0.1], [1.24, 0.16], [1.1, 0.2], [0.94, 0.06], [0, 0.04]], BR.iron, { rot: [90, 0, 0], seg: 24, paints: { 3: BR.dark, 4: BR.dark } });
  // 앞판
  const front = (w: number, d: number, span: number, keel = 0.1): Knot[] => keeled(w, d, keel, { span, pow: 2.5, near: 18, crease: 0.07 });
  const g = f.shell({
    thick: 0.16, paint: BR.brass, back: BR.dark, bevel: 0.06,
    stations: [{ y: 0.12, ring: front(1.42, 1.3, 84) }, { y: 0.8, ring: front(1.74, 1.62, 80, 0.12) }, { y: 1.7, ring: front(2.04, 1.76, 72, 0.12) }, { y: 2.5, ring: front(2.04, 1.58, 64, 0.12) }, { y: 3.02, ring: front(1.7, 1.12, 60) }],
    lo: [[0, 0.14], [0.26, 0.03], [0.5, 0, 1], [0.74, 0.03], [1, 0.14]], hi: [[0, 0.92], [0.24, 1], [0.38, 0.965], [0.5, 0.93, 1], [0.62, 0.965], [0.76, 1], [1, 0.92]],
    hem: { width: [0.17, 0.17, 0.2, 0.17], height: 0.075, paint: BR.trim },
    marks: [
      { s: [0.235, 0.765], t: [0.09, 0.86], depth: -0.09, slope: 0.09, corner: 0.66, paint: BR.bronze },
      { s: [0.275, 0.725], t: [0.14, 0.81], depth: 'open', slope: 0.09, corner: 0.6, paint: BR.gold },
    ],
  });
  for (const k of [0.255, 0.745]) for (const t of [0.3, 0.42, 0.54, 0.66]) bolt(f.onto(g.stand(k, t)), [0, 0, 0], 0.055);
  sym(s, (k) => {
    // 어깨로 뻗는 덧판. 앞판 위에 비스듬히 겹쳐 날개처럼 선다
    k.shell({
      at: [0, 0, 0.06], thick: 0.13, paint: BR.brass, back: BR.dark, bevel: 0.05,
      stations: [{ y: 1.86, ring: [...arc(34, 52, 2.24, 1.96, { n: 3, pow: 2.5 }), [1.98, 1.28, 0.06], ...arc(66, 82, 2.24, 1.92, { n: 3, pow: 2.5 })] }, { y: 2.46, ring: [...arc(27, 48, 2.3, 1.94, { n: 3, pow: 2.5 }), [2.0, 1.3, 0.06], ...arc(64, 80, 2.26, 1.86, { n: 3, pow: 2.5 })] }, { y: 3.02, ring: [...arc(24, 46, 2.1, 1.6, { n: 3, pow: 2.5 }), [1.86, 1.1, 0.06], ...arc(62, 78, 2.08, 1.56, { n: 3, pow: 2.5 })] }, { y: 3.3, ring: [...arc(24, 46, 1.72, 1.16, { n: 3, pow: 2.5 }), [1.54, 0.8, 0.06], ...arc(62, 78, 1.72, 1.12, { n: 3, pow: 2.5 })] }],
      lo: [[0, 0.46], [0.3, 0.16], [0.56, 0, 1], [1, 0.2]], hem: { width: 0.13, height: 0.06, paint: BR.trim },
    });
    // 옆구리의 갈비. 숨 쉬듯 벌어지는 틈으로 속통이 보인다
    for (let i = 0; i < 4; i++) {
      const y = 0.22 + i * 0.36, w = 1.44 + i * 0.13;
      k.shell({ at: [0, y, -0.04], rot: [0, 0, 7], thick: 0.09, plain: true, paint: i % 2 ? BR.bronze : BR.brass, bevel: 0.035, stations: [{ y: 0, ring: arc(62, 150, w + 0.1, 1.42 + i * 0.05, { n: 6, pow: 2.7 }) }, { y: 0.24, ring: arc(62, 150, w, 1.32 + i * 0.05, { n: 6, pow: 2.7 }) }], hem: { width: [0, 0, 0.06, 0], height: 0.035, paint: BR.trim } });
    }
    // 심장의 힘을 나르는 관. 속통에서 앞판 밑으로 나와 화로의 틀로 들어간다
    hose(k, [[0.84, 0.16, 0.56], [1.22, -0.1, 1.1], [1.38, 0.1, 1.52], [1.24, 0.34, 1.78], [0.98, 0.56, 1.72]], 0.13, undefined, { paint: BR.bronze });
    hose(k, [[1.5, 0.16, 0.7], [1.72, 0.4, 1.2], [1.62, 0.78, 1.72], [1.26, 0.98, 1.76]], 0.11, undefined, { paint: BR.dark });
    // 어깨 관절: 맞물려 도는 고리와 그 속의 굴대
    const a = k.sub([1.96, 2.3, 0], [0, 0, -90]);
    slew(a, [0, 0, 0], 1.0, 0.36, undefined, { rollers: 16, studs: 12 });
    a.lathe([0, 0, 0], [[0, -0.3], [0.86, -0.3], [0.86, 0.02], [0.72, 0.12], [0.72, 0.26], [0.6, 0.32], [0.6, 0.7]], BR.iron, { seg: 28, paints: { 2: BR.trim, 4: BR.trim } });
    ram(k, [1.2, 1.1, -0.92], [2.1, 1.92, -0.72], 0.15);
  });
  // 목깃. 앞은 낮고 뒤로 갈수록 솟아 머리를 감싼다
  f.shell({
    at: [0, 2.84, -0.08], thick: 0.13, paint: BR.bronze, back: BR.dark, bevel: 0.05,
    stations: [{ y: 0, ring: arc(28, 332, 1.32, 1.12, { n: 13, pow: 2.3 }) }, { y: 0.5, ring: arc(28, 332, 1.3, 1.14, { n: 13, pow: 2.3 }) }, { y: 1.2, ring: arc(28, 332, 1.5, 1.42, { n: 13, pow: 2.3 }) }],
    hi: [[0, 0.3], [0.14, 0.5], [0.28, 0.66], [0.5, 1], [0.72, 0.66], [0.86, 0.5], [1, 0.3]],
    hem: { width: [0.13, 0.13, 0, 0.15], height: 0.065, paint: BR.trim },
    marks: [0.38, 0.5, 0.62].map((c) => ({ s: [c - 0.042, c + 0.042] as const, t: [0.3, 0.74] as const, depth: 0.05, corner: 0.1, paint: BR.brass })),
  });
  // 등판
  const back = f.shell({
    thick: 0.15, paint: BR.brass, back: BR.dark, bevel: 0.06,
    stations: [{ y: 0.2, ring: arc(108, 252, 1.46, 1.2, { n: 8, pow: 2.7 }) }, { y: 1.2, ring: arc(110, 250, 1.94, 1.44, { n: 8, pow: 2.7 }) }, { y: 2.3, ring: arc(114, 246, 2.1, 1.5, { n: 8, pow: 2.7 }) }, { y: 3.0, ring: arc(116, 244, 1.76, 1.16, { n: 8, pow: 2.7 }) }],
    hem: { width: 0.15, height: 0.065, paint: BR.trim },
    marks: [0.3, 0.38, 0.46].flatMap((t) => [[0.08, 0.2], [0.8, 0.92]].map((k) => ({ s: k as [number, number], t: [t, t + 0.045] as const, depth: 'open' as const, corner: 0.06, paint: BR.bronze }))),
  });
  for (const k of [0.1, 0.18, 0.82, 0.9]) bolt(f.onto(back.stand(k, 0.84)), [0, 0, 0], 0.06);
  return s;
}

/** 허리. 도는 고리 위로 등뼈가 서고, 앞은 겹친 마디가 덮는다. 옆은 비어 통과 관이 보인다. */
export function waist(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  slew(f, [0, -0.06, 0], 1.18, 0.4, undefined, { rollers: 20, studs: 16 });
  slew(f, [0, 1.42, 0], 1.02, 0.32, undefined, { rollers: 16, studs: 12 });
  // 위쪽 고리 속을 막은 판. 가슴을 젖히면 벌어진 틈으로 등뼈 속이 보인다
  f.lathe([0, 1.44, 0], [[0, -0.02], [0.84, 0], [0, 0.02]], BR.dark, { seg: 20 });
  // 등뼈
  for (let i = 0; i < 6; i++) f.lathe([0, 0.12 + i * 0.22, -0.16], [[0.42, 0], [0.62, 0.03], [0.66, 0.08], [0.62, 0.14], [0.44, 0.17], [0.44, 0.22]], i % 2 ? BR.iron : BR.bronze, { seg: 20 });
  boot(f, [0, 0.1, 0.1], [0, 1.3, 0.1], 0.78, 0.74, 6);
  for (let i = 0; i < 3; i++) {
    f.shell({ at: [0, 0.14 + i * 0.4, 0], rot: [-3, 0, 0], thick: 0.09, plain: true, paint: i === 1 ? BR.bronze : BR.brass, back: BR.dark, bevel: 0.035, stations: [{ y: -0.06, ring: keeled(1.14 + i * 0.05, 1.12 + i * 0.05, 0.12, { span: 58, near: 16, n: 3 }) }, { y: 0.44, ring: keeled(1.04 + i * 0.05, 0.98 + i * 0.05, 0.1, { span: 58, near: 16, n: 3 }) }], lo: [[0, 0.3], [0.5, 0, 1], [1, 0.3]], hem: { width: [0.06, 0.06, 0.09, 0], height: 0.04, paint: BR.trim } });
  }
  sym(s, (k) => {
    // 엇갈려 버틴 유압 통. 허리를 비트는 것이 이것이다
    ram(k, [1.0, 0.1, 0.42], [0.96, 1.34, -0.34], 0.14);
    ram(k, [0.82, 0.1, -0.56], [0.86, 1.34, 0.3], 0.12);
    hose(k, [[0.6, 0.06, -0.94], [0.86, 0.5, -1.1], [0.84, 1.0, -1.08], [0.6, 1.44, -0.92]], 0.12, undefined, { rib: 0.08 });
  });
  return s;
}

export function hips(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  // 골반: 두 엉덩이 축을 이은 안장
  f.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.05, bend: 14, stations: [{ y: -0.92, ring: oval(0.36, 0.56, 3) }, { y: -0.6, ring: oval(0.62, 0.76, 3) }, { y: -0.1, ring: oval(1.0, 0.94, 3) }, { y: 0.4, ring: oval(1.24, 1.06, 3) }] });
  sym(s, (k) => {
    pivot(k, [1.04, -0.35, 0], 0.62, 0.92, undefined, { barrel: 0.3, studs: 8 });
    hose(k, [[0.5, 0.2, -0.96], [0.72, -0.3, -1.06], [0.86, -0.8, -0.8], [0.9, -1.1, -0.5]], 0.12);
  });
  // 허리띠: 위아래로 테를 두른 넓은 고리
  const belt = f.shell({
    closed: true, paint: BR.brass, bevel: 0.05, plain: true, caps: [BR.bronze, BR.pit],
    stations: [{ y: 0.06, ring: oval(1.72, 1.34, 2.9, 16) }, { y: 0.38, ring: oval(1.68, 1.3, 2.9, 16) }, { y: 0.72, ring: oval(1.5, 1.16, 2.9, 16) }], hem: { width: [0, 0, 0.13, 0.12], height: 0.07, paint: BR.trim },
  });
  // 띠를 따라 도는 꺾인 새김
  for (let i = 0; i < 18; i++) {
    const a = i / 18 + 1 / 36;
    if (Math.abs(a - 0.5) < 0.1) continue;
    const u = 0.017, [lo, hi] = i % 2 ? [0.28, 0.7] : [0.7, 0.28];
    f.ribbon(belt, { path: [[a - u * 1.4, lo], [a - u * 1.4, hi], [a + u, hi], [a + u, (lo + hi) / 2], [a - u * 0.2, (lo + hi) / 2]], width: 0.05, height: 0.045, paint: BR.trim });
  }
  // 허리띠 쇠: 여덟 모 방패에 작은 심장을 물렸다
  const b = f.sub([0, 0.32, 1.49], [-4, 0, 0]);
  const oct = (w: number, h: number, c: number): Knot[] => ([[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]] as const).map(([x, z]) => [x, z, 0.04]);
  b.shell({ closed: true, plain: true, bevel: 0.05, paint: BR.bronze, rot: [90, 0, 0], stations: [{ y: -0.2, ring: oct(0.8, 0.6, 0.26) }, { y: 0.1, ring: oct(0.76, 0.56, 0.25), crease: 0.04 }, { y: 0.2, ring: oct(0.6, 0.42, 0.19) }] });
  b.shell({ closed: true, plain: true, bevel: 0.035, paint: BR.trim, rot: [90, 0, 0], stations: [{ y: 0.16, ring: oct(0.44, 0.34, 0.15) }, { y: 0.3, ring: oct(0.38, 0.28, 0.13) }] });
  b.lathe([0, 0, 0.3], [[0.2, 0], [0.2, 0.06], [0.14, 0.09], [0, 0.05]], BR.trim, { rot: [90, 0, 0], seg: 20, paints: { 2: BR.dark } });
  b.gem([0, 0, 0.36], 0.14, 0.28, BR.heart, [90, 0, 0], 8);
  for (const x of [-0.6, 0.6]) bolt(b.sub([x, 0, 0.17], [90, 0, 0]), [0, 0, 0], 0.07);
  // 두 다리 사이로 드리운 앞치마. 짧은 마디 밑에 경첩으로 긴 판이 걸리고, 그 뒤로 청동 판이 한 겹 더 비어져 나온다
  drape(f, [0, -0.98, 1.44], [1, 0, 0], 0.7, 0.6, 2.36, { point: 0.34, flare: 0.62, keel: 0.08, span: 80, paint: BR.bronze, plain: true });
  const apron = drape(f, [0, -0.96, 1.6], [0, 0, 0], 0.72, 0.62, 2.14, { point: 0.36, flare: 0.66, keel: 0.13, span: 78 });
  drape(f, [0, -0.2, 1.5], [-5, 0, 0], 0.76, 0.62, 0.92, { point: 0.22, flare: 1.02, keel: 0.12, span: 78, plain: true });
  pivot(f, [0, -0.98, 1.32], 0.15, 1.5, undefined, { studs: 0 });
  for (const k of [0.3, 0.4, 0.6, 0.7]) bolt(f.onto(apron.stand(k, 0.84)), [0, 0, 0], 0.05);
  return s;
}

/** 허벅지 앞을 덮는 굽은 판. 짧은 마디 밑으로 긴 판이 나온다. 짧게 끊어 허벅지가 드러난다. */
export function skirtFront(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const g = drape(f, [0.24, -0.34, 0.56], [-9, 24, 2], 0.9, 0.8, 1.84, { flare: 1.1, span: 72, point: 0.2, keel: 0.13 });
  drape(f, [0.24, 0.12, 0.62], [-9, 24, 2], 0.9, 0.78, 0.7, { flare: 1.08, span: 72, point: 0.24, paint: BR.bronze, plain: true });
  for (const k of [0.14, 0.22, 0.78, 0.86]) bolt(f.onto(g.stand(k, 0.7)), [0, 0, 0], 0.05);
  return s;
}

/** 골반 옆을 덮는 네 마디. 새우 등처럼 겹쳐 접히고, 그 틈으로 옆으로 튀는 증기를 뿜는다. */
export function skirtSide(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  const p = f.sub([0.46, 0, -0.06], [0, 90, 0]);
  for (let i = 3; i >= 0; i--) {
    const y = 0.34 - i * 0.66, k = 1.0 + i * 0.07;
    drape(p, [0, y, 0.42 + i * 0.1], [-7 - i * 1.5, 0, 0], 1.26 * k, 0.72 * k, i === 3 ? 0.98 : 0.86, { flare: 1.08, span: 78, point: i === 3 ? 0.3 : 0.12, keel: 0.1, paint: i % 2 ? BR.bronze : BR.brass, plain: true, hem: [0.08, 0.08, 0.12, 0] });
  }
  // 판의 뒤끝을 물고 선다. 더 앞이면 판이 입속을 가로지른다
  for (const [y, z] of [[-0.42, -1.4], [-1.16, -1.5]] as const) vent(f, [0.42, y, z], [76, 0, 4], 0.28, 0.44);
  // 옆으로 튀는 증기의 구멍. 판 안쪽에 들어 있고 틈으로만 보인다
  f.box([0.3, 0.26, 0.9], [0.66, -0.42, -0.06], BR.dark, { bevel: 0.03 });
  for (let i = 0; i < 5; i++) f.box([0.36, 0.28, 0.05], [0.68, -0.42, -0.44 + i * 0.19], BR.trim, { bevel: 0 });
  return s;
}

/** 꼬리뼈를 덮는 판. 가운데는 두 마디로 길게 늘어지고 양옆은 비스듬히 벌어진다. */
export function skirtBack(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  sym(s, (k) => {
    const g = drape(k, [0.84, 0.12, -0.4], [-10, 154, 0], 0.74, 0.66, 2.36, { span: 74, flare: 1.14, paint: BR.bronze, point: 0.2, keel: 0.1 });
    for (const t of [0.8, 0.88]) bolt(k.onto(g.stand(0.5, t, 0.02)), [0, 0, 0], 0.05);
  });
  drape(f, [0, -1.3, -0.94], [-15, 180, 0], 0.68, 0.6, 1.8, { span: 74, flare: 0.78, point: 0.34, keel: 0.13 });
  drape(f, [0, 0.0, -0.68], [-9, 180, 0], 0.76, 0.62, 1.5, { span: 74, flare: 1.02, point: 0.2, keel: 0.13 });
  pivot(f, [0, -1.34, -0.9], 0.14, 1.5, undefined, { studs: 0 });
  return s;
}

/** 등의 증기 솥. 세로로 갈라진 두꺼운 문짝 두 장 사이로 화덕과 도는 조속기가 보인다. */
export function pack(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.05, stations: [{ y: -0.95, ring: shape(oval(1.3, 0.42, 4), 1, 1, 0, -0.26) }, { y: 1.15, ring: shape(oval(1.36, 0.42, 4), 1, 1, 0, -0.26) }] });
  const z = -0.96;
  // 속통과 아래위의 마개
  f.lathe([0, 0, z], [[0, -1.62], [0.34, -1.6], [0.62, -1.46], [0.8, -1.24], [0.84, -1.0], [0.84, 1.0], [0.78, 1.22], [0.66, 1.36], [0.4, 1.46], [0.4, 1.62], [0.54, 1.66], [0.54, 1.8], [0.3, 1.9], [0, 1.92]], BR.dark, { seg: 28, paints: { 0: BR.bronze, 1: BR.bronze, 2: BR.bronze, 6: BR.bronze, 7: BR.bronze, 9: BR.trim, 10: BR.trim, 11: BR.trim, 12: BR.bronze } });
  // 화덕. 살창 너머로 불이 보인다
  f.shell({ plain: true, paint: BR.amber, bevel: 0.01, at: [0, 0, z], stations: [{ y: -0.94, ring: arc(160, 200, 0.87, 0.87, { n: 4 }) }, { y: 0.94, ring: arc(160, 200, 0.87, 0.87, { n: 4 }) }] });
  for (let i = 0; i < 8; i++) f.box([0.62, 0.07, 0.12], [0, -0.84 + i * 0.24, z - 0.88], BR.iron, { rot: [18, 0, 0], bevel: 0.015 });
  sym(s, (k) => {
    // 배부른 문짝. 맞닿는 가장자리가 두껍다
    const leaf = (r: number): Knot[] => arc(74, 170.5, r, r, { n: 7 });
    const door = k.shell({
      at: [0, 0, z], thick: 0.17, paint: BR.brass, back: BR.iron, bevel: 0.055,
      stations: [{ y: -1.26, ring: leaf(0.86) }, { y: -0.82, ring: leaf(1.08) }, { y: 0, ring: leaf(1.17) }, { y: 0.82, ring: leaf(1.08) }, { y: 1.24, ring: leaf(0.86) }],
      lo: [[0, 0.06], [0.7, 0], [1, 0.07]], hi: [[0, 0.94], [0.7, 1], [1, 0.93]],
      hem: { width: [0, 0.17, 0.12, 0.12], height: 0.07, paint: BR.trim },
    });
    for (const t of [0.42, 0.5, 0.58]) bolt(k.onto(door.stand(0.955, t)), [0, 0, 0], 0.05);
    // 문짝을 문 돌쩌귀 띠. 아래 것이 굵다
    for (const [y, h, r] of [[-0.62, 0.17, 1.13], [0.66, 0.11, 1.12]] as const) k.shell({ at: [0, y, z], thick: 0.09, plain: true, paint: BR.bronze, bevel: 0.03, stations: [{ y: -h, ring: arc(86, 150, r + 0.08, r + 0.08, { n: 5 }) }, { y: h, ring: arc(86, 150, r + 0.08, r + 0.08, { n: 5 }) }], lo: [[0, 0], [0.62, 0, 1], [1, 0.24]], hi: [[0, 1], [0.62, 1, 1], [1, 0.76]] });
  });
  // 조속기. 추 둘이 벌어지며 불을 고른다
  const g = f.sub([0, 0.06, z - 1.1]);
  g.lathe([0, 0, 0], [[0.045, -0.5], [0.045, 0.5]], BR.rod, { seg: 10 });
  for (const y of [-0.5, 0.44]) g.lathe([0, y, 0], [[0, -0.06], [0.11, -0.04], [0.11, 0.05], [0, 0.08]], BR.trim, { seg: 14 });
  for (const x of [1, -1]) {
    g.tube([[0, 0.4, 0], [x * 0.1, 0.16, 0], [x * 0.03, -0.24, 0]], 0.026, BR.trim, { seg: 6, steps: 8 });
    g.lathe([x * 0.1, 0.12, 0], [[0, -0.1], [0.07, -0.07], [0.1, 0], [0.07, 0.07], [0, 0.1]], BR.gold, { seg: 14 });
  }
  sym(s, (k) => {
    // 옆에 매단 압력통
    k.lathe([1.46, 0.06, -0.72], [[0, -1.14], [0.22, -1.1], [0.38, -0.96], [0.47, -0.72], [0.47, 0.72], [0.38, 0.94], [0.22, 1.06], [0.14, 1.08], [0.14, 1.22], [0, 1.22]], BR.bronze, { seg: 26, paints: { 7: BR.trim, 8: BR.trim } });
    for (const y of [-0.5, 0.56]) {
      k.lathe([1.46, y, -0.72], [[0.45, -0.1], [0.54, -0.08], [0.54, 0.08], [0.45, 0.1]], BR.trim, { seg: 26 });
      k.box([0.5, 0.18, 0.3], [1.06, y, -0.5], BR.iron, { bevel: 0.04 });
    }
    hose(k, [[1.46, 1.2, -0.72], [1.46, 1.62, -0.76], [1.1, 1.86, -0.9], [0.5, 1.76, -0.96]], 0.12, undefined, { paint: BR.bronze });
    hose(k, [[1.5, -1.0, -0.7], [1.42, -1.42, -0.8], [1.06, -1.46, -0.94], [0.86, -1.1, -1.0]], 0.13);
    fins(k, [1.02, 1.28, -0.2], oval(0.5, 0.34, 3.4), 5, 0.13, 0.06, BR.brass, BR.dark, 0.9);
    vent(k, [0.72, -1.24, -0.98], [26, 0, 0], 0.6, 0.86);
  });
  // 밸브 손잡이와 압력계. 둘 다 왼쪽에 모았다. 손잡이는 문짝의 귀퉁이 위로 뜨고, 압력계는 후광의 크랭크 팔이 지나지 않는 압력통 뒷면에 붙는다
  const v = f.sub([0.62, 1.14, -1.66], [-52, 34, 0]);
  v.lathe([0, 0, 0], [[0.1, -0.3], [0.1, 0.28], [0.14, 0.3], [0.14, 0.38], [0, 0.4]], BR.iron, { seg: 12, paints: { 2: BR.trim, 3: BR.trim } });
  cog(v, [0, 0.32, 0], 0.27, 0.08, 8, undefined, { rot: [90, 0, 0], spokes: 4, rim: 0.12 });
  const dial = f.sub([1.56, 0.04, -1.2], [-80, -14, 0]);
  dial.lathe([0, 0, 0], [[0.16, -0.24], [0.2, -0.06], [0.25, -0.02], [0.27, 0.06], [0.23, 0.1], [0.2, 0.05], [0, 0.05]], BR.bronze, { seg: 22, paints: { 2: BR.trim, 3: BR.trim, 5: BR.rod } });
  for (let i = 0; i < 7; i++) dial.box([0.018, 0.02, 0.05], [Math.sin((i * 42 - 126) * DEG) * 0.16, 0.055, Math.cos((i * 42 - 126) * DEG) * 0.16], BR.dark, { rot: [0, i * 42 - 126, 0], bevel: 0 });
  dial.box([0.02, 0.025, 0.17], [0.04, 0.062, 0.05], BR.dark, { rot: [0, 38, 0], bevel: 0 });
  return s;
}

/** 허리 뒤로 늘어진 마디 꼬리. 흔들리며 몸의 균형을 잡는다. */
export function tail(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  pivot(f, [0.3, -0.16, 0], 0.26, 0.9, undefined, { studs: 0 });
  for (let i = 0; i < 6; i++) {
    const w = 0.52 - i * 0.056, y = -0.42 - i * 0.5;
    const g = f.sub([0.4, y, -0.1 - i * 0.03], [-4, 180, 0]);
    g.shell({ thick: 0.09, plain: true, paint: i % 2 ? BR.bronze : BR.brass, back: BR.dark, bevel: 0.035, stations: [{ y: -0.58, ring: keeled(w * 1.12, 0.4, 0.12, { span: 88, near: 18, n: 3, dz: -0.2 }) }, { y: 0.02, ring: keeled(w * 0.9, 0.32, 0.08, { span: 88, near: 18, n: 3, dz: -0.2 }) }], lo: [[0, 0.3], [0.5, 0, 1], [1, 0.3]], hem: { width: [0.05, 0.05, 0.08, 0], height: 0.035, paint: BR.trim } });
    f.lathe([0.4, y - 0.3, 0], [[0.12, -0.24], [0.2, -0.18], [0.2, 0.18], [0.12, 0.24]], BR.iron, { seg: 12 });
  }
  for (const x of [1, -1]) f.sub([0.4, -3.02, -0.16], [0, 0, x * 38]).extrude([[-0.02, 0.1], [0.2, -0.1], [0.26, -0.62], [0.14, -0.92], [0.04, -0.5], [-0.12, -0.2]].map(([a, b]) => [a! * x, b!] as const), 0.06, [0, 0, 0], BR.brass, { rot: [0, 90, 0], bevel: 0.022, edgePaint: BR.trim });
  f.shell({ closed: true, plain: true, paint: BR.trim, bevel: 0.04, at: [0.4, -3.36, -0.16], stations: [{ y: -0.78, ring: oval(0.07, 0.05, 2) }, { y: -0.3, ring: oval(0.3, 0.2, 2.6), crease: 0.04 }, { y: 0.06, ring: oval(0.2, 0.16, 2.6) }] });
  return s;
}
