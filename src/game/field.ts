// 임무 전장의 표. 건물의 자리와 부대의 자리를 한곳에 적고, 규칙과 그림이 함께 읽는다.
// 남쪽 끝(z가 작은 쪽)의 바깥 뜰에서 북쪽의 신의 광장(원점)으로 나아간다.
import { LORE } from '../lore';
import type { Block, Layout, Room, Scene } from './terrain';
import type { TroopKind } from './troops';

/** 길의 가운데. 광장을 두른 벽이 트인 자리에 맞춘다. */
export const AXIS = 22;

/** 덩어리의 겉모습. 부딪히는 규칙은 보지 않는다. */
export type Skin =
  /** 궤짝과 석재 더미, 저장고, 공방, 돌집, 낮은 석축. */
  | 'stack' | 'tank' | 'hall' | 'tower' | 'berm'
  /** 돌다리와 그 기둥, 기중기의 다리와 들보. */
  | 'deck' | 'pier' | 'leg' | 'beam'
  /** 구역을 가르는 벽과 문틀, 문. */
  | 'wall' | 'post' | 'lintel' | 'gate';

export interface Plot extends Block {
  readonly skin: Skin;
}

/** 길의 가운데를 0으로 한 가로 자리에 놓는다. */
const at = (skin: Skin, u: number, z: number, w: number, d: number, top: number, more: { low?: number; yaw?: number; round?: boolean } = {}): Plot => ({ skin, x: AXIS + u, z, w, d, top, low: more.low ?? 0, yaw: more.yaw ?? 0, ...(more.round ? { round: true } : {}) });
/** 길의 양쪽에 똑같이 놓는다. */
const pair = (skin: Skin, u: number, z: number, w: number, d: number, top: number): Plot[] => [at(skin, -u, z, w, d, top), at(skin, u, z, w, d, top)];

/** 구역과 구역을 가르는 벽. 가운데가 문이다. half는 문의 너비 절반. */
const divide = (z: number, wide: number, half: number, top: number): Plot[] => [
  ...pair('wall', half + 8 + (wide - half - 8) / 2, z, wide - half - 8, 8, top - 8),
  ...pair('post', half + 4, z, 8, 14, top),
  at('lintel', 0, z, half * 2, 12, top, { low: top - 9 }),
];

const YARD: Plot[] = [
  // 둘레의 공방과 남쪽 끝의 가장 큰 공방
  at('hall', 0, -790, 150, 36, 38),
  ...[-734, -676, -612].flatMap((z, i) => [at('hall', -98, z, 38, 54 - i * 2, 30 + i * 5), at('hall', 98, z, 38, 52 + i, 40 - i * 4)]),
  // 궤짝과 석재 더미. 올라설 수 있다
  at('stack', -46, -706, 24.4, 12.6, 10.5), at('stack', -46, -692, 24.4, 12.6, 5.2),
  at('stack', 40, -690, 12.6, 24.4, 13.1, { yaw: 0.2 }),
  at('stack', -8, -652, 24.4, 12.6, 10.5, { yaw: -0.12 }),
  at('stack', 52, -628, 24.4, 12.6, 10.5), at('stack', 52, -614, 24.4, 12.6, 7.9),
  at('stack', -30, -606, 12.6, 24.4, 13.1),
  // 저장고
  at('tank', -56, -648, 24, 24, 25, { round: true }), at('tank', 24, -606, 18, 18, 18, { round: true }),
  // 문형 기중기
  ...[-1, 1].flatMap((k) => [at('leg', k * 66, -672, 6, 6, 40), at('leg', k * 66, -650, 6, 6, 40)]),
  at('beam', 0, -661, 146, 10, 48, { low: 40 }),
];

const TOWN: Plot[] = [
  ...[-530, -474, -414, -364].flatMap((z, i) => [at('tower', -114, z, 38, [50, 54, 58, 42][i]!, [62, 48, 74, 52][i]!), at('tower', 114, z, 38, [50, 54, 58, 42][i]!, [54, 70, 50, 66][i]!)]),
  at('tower', -56, -520, 42, 36, 30), at('tower', 58, -522, 40, 34, 40),
  at('tower', -58, -446, 40, 42, 44), at('tower', 56, -446, 44, 38, 27),
  at('tower', -56, -384, 44, 36, 31), at('tower', 60, -382, 38, 38, 46),
  at('tower', 0, -404, 30, 26, 19),
  // 거리를 가로지르는 돌다리. 아래로 지나가고 위에 올라설 수 있다
  at('deck', 0, -484, 190, 17, 27, { low: 23 }),
  ...pair('pier', 29, -484, 5, 9, 23), ...pair('pier', 88, -484, 5, 9, 23),
];

