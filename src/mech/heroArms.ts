import { arc, oval, type Knot } from '../geo/shell';
import { Sink, type Vec3 } from '../geo/solid';
import { BR, Frame } from './brass';
import { flank } from './plates';
import { bolt, boot, cheek, coil, hose, link, pivot, ram, slew } from './works';

/** 신전 지붕처럼 비스듬히 덮은 어깨. 처마 밑 창살로 증기를 뿜고, 그 아래로 세 겹이 팔을 따라 드리운다. */
export function pauldron(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0.34, 0.1, 0], [0, 0, -17]);
  // 속: 덮개를 받치는 뼈대. 지붕마루까지 닿아야 목 쪽에서 지붕 밑으로 하늘이 비치지 않는다
  f.shell({ closed: true, plain: true, paint: BR.dark, bevel: 0.05, bend: 16, stations: [{ y: -0.8, ring: oval(0.9, 1.0, 2.8) }, { y: 0.1, ring: oval(1.16, 1.3, 2.8) }, { y: 1.38, ring: oval(0.6, 0.74, 2.8) }] });
  // 지붕. 앞뒤 두 귀에 추녀마루가 서고, 처마로 갈수록 휘어 올라가 귀가 들린다
  const eave = (rx: number, rz: number, ear: number, crease = 0.08): Knot[] => [
    [-rx * 0.5, rz * 0.96], [-rx * 0.1, rz], [rx * 0.36, rz * 0.99], [rx * 0.8 + ear, rz * 0.86 + ear, crease],
    [rx * 0.99, rz * 0.4], [rx * 1.03, 0], [rx * 0.99, -rz * 0.4],
    [rx * 0.8 + ear, -rz * 0.86 - ear, crease], [rx * 0.36, -rz * 0.99], [-rx * 0.1, -rz], [-rx * 0.5, -rz * 0.96],
  ];
  const roof = f.shell({
    thick: 0.17, paint: BR.brass, back: BR.dark, bevel: 0.07,
    stations: [{ y: 0, ring: eave(1.98, 2.02, 0.2) }, { y: 0.22, ring: eave(1.7, 1.76, 0.1) }, { y: 0.62, ring: eave(1.4, 1.48, 0.03) }, { y: 1.06, ring: eave(1.1, 1.18, 0) }, { y: 1.42, ring: eave(0.78, 0.86, 0) }],
    // 두 귀는 들리고 그 사이는 처진다
    lo: [[0, 0.05], [0.14, 0], [0.34, 0.1, 1], [0.5, 0], [0.66, 0.1, 1], [0.86, 0], [1, 0.05]],
    // 옆으로 튀는 증기의 틈. 추녀 사이에 세로로 낸 아가미다
    marks: [0.41, 0.435, 0.46, 0.54, 0.565, 0.59].map((k) => ({ s: [k - 0.0075, k + 0.0075] as const, t: [0.4, 0.66] as const, depth: 'open' as const, slope: 0.03, corner: 0.05, paint: BR.bronze })),
    hem: { width: [0.15, 0.15, 0.2, 0], height: 0.075, paint: BR.trim },
  });
  for (const k of [0.24, 0.27, 0.3, 0.7, 0.73, 0.76]) bolt(f.onto(roof.stand(k, 0.24)), [0, 0, 0], 0.055);
  // 지붕마루. 무기가 이 위에 선다
  f.lathe([0, 1.34, 0], [[0.56, 0], [0.8, 0], [0.82, 0.1], [0.72, 0.18], [0.6, 0.18], [0.56, 0.3], [0.34, 0.36], [0, 0.36]], BR.bronze, { seg: 30, paints: { 2: BR.trim, 4: BR.brass, 5: BR.brass } });
  // 처마 밑으로 비어져 나온 청동 띠
  f.shell({ thick: 0.1, plain: true, paint: BR.bronze, back: BR.dark, bevel: 0.035, stations: [{ y: -0.2, ring: eave(1.74, 1.78, 0.04) }, { y: 0.12, ring: eave(1.7, 1.74, 0.02) }] });
  // 처마 밑의 창살과 불빛
  f.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.02, caps: [BR.dark, BR.dark], stations: [{ y: -0.48, ring: oval(1.4, 1.46, 2.5) }, { y: -0.02, ring: oval(1.4, 1.46, 2.5) }] });
  f.shell({ closed: true, plain: true, paint: BR.amber, bevel: 0.01, caps: [false, false], stations: [{ y: -0.34, ring: oval(1.415, 1.475, 2.5) }, { y: -0.28, ring: oval(1.415, 1.475, 2.5) }] });
  for (let i = 0; i <= 20; i++) {
    const a = ((-28 + (236 * i) / 20) * Math.PI) / 180;
    const bow = (v: number): number => Math.sign(v) * Math.abs(v) ** (2 / 2.5);
    f.box([0.07, 0.4, 0.2], [bow(Math.sin(a)) * 1.47, -0.28, bow(Math.cos(a)) * 1.53], BR.trim, { rot: [0, (a * 180) / Math.PI, 0], bevel: 0.015 });
  }
  // 팔을 따라 드리운 세 겹. 아래로 갈수록 좁아져 위팔을 감싼다
  for (const [i, y, h, rx, rz, lean] of [[2, -1.36, 1.0, 1.16, 1.12, 15], [1, -0.92, 0.7, 1.3, 1.28, 11], [0, -0.44, 0.72, 1.42, 1.44, 7]] as const) {
    const g = f.sub([0, y, 0], [0, 0, lean]);
    const last = i === 2;
    const ring = (k: number, keel: number): Knot[] => flank(-20, 200, rx * k, rz * k, keel, { n: 3 });
    const p = g.shell({
      thick: 0.11, paint: i === 1 ? BR.bronze : BR.brass, back: BR.dark, bevel: 0.045, plain: !last,
      stations: [{ y: -h, ring: ring(1.05, 0.16) }, { y: -h * 0.45, ring: ring(1, 0.15) }, { y: 0.06, ring: ring(0.93, 0.12) }],
      lo: last ? [[0, 0.5], [0.24, 0.24], [0.5, 0, 1], [0.76, 0.24], [1, 0.5]] : [[0, 0.2], [0.5, 0, 1], [1, 0.2]],
      hem: { width: [0.09, 0.09, 0.12, 0], height: 0.05, paint: BR.trim },
    });
    for (const k of [0.1, 0.9]) bolt(g.onto(p.stand(k, last ? 0.8 : 0.6)), [0, 0, 0], 0.06);
  }
  return s;
}

