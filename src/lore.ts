// 이 세계의 이름표가 갖춰야 할 것. 화면에 나오는 이름과 이야기는 dawn.ts와 daybreak.ts(영어)에 두고, 다른 파일은 여기의 LORE로 읽는다.
// 저장되는 것은 blade, dawn, proto 같은 열쇠뿐이다. 글은 언제든 바꿔도 모아 둔 부품이 그대로다.
import own from 'virtual:own-lore';
import { tr } from './core/tongue';
import { DAWN } from './dawn';
import { DAYBREAK } from './daybreak';
import type { Mount } from './game/events';
import type { Habit } from './game/habits';
import type { TroopKind } from './game/troops';
import type { FoeKind, Trait } from './game/tune';
import type { Grade, Line, Slot, TearSlot } from './parts/catalog';
import type { Sortie } from './parts/hangar';

interface Named {
  readonly name: string;
  readonly what: string;
}

/** 구역 하나의 이름과 할 일, 그리고 끝난 뒤에 할 일. */
interface Place {
  readonly name: string;
  readonly order: string;
  readonly next: string;
}

export interface Lore {
  readonly title: string;
  /** 제목을 주조할 때 글의 어디가 부러져 있나(0~1). 읽는 데 걸리지 않는 자리여야 한다. */
  readonly cleft: number;
  /** 이야기가 시작하는 때. 첫 화면의 첫 줄이다. */
  readonly opening: string;
  /** 첫 화면 맨 아래에 밝혀 둘 말. */
  readonly notice?: string;
  /** 처음 불러오는 동안의 글. */
  readonly boot: string;
  readonly hero: string;
  /** 부품을 갈아 다는 곳. */
  readonly bay: string;
  /** 맞서는 상대. 한국어에서는 뒤에 '이', '을'이 붙으므로 이름은 받침으로 끝낸다. */
  readonly foes: Readonly<Record<FoeKind, Named>>;
  /** 부품의 세 계열과 그 유래. */
  readonly lines: Readonly<Record<Line, { readonly name: string; readonly from: string }>>;
  /** 신의 도구처럼 계열과 유래가 다른 유물. 적지 않은 것은 계열의 유래를 따른다. */
  readonly relics?: Readonly<Partial<Record<Line, Readonly<Partial<Record<Slot, string>>>>>>;
  readonly slots: Readonly<Record<Slot, string>>;
  readonly grades: Readonly<Record<Grade, string>>;
  /** 자리와 계열마다의 이름. 뒤의 것은 가장 좋은 등급에만 붙는다. */
  readonly parts: Readonly<Record<Line, Readonly<Record<Slot, readonly [string, string]>>>>;
  /** 계열마다 다른 무기가 실린다. */
  readonly weapons: Readonly<Record<Mount, Readonly<Record<Line, Named>>>>;
  readonly blades: Readonly<Record<Line, string>>;
  /** 무기의 계열이 정하는 버릇. */
  readonly edges: Readonly<Record<Line, string>>;
  /** 상대에게 쌓여 끝내 무너뜨리는 것. 능력치의 이름, 그 힘, 무너진 순간의 말이다. 내 몸의 균형과 갈라 부른다. */
  readonly poise: { readonly name: string; readonly force: string; readonly broken: string };
  /** 모아치기의 힘을 부르는 말. */
  readonly surge: string;
  /** 유물과 계열 셋을 맞췄을 때의 특성. */
  readonly traits: Readonly<Record<Trait, Named>>;
  /** 나가는 방식 둘. */
  readonly sorties: Readonly<Record<Sortie, Named>>;
  /** 어깨에서 쏘아 쫓아가게 하는 것을 부르는 말. */
  readonly seeker: string;
  /** 싸우는 동안 뜨는 말. 쫓아오는 것을 피하는 법, 구역의 끝, 읽힌 칼을 또 휘둘렀을 때, 상대가 힘을 푸는 순간, 마지막 승부를 거는 순간, 버릇을 읽혔을 때다. */
  readonly calls: { readonly hunted: string; readonly bound: string; readonly slipped: string; readonly ignite: Readonly<Record<FoeKind, string>>; readonly gambit: Readonly<Record<FoeKind, string>>; readonly read: Readonly<Record<Habit, string>> };
  /** 자리마다, 그것을 뜯긴 상대가 잃는 공격. '뜯으면 …을 잃는다'에 든다. 실제로 잃는 것은 foes.ts와 동작표의 needs가 정한다. */
  readonly losses: Readonly<Record<FoeKind, Readonly<Record<TearSlot, string>>>>;
  readonly troops: Readonly<Record<TroopKind, { readonly name: string; /** 위쪽에 큰 막대가 뜨는 것만 적는다. */ readonly what?: string }>>;
  readonly places: readonly [Place, Place, Place];
  /** 상대와 맞붙는 자리. */
  readonly arena: string;
  /** 결과 화면의 큰 글자와, 그 옆의 한 줄. */
  readonly ends: Readonly<Record<'win' | 'lose' | 'quit', { readonly name: string; readonly line: string }>>;
  /** 쓰러졌을 때의 요령. 구역마다 하나씩, 그리고 상대 앞에서 하나. */
  readonly tips: { readonly places: readonly [string, string, string]; readonly duel: string };
}

/** 지금 쓰는 이름표. private/lore.ts가 있는 PC의 개발 서버만 그것을 쓰고, 배포본은 따로 말하지 않는 한 언제나 DAWN이다(vite.config.js의 ownLore). */
export const LORE: Lore = tr(own?.ko ?? DAWN, own?.en ?? DAYBREAK);
