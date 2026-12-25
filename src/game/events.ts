import type { Vector3 } from 'three';
import type { FoeMove } from '../mech/foeMotions';
import type { Side } from '../mech/skeleton';
import type { Site, Slot, TearSlot } from '../parts/catalog';
import type { Part } from '../parts/part';
import type { Habit } from './habits';
import type { RoundKind } from './rounds';
import type { TroopKind } from './troops';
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
  /** 떨어진 부품을 몸에 박으려고 누르고 있나. */
  graft: boolean;
  /** 카메라가 보는 방향. 이 앞에 있는 것을 겨눈다. 모르면 null이고, 여명이 보는 쪽으로 친다. */
  look: number | null;
  /** 겨누던 것을 붙잡거나 놓는다. 누른 순간에만 참이다. */
  hold: boolean;
  /** 옆 표적으로 넘긴다. 오른쪽이 1, 왼쪽이 -1이다. */
  swap: -1 | 0 | 1;
}

/** 아무것도 누르지 않은 조종. */
export const IDLE: Readonly<Intent> = { mx: 0, mz: 0, dash: false, assault: false, rise: false, slash: false, charge: false, fire: false, pod: false, cannon: false, mend: false, graft: false, look: null, hold: false, swap: 0 };

/** 칼의 길. 이어 베는 셋과, 그때의 몸이 여는 셋(회피에서 꺾어 베기, 돌격에서 꿰뚫기, 위에서 내리꽂기), 모아치기. */
export type Strike = 'rise' | 'sweep' | 'crash' | 'veer' | 'thrust' | 'plunge' | 'flash';
/** 여명, 맞서는 상대, 잡졸. */
export type Who = 'hero' | 'foe' | 'troop';
/** 여명이 쏘는 세 가지. */
export type Mount = 'gun' | 'pod' | 'cannon';

/** 상대를 쓰러뜨린 것과, 여명을 쓰러뜨린 것. ring은 땅을 훑은 파동, heart는 궁지를 넘기지 못하고 멎은 심장이다. */
export type Finish = Strike | 'kick' | 'graft' | RoundKind;
export type Fatal = FoeMove | RoundKind | 'ring' | 'heart';

/** 맞기 앞서 1초 안에 피하려던 것이 어긋난 까닭. 수는 맞기 그만큼(초) 전에 튄 것이고, dry는 에너지가 없어 튀지 못한 것이다. 피하려 하지 않았거나 휘두른 것이 아니면 null이다. */
export type Fault = number | 'dry' | null;