/** 위팔. 굴대에 매달린 뼈대를 바깥판이 덮고, 안쪽으로 통과 관이 드러난다. */
export function upperArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.6], [0.5, -0.6], [0.7, -0.5], [0.78, -0.3], [0.8, 0], [0.78, 0.3], [0.7, 0.5], [0.5, 0.6], [0, 0.6]], BR.iron, { rot: [0, 0, 90], seg: 28, paints: { 1: BR.bronze, 6: BR.bronze } });
  slew(f, [0, -0.78, 0], 0.72, 0.3, undefined, { rollers: 12, studs: 10, deep: 0.2 });
  f.lathe([0, 0, 0], [[0.42, -2.2], [0.42, -1.7], [0.5, -1.66], [0.5, -1.46], [0.42, -1.42], [0.42, -0.9]], BR.iron, { seg: 20, paints: { 2: BR.trim } });
  f.shell({ closed: true, plain: true, paint: BR.bronze, bevel: 0.045, bend: 14, stations: [{ y: -2.36, ring: oval(0.72, 0.52, 4) }, { y: -2.06, ring: oval(0.66, 0.54, 3.6) }, { y: -1.8, ring: oval(0.48, 0.48, 3) }] });
  for (const x of [-0.6, 0.6]) cheek(f, [x, -2.75, 0], 0.6, 0.62, 0.22, undefined, { foot: 0.84, holes: false });
  const g = f.shell({
    thick: 0.12, paint: BR.brass, back: BR.dark, bevel: 0.05,
    stations: [{ y: -2.2, ring: flank(-14, 194, 0.84, 0.8, 0.12) }, { y: -1.5, ring: flank(-14, 194, 0.92, 0.9, 0.14) }, { y: -0.9, ring: flank(-14, 194, 0.88, 0.86, 0.12) }],
    lo: [[0, 0.2], [0.5, 0, 1], [1, 0.2]], hem: { width: 0.1, height: 0.05, paint: BR.trim },
  });
  for (const k of [0.28, 0.4, 0.6, 0.72]) bolt(f.onto(g.stand(k, 0.2)), [0, 0, 0], 0.055);
  for (const z of [-0.36, 0.36]) ram(f, [-0.46, -0.96, z], [-0.42, -2.2, z * 0.9], 0.12);
  hose(f, [[-0.62, -0.8, 0], [-0.78, -1.3, 0], [-0.76, -1.9, 0], [-0.52, -2.3, 0]], 0.12, undefined, { rib: 0.08 });
  return s;
}

