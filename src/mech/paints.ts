import type { Paint } from '../geo/solid';
import { AK, BR } from './brass';

/** 화산 밑의 거신에게서 뜯어 온 무기와 부품에 남은 녹과 쇠. */
export const FOE = {
  rust: { color: 0x7d3420, metal: 0.55, rough: 0.5 },
  steel: { color: 0x97764a, metal: 0.95, rough: 0.36 },
} as const satisfies Record<string, Paint>;

/** 도시를 지키는 자동인형. 밝은 금빛은 주인공만 쓰고, 이쪽은 그을린 청동에 붉은 불을 켠다. */
export const GUARD = {
  /** 겉판. 하늘만 비치는 그늘에서도 묵은 청동의 갈색이 남는다. */
  shell: { color: 0x503d24, metal: 0.86, rough: 0.52 },
  under: { color: 0x2c2720, metal: 0.8, rough: 0.6 },
  rim: { color: 0x7d6440, metal: 0.93, rough: 0.4 },
  /** 겨누는 눈. */
  eye: { color: 0xff4a1c, metal: 0, rough: 0.3, glow: 14 },
  /** 화구의 창살 사이로 새는 잔불. */
  ember: { color: 0xff6a2a, metal: 0, rough: 0.4, glow: 3.5 },
  /** 불을 뿜는 구멍의 달아오른 안벽. 등이 아니라 달군 쇠로 보일 만큼만 밝다. */
  hot: { color: 0xff6a2a, metal: 0, rough: 0.4, glow: 1.6 },
} as const satisfies Record<string, Paint>;

/** 세 번째 거신. 바다 밑에서 건져 올려 녹청이 뒤덮인 구리와 흰 주석. */
export const AFTER = {
  indigo: { color: 0x5b7a69, metal: 0.56, rough: 0.6 },
  deep: { color: 0x2b3a34, metal: 0.55, rough: 0.54 },
  silver: { color: 0xb9b39c, metal: 0.86, rough: 0.32 },
  pale: { color: 0xd8d1b8, metal: 0.86, rough: 0.24 },
  lemon: { color: 0xe6c260, metal: 0.95, rough: 0.24 },
} as const satisfies Record<string, Paint>;

/** 심장이 없는 세 번째 거신의 빛. 가둔 불이 보랏빛으로 탄다. */
export const GHOST = {
  eye: { color: 0xb59cff, metal: 0, rough: 0.3, glow: 18 },
  heart: { color: 0x9a78ff, metal: 0, rough: 0.3, glow: 11 },
  core: { color: 0xbda8ff, metal: 0, rough: 0.3, glow: 5 },
  line: { color: 0xa68cff, metal: 0, rough: 0.3, glow: 3.4 },
} as const satisfies Record<string, Paint>;

/** 주인공과 같은 틀에서 나온 자리를 세 번째 거신의 색으로 바꾼다. */
export const REVIVED: readonly (readonly [Paint, Paint])[] = [
  [BR.brass, AFTER.indigo],
  [BR.bronze, AFTER.deep],
  [BR.gold, { color: 0x9c8450, metal: 0.9, rough: 0.4 }],
  // 오래 버려져 주석의 광택이 죽었다
  [AFTER.silver, { color: 0x8f8d7c, metal: 0.7, rough: 0.48 }],
  [AFTER.pale, { color: 0xb3ad97, metal: 0.7, rough: 0.42 }],
  [BR.heart, GHOST.eye],
  [BR.amber, GHOST.core],
  [BR.vein, GHOST.line],
];

const EBONY: Paint = { color: 0x2b2327, metal: 0.8, rough: 0.26 };
const OLD_GOLD: Paint = { color: 0xb5842f, metal: 0.92, rough: 0.24 };

/** 유물의 도장. 어느 계열이든 흑단 판에 묵은 금 테를 두른다. */
export const PROTO: readonly (readonly [Paint, Paint])[] = [
  [BR.bronze, EBONY],
  [BR.verdigris, OLD_GOLD],
  [AK.shell, EBONY],
  [AK.plate, { color: 0x4a3226, metal: 0.86, rough: 0.34 }],
  [AK.bone, OLD_GOLD],
  [AK.edge, { color: 0xd0a04a, metal: 0.95, rough: 0.2 }],
  [FOE.rust, OLD_GOLD],
  [AFTER.indigo, { color: 0x2c2230, metal: 0.75, rough: 0.24 }],
  [AFTER.silver, OLD_GOLD],
  [AFTER.pale, { color: 0xd0a04a, metal: 0.95, rough: 0.2 }],
];
