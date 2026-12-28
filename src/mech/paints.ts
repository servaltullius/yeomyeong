import type { Swap } from '../geo/repaint';
import type { Paint } from '../geo/solid';
import { BR } from './brass';
import { MU, SPOIL } from './foePaint';

/** 도시를 지키는 자동인형. 상아빛과 밝은 금빛은 주인공만 쓰고, 이쪽은 그을린 청동에 붉은 불을 켠다. */
export const GUARD = {
  /** 겉판. 하늘만 비치는 그늘에서도 묵은 청동의 갈색이 남는다. */
  shell: { color: 0x8f7350, metal: 0.9, rough: 0.44 },
  under: { color: 0x4a392a, metal: 0.88, rough: 0.5 },
  rim: { color: 0xb0935c, metal: 0.95, rough: 0.32 },
  /** 겨누는 눈. */
  eye: { color: 0xff4a1c, metal: 0, rough: 0.3, glow: 14 },
  /** 화구의 창살 사이로 새는 잔불. */
  ember: { color: 0xff6a2a, metal: 0, rough: 0.4, glow: 3.5 },
  /** 불을 뿜는 구멍의 달아오른 안벽. 등이 아니라 달군 쇠로 보일 만큼만 밝다. */
  hot: { color: 0xff6a2a, metal: 0, rough: 0.4, glow: 1.6 },
} as const satisfies Record<string, Paint>;

/** 세 번째 거신의 틀에서 깎은 부품의 물감. 여명이 달면 이 빛깔이고, 세 번째 거신의 몸에서는 SHROUD가 녹청으로 바꾼다. 어두운 녹청을 옥빛이 나도록 닦아, 상아빛 몸에 박아도 뜯어 온 것이 한눈에 보인다. */
export const AFTER = {
  /** 큰 판. */
  silver: { color: 0x4fae9c, metal: 0.45, rough: 0.4 },
  /** 그 밑으로 겹친 판. */
  indigo: { color: 0x235c55, metal: 0.6, rough: 0.44 },
  deep: { color: 0x2a2d30, metal: 0.8, rough: 0.48 },
  /** 현과 살. */
  pale: { color: 0xd4ded6, metal: 0.85, rough: 0.26 },
  /** 잎처럼 말린 판의 테와 뿔. */
  copper: { color: 0xd3a552, metal: 0.95, rough: 0.28 },
  /** 부채처럼 접히는 막의 그늘진 쪽. */
  shade: { color: 0x43998a, metal: 0.45, rough: 0.44 },
  /** 뿔과 굽쇠와 칼. 큰 판과 달리 쇠의 빛으로 남는다. */
  steel: { color: 0xbfc6bf, metal: 0.88, rough: 0.28 },
  /** 가면. 쇠가 아니라 구운 상아라 하늘을 비추지 않고, 어느 빛에서나 몸에서 가장 밝다. */
  mask: { color: 0xe8dfc6, metal: 0.1, rough: 0.46 },
} as const satisfies Record<string, Paint>;

/** 심장이 없는 세 번째 거신의 빛. 가둔 불이 보랏빛으로 탄다. */
export const GHOST = {
  eye: { color: 0xb59cff, metal: 0, rough: 0.3, glow: 18 },
  heart: { color: 0x9a78ff, metal: 0, rough: 0.3, glow: 11 },
  core: { color: 0xbda8ff, metal: 0, rough: 0.3, glow: 5 },
  line: { color: 0xa68cff, metal: 0, rough: 0.3, glow: 3.4 },
} as const satisfies Record<string, Paint>;

/** 세 번째 거신의 깊은 목에 남은 불. 등이 아니라 달군 쇠로 보일 만큼만 밝다. 여명이 달면 숯불이고, 제 몸에서는 보랏빛이다. */
export const COAL: Paint = { color: 0xff8a34, metal: 0, rough: 0.5, glow: 0.9 };

/** 세 번째 거신의 몸빛. 바다 밑에서 건져 올린 구리에 녹청이 뒤덮였다. 여명은 상아빛, 묵언은 붉은 구리라 셋이 색으로 갈린다. 창백한 것은 얼굴과 현과 테에만 남는다. */
export const PATINA = {
  silver: { color: 0x4c8f82, metal: 0.5, rough: 0.5 },
  indigo: { color: 0x1f4a45, metal: 0.5, rough: 0.52 },
  deep: { color: 0x141c1c, metal: 0.7, rough: 0.52 },
  pale: { color: 0xbcc6c0, metal: 0.88, rough: 0.28 },
  copper: { color: 0x35776c, metal: 0.5, rough: 0.5 },
  shade: { color: 0x447f74, metal: 0.5, rough: 0.54 },
  steel: { color: 0xa2aaa6, metal: 0.84, rough: 0.34 },
  trim: { color: 0x93a49e, metal: 0.86, rough: 0.34 },
  iron: { color: 0x364242, metal: 0.9, rough: 0.42 },
} as const satisfies Record<string, Paint>;

