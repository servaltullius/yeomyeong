import type { Vector3 } from 'three';
import type { FoeMove } from '../mech/foeMotions';
import type { BoneName, Side } from '../mech/skeleton';
import type { RoundKind } from './rounds';
import type { Trait } from './tune';

/** 조종. 방향은 세계 좌표다. */
export interface Intent {
  mx: number;
  mz: number;
  /** 순간 회피. 누른 순간에만 참이다. */
  dash: boolean;
  /** 돌격 분사를 누르고 있나. */
  assault: boolean;
  /** 위로 오르기를 누르고 있나. */
  rise: boolean;
  /** 칼을 눌렀나. 누른 순간에만 참이다. */
  slash: boolean;
  /** 칼을 누르고 있나. */
  charge: boolean;
  /** 팔 포를 누르고 있나. */
  fire: boolean;
  /** 어깨 유도탄과 어깨 포. 누른 순간에만 참이다. */
  pod: boolean;
  cannon: boolean;
  mend: boolean;
}

/** 아무것도 누르지 않은 조종. */
export const IDLE: Readonly<Intent> = { mx: 0, mz: 0, dash: false, assault: false, rise: false, slash: false, charge: false, fire: false, pod: false, cannon: false, mend: false };

export type Strike = 'rise' | 'sweep' | 'crash' | 'flash';
export type Who = 'hero' | 'foe';
/** 여명이 쏘는 세 가지. */
export type Mount = 'gun' | 'pod' | 'cannon';

export type BattleEvent =
  | { type: 'step'; who: Who; side: Side; x: number; z: number; stride: number }
  | { type: 'swing'; who: Who; move: Strike | FoeMove }
  | { type: 'hit'; move: Strike; at: Vector3; dir: Vector3; normal: Vector3; power: number; heavy: boolean }
  | { type: 'graze'; at: Vector3; dir: Vector3; /** 지나가서 멈출 자리. */ end: Vector3 }
  | { type: 'plow'; at: Vector3; power: number }
  /** 여명의 몸이 크게 흔들렸다. blow면 휘두른 무기에 맞은 것이고, 아니면 쌓인 충격에 굳은 것이다. */
  | { type: 'hurt'; at: Vector3; dir: Vector3; damage: number; blow: boolean }
  | { type: 'slam'; at: Vector3; radius: number }
  | { type: 'tell'; move: FoeMove }
  | { type: 'dash'; dir: Vector3 }
  | { type: 'skid'; speed: number }
  | { type: 'evade' }
  | { type: 'charging' }
  | { type: 'charged' }
  | { type: 'release' }
  | { type: 'break'; bones: readonly BoneName[]; dir: Vector3 }
  /** 적에게서 쓸 만한 부품이 떨어져 나왔다. order는 몇 번째인지, clean은 모아 베기로 떼어 냈는지다. */
  | { type: 'spoil'; order: number; clean: boolean; at: Vector3; dir: Vector3 }
  /** 특성이 힘을 냈다. */
  | { type: 'trait'; trait: Trait }
  | { type: 'stagger' }
  | { type: 'land'; at: Vector3; /** 땅을 부수며 내려섰나. */ quakes: boolean }
  /** 적이 칼을 흘려 피했다. */
  | { type: 'slip'; dir: Vector3; /** 이미 읽힌 칼을 또 휘둘렀나. */ again: boolean }
  /** 적이 남은 힘을 다 푼다. */
  | { type: 'ignite' }
  /** 적이 파고들기 시작했다. */
  | { type: 'surge'; dir: Vector3; speed: number }
  | { type: 'fall'; who: Who }
  | { type: 'explode'; at: Vector3 }
  | { type: 'engage' }
  // ---- 하늘 ----
  /** 땅을 박차고 떠올랐다. */
  | { type: 'leap'; who: Who }
  /** 다시 땅을 밟았다. speed는 떨어지던 빠르기. */
  | { type: 'touch'; who: Who; speed: number }
  /** 돌격 분사를 모으기 시작했고, 터졌다. */
  | { type: 'spool' }
  | { type: 'assault'; dir: Vector3 }
  /** 칼을 들고 적에게 날아든다. */
  | { type: 'chase'; dir: Vector3 }
  /** 돌격하던 몸으로 걷어찼다. */
  | { type: 'kick'; at: Vector3; dir: Vector3 }
  /** 에너지가 바닥났다. */
  | { type: 'dry' }
  // ---- 사격 ----
  /** 무엇인가를 쐈다. at은 총구, dir은 나가는 쪽. nth는 한 번에 여럿 쏠 때의 순서다. */
  | { type: 'shot'; who: Who; kind: RoundKind; at: Vector3; dir: Vector3; nth: number; /** 여명이 쏜 것이면 어느 무기인지. */ mount?: Mount }
  /** 쏜 것이 맞았다. */
  | { type: 'bite'; who: Who; kind: RoundKind; at: Vector3; dir: Vector3; damage: number; blast: number }
  /** 쏜 것이 땅에 닿거나 스스로 터졌다. */
  | { type: 'burst'; kind: RoundKind; at: Vector3; blast: number }
  /** 어깨 포를 겨누며 버틴다. */
  | { type: 'brace' }
  /** 장전이 끝났다. */
  | { type: 'loaded'; mount: Mount }
  /** 쏠 것이 없는데 눌렀다. */
  | { type: 'click'; mount: Mount | 'blade' }
  /** 땅을 훑는 파동이 퍼지기 시작했다. */
  | { type: 'ring'; at: Vector3 }
  /** 파동이 여명의 발밑을 쓸고 갔다. */
  | { type: 'scour'; at: Vector3; dir: Vector3; damage: number }
  /** 유도탄이 여명을 쫓는다. */
  | { type: 'locked' }
  /** 충격이 쌓여 여명의 균형이 무너졌다. */
  | { type: 'overload' }
  | { type: 'mend' };
