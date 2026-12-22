import type { Paint } from '../geo/solid';

/** 여명의 도장. 오래 싸운 탁한 흰색. 노을을 받으면 누렇게 뜨지 않도록 차갑게 둔다. */
export const HERO = {
  white: { color: 0xbec5cb, metal: 0.05, rough: 0.42 },
  bone: { color: 0x83878c, metal: 0.15, rough: 0.46 },
  navy: { color: 0x202632, metal: 0.45, rough: 0.34 },
  orange: { color: 0xff6a13, metal: 0.05, rough: 0.34 },
  gold: { color: 0xe6bd6a, metal: 0.95, rough: 0.2 },
  frame: { color: 0x3b3f46, metal: 0.88, rough: 0.36 },
  dark: { color: 0x15171b, metal: 0.7, rough: 0.44 },
  steel: { color: 0x9aa1ab, metal: 0.98, rough: 0.24 },
  eye: { color: 0xa8f7ff, metal: 0, rough: 0.3, glow: 18 },
  sensor: { color: 0x8ff0ff, metal: 0, rough: 0.3, glow: 8 },
  core: { color: 0x7fe9ff, metal: 0, rough: 0.3, glow: 5 },
  line: { color: 0x59dcff, metal: 0, rough: 0.3, glow: 3.2 },
} as const satisfies Record<string, Paint>;

/** 적 중장기. 그을린 철과 말라붙은 붉은색. */
export const FOE = {
  shell: { color: 0x2b2c30, metal: 0.55, rough: 0.46 },
  plate: { color: 0x3d3a3a, metal: 0.5, rough: 0.5 },
  rust: { color: 0x7a1b14, metal: 0.25, rough: 0.48 },
  frame: { color: 0x1c1d20, metal: 0.85, rough: 0.48 },
  dark: { color: 0x0e0f11, metal: 0.6, rough: 0.6 },
  steel: { color: 0x74777d, metal: 0.95, rough: 0.36 },
  brass: { color: 0x8a6a35, metal: 0.9, rough: 0.4 },
  eye: { color: 0xff2a12, metal: 0, rough: 0.3, glow: 16 },
  heat: { color: 0xff5a1c, metal: 0, rough: 0.4, glow: 6 },
} as const satisfies Record<string, Paint>;

/** 고속형 3호기. 해가 진 뒤의 남빛과 은색. */
export const AFTER = {
  indigo: { color: 0x34406e, metal: 0.35, rough: 0.3 },
  deep: { color: 0x171b30, metal: 0.5, rough: 0.36 },
  silver: { color: 0xa9b1c6, metal: 0.55, rough: 0.26 },
  pale: { color: 0xd4dae8, metal: 0.7, rough: 0.2 },
  lemon: { color: 0xf0d43c, metal: 0.05, rough: 0.34 },
} as const satisfies Record<string, Paint>;

/** 적의 신호로 다시 일어선 3호기의 빛. 해가 넘어간 직후의 장밋빛이다. */
export const GHOST = {
  eye: { color: 0xff5a9c, metal: 0, rough: 0.3, glow: 18 },
  heart: { color: 0xff3f86, metal: 0, rough: 0.3, glow: 11 },
  core: { color: 0xff6aa8, metal: 0, rough: 0.3, glow: 5 },
  line: { color: 0xff4c90, metal: 0, rough: 0.3, glow: 3.4 },
} as const satisfies Record<string, Paint>;

/** 여명과 같은 틀에서 나온 자리를 3호기의 색으로 바꾼다. */
export const REVIVED: readonly (readonly [Paint, Paint])[] = [
  [HERO.white, AFTER.indigo],
  [HERO.bone, AFTER.deep],
  [HERO.navy, AFTER.deep],
  [HERO.orange, AFTER.lemon],
  [HERO.gold, AFTER.lemon],
  // 오래 버려져 은색의 광택이 죽었다
  [AFTER.silver, { color: 0x8d95aa, metal: 0.45, rough: 0.46 }],
  [AFTER.pale, { color: 0xb4bacb, metal: 0.45, rough: 0.4 }],
  [HERO.eye, GHOST.eye],
  [HERO.sensor, GHOST.core],
  [HERO.core, GHOST.core],
  [HERO.line, GHOST.line],
];

/** 시제품의 도장. 계열의 큰 색은 두고, 눈에 띄는 색만 갈아 칠한다. */
export const PROTO: readonly (readonly [Paint, Paint])[] = [
  [HERO.navy, { color: 0x4a1526, metal: 0.55, rough: 0.28 }],
  [HERO.orange, HERO.gold],
  [HERO.bone, { color: 0xb08d4c, metal: 0.9, rough: 0.26 }],
  [FOE.rust, { color: 0xb5842f, metal: 0.92, rough: 0.24 }],
  [FOE.plate, { color: 0x57503f, metal: 0.75, rough: 0.34 }],
  [AFTER.indigo, { color: 0x5b2d6e, metal: 0.5, rough: 0.24 }],
  [AFTER.lemon, HERO.gold],
];