/** 여명의 부품과 같은 틀에서 깎은 것을 세 번째 거신의 몸빛으로 바꾼다. 몸과 처음부터 든 무기와 뜯긴 자리, 여명에게서 가져다 단 부품이 모두 이것을 쓴다. */
export const SHROUD: readonly Swap[] = [
  [AFTER.silver, PATINA.silver],
  [AFTER.indigo, PATINA.indigo],
  [AFTER.deep, PATINA.deep],
  [AFTER.pale, PATINA.pale],
  [AFTER.copper, PATINA.copper],
  [AFTER.shade, PATINA.shade],
  [AFTER.steel, PATINA.steel],
  [COAL, { ...GHOST.heart, glow: 0.9 }],
  [BR.ivory, PATINA.silver],
  [BR.bronze, PATINA.indigo],
  [BR.gold, PATINA.trim],
  [BR.trim, PATINA.trim],
  [BR.dark, PATINA.deep],
  [BR.iron, PATINA.iron],
  [BR.heart, GHOST.eye],
  [BR.amber, GHOST.core],
  [BR.vein, GHOST.line],
];

/** 여명에게 맞춰 칠한 묵언의 부품을 묵언의 몸빛으로 되돌린다. */
export const TARNISH: readonly Swap[] = [
  [SPOIL.hull, MU.hull],
  [SPOIL.under, MU.under],
  [SPOIL.rim, MU.rim],
  [BR.ivory, MU.hull],
  [BR.bronze, MU.under],
  [SPOIL.frame, MU.frame],
  [SPOIL.iron, MU.iron],
];

/** 싸움터에서 되찾아 단 여명의 옛 부품. 쪽빛 법랑이라, 처음부터 달고 있던 상아빛 부품과 갈리고 유물의 금박과도 섞이지 않는다. */
const REGAINED: readonly Swap[] = [
  [BR.ivory, { color: 0x2f62ae, metal: 0.2, rough: 0.34 }],
  [BR.bronze, { color: 0x1d3566, metal: 0.6, rough: 0.4 }],
  [BR.crystal, { color: 0x4f86ff, metal: 0.1, rough: 0.06, glow: 1 }],
];

/** 여명이 단 유물. 큰 판은 금박이고, 그 밑으로 비어져 나온 판이 흰 법랑이다. */
const LEAF: Paint = { color: 0xe8b04c, metal: 0.62, rough: 0.3 };
const ENAMEL: Paint = { color: 0xfff6e0, metal: 0.05, rough: 0.22 };
const SHINE: Paint = { color: 0xf8dc92, metal: 0.92, rough: 0.18 };
/** 상대가 제 몸에 단 유물. 윤나는 흑단이라 여명의 금박과 섞이지 않는다. */
const EBONY: Paint = { color: 0x1e1012, metal: 0.82, rough: 0.26 };
const EMBERED: Paint = { color: 0xb0603a, metal: 0.95, rough: 0.28 };
const NAVY: Paint = { color: 0x161e30, metal: 0.8, rough: 0.24 };

/** 유물의 도장. 누가 달았느냐에 따라 빛깔이 갈린다. */
export const PROTO: readonly Swap[] = [
  [BR.ivory, LEAF],
  [BR.bronze, ENAMEL],
  [BR.trim, SHINE],
  [SPOIL.hull, LEAF],
  [SPOIL.under, ENAMEL],
  [AFTER.silver, LEAF],
  [AFTER.shade, LEAF],
  [AFTER.steel, LEAF],
  [AFTER.indigo, ENAMEL],
  [AFTER.pale, ENAMEL],
  [AFTER.copper, SHINE],
  // 묵언의 붉은 판이 흑단이 되고, 그 밑의 판과 뼈가 달군 구리가 된다
  [MU.hull, EBONY],
  [MU.worn, EBONY],
  [MU.soot, EBONY],
  [MU.under, EMBERED],
  [MU.rim, EMBERED],
  [MU.skull, EMBERED],
  [MU.bone, MU.hull],
  [MU.ash, MU.hull],
  [MU.iron, MU.under],
  // 세 번째 거신은 녹청이 앉은 제 몸에 그대로 유물을 단다
  [PATINA.silver, NAVY],
  [PATINA.shade, NAVY],
  [PATINA.copper, PATINA.trim],
  [PATINA.indigo, PATINA.steel],
];

/** 여명이 단 부품의 도장. 생김새가 같은 부품은 이 이름까지 같아야 같은 모양이다. */
export const COATS = { plain: [], regained: REGAINED, relic: PROTO } as const satisfies Record<string, readonly Swap[]>;
export type Coat = keyof typeof COATS;