/** 아래팔. 팔꿈치에서 손목으로 갈수록 벌어지는 토시 위에 방패판을 덧댔다. */
export function foreArm(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  pivot(f, [0, 0, 0], 0.56, 1.72, undefined, { barrel: 0.5, crown: 1.14 });
  // 팔꿈치에서 손목까지의 뼈대
  f.shell({ closed: true, plain: true, paint: BR.iron, bevel: 0.05, bend: 14, stations: [{ y: -2.9, ring: oval(0.46, 0.46, 2.6) }, { y: -1.4, ring: oval(0.44, 0.5, 2.8) }, { y: -0.3, ring: oval(0.36, 0.5, 2.8) }] });
  boot(f, [0, -2.62, 0], [0, -3.02, 0], 0.62, 0.5, 3);
  // 토시. 안쪽은 트여 있다
  const g = f.shell({
    thick: 0.13, paint: BR.brass, back: BR.dark, bevel: 0.05,
    stations: [{ y: -2.78, ring: flank(-68, 248, 1.0, 1.0, 0.1, { n: 5 }) }, { y: -2.36, ring: flank(-68, 248, 0.86, 0.88, 0.1, { n: 5 }) }, { y: -1.5, ring: flank(-68, 248, 0.8, 0.84, 0.1, { n: 5 }) }, { y: -0.7, ring: flank(-68, 248, 0.82, 0.88, 0.1, { n: 5 }) }],
    hi: [[0, 0.72], [0.3, 0.92], [0.5, 1], [0.7, 0.92], [1, 0.72]],
    hem: { width: [0.11, 0.11, 0.16, 0.12], height: 0.06, paint: BR.trim },
    // 앞뒤로 난 긴 창. 속의 관과 용수철이 비친다
    marks: [{ s: [0.12, 0.26], t: [0.3, 0.72], depth: 'open', corner: 0.09, paint: BR.bronze }, { s: [0.74, 0.88], t: [0.3, 0.72], depth: 'open', corner: 0.09, paint: BR.bronze }],
  });
  for (const k of [0.1, 0.16, 0.84, 0.9]) bolt(f.onto(g.stand(k, 0.16)), [0, 0, 0], 0.05);
  for (const z of [-0.56, 0.56]) coil(f, [0.12, -2.0, z], [0.12, -0.9, z], 0.14, 0.035, 8, BR.trim);
  // 바깥의 방패판. 팔꿈치 위로 날처럼 솟는다
  const p = f.sub([0.62, -1.7, 0], [0, 90, 0]);
  const ridge = (w: number, d: number, k: number): Knot[] => [...arc(-72, -20, w, d, { n: 3, pow: 2.4 }), [0, d + k, 0.06], ...arc(20, 72, w, d, { n: 3, pow: 2.4 })];
  const shield = p.shell({
    rot: [2, 0, 0], thick: 0.13, paint: BR.brass, back: BR.dark, bevel: 0.055,
    stations: [{ y: -1.3, ring: ridge(0.76, 0.52, 0.12) }, { y: -0.5, ring: ridge(0.8, 0.54, 0.16) }, { y: 0.6, ring: ridge(0.7, 0.5, 0.18) }, { y: 1.7, ring: ridge(0.42, 0.42, 0.18) }, { y: 2.3, ring: ridge(0.2, 0.34, 0.12) }],
    lo: [[0, 0.1], [0.5, 0, 1], [1, 0.1]], hi: [[0, 0.62], [0.5, 1, 1], [1, 0.62]],
    hem: { width: [0.1, 0.1, 0.13, 0.1], height: 0.055, paint: BR.trim },
  });
  for (const k of [0.2, 0.32, 0.68, 0.8]) bolt(p.onto(shield.stand(k, 0.14)), [0, 0, 0], 0.055);
  // 팔꿈치 뒤를 덮은 마디
  f.shell({ rot: [0, 90, 0], at: [0, 0, 0], thick: 0.1, plain: true, paint: BR.bronze, bevel: 0.04, stations: [{ y: -0.72, ring: arc(42, 138, 0.94, 0.84, { n: 5 }) }, { y: 0, ring: arc(48, 132, 0.98, 0.78, { n: 5 }) }, { y: 0.42, ring: arc(56, 124, 0.84, 0.66, { n: 5 }) }], hem: { width: 0.08, height: 0.045, paint: BR.trim } });
  // 팔꿈치 뒤로 솟은 지느러미. 토시의 능선을 이어받아 칼 든 팔이 어디를 향하는지 멀리서도 읽힌다
  const fin = (w: number, d: number): Knot[] => ([[-w, -d * 0.3], [0, -d], [w, -d * 0.3], [w * 0.7, d], [-w * 0.7, d]] as const).map(([x, z]) => [x, z, 0.02]);
  f.shell({ closed: true, plain: true, paint: BR.brass, bevel: 0.03, stations: [{ at: [0, -1.72, -0.86], rot: [-6, 0, 0], ring: fin(0.09, 0.12) }, { at: [0, -0.86, -1.02], rot: [-10, 0, 0], ring: fin(0.17, 0.34) }, { at: [0, -0.1, -1.24], rot: [-22, 0, 0], ring: fin(0.18, 0.4), crease: 0.03 }, { at: [0, 0.46, -1.54], rot: [-34, 0, 0], ring: fin(0.13, 0.26) }, { at: [0, 0.86, -1.84], rot: [-40, 0, 0], ring: fin(0.03, 0.05) }] });
  for (const x of [-1, 1]) f.shell({ closed: true, plain: true, paint: BR.bronze, bevel: 0.03, stations: [{ at: [x * 0.17, -1.3, -0.84], rot: [-8, 0, 0], ring: fin(0.08, 0.16) }, { at: [x * 0.21, -0.5, -1.0], rot: [-12, 0, 0], ring: fin(0.1, 0.32) }, { at: [x * 0.17, 0.08, -1.18], rot: [-24, 0, 0], ring: fin(0.05, 0.16) }] });
  pivot(f, [0, -0.42, -1.02], 0.13, 0.66, undefined, { studs: 0 });
  for (const z of [-0.34, 0, 0.34]) hose(f, [[-0.42, -0.5, z], [-0.7, -1.0, z], [-0.74, -1.8, z], [-0.56, -2.5, z * 0.9]], z ? 0.11 : 0.14, undefined, { rib: z ? 0 : 0.08 });
  return s;
}