const PLAZA: Plot[] = [
  ...[-306, -254, -204].flatMap((z, i) => [at('hall', -96, z, 40, [48, 52, 46][i]!, [36, 50, 40][i]!), at('hall', 96, z, 40, [48, 52, 46][i]!, [44, 34, 52][i]!)]),
  at('berm', -40, -290, 24, 8, 12, { yaw: 0.18 }), at('berm', 38, -284, 24, 8, 12, { yaw: -0.25 }),
  at('berm', -36, -228, 20, 8, 12, { yaw: -0.3 }), at('berm', 42, -224, 20, 8, 12, { yaw: 0.2 }),
  at('tank', 0, -262, 15, 15, 20, { round: true }),
];

/** 남쪽부터 차례로. 문 하나를 넘을 때마다 다음 구역이다. */
const GATES = [{ z: -566, half: 22, top: 38 }, { z: -336, half: 22, top: 40 }, { z: -166, half: 24, top: 40 }] as const;

export const PLOTS: readonly Plot[] = [
  ...YARD, ...divide(GATES[0].z, 118, GATES[0].half, GATES[0].top),
  ...TOWN, ...divide(GATES[1].z, 118, GATES[1].half, GATES[1].top),
  ...PLAZA, ...divide(GATES[2].z, 80, GATES[2].half, GATES[2].top),
];

/** 문짝이 다 비켜서기까지(초). 그 전에는 지나가지 못한다. */
export const OPENING = 1.7;

export const DOORS: readonly Plot[] = GATES.map(({ z, half, top }) => at('gate', 0, z, half * 2, 5, top - 9));
/** 문이 열리면 문짝마다 제 너비의 이만큼을 옆으로 미끄러져 벽 속에 든다. */
export const SLID = 0.98;
/** 벽 속에 든 문짝. 벽을 걷으면 드러나므로 함께 걷는다. */
const LEAVES: readonly (Scene & { readonly door: Plot })[] = DOORS.flatMap((door, i) => [-1, 1].map((side) => ({ door, after: i + 1, x: AXIS + (side * door.w * (SLID + 0.5)) / 2, z: door.z, w: door.w / 2, d: door.d, yaw: 0, low: 0, top: door.top })));

/** 광장의 가운데에서 둘레 벽까지. 카메라가 134까지 물러나므로 그 안에는 무릎보다 높은 것을 두지 않는다. */
export const RING = 142;
/** 광장 둘레의 첫 변이 바라보는 방향(도). 여기서 30도마다 한 변이다. */
export const RING_TURN = -7;

/** 광장 둘레의 k번째 변에 선 벽. 변의 가운데를 0으로 한 가로 자리 x0에서 x1까지, 광장 쪽 면에서 deep만큼 두껍다. */
const rampart = (k: number, x0: number, x1: number, deep: number, top: number): Block => {
  const phi = ((RING_TURN + k * 30) * Math.PI) / 180;
  const [s, c, mid, back] = [Math.sin(phi), Math.cos(phi), (x0 + x1) / 2, RING + deep / 2];
  return { x: s * back - c * mid, z: c * back + s * mid, w: x1 - x0, d: deep, yaw: phi + Math.PI, low: 0, top };
};
const gatehouse = (x: number, top: number): Block => ({ x, z: -141.4, w: 21, d: 12, yaw: 0, low: 0, top });

/**
 * 광장 남쪽 길목의 양옆. 부러진 홍예를 받치던 문루 두 채와 그 바깥의 둘레 벽이다.
 * 길 밖이라 몸도 탄도 닿지 않지만, 길목에서 싸우면 카메라가 이 속으로 물러난다. 나머지 둘레는 카메라가 광장 안에만 머물러 닿지 않는다.
 */
export const SCENERY = { gatehouses: [gatehouse(-25, 38), gatehouse(69, 31)], pipes: rampart(5, -34, 37, 17, 21), climb: rampart(7, -37, 22, 13, 23) } as const;
const STANDING: readonly Block[] = [...SCENERY.gatehouses, SCENERY.pipes, SCENERY.climb];

const rect = (after: number, half: number, z0: number, z1: number): Room => ({ after, how: 'rect', x0: AXIS - half, x1: AXIS + half, z0, z1 });

export const FIELD: Layout = {
  blocks: PLOTS,
  gates: DOORS,
  rooms: [
    rect(0, 78, -758, -570),
    rect(1, 19, -574, -556), rect(1, 95, -560, -342),
    rect(2, 19, -346, -326), rect(2, 76, -330, -174),
    rect(3, 21, -178, -60), { after: 3, how: 'disc', x: 0, z: 0, r: 100 },
  ],
  scenery: [...STANDING, ...LEAVES],
};