export type BattleEvent =
  | { type: 'step'; who: Who; side: Side; x: number; y: number; z: number; stride: number }
  /** geared면 맞물린 힘으로 휘두른다. */
  | { type: 'swing'; who: Who; move: Strike | FoeMove; geared?: boolean }
  | { type: 'hit'; who: Who; move: Strike; at: Vector3; dir: Vector3; normal: Vector3; power: number; heavy: boolean }
  /** 모아 베며 지나쳤다. great는 지나친 것 가운데 큰 상대가 있었는지다. */
  | { type: 'graze'; who: Who; great: boolean; at: Vector3; dir: Vector3; /** 지나가서 멈출 자리. */ end: Vector3 }
  | { type: 'plow'; at: Vector3; power: number }
  /** 여명의 몸이 크게 흔들렸다. blow면 휘두른 무기에 맞은 것이고, 아니면 쌓인 충격에 굳은 것이다. 굳게 한 탄이나 파동은 따로 알린다. damage는 그 한 번에 깎인 AP다. */
  /** force는 힘이 몸을 꺾는 쪽이고 weight는 그 무게(0~1), dir은 밀리는 쪽이다. fault는 피하려던 것이 어떻게 어긋났나다. */
  | { type: 'hurt'; at: Vector3; dir: Vector3; damage: number; blow: boolean; force: Vector3; weight: number; stake: boolean; fault: Fault }
  | { type: 'slam'; at: Vector3; radius: number }
  | { type: 'tell'; move: FoeMove; stake: boolean }
  /** near면 지금 벨 것이 곁에 있다. */
  | { type: 'dash'; dir: Vector3; near: boolean }
  | { type: 'skid'; speed: number }
  /** 맞기 직전에 피했다. stake면 온 힘을 실은 공격이어서 상대가 무너진다. */
  | { type: 'evade'; stake: boolean }
  | { type: 'charging' }
  | { type: 'charged' }
  | { type: 'release' }
  /** 칼이 맞는 순간에 다음 칼을 눌러 힘이 맞물렸다. */
  | { type: 'mesh' }
  // ---- 뜯고 박기 ----
  /** 빛나는 이음매가 바뀌었다. lit이 거짓이면 무너지기 전에 어렴풋이 비치는 것이다. */
  | { type: 'seam'; slot: TearSlot | null; lit: boolean }
  /** 이음매에 금이 갔다. full은 갈라지기까지의 비율이다. */
  | { type: 'crack'; slot: TearSlot; full: number; at: Vector3 }
  /** 부품이 떨어져 나왔다. site는 달려 있던 자리이고, part는 온전한지에 따라 등급이 정해진 것이다. */
  | { type: 'tear'; site: Site | 'blade'; part: Part; clean: boolean; at: Vector3; dir: Vector3 }
  /** 떨어진 것이 땅에 닿았다. */
  | { type: 'settle'; id: number; at: Vector3 }
  | { type: 'regrow'; slot: TearSlot }
  /** 떨어진 것을 몸에 대기 시작했고, 떼었다. hurt면 맞아서 놓친 것이다. */
  | { type: 'grip'; id: number; snatched: boolean }
  | { type: 'slack'; hurt: boolean }
  /** 몸에 박혔다. was는 벗겨져 나간 것이다. */
  | { type: 'graft'; part: Part; was: Part }
  /** 유물이 쥔 자를 태웠다. cost는 하얗게 바랜 내구다. */
  | { type: 'sear'; slot: Slot; cost: number }
  /** 바랜 내구가 돌아왔다. */
  | { type: 'absolve'; amount: number }
  /** 특성이 힘을 냈다. */
  | { type: 'trait'; trait: Trait }
  | { type: 'stagger' }
  /** 무너지거나 쓰러지던 적의 무릎이 땅을 찍었다. last면 다시 일어서지 못한다. */
  | { type: 'kneel'; at: Vector3; last: boolean }
  | { type: 'land'; at: Vector3; /** 땅을 부수며 내려섰나. */ quakes: boolean }
  /** 적이 칼을 흘려 피했다. */
  | { type: 'slip'; dir: Vector3; /** 이미 읽힌 칼을 또 휘둘렀나. */ again: boolean }
  /** 적이 남은 힘을 다 푼다. */
  | { type: 'ignite' }
  /** 떠도는 구체가 여명에게 내리꽂힌다. */
  | { type: 'swoop'; at: Vector3; dir: Vector3 }
  /** 적이 거두지 않고 다음 공격으로 이었다. nth는 이번에 이은 수다. */
  | { type: 'link'; move: FoeMove; nth: number }
  /** 여명의 버릇을 읽고 맞선다. */
  | { type: 'read'; habit: Habit }
  /** 앞을 막고 밀고 오기 시작했고, 무거운 한 방에 걷혔다. */
  | { type: 'ward' }
  | { type: 'unward' }
  /** 마지막 승부를 건다. */
  | { type: 'gambit' }
  /** 적이 파고들기 시작했다. */
  | { type: 'surge'; dir: Vector3; speed: number }
  | { type: 'fall'; who: 'foe'; by: Finish }
  | { type: 'fall'; who: 'hero'; by: Fatal }
  // ---- 승부 ----
  /** 상대가 멈춰 서서 온 힘을 모으기 시작했다. */
  | { type: 'stake'; move: FoeMove }
  /** 내구가 바닥난 상대가 마지막 숨으로 일어섰다. */
  | { type: 'defy' }
  /** 여명의 심장이 멎기 시작했고, 다시 뛰었다. */
  | { type: 'brink' }
  /** 심장이 멎어 가는 동안 수리를 눌렀다. 듣지 않는다. */
  | { type: 'numb' }
  | { type: 'rekindle' }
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
  | { type: 'kick'; who: Who; at: Vector3; dir: Vector3 }
  /** 에너지가 바닥났다. */
  | { type: 'dry' }
  // ---- 사격 ----
  /** 무엇인가를 쐈다. at은 총구, dir은 나가는 쪽. nth는 한 번에 여럿 쏠 때의 순서다. */
  | { type: 'shot'; who: Who; kind: RoundKind; at: Vector3; dir: Vector3; nth: number; /** 여명이 쏜 것이면 어느 무기인지. */ mount?: Mount }
  /** 쏜 것이 맞았다. 여명이 맞았으면 damage는 깎인 AP다. blunt면 앞을 막은 것에 맞아 튕겼다. */
  | { type: 'bite'; who: Who; kind: RoundKind; at: Vector3; dir: Vector3; damage: number; blast: number; blunt?: true }
  /** 쏜 것이 땅에 닿거나 스스로 터졌다. */
  | { type: 'burst'; kind: RoundKind; at: Vector3; blast: number; /** 닿은 면의 바깥 방향. 허공에서 터졌으면 null이다. */ normal: Vector3 | null }
  /** 어깨 포를 겨누며 버틴다. */
  | { type: 'brace' }
  /** 장전이 끝났다. */
  | { type: 'loaded'; mount: Mount }
  /** 쏠 것이 없는데 눌렀다. */
  | { type: 'click'; mount: Mount | 'blade' }
  /** 바닥을 훑는 파동이 퍼지기 시작했다. */
  | { type: 'ring'; who: Who; at: Vector3 }
  /** 파동이 여명의 발밑을 쓸고 갔다. */
  | { type: 'scour'; at: Vector3; dir: Vector3; damage: number }
  /** 유도탄이 여명을 쫓는다. */
  | { type: 'locked' }
  /** 충격이 쌓여 여명의 균형이 무너졌다. */
  | { type: 'overload' }
  | { type: 'mend' }
  // ---- 임무 ----
  /** 달리던 몸이 벽에 부딪혔다. normal은 벽의 바깥 방향. */
  | { type: 'bump'; at: Vector3; normal: Vector3; speed: number }
  /** 싸우지 않을 때 구역 밖으로 나가려 했다. */
  | { type: 'edge' }
  /** 잡졸이 나타나고, 쏘려고 겨누고, 균형을 잃고, 부서졌다. */
  | { type: 'deploy'; kind: TroopKind; at: Vector3 }
  | { type: 'warn'; kind: TroopKind; at: Vector3; heavy: boolean; /** 쏘는 것이 아니라 땅을 구르려고 앞발을 들었나. */ rears?: true }
  | { type: 'topple'; kind: TroopKind; at: Vector3 }
  | { type: 'wreck'; kind: TroopKind; id: number; at: Vector3; dir: Vector3; clean: boolean; /** 여명이 부쉈나. 신호가 끊겨 스스로 부서진 것이면 false. */ own: boolean }
  /** 겨누던 것을 붙잡거나 놓았다. */
  | { type: 'aim'; held: boolean }
  /** 새 목표가 정해졌다. nth는 구역의 순서다. */
  | { type: 'goal'; nth: number }
  /** 문이 열리기 시작했다. */
  | { type: 'gate'; nth: number }
  /** 문을 넘어 다시 시작할 자리가 생겼다. nth는 넘은 문의 수다. */
  | { type: 'checkpoint'; nth: number }
  /** 탄과 수리가 채워졌다. */
  | { type: 'supply' };