/** 손. 손가락은 z축으로 놓인 자루를 감아쥔다. */
export function hand(): Sink {
  const s = new Sink();
  const f = new Frame(s, [0, 0, 0]);
  f.lathe([0, 0, 0], [[0, -0.34], [0.34, -0.34], [0.44, -0.24], [0.47, -0.08], [0.44, 0.08], [0.34, 0.2], [0, 0.22]], BR.iron, { seg: 22 });
  f.lathe([0, 0.02, 0], [[0.42, -0.08], [0.52, -0.07], [0.54, 0], [0.52, 0.07], [0.42, 0.08]], BR.trim, { seg: 22 });
  // 손등
  f.shell({ closed: true, plain: true, paint: BR.bronze, bevel: 0.05, stations: [{ y: -0.94, ring: oval(0.23, 0.58, 4) }, { y: -0.56, ring: oval(0.27, 0.56, 4) }, { y: -0.22, ring: oval(0.25, 0.42, 3.4) }], at: [0.14, 0, 0] });
  f.shell({
    at: [0.14, 0, 0], thick: 0.08, plain: true, paint: BR.brass, bevel: 0.035,
    stations: [{ y: -0.96, ring: flank(36, 144, 0.36, 0.68, 0.07, { pow: 3, n: 3, near: 24 }) }, { y: -0.56, ring: flank(36, 144, 0.38, 0.66, 0.08, { pow: 3, n: 3, near: 24 }) }, { y: -0.14, ring: flank(36, 144, 0.34, 0.5, 0.07, { pow: 3, n: 3, near: 24 }) }],
    lo: [[0, 0.12], [0.5, 0, 1], [1, 0.12]], hem: { width: 0.06, height: 0.035, paint: BR.trim },
  });
  const finger = (joints: readonly Vec3[], w: number, d: number): void => {
    for (let i = 0; i + 1 < joints.length; i++) {
      const k = 1 - i * 0.07;
      link(f, joints[i]!, joints[i + 1]!, w * k, d * k, w * k * 0.92, d * k * 0.88, i % 2 ? BR.bronze : BR.brass);
    }
    for (const at of joints.slice(0, -1)) f.lathe(at, [[0, -d * 0.56], [d * 0.46, -d * 0.56], [d * 0.54, -d * 0.46], [d * 0.54, d * 0.46], [d * 0.46, d * 0.56], [0, d * 0.56]], BR.trim, { rot: [90, 0, 0], seg: 12 });
  };
  for (let i = 0; i < 4; i++) {
    const z = 0.42 - i * 0.28;
    finger([[0.24, -0.9, z], [0.2, -1.24, z], [-0.16, -1.38, z * 0.96], [-0.38, -1.14, z * 0.92], [-0.34, -0.9, z * 0.92]], 0.27, 0.245);
  }
  finger([[-0.04, -0.42, 0.42], [-0.32, -0.62, 0.56], [-0.46, -0.9, 0.44], [-0.36, -1.1, 0.28]], 0.27, 0.27);
  return s;
}