const NUMBERS = new Map<Block, number>([...PLOTS, ...DOORS, ...STANDING].map((p, i) => [p, i + 1]));
for (const leaf of LEAVES) NUMBERS.set(leaf, NUMBERS.get(leaf.door)!);
/** 건물과 문의 번호. 1부터 센다. 그린 점마다 적어 두어, 맞붙은 이웃을 남기고 한 채만 걷는다. 열린 문짝은 제 문의 번호를 쓴다. */
export const HOMES: ReadonlyMap<Block, number> = NUMBERS;

/** 부대 하나. 가로 자리는 길의 가운데를 0으로 한다. y를 적지 않으면 그 자리의 가장 높은 면에 선다. */
export interface Unit {
  readonly kind: TroopKind;
  readonly u: number;
  readonly z: number;
  readonly y?: number;
}

/** 부대가 나타나는 때. left는 목표가, calm은 기계 전부가 이만큼 남았을 때, below는 목표의 내구가 이 비율 아래로 깎였을 때다. */
export type When = { readonly left: number } | { readonly calm: number } | { readonly below: number };

export interface Wave {
  readonly when: When;
  readonly units: readonly Unit[];
}

/** 구역 하나에서 할 일. */
export interface Stage {
  readonly name: string;
  readonly order: string;
  /** 부숴야 하는 것. 비우면 전부다. */
  readonly target?: TroopKind;
  /** 이 선을 넘으면 싸움이 시작된다. */
  readonly enter: number;
  readonly waves: readonly Wave[];
  /** 끝나면 할 일. */
  readonly next: string;
}

const drone = (u: number, z: number, y = 18): Unit => ({ kind: 'drone', u, z, y });
const walker = (u: number, z: number): Unit => ({ kind: 'walker', u, z });
const turret = (u: number, z: number): Unit => ({ kind: 'turret', u, z });

export const STAGES: readonly Stage[] = [
  {
    ...LORE.places[0], enter: -800,
    waves: [
      { when: { left: 99 }, units: [drone(-20, -650), drone(16, -642, 24), drone(44, -660), walker(12, -638)] },
      { when: { left: 1 }, units: [walker(-52, -606), walker(48, -596), drone(-10, -600, 28), drone(20, -594, 20)] },
      { when: { left: 1 }, units: [drone(-44, -700, 26), drone(44, -704, 30), drone(-24, -716, 20), drone(26, -712, 22), walker(0, -590)] },
      { when: { left: 1 }, units: [walker(-24, -586), walker(26, -588), walker(0, -580), drone(-34, -584, 24), drone(34, -580, 28)] },
    ],
  },
  {
    ...LORE.places[1], target: 'turret', enter: -556,
    waves: [
      { when: { left: 99 }, units: [turret(56, -446), turret(-56, -520), walker(-14, -458), walker(16, -440)] },
      { when: { left: 1 }, units: [turret(0, -404), turret(-58, -446), drone(-26, -430, 34), drone(24, -424, 40), drone(0, -414, 30)] },
      { when: { left: 1 }, units: [turret(-56, -384), turret(60, -382), walker(-20, -362), walker(22, -364), drone(0, -356, 36), drone(30, -360, 30)] },
    ],
  },
  {
    ...LORE.places[2], target: 'bastion', enter: -326,
    waves: [
      { when: { left: 99 }, units: [walker(-30, -246), walker(30, -244), walker(0, -226), drone(-38, -236, 24), drone(38, -236, 28), drone(0, -230, 34)] },
      { when: { calm: 1 }, units: [{ kind: 'bastion', u: 0, z: -196 }] },
      { when: { below: 0.7 }, units: [drone(-40, -196, 26), drone(40, -196, 26), drone(0, -190, 34)] },
      { when: { below: 0.35 }, units: [walker(0, -188), drone(-40, -192, 28), drone(40, -192, 28)] },
    ],
  },
];

/** 뚫은 구역의 수마다 서는 곳. 처음은 바깥 뜰의 남쪽이고, 그다음부터는 넘은 문의 바로 안쪽이다. */
export const STARTS: readonly { readonly x: number; readonly z: number }[] = [{ x: AXIS, z: -738 }, ...GATES.map(({ z }) => ({ x: AXIS, z: z + 15 }))];
/** 문에서 이만큼 들어서면 그 문을 넘은 것이다. */
export const PAST = 7;
/** 이 선을 넘으면 상대가 내려온다. */
export const ARRIVE = -84;
