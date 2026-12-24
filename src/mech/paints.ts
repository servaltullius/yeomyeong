import type { Paint } from '../geo/solid';
import { AK, BR } from './brass';
import { MU, SPOIL } from './foePaint';

/** 도시를 지키는 자동인형. 밝은 금빛은 주인공만 쓰고, 이쪽은 그을린 청동에 붉은 불을 켠다. */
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

/** 세 번째 거신. 바다 밑에서 건져 올려 녹청이 뒤덮인 구리와 흰 주석. */
export const AFTER = {
  indigo: { color: 0x5b7a69, metal: 0.56, rough: 0.6 },
  deep: { color: 0x2b3a34, metal: 0.55, rough: 0.54 },
  silver: { color: 0xb9b39c, metal: 0.86, rough: 0.32 },
  pale: { color: 0xd8d1b8, metal: 0.86, rough: 0.24 },
  /** 뿔과 굽쇠와 칼. 녹청이 앉는 큰 판과 달리 끝까지 은빛으로 남는다. */
  steel: { color: 0xb5b09c, metal: 0.88, rough: 0.3 },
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

/** 오래 잠겨 있던 몸에 앉은 녹청. 큰 판이 푸르게 바래서 여명의 황동과 멀리서도 갈리고, 창백한 것은 얼굴과 현과 발톱에만 남는다. */
const PATINA = {
  silver: { color: 0x5f9384, metal: 0.5, rough: 0.5 },
  steel: { color: 0xa9a48f, metal: 0.8, rough: 0.36 },
  indigo: { color: 0x2c645a, metal: 0.5, rough: 0.52 },
  pale: { color: 0xcac8b8, metal: 0.82, rough: 0.32 },
} as const satisfies Record<string, Paint>;

/** 여명이 달 부품과 같은 틀에서 깎은 것을 세 번째 거신의 몸빛으로 바꾼다. 몸과 처음부터 든 무기와 뜯긴 자리가 모두 이것을 쓴다. */
export const SHROUD: readonly (readonly [Paint, Paint])[] = [
  [AFTER.silver, PATINA.silver],
  [AFTER.steel, PATINA.steel],
  [AFTER.indigo, PATINA.indigo],
  [AFTER.pale, PATINA.pale],
  [COAL, { ...GHOST.heart, glow: 0.9 }],
  [BR.brass, AFTER.indigo],
  [BR.bronze, AFTER.deep],
  [BR.gold, { color: 0x9c8450, metal: 0.9, rough: 0.4 }],
  [BR.trim, { color: 0x8b7a50, metal: 0.88, rough: 0.42 }],
  [BR.heart, GHOST.eye],
  [BR.amber, GHOST.core],
  [BR.vein, GHOST.line],
];

const EBONY: Paint = { color: 0x2b2327, metal: 0.8, rough: 0.26 };
/** 본디 어둡거나 누런 큰 판에 입힌다. 더 윤나고 조금 밝아 바뀐 것이 보인다. */
const SHEER_EBONY: Paint = { color: 0x3a3036, metal: 0.86, rough: 0.2 };
const OLD_GOLD: Paint = { color: 0xb5842f, metal: 0.92, rough: 0.24 };
/** 뼈대와 우리처럼 깊은 데 있는 쇠와, 묵언의 그을린 갈색 판에 입힌다. */
const DULL_GOLD: Paint = { color: 0x8a6a34, metal: 0.9, rough: 0.34 };
const BRIGHT_GOLD: Paint = { color: 0xd0a04a, metal: 0.95, rough: 0.2 };
const DUSK_EBONY: Paint = { color: 0x2c2230, metal: 0.75, rough: 0.24 };

/** 유물의 도장. 어느 계열이든 흑단 판에 묵은 금 테를 두른다. */
export const PROTO: readonly (readonly [Paint, Paint])[] = [
  // 큰 판이 윤나는 흑단이 되고, 그 밑으로 비어져 나온 판이 금이 된다
  [BR.brass, SHEER_EBONY],
  [BR.bronze, OLD_GOLD],
  [BR.trim, BRIGHT_GOLD],
  [AK.shell, EBONY],
  [AK.bone, OLD_GOLD],
  [AK.edge, BRIGHT_GOLD],
  [SPOIL.seat, OLD_GOLD],
  [MU.hull, EBONY],
  [MU.worn, EBONY],
  [MU.under, OLD_GOLD],
  [MU.rim, BRIGHT_GOLD],
  [MU.skull, OLD_GOLD],
  [MU.bone, DULL_GOLD],
  [MU.ash, DULL_GOLD],
  [MU.iron, DULL_GOLD],
  [MU.soot, SHEER_EBONY],
  [AFTER.indigo, DUSK_EBONY],
  [AFTER.silver, OLD_GOLD],
  [AFTER.steel, OLD_GOLD],
  [AFTER.pale, BRIGHT_GOLD],
  // 세 번째 거신은 녹청이 앉은 제 몸에 그대로 유물을 단다
  [PATINA.indigo, DUSK_EBONY],
  [PATINA.silver, OLD_GOLD],
  [PATINA.steel, OLD_GOLD],
  [PATINA.pale, BRIGHT_GOLD],
];
