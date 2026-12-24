import type { Paint } from '../geo/solid';
import { AK } from './brass';
import type { Kit } from './works';

/** 묵언의 물감. 밝기를 셋으로 가른다. 겉판은 그을린 청동의 중간 밝기, 뼈대는 거의 검고, 빛은 얼굴과 심장과 틈에만 있다. */
export const MU = {
  /** 큰 겉판. */
  hull: { color: 0x7d5a42, metal: 0.84, rough: 0.48 },
  /** 겉판에서 한 겹 들어간 판. */
  under: { color: 0x4b3227, metal: 0.86, rough: 0.52 },
  /** 닳아 드러난 판 끝과 볼트. */
  rim: { color: 0xb08256, metal: 0.94, rough: 0.34 },
  /** 뼈대. */
  frame: { color: 0x1c1816, metal: 0.7, rough: 0.54 },
  /** 굴대와 통. */
  iron: { color: 0x37302b, metal: 0.88, rough: 0.44 },
  rod: { color: 0x94826e, metal: 1, rough: 0.2 },
  /** 판의 안쪽과 구멍 속. 눈이 쌓이지 않을 만큼만 빛을 준다. */
  pit: { color: 0x0e0b0a, metal: 0.3, rough: 0.8, glow: 0.012 },
  /** 얼굴뼈. 몸에서 가장 밝은 쇠다. */
  skull: { color: 0xd2ab80, metal: 0.78, rough: 0.42 },
  /** 갈비와 얼굴뼈의 그늘진 쪽. 판을 씌우지 않은 뼈는 겉판보다 잿빛이 돈다. */
  bone: { color: 0x7f6a55, metal: 0.82, rough: 0.46 },
  /** 굴뚝과 화로처럼 불에 오래 그을린 판. */
  soot: { color: 0x30241f, metal: 0.72, rough: 0.6 },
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

export const MUTE_KIT: Kit = { iron: MU.iron, rod: MU.rod, trim: MU.rim, cast: MU.under, dark: MU.frame };

/** 여명이 뜯어 와 단 부품의 물감. 유물의 도장이 갈아 칠하는 색만 쓴다. */
export const SPOIL = { hull: AK.bone, under: AK.shell, rim: AK.edge, frame: AK.scorch, iron: AK.iron, rod: MU.rod } as const satisfies Record<string, Paint>;
export const SPOIL_KIT: Kit = { iron: SPOIL.iron, rod: SPOIL.rod, trim: SPOIL.rim, cast: SPOIL.under, dark: SPOIL.frame };
