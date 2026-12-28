import type { Paint } from '../geo/solid';
import { BR } from './brass';
import type { Kit } from './works';

/** 큰 징. 밑동은 머리보다 어두워 판에서 떠 보이지 않는다. */
export interface Stud { readonly head: Paint; readonly seat: Paint }

/**
 * 묵언의 물감. 멀리서도 부위가 갈리게 쇠마다 맡은 자리가 있다. 큰 판은 붉은 구리, 관절과 통과 무기의 자루는 검은 쇠,
 * 등뼈와 드러난 갈비는 잿빛 뼈, 화로와 박격포와 굴뚝의 가운데 토막, 허벅지와 뒤 치마판은 불에 그을린 갈색 쇠다. 판의 끝에는 덜 그을린 구리 테를 둘러 판과 판을 가른다. 누런 황동은 쓰지 않는다. 상아빛과 황동으로 된 여명과 맞붙어도 멀리서 갈려야 한다. 빛은 얼굴과 심장과 틈에만 있다.
 * edge가 0인 물감은 모서리가 닳아 빛나지 않는다. 관절과 뼈와 그을린 쇠까지 끝이 빛나면 구리판과 테의 윤곽이 묻힌다.
 */
export const MU = {
  /** 큰 겉판. */
  hull: { color: 0x7e3422, metal: 0.92, rough: 0.42 },
  /** 오른 토시의 겉판. 자주 스쳐 껍질이 벗겨진 구리라, 뒤에서 볼 때 그을린 등판과 갈린다. */
  worn: { color: 0x94452c, metal: 0.92, rough: 0.46 },
  /** 겉판에서 한 겹 들어간 판. */
  under: { color: 0x3c1a13, metal: 0.9, rough: 0.5 },
  /** 판 끝의 테와 볼트. 겉판보다 덜 그을린 구리다. */
  rim: { color: 0x9c5230, metal: 0.95, rough: 0.34 },
  /** 뼈대. */
  frame: { color: 0x181312, metal: 0.7, rough: 0.54, edge: 0 },
  /** 굴대와 통. */
  iron: { color: 0x28262a, metal: 0.88, rough: 0.46, edge: 0 },
  rod: { color: 0x94826e, metal: 1, rough: 0.2 },
  /** 기름때가 앉은 피스톤의 막대. */
  shaft: { color: 0x5e5147, metal: 1, rough: 0.28, edge: 0 },
  /** 판의 안쪽과 구멍 속. 눈이 쌓이지 않을 만큼만 빛을 준다. */
  pit: { color: 0x0e0b0a, metal: 0.3, rough: 0.8, glow: 0.012 },
  /** 얼굴뼈. 몸에서 가장 밝은 쇠다. */
  skull: { color: 0xe6cfa8, metal: 0.56, rough: 0.5 },
  /** 갈비와 얼굴뼈의 그늘진 쪽. 판을 씌우지 않은 뼈는 겉판보다 잿빛이 돈다. */
  bone: { color: 0x665a52, metal: 0.58, rough: 0.56, edge: 0 },
  /** 왼 토시와 왼쪽 굴뚝의 맨 위 토막처럼 불에 오래 그을린 판. */
  soot: { color: 0x2a1f1b, metal: 0.72, rough: 0.6, edge: 0 },
  /** 화로와 박격포, 왼쪽 굴뚝의 가운데 토막과 오른쪽 굴뚝의 위 토막, 허벅지와 뒤 치마판. 그늘에서도 밤하늘보다 밝고 따뜻하다. 붉은 몸통과 붉은 정강이 사이를 끊는다. */
  ash: { color: 0x46332a, metal: 0.82, rough: 0.5, edge: 0 },
  /** 불 가까이에서 달아오른 쇠. */
  hot: { color: 0x561a09, metal: 1, rough: 0.95, glow: 1.5 },
  /** 심장의 살. */
  flesh: { color: 0x7c1710, metal: 0.1, rough: 0.62, glow: 0.16 },
  clot: { color: 0x3c120d, metal: 0.3, rough: 0.6, glow: 0.05 },
  /** 틈으로 새는 불. 바탕이 어둡고 스스로 타므로 해를 받아도 누렇게 바래지 않는다. */
  fire: { color: 0x5e1505, metal: 1, rough: 0.9, glow: 15 },
  /** 심장의 속불과 눈. */
  core: { color: 0x74150a, metal: 1, rough: 0.9, glow: 13 },
  eye: { color: 0x74180a, metal: 1, rough: 0.9, glow: 22 },
  /** 눈동자. 화로를 들여다본 것처럼 한가운데만 주황으로 달았다. */
  ember: { color: 0xc8481a, metal: 1, rough: 0.9, glow: 12 },
} as const satisfies Record<string, Paint>;

export const MUTE_STUD: Stud = { head: MU.rim, seat: MU.under };
export const MUTE_KIT: Kit = { iron: MU.iron, rod: MU.shaft, trim: MU.iron, cast: MU.under, dark: MU.frame };
/** 큰 판 뒤로 물러난 속 기계. 테까지 어두워야 멀리서 판과 판 사이의 그늘로 읽힌다. */
export const DEEP_KIT: Kit = { iron: MU.iron, rod: MU.iron, trim: MU.iron, cast: MU.frame, dark: MU.frame };

/** 여명이 뜯어 와 단 부품의 물감. 묵언의 붉은 구리에서 그을음을 벗겨 밝게 닦고, 테와 볼트만 여명의 금으로 갈았다. 상아빛 몸에 박아도 뜯어 온 것이 한눈에 보이고, 검붉은 묵언과는 밝기로 갈린다. 유물의 도장이 갈아 칠하는 색만 쓴다. */
export const SPOIL = { hull: { color: 0xb24a2e, metal: 0.8, rough: 0.36 }, under: { color: 0x5c281b, metal: 0.9, rough: 0.42 }, rim: BR.trim, frame: BR.dark, iron: BR.iron, rod: MU.rod } as const satisfies Record<string, Paint>;
export const SPOIL_STUD: Stud = { head: SPOIL.rim, seat: SPOIL.under };
export const SPOIL_KIT: Kit = { iron: SPOIL.iron, rod: SPOIL.rod, trim: SPOIL.rim, cast: SPOIL.under, dark: SPOIL.frame };
