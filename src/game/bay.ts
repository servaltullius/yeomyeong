import type { Vector3 } from 'three';
import { tr } from '../core/tongue';
import { many, object } from '../core/words';
import { frame, hang, type Look } from '../ui/portrait';
import { LORE } from '../lore';
import { EVEN } from '../parts/build';
import { BONUS, ENEMY, GRADE, LINE, LINES, MAIN, MOD, MODS, SLOT, SLOTS, TRAIT, type Line, type Main, type Mod, type Slot, type TearSlot } from '../parts/catalog';
import { choices, dress, GREEN, met, owned, shelved, SORTIES, type Plan, type Stock } from '../parts/hangar';
import { count, name, points, power, threat, tune, worth, type Outfit, type Part } from '../parts/part';
import { wounded, type Rigging } from '../parts/rigging';
import { CARRIES, gear } from './arms';
import { seared } from './relics';
import { wayTo } from './seams';
import { FOES, type Tune } from './tune';
import { FACE } from '../ui/casts';

export interface BayHost {
  stock(): Stock;
  equip(part: Part): void;
  /** 부품을 뜯어고친다. 이미 한 개조를 다시 고르면 원래대로 돌아간다. */
  refit(part: Part, mod: Mod): void;
  /** 지금 차림을 at번째 설계도에 적는다. */
  draft(at: number): void;
  /** at번째 설계도대로 갈아입는다. */
  dress(at: number): void;
  /** 이 차림으로 시운전을 나간다. */
  drill(): void;
  /** 할 수 없는 일을 눌렀다. */
  deny(): void;
  /** 상대의 오늘 차림과, 임무라면 문지기 거상의 짐. */
  rig(): { worn: Rigging; cargo: Part | null };
  /** 싸울 상대와 위험 단계, 출격하는 방식을 바꾼다. */
  aim(plan: Partial<Pick<Stock, 'rival' | 'danger' | 'sortie'>>): void;
  /** 이 차림을 입어 본다. */
  wear(worn: Outfit): void;
  /** 카메라가 볼 자리. null이면 온몸을 본다. foe면 상대의 몸을 비춘다. */
  look(slot: Slot | null, foe?: boolean): void;
  /** 지금 비추는 몸에서 그 자리의 둘레에 선을 두른다. null이면 걷는다. */
  hint(slot: Slot | null): void;
  /** 부품의 사진을 into에 건다. */
  portray(look: Look, into: HTMLCanvasElement): void;
  /** 지금 비추는 몸에서 그 자리가 화면의 어디에 있나. 0~1이고, 보이지 않으면 null이다. */
  spot(slot: Slot): Vector3 | null;
  /** 이대로 나가면 이어서 설 수 있는 문. 없으면 0이다. */
  gate(): number;
  /** gate번째 문에서 출격한다. 0이면 처음부터다. */
  sortie(gate: number): void;
  leave(): void;
}

const MAINS = Object.keys(MAIN) as Main[];
/** 누른 채 이만큼(px) 넘게 움직이면 누른 것이 아니라 끈 것이다. */
const PRESS = 6;

const whole = (v: number): string => `${Math.round(v * 100)}`;
const tidy = (v: number): number => Math.round(v * 10) / 10;
const change = (by: number, good: boolean): string => (by === 0 ? '' : `<em class="${good ? 'up' : 'down'}">${by > 0 ? '+' : '−'}${Math.abs(by)}</em>`);
/** 백분율이 달라진 만큼. */
const delta = (now: number, next: number, good = next > now): string => change(Math.round(next * 100) - Math.round(now * 100), good);
/** 추진기와 화로의 계열이 정하는 버릇. 수치는 parts/build.ts에 있다. */
const TEMPER: Readonly<Record<'jets' | 'core', Readonly<Record<Line, string>>>> = {
  jets: tr(
    { dawn: '밀고 피하는 힘이 고르다', mute: '세게 밀고 돌격에 덜 들지만, 회피가 늦게 찬다', after: '멀리 자주 피하지만, 돌격에 많이 든다' },
    { dawn: 'Even thrust and dodges', mute: 'Strong thrust and a cheap assault, but dodges recover slowly', after: 'Long and frequent dodges, but a costly assault' },
  ),
  core: tr(
    { dawn: '담는 양과 차는 빠르기가 고르다', mute: '많이 담지만, 쓰고 나면 늦게 차기 시작한다', after: '적게 담지만, 쓰자마자 다시 차기 시작한다' },
    { dawn: 'Even capacity and recovery', mute: 'Holds a lot, but is slow to start refilling', after: 'Holds little, but starts refilling at once' },
  ),
};
/** 자리와 계열이 정하는 무기나 버릇 한 줄. */
const habit = (slot: Slot, line: Line): string => {
  if (slot === 'jets' || slot === 'core') return TEMPER[slot][line];
  const mount = CARRIES[slot];
  if (!mount) return gear(slot as 'legs' | 'blade', line);
  const { name, what } = LORE.weapons[mount][line];
  return `<b>${name}</b>${what}`;
};
export const title = (p: Part): string => `<b class="g-${p.grade}">${name(p)}</b>`;
const WORN = tr('장착 중', 'Equipped');
/** 이름 뒤에 개조와, 장착 중인 것이면 그렇다는 말을 붙인다. */
const label = (p: Part, on = false): string => `<span class="name">${title(p)}${p.mod ? `<strong>${MOD[p.mod].name}</strong>` : ''}${on ? `<strong>${WORN}</strong>` : ''}</span>`;

/** 부품이 어디서 온 것인가. 신의 도구는 계열과 유래가 다르다. */
const origin = (p: Part): string => (p.grade === 'proto' && LORE.relics?.[p.line]?.[p.slot]) || LINE[p.line].from;

const kind = (p: Part): string => tr(`${LINE[p.line].name} ${GRADE[p.grade].name}`, `${GRADE[p.grade].name}, ${LINE[p.line].name}`);
/** 실리는 무기의 이름. 무기가 없는 자리면 비어 있다. */
const arm = (p: Part): string => {
  const mount = CARRIES[p.slot];
  return mount ? `<b>${LORE.weapons[mount][p.line].name}</b>` : '';
};
const extras = (p: Part): string => (p.bonuses.length ? `<small class="extras">${p.bonuses.map((b) => `<span>${BONUS[b.stat].name} ${b.value > 0 ? '+' : '−'}${Math.abs(b.value)}%</span>`).join('')}</small>` : '');
/** 부품이 하는 일. 무기나 버릇, 유물의 특성을 한 줄씩 적는다. */
const deeds = (p: Part): string => {
  const trait = TRAIT[SLOT[p.slot].trait];
  return `<small class="gear">${habit(p.slot, p.line)}</small>${p.grade === 'proto' ? `<small class="gear g-proto"><b>${trait.name}</b>${trait.what}</small>` : ''}`;
};

/** 이 부품을 단 차림에서 유물의 값이 어떻게 되나. 유물은 막히는지 바래는지를, 팔은 얼마나 막아 주는지를 적는다. */
export function toll(p: Part, worn: Outfit): string {
  const wear: Outfit = { ...worn, [p.slot]: p };
  const sear = seared(wear);
  const relics = SLOTS.filter((s) => wear[s].grade === 'proto').length;
  const kept = relics - sear.size;
  if (sear.has(p.slot)) return `<small class="down">${tr('쓸 때마다 AP가 바랜다. 상대를 무너뜨리면 돌아온다', 'Every use fades your AP. Stagger the enemy to win it back')}</small>`;
  if (p.slot === 'arms') return kept === 0 ? '' : `<small class="up">${sear.size ? tr(`유물 ${relics}개 가운데 ${kept}개는 써도 AP가 바래지 않는다`, `Keeps ${kept} of ${relics} relics from fading your AP`) : tr('유물을 써도 AP가 바래지 않게 모두 막아 준다', 'Keeps every relic from fading your AP')}</small>`;
  return p.grade === 'proto' ? `<small class="up">${tr('팔이 막아 주어, 써도 AP가 바래지 않는다', 'Your arms keep it from fading your AP')}</small>` : '';
}

/** 상대에게서 뜯어낼 것 하나. */
export interface Quarry {
  /** 달린 자리. 갈비 안에 꽂힌 칼처럼 부품의 자리와 다를 수 있다. cargo는 문지기 거상의 짐이다. */
  site: Slot | 'cargo';
  part: Part;
  /** 온전한 것을 가져 보지 못한 유물. 무엇인지 알려 주지 않는다. */
  secret: boolean;
  /** 이미 뜯어 가서 메운 자리다. */
  patched: boolean;
}

/** 오늘 상대에게서 뜯어낼 수 있는 것들. 몸의 자리가 먼저이고 짐이 마지막이다. */
export function quarries(stock: Stock, { worn, cargo }: ReturnType<BayHost['rig']>): Quarry[] {
  const mine = owned(stock);
  const see = (site: Quarry['site'], part: Part): Quarry => ({
    site, part, patched: site !== 'blade' && wounded(stock.hunts[stock.rival], stock.danger, site),
    secret: part.grade === 'proto' && !mine.some((p) => p.grade === 'proto' && p.slot === part.slot && p.line === part.line),
  });
  return [...SLOTS.map((s) => see(s, worn[s])), ...(cargo ? [see('cargo', cargo)] : [])];
}

const LEFT = tr('왼쪽', 'left');
const RIGHT = tr('오른쪽', 'right');
/** 그 자리를 가르려면 서야 하는 쪽. 왼쪽과 오른쪽은 상대의 것이다. */
export const side = (site: TearSlot): string => {
  const way = wayTo(site);
  if (Math.abs(way) < 45) return tr('정면', 'in front');
  return Math.abs(way) > 135 ? tr('등 뒤', 'behind') : way > 0 ? LEFT : RIGHT;
};
/** 처음에는 가려 있는 자리가 열리는 때. */
const BEHIND: Readonly<Partial<Record<Quarry['site'], string>>> = tr(
  { jets: `${SLOT.back.name} 다음에`, core: `${SLOT.legs.name} 다음에, 상대가 힘을 다 풀면` },
  { jets: `once its ${SLOT.back.name.toLowerCase()} is gone`, core: `once its ${SLOT.legs.name.toLowerCase()} are gone and it fights at full power` },
);
const place = ({ site }: Quarry): string => (site === 'cargo' ? LORE.troops.bastion.name : SLOT[site].name);
/** 서야 하는 쪽을 말로. 마주 보고 싸우므로, 왼쪽과 오른쪽은 누구의 것인지 밝혀야 반대로 돌지 않는다. */
const flank = (site: TearSlot): string => {
  const at = side(site);
  return at === LEFT || at === RIGHT ? tr(`상대의 ${at}`, `on its ${at}`) : at;
};
const stance = ({ site }: Quarry): string => (site === 'blade' ? tr('쓰러뜨리면', 'on defeat') : site === 'cargo' ? tr('부수면', 'when wrecked') : flank(site));
const UNKNOWN = tr('처음 보는 유물', 'Unknown relic');
const PATCHED = tr('메운 것', 'Patched');
const veiled = ({ part, secret }: Quarry): string => (secret ? `<b class="g-proto">${UNKNOWN}</b>` : title(part));
/** 이름 밑의 한마디. 다른 자리의 부품이면 무엇인지 밝힌다. */
const remark = ({ site, part, secret, patched }: Quarry): string => {
  if (patched) return PATCHED;
  if (secret) return '';
  return part.slot !== site ? `${GRADE[part.grade].name} ${SLOT[part.slot].name}` : GRADE[part.grade].name;
};

/** 개조마다 하는 일. */
const CRAFT = `<dl class="craft">${MODS.map((m) => `<div><dt>${MOD[m].name}</dt><dd>${MOD[m].what}</dd></div>`).join('')}</dl>`;
const GLOW = tr('상대를 울려 무너뜨리면, 내가 선 쪽의 자리가 빛납니다.', 'Make the enemy ring until it staggers, and the part on your side of it lights up.');
const CUT = tr('모아치기로 가르면 온전히, 잇달아 베면 한 등급 깨진 채로 떨어집니다.', 'A charged strike takes it intact. Chained cuts cost it one grade.');
/** 이 자리의 부품을 얻는 법. */
const lesson = (slot: Slot): string => {
  if (slot === 'blade') return tr('상대를 쓰러뜨리면 떨어집니다. 마지막이 모아치기면 온전하고, 아니면 한 등급 깨집니다.', 'The weapon falls when you defeat the enemy. A charged strike as the last blow keeps it intact, and any other blow costs it one grade.');
  const behind = BEHIND[slot];
  return tr(
    `상대를 울려 무너뜨리고 ${flank(slot)}에 서세요. ${CUT}${behind ? ` 이 자리는 ${behind} 열립니다.` : ''}`,
    `Make the enemy ring until it staggers, and stand ${flank(slot)}${slot === 'back' || slot === 'jets' ? ' it' : ''}. ${CUT}${behind ? ` This part opens ${behind}.` : ''}`,
  );
};

/** 설계도가 지금 차림과 같은가, 그리고 이제 없는 부품의 자리들. 없는 자리는 지금 것이 남으므로 견주지 않는다. */
export function sheet(stock: Stock, plan: Plan): { same: boolean; gone: Slot[] } {
  const ids = new Set(owned(stock).map((p) => p.id));
  const gone = SLOTS.filter((s) => plan[s] !== 0 && !ids.has(plan[s]));
  return { gone, same: SLOTS.every((s) => gone.includes(s) || plan[s] === stock.worn[s].id) };
}
/** 설계도에 적힌 것을 한마디로. 칸이 좁아 가장 많이 단 계열만 적는다. */
function gist(stock: Stock, plan: Plan, gone: readonly Slot[]): string {
  if (gone.length > 0) {
    const names = gone.map((s) => SLOT[s].name).join(', ');
    return gone.length > 2 ? tr(`부품 ${gone.length}개 없음`, `${many(gone.length, 'part')} missing`) : tr(`${names} 부품 없음`, `${names} missing`);
  }
  const parts = owned(stock).filter((p) => plan[p.slot] === p.id);
  const [most] = LINES.map((l) => [LINE[l].name, parts.filter((p) => p.line === l).length] as const).sort(([, a], [, b]) => b - a);
  return most![1] > 0 ? tr(`${most![0]} ${most![1]}개`, `${most![0]} ×${most![1]}`) : tr('기본 부품', 'Basic parts');
}

/** 이 위험 단계의 상대가 얼마나 센가. */
const might = (danger: number): string => {
  const t = threat(danger);
  return `AP ${whole(t.hull)}%${tr(' 공격', ', attack')} ${whole(t.damage)}%`;
};

/** 막대에서 기본 부품의 값(1)이 서는 자리. */
const BASE = 0.35;
/** 능력치를 막대의 자리로. 기본에서 벗어난 만큼을 크게 벌려 보인다. 아무리 커져도 막대를 넘지 않는다. */
const span = (v: number): string => `${((v < 1 ? BASE * v ** 2.5 : BASE + (1 - BASE) * (1 - 1 / (1 + (v - 1) * 1.8))) * 100).toFixed(1)}%`;
/** 달라진 값. 옛 값에서 새 값으로 간다. */
const moved = (now: number, next: number, good: boolean): string => (whole(now) === whole(next) ? `<b>${whole(next)}</b>` : `<s>${whole(now)}</s><b class="${good ? 'up' : 'down'}">${whole(next)}</b>`);
/** 주 능력치 일곱. next가 다르면 바꿔 달았을 때 늘고 줄 몫을 막대에 겹친다. trying이면 그대로인 줄을 가라앉힌다. */
const spec = (now: Tune, next: Tune, trying: boolean): string => `<ul class="spec" style="--base:${BASE * 100}%">${MAINS.map((m) => {
  const [a, b] = [now[m], next[m]];
  const by = Math.sign(Math.round(b * 100) - Math.round(a * 100));
  return `<li${trying && by === 0 ? ' class="still"' : ''}><span>${MAIN[m].name}</span><i class="${by > 0 ? 'up' : by < 0 ? 'down' : ''}" style="--from:${span(Math.min(a, b))};--to:${span(Math.max(a, b))}"></i>${moved(a, b, by > 0)}</li>`;
}).join('')}</ul>`;

/** 싸우며 몸으로 느끼는 것. 기본 부품만 달면 1이다. */
interface Feel {
  name: string;
  of: (t: Tune) => number;
  /** 줄어야 좋은 것이다. */
  less?: boolean;
}
const LOAD: readonly Feel[] = [
  { name: tr('달리기', 'Speed'), of: (t) => t.boost },
  { name: tr('회피 대기', 'Dodge wait'), of: (t) => t.cool, less: true },
  { name: tr('버티는 힘', 'Balance'), of: (t) => t.body.firm },
];
const POWER: readonly Feel[] = [
  { name: tr('추진 에너지', 'Thrust'), of: (t) => t.body.capacity / EVEN.capacity },
  { name: tr('에너지 회복', 'Recovery'), of: (t) => t.body.regen },
  { name: tr('무기 장전', 'Reload'), of: (t) => t.body.reload },
];
/** 옵션으로만 바뀌는 것. */
const EXTRA: readonly Feel[] = (['charge', 'haste', 'punish'] as const).map((s) => ({ name: BONUS[s].name, of: (t) => t[s], less: BONUS[s].range[1] < 0 }));
/** 기본과 다른 것만 적는다. turned면 바꿔 달아 달라지는 것의 새 값만 적고, 나아지는지 못해지는지는 빛깔로 가른다. */
const feels = (list: readonly Feel[], now: Tune, next: Tune, turned = false): string => {
  const lines = list.map(({ name, of, less = false }) => [name, of(now), of(next), less] as const).filter(([, a, b]) => (turned ? whole(a) !== whole(b) : whole(a) !== '100'));
  return lines.length ? `<ul class="feels">${lines.map(([name, a, b, less]) => `<li><span>${name}</span><b${turned ? ` class="${b > a !== less ? 'up' : 'down'}"` : ''}>${whole(b)}</b></li>`).join('')}</ul>` : '';
};

/** 압력계의 바늘이 도는 처음 각도와 온 각도, 그 가운데 한도가 서는 몫. 넘은 몫은 그 오른쪽의 붉은 칸에 든다. 얼굴은 구워 둔 그림이다. */
const DIAL = { from: 150, sweep: 240, brim: 0.72, r: FACE.r, half: FACE.half };
const on = (share: number, r: number): string => {
  const a = ((DIAL.from + DIAL.sweep * share) * Math.PI) / 180;
  return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
};
const bow = (from: number, to: number, r: number): string => `M${on(from, r)}A${r} ${r} 0 ${(to - from) * DIAL.sweep > 180 ? 1 : 0} 1 ${on(to, r)}`;
/** 무게나 전력의 압력계. 쓰는 양과 한도의 짝을 지금 것과 바꿔 달았을 때의 것으로 받는다. drafts는 설계도마다의 짝이고, 적어 두지 않았거나 지금과 같으면 null이다. */
function gauge(name: string, now: readonly [number, number], next: readonly [number, number], drafts: readonly (readonly [number, number] | null)[], woe: string): string {
  const at = ([used, limit]: readonly [number, number]): number => Math.min((used / limit) * DIAL.brim, 1);
  const over = next[0] > next[1];
  const [used, limit] = next.map(tidy) as [number, number];
  const by = (i: 0 | 1): number => tidy(tidy(next[i]) - tidy(now[i]));
  const turned = Math.abs(at(next) - at(now)) > 0.002;
  const hand = (share: number, cls: string): string => `<path class="${cls}" d="M${on(share, DIAL.r - 9)}L${on(share, 19)}"/>`;
  const other = (pair: readonly [number, number] | null, i: number): string => {
    if (!pair) return '';
    const [x, y] = on(at(pair), DIAL.r - 27).split(' ');
    return `<path class="draft" d="M${on(at(pair), DIAL.r - 7)}L${on(at(pair), DIAL.r - 19)}"/><text class="draft" x="${x}" y="${Number(y) + 4}">${i + 1}</text>`;
  };
  return `<div class="gauge${over ? ' over' : ''}" role="meter" aria-label="${name}" aria-valuemin="0" aria-valuemax="${limit}" aria-valuenow="${Math.min(used, limit)}" aria-valuetext="${tr(`한도 ${limit} 가운데 ${used}`, `${used} of ${limit}`)}"><svg viewBox="${-DIAL.half} ${-DIAL.half} ${DIAL.half * 2} ${DIAL.half * 2}" aria-hidden="true"><path class="brim" d="${bow(DIAL.brim, 1, DIAL.r - 4)}"/>${drafts.map(other).join('')}${turned ? hand(at(now), 'was') : ''}${hand(at(next), 'hand')}<text y="9">${used}</text><text class="most" y="44">/ ${limit}</text></svg><p>${name}</p><p>${by(0) || by(1) ? `${change(by(0), by(0) < 0)}${by(1) ? ` ${tr('한도', 'limit')} ${change(by(1), by(1) > 0)}` : ''}` : ''}</p>${over ? `<p class="woe">${woe}</p>` : ''}</div>`;
}

/** 눌러도 되지 않는 것을 한 번 흔들거나, 방금 된 것을 한 번 비춘다. */
function flash(e: Element | null | undefined, cls: 'no' | 'wrote'): void {
  if (!e) return;
  e.classList.remove(cls);
  void (e as HTMLElement).offsetWidth;
  e.classList.add(cls);
}

/** 황동 공방. 뜯어 온 부품을 골라 여명에 단다. */
export class Bay {
  private readonly root = document.createElement('div');
  private readonly rack = document.createElement('section');
  private readonly board = document.createElement('aside');
  private readonly foot = document.createElement('footer');
  /** 보고 있는 줄에서 몸의 그 자리까지 잇는 선. */
  private readonly lead = document.createElement('div');
  /** 선을 이을 자리. */
  private lit: Slot | null = null;
  private host: BayHost | null = null;
  private slot: Slot | null = null;
  /** 상대를 보는 동안, 그 몸에서 보는 자리와 돌아왔을 때 초점을 둘 단추. */
  private scout: { site: Slot | null; back: string | undefined } | null = null;
  /** 이 자리의 줄 순서(부품 번호). 바꿔 달아도 줄이 움직이지 않게, 들어올 때 한 번만 정한다. */
  private order: number[] = [];
  /** 보고 있는 줄의 부품 번호. 초점이 다른 단추로 옮겨 가도 남는다. */
  private seen = 0;
  /** 지금 입어 보는 부품. */
  private trying: Part | null = null;
  /** 다른 차림이 적혀 있어, 덮어쓸지 한 번 더 묻고 있는 설계도. */
  private asked: number | null = null;
  /** 목록을 마지막으로 굴린 것이 휠인가. */
  private wheeled = false;
  /** 성능 판에 세부 수치까지 펼쳐 두었나. */
  private deep = false;
  /** 몸에서 커서가 가리키는 자리와, 단추를 누른 곳. 끌면 몸을 돌리는 것이라 열지 않는다. */
  private pointed: Slot | null = null;
  private pressed: readonly [number, number] | null = null;

  constructor(parent: HTMLElement) {
    this.root.className = 'bay';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', LORE.bay);
    this.root.hidden = true;
    this.rack.className = 'rack';
    this.board.className = 'board';
    this.foot.className = 'sortie';
    this.rack.addEventListener('wheel', () => { this.wheeled = true; }, { passive: true });
    this.board.addEventListener('click', (e) => { if ((e.target as Element).closest('.more')) this.unfold(); });
    this.lead.className = 'lead';
    this.lead.innerHTML = '<svg aria-hidden="true"><path/><path class="gem"/></svg>';
    this.root.append(this.lead, this.rack, this.board, this.foot);
    parent.append(this.root);
    window.addEventListener('keydown', (e) => this.key(e));
    // 여명을 돌려 보거나 성능을 읽으려고 빈 곳을 눌러도, 입어 보던 줄을 놓치지 않는다. 개조 단추도 그 줄에 딸린 것이다
    window.addEventListener('mousedown', (e) => {
      const at = e.target as Element;
      if (this.host && (!at.closest('button') || at.closest('.mods'))) e.preventDefault();
      this.pressed = this.bare(e) ? [e.clientX, e.clientY] : null;
    });
    // 몸을 바로 가리켜도 고를 수 있다
    window.addEventListener('mousemove', (e) => {
      if (!this.host) return;
      if (e.buttons === 0) this.point(this.bare(e) ? this.under(e) : null);
      // 멀리 끌었으면 돌려 본 것이다. 누른 자리로 돌아와 떼도 누른 것으로 치지 않는다
      else if (this.pressed && Math.hypot(e.clientX - this.pressed[0], e.clientY - this.pressed[1]) > PRESS) this.pressed = null;
    });
    window.addEventListener('mouseup', (e) => {
      const { pressed } = this;
      this.pressed = null;
      if (!this.host || !pressed || e.button !== 0 || Math.hypot(e.clientX - pressed[0], e.clientY - pressed[1]) > PRESS) return;
      const slot = this.under(e);
      if (slot && this.scout) this.peek(slot);
      else if (slot && slot !== this.slot) this.show(slot);
    });
  }

  open(host: BayHost): void {
    this.host = host;
    this.root.hidden = false;
    this.slot = null;
    this.show(null);
    this.muster();
  }

  close(): void {
    this.point(null);
    this.mark(null);
    this.host = null;
    this.root.hidden = true;
  }

  /** 몸의 한 자리에 선을 두르고, 그 줄에서 그리로 선을 잇는다. */
  private mark(slot: Slot | null): void {
    this.lit = slot;
    this.host?.hint(slot);
  }

  /** 카메라가 움직인 다음에 부른다. 이은 선이 몸을 따라간다. */
  follow(): void {
    const { lead, host, rack } = this;
    const slot = this.scout ? this.scout.site : (this.slot ?? this.lit);
    const row = slot && (this.slot || this.scout ? rack.querySelector('.here') : rack.querySelector(`.choice[data-slot="${slot}"]`));
    const at = slot && row ? host?.spot(slot) : null;
    lead.hidden = !at;
    if (!at || !row) return;
    const { innerWidth: w, innerHeight: h } = window;
    const list = rack.querySelector('.parts')!.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    const [x, y] = [at.x * w, at.y * h];
    const from = Math.min(Math.max((box.top + box.bottom) / 2, list.top), list.bottom);
    const edge = rack.getBoundingClientRect().right;
    const unit = h / 900;
    // 자에서 곧게 나와 한 번만 꺾는다. 끝의 보석에 닿기 전에 멈춘다
    const bend = Math.max(edge + 22 * unit, Math.min(x - Math.abs(y - from), x - 40 * unit));
    const [dx, dy] = [x - bend, y - from];
    const short = 1 - (9 * unit) / Math.max(Math.hypot(dx, dy), 9 * unit);
    const [line, gem] = lead.querySelectorAll('path');
    line!.setAttribute('d', `M${edge} ${from}H${bend}L${bend + dx * short} ${from + dy * short}`);
    const r = 7 * unit;
    gem!.setAttribute('d', `M${x - r} ${y}L${x} ${y - r}L${x + r} ${y}L${x} ${y + r}Z`);
  }

  /** 판이 아닌 곳, 곧 몸이 보이는 곳인가. */
  private bare(e: MouseEvent): boolean {
    return !this.root.contains(e.target as Node);
  }

  /** 커서 밑의 자리. 온몸을 볼 때만 찾는다. */
  private under(e: MouseEvent): Slot | null {
    const { host } = this;
    if (!host || (this.scout ? this.scout.site : this.slot)) return null;
    const { innerWidth: w, innerHeight: h } = window;
    let best: Slot | null = null;
    let least = h * 0.09;
    for (const slot of SLOTS) {
      const p = host.spot(slot);
      const away = p ? Math.hypot(p.x * w - e.clientX, p.y * h - e.clientY) : Infinity;
      if (away < least) [best, least] = [slot, away];
    }
    return best;
  }

  /** 가리키는 자리를 몸과 목록에서 함께 밝힌다. */
  private point(slot: Slot | null): void {
    // 끌어 돌리다 판의 줄을 지나면 밝힌 자리만 바뀌어 있다
    if (slot === this.pointed && (!slot || slot === this.lit)) return;
    this.pointed = slot;
    document.body.style.cursor = slot ? 'pointer' : '';
    this.mark(slot ?? (this.scout ? this.scout.site : this.slot));
    for (const row of this.rack.querySelectorAll<HTMLElement>('.choice[data-slot]')) row.classList.toggle('near', row.dataset.slot === slot);
  }

  private key(e: KeyboardEvent): void {
    const { host } = this;
    if (!host || e.ctrlKey || e.altKey || e.metaKey) return;
    this.wheeled = false;
    const digit = /^Digit([1-9])$/.exec(e.code);
    if (e.code === 'ArrowDown' || e.code === 'ArrowUp') this.step(e.code === 'ArrowDown' ? 1 : -1);
    else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') this.turn(e.code === 'ArrowRight' ? 1 : -1);
    else if (e.code === 'KeyQ' || e.code === 'KeyE') this.aim(e.code === 'KeyE' ? 1 : -1);
    else if (e.code === 'KeyF') this.swap();
    else if (e.code === 'KeyT') this.plan();
    // 누르고 있어서 되풀이해 온 것은 아래의 일을 다시 하지 않는다
    else if (e.repeat) return;
    else if (e.code === 'Escape') this.back();
    else if (e.code === 'KeyG') this.alter();
    else if (e.code === 'KeyC') this.unfold();
    else if (e.code === 'KeyV') host.drill();
    else if (e.code === 'KeyX') this.spy();
    else if (digit) this.sheets(Number(digit[1]) - 1, e.shiftKey);
    else return;
    e.preventDefault();
  }

  private back(): void {
    if (this.scout) this.spy();
    else if (this.slot) this.show(null);
    else this.host?.leave();
  }

  /** 줄 사이를 오간다. 초점이 다른 곳에 있으면 보고 있던 줄에서 이어 간다. */
  private step(by: number): void {
    const rows = [...this.rack.querySelectorAll<HTMLElement>('.part')];
    if (rows.length === 0) return;
    const at = [document.activeElement, this.rack.querySelector('.here')].map((e) => rows.findIndex((r) => r.parentElement!.contains(e))).find((i) => i >= 0);
    const next = at === undefined ? 0 : (at + by + rows.length) % rows.length;
    rows[next]!.focus();
    if (this.scout) this.peek(SLOTS[next]!);
  }

  /** 온몸과 일곱 자리를 차례로 돈다. */
  private turn(by: number): void {
    const round = [null, ...SLOTS];
    const next = round[(round.indexOf(this.scout ? this.scout.site : this.slot) + by + round.length) % round.length]!;
    if (!this.scout) return this.show(next);
    this.peek(next);
    if (next) this.focus(`site-${next}`);
  }

  /** 처음 몇 번의 출격 동안에는 뜻풀이를 함께 적는다. */
  private get green(): boolean {
    return this.host!.stock().days < GREEN;
  }

  /** 온몸의 성능 판에서 세부 수치를 펴고 접는다. */
  private unfold(): void {
    if (this.slot || this.scout) return;
    const held = this.board.contains(document.activeElement);
    this.deep = !this.deep;
    this.measure();
    if (held) this.board.querySelector<HTMLElement>('.more')?.focus();
  }

  /** 만날 수 있는 다른 상대로 바꾼다. */
  private swap(by = 1): void {
    const { host } = this;
    if (!host) return;
    const stock = host.stock();
    const list = met(stock);
    const rival = list[(list.indexOf(stock.rival) + by + list.length) % list.length]!;
    if (rival !== stock.rival) host.aim({ rival });
    this.aim(0);
  }

  /** 임무와 결투를 바꾼다. */
  private plan(): void {
    const { host } = this;
    if (!host) return;
    const now = host.stock().sortie;
    host.aim({ sortie: SORTIES[(SORTIES.indexOf(now) + 1) % SORTIES.length]! });
    this.aim(0);
  }

  /** 위험 단계를 by만큼 바꾸고, 상대와 출격에 딸린 글을 모두 새로 적는다. */
  private aim(by: number): void {
    const { host } = this;
    if (!host) return;
    const { danger, reached } = host.stock();
    const next = Math.min(Math.max(danger + by, 1), reached);
    if (next !== danger) host.aim({ danger: next });
    this.muster();
    this.draw();
  }

  /** 아래의 출격하는 곳. */
  private muster(): void {
    const host = this.host!;
    const { danger, reached, rival, sortie } = host.stock();
    const { green } = this;
    const gate = host.gate();
    const others = met(host.stock()).length > 1;
    const next = FOES.find((f) => ENEMY[f].meet > reached);
    const spin = (id: string, name: string, value: string, what: string, keys: string, down: boolean, up: boolean): string =>
      `<div class="spin" role="group" aria-label="${name}"><button type="button" class="less" data-do="${id}-less" aria-label="${tr(`${name} 앞으로`, `Previous: ${name}`)}" aria-disabled="${!down}"></button><p><b>${value}</b>${what && `<small>${what}</small>`}</p><button type="button" class="more" data-do="${id}-more" aria-label="${tr(`${name} 뒤로`, `Next: ${name}`)}" aria-disabled="${!up}"></button>${keys}</div>`;
    this.paint(this.foot, `${spin('plan', tr('임무', 'Mission'), LORE.sorties[sortie].name, green ? LORE.sorties[sortie].what : '', '<kbd>T</kbd>', true, true)}${spin('foe', tr('상대', 'Enemy'), ENEMY[rival].name, others || !next ? (green ? ENEMY[rival].what : '') : tr(`${object(`위험 ${ENEMY[next].meet - 1}`)} 이기면 다음 상대`, `Next after danger ${ENEMY[next].meet - 1}`), others ? '<kbd>F</kbd>' : '', others, others)}${spin('risk', tr('위험', 'Danger'), tr(`위험 ${danger}`, `Danger ${danger}`), green ? might(danger) : '', '<kbd>Q</kbd><kbd>E</kbd>', danger > 1, danger < reached)}<button type="button" class="side" data-do="spy" aria-pressed="${this.scout !== null}">${tr('상대 보기', 'View enemy')}<kbd>X</kbd></button><button type="button" class="side" data-do="drill">${tr('시운전', 'Test run')}<kbd>V</kbd></button>${gate ? `<button type="button" class="side" data-do="anew">${tr('처음부터', 'Restart')}</button>` : ''}<button type="button" class="go" data-do="go"><b>${tr('출격', 'Deploy')}${gate ? `<small>${tr(`${gate}번째 문에서`, `from gate ${gate}`)}</small>` : ''}</b><kbd>R</kbd></button>`, {
      'plan-less': () => this.plan(),
      'plan-more': () => this.plan(),
      'foe-less': () => this.swap(-1),
      'foe-more': () => this.swap(),
      'risk-less': () => this.aim(-1),
      'risk-more': () => this.aim(1),
      spy: () => this.spy(),
      go: () => host.sortie(gate),
      anew: () => host.sortie(0),
      drill: () => host.drill(),
    });
  }

  /** 글을 새로 그리고 단추마다 할 일을 잇는다. 초점이 있던 단추는 새로 그려도 초점을 지킨다. */
  private paint(at: HTMLElement, html: string, acts: Readonly<Record<string, () => void>>): void {
    const { activeElement } = document;
    const held = at.contains(activeElement) ? (activeElement as HTMLElement).dataset.do : undefined;
    at.innerHTML = html;
    hang(at, this.host!.portray);
    for (const button of at.querySelectorAll<HTMLElement>('[data-do]')) {
      const act = acts[button.dataset.do!]!;
      // 왼쪽은 누르면 줄이 새로 깔린다. 잇달아 누른 것이 같은 자리에 온 다른 단추에 떨어지지 않게 처음 것만 받는다
      button.addEventListener('click', (e) => { if (at !== this.rack || e.detail < 2) act(); });
    }
    if (held) this.focus(held);
  }

  private focus(key: string): void {
    this.root.querySelector<HTMLElement>(`[data-do="${key}"]`)?.focus({ preventScroll: true });
  }

  /** 여명의 한 자리를 연다. null이면 온몸이다. */
  private show(slot: Slot | null): void {
    const { host } = this;
    if (!host) return;
    const from = this.slot;
    this.scout = null;
    this.asked = null;
    this.slot = slot;
    this.try(null);
    host.look(slot);
    if (slot) {
      const stock = host.stock();
      this.order = choices(stock, slot).map((p) => p.id);
      this.seen = stock.worn[slot].id;
    }
    this.draw();
    if (slot) {
      this.focus(`row-${this.seen}`);
      this.reveal();
    } else if (from) this.focus(`slot-${from}`);
  }

  /** 보고 있는 줄이 접힌 데 있으면 보이게 굴린다. */
  private reveal(): void {
    this.rack.querySelector('.here')?.scrollIntoView({ block: 'nearest' });
  }

  /** 왼쪽을 지금 보는 것에 맞춰 그린다. */
  private draw(): void {
    this.root.dataset.view = this.scout ? 'foe' : this.slot ? 'slot' : 'whole';
    const quarry = quarries(this.host!.stock(), this.host!.rig());
    if (this.scout) this.foe(quarry);
    else if (this.slot) this.list(this.slot, quarry);
    else this.overview(quarry);
  }

  /** 온몸. 자리마다 지금 단 부품과, 상대가 오늘 그 자리에 입은 것을 나란히 보여 준다. */
  private overview(quarry: readonly Quarry[]): void {
    const { host } = this;
    const stock = host!.stock();
    const { worn, rival, plans } = stock;
    const sear = seared(worn);
    const rows = SLOTS.map((slot, i) => {
      const p = worn[slot];
      const q = quarry[i]!;
      const spare = shelved(stock, slot);
      const rises = spare.some((s) => worth(s) > worth(p));
      const notes = `${sear.has(slot) ? `<em class="down">${tr('쓰면 바램', 'Fades AP')}</em>` : ''}${rises ? `<em class="up">${tr('더 좋은 것 있음', 'Upgrade')}</em>` : ''}`;
      const better = !q.secret && !q.patched && worth(q.part) > worth(worn[q.part.slot]);
      return `<div class="choice" data-slot="${slot}"><button type="button" class="part" data-do="slot-${slot}">${frame(p)}<i>${SLOT[slot].name}${notes}</i>${label(p)}<span class="n">${points(p)}</span></button><button type="button" class="theirs${q.secret ? ' secret' : ''}${q.patched ? ' patched' : ''}" data-do="site-${slot}" tabindex="-1" aria-label="${tr(`${ENEMY[rival].name}의 ${SLOT[slot].name} 보기`, `View ${ENEMY[rival].name}'s ${SLOT[slot].name}`)}">${frame(q.part)}<span class="${better ? 'up' : ''}">${q.patched ? PATCHED : q.secret ? UNKNOWN : GRADE[q.part.grade].name}</span></button></div>`;
    });
    // 적는 법은 첫 빈칸에만 적는다
    const blank = plans.indexOf(null);
    const cells = plans.map((plan, i) => {
      const state = plan && sheet(stock, plan);
      const pen = this.asked === i ? tr('덮어쓰기', 'Overwrite') : tr('적기', 'Save');
      return `<div class="sheet${!state ? ' void' : `${state.same ? ' same' : ''}${state.gone.length ? ' gone' : ''}`}"><button type="button" data-do="dress-${i}"${plan ? '' : ' disabled'}><kbd>${i + 1}</kbd><b>${!state ? tr('빈 설계도', 'Empty') : state.same ? tr('지금 차림', 'Worn now') : tr('갈아입기', 'Change to this')}</b>${plan ? `<small>${gist(stock, plan, state!.gone)}</small>` : i === blank ? `<small>${tr(`Shift+${i + 1}로 적기`, `Shift+${i + 1} to save`)}</small>` : ''}</button><button type="button" class="pen${this.asked === i ? ' ask' : ''}" data-do="draft-${i}" aria-label="${tr(`지금 차림을 설계도 ${i + 1}에 ${pen}`, `${pen} blueprint ${i + 1} with what you wear`)}" title="Shift+${i + 1}">${pen}</button></div>`;
    });
    this.paint(this.rack, `<header><h2 class="sign"><span class="cast">${LORE.bay}</span></h2><button type="button" class="leave" data-do="leave">${tr('돌아가기', 'Back')}<kbd>Esc</kbd></button></header><div class="sheets" role="group" aria-label="${tr('설계도', 'Blueprints')}">${cells.join('')}</div><p class="heads"><span>${LORE.hero}</span><span>${tr(`${ENEMY[rival].name}의 오늘 차림`, `${ENEMY[rival].name} today`)}</span></p><div class="parts">${rows.join('')}</div>`, {
      leave: () => this.back(),
      ...Object.fromEntries(SLOTS.flatMap((s) => [[`slot-${s}`, () => this.show(s)], [`site-${s}`, () => this.spy(s)]])),
      ...Object.fromEntries(plans.flatMap((_, i) => [[`dress-${i}`, () => this.sheets(i, false)], [`draft-${i}`, () => this.sheets(i, true)]])),
    });
    for (const row of this.rack.querySelectorAll<HTMLElement>('.choice')) {
      const slot = row.dataset.slot as Slot;
      row.addEventListener('pointerenter', () => this.mark(slot));
      row.addEventListener('pointerleave', () => this.mark(null));
      row.querySelector('.part')!.addEventListener('focus', () => this.mark(slot));
    }
    this.measure();
  }

  /** 한 자리에 달 수 있는 것을 늘어놓는다. */
  private list(slot: Slot, quarry: readonly Quarry[]): void {
    const stock = this.host!.stock();
    const { worn, rival } = stock;
    const on = worn[slot];
    const { main } = SLOT[slot];
    const parts = choices(stock, slot).sort((a, b) => this.order.indexOf(a.id) - this.order.indexOf(b.id));
    const rows = parts.map((p) => {
      const mine = p.id === on.id;
      const mods = MODS.map((m) => `<button type="button" data-do="mod-${p.id}-${m}" aria-pressed="${p.mod === m}" title="${MOD[m].what}">${MOD[m].name}</button>`).join('');
      // 보고 있는 줄의 개조 단추는 처음부터 보여야, 그것에 있던 초점이 돌아올 수 있다
      return `<div class="choice${mine ? ' on' : ''}${p.id === this.seen ? ' here' : ''}" data-id="${p.id}"><button type="button" class="part" data-do="row-${p.id}" aria-current="${mine}">${frame(p)}${label(p, mine)}<small>${arm(p)}${p.id === 0 ? tr('기본 부품', 'Basic part') : kind(p)}</small>${extras(p)}<span class="n">${points(p)}${mine ? '' : delta(power(on), power(p))}</span></button>${p.id === 0 ? '' : `<div class="mods" role="group" aria-label="${tr('개조', 'Modify')}">${mods}</div>`}</div>`;
    });
    // 다른 자리에 꽂혀 있거나 거상이 진 것도 이 자리의 부품이면 함께 알린다
    const prey = quarry.filter((q) => q.site === slot || (q.part.slot === slot && !q.secret)).map((q) => {
      const text = `${frame(q.part)}<i>${q.site === 'cargo' ? '' : tr(`${ENEMY[rival].name}의 `, `${ENEMY[rival].name}'s `)}${place(q)}</i>${veiled(q)}<small>${[remark(q), stance(q)].filter(Boolean).join(', ')}</small>`;
      return q.site === 'cargo' ? `<p class="prey${q.secret ? ' secret' : ''}">${text}</p>` : `<button type="button" class="prey${q.secret ? ' secret' : ''}${q.patched ? ' patched' : ''}" data-do="site-${q.site}">${text}</button>`;
    });
    const scrolled = this.rack.querySelector('.parts')?.scrollTop ?? 0;
    this.paint(this.rack, `<header><h2>${SLOT[slot].name}</h2><button type="button" class="leave" data-do="leave">${tr('온몸 보기', 'Whole body')}<kbd>Esc</kbd></button><p>${MAIN[main].name}: ${MAIN[main].what}</p></header><div class="parts">${rows.join('')}</div><div class="below">${shelved(stock, slot).length ? `${this.green ? CRAFT : ''}<p class="hint">${this.green ? tr('커서를 올리면 입어 보고, 누르면 답니다. 개조는', 'Point at a part to try it on, and click to equip it. Modify with') : tr('개조', 'Modify')}<kbd>G</kbd></p>` : `<p class="empty">${tr('기본 부품 말고는 바꿔 달 것이 없습니다.', 'You have nothing but the basic part for this slot.')} ${lesson(slot)}</p>`}${prey.join('')}</div>`, {
      leave: () => this.back(),
      ...Object.fromEntries(parts.flatMap((p) => [[`row-${p.id}`, () => this.put(p)], ...MODS.map((m) => [`mod-${p.id}-${m}`, () => this.alter(m)] as const)])),
      ...Object.fromEntries(SLOTS.map((s) => [`site-${s}`, () => this.spy(s)])),
    });
    this.rack.querySelector('.parts')!.scrollTop = scrolled;
    for (const row of this.rack.querySelectorAll<HTMLElement>('.choice')) {
      const button = row.querySelector<HTMLElement>('.part')!;
      button.addEventListener('focus', () => this.view(Number(row.dataset.id)));
      // 보고 있는 줄은 언제나 하나다. 올린 것과 Enter로 달리는 것이 다르지 않게, 마우스도 초점을 옮긴다.
      // 휠로 굴려 커서 밑에 온 줄도 보지만, 방향키로 넘기다 들어온 줄은 건드리지 않는다
      const point = (e: PointerEvent): void => {
        // 몸을 끌어 돌리다가 판 위를 지나는 것은 고르는 것이 아니다
        if (e.buttons === 0 && (e.movementX || e.movementY || this.wheeled) && !row.contains(document.activeElement)) button.focus({ preventScroll: true });
      };
      row.addEventListener('pointermove', point);
      row.addEventListener('pointerenter', point);
    }
    this.view(this.seen);
  }

  /** 상대의 몸. 자리마다 오늘 입은 것과, 가르려면 서야 하는 쪽을 보여 준다. */
  private foe(quarry: readonly Quarry[]): void {
    const { worn, rival, danger } = this.host!.stock();
    const rows = quarry.map((q) => {
      const { site, part, secret, patched } = q;
      const about = secret ? `<small>${tr('온전한 것을 뜯어야 무엇인지 안다', 'Tear it off intact to learn what it is')}</small>` : `${worth(part) > worth(worn[part.slot]) && !patched ? `<small><em class="up">${tr('지금 것보다 좋음', 'Better than yours')}</em></small>` : ''}${deeds(part)}${extras(part)}`;
      const look = `${secret ? ' secret' : ''}${patched ? ' patched' : ''}`;
      const text = `${frame(part)}<i>${[place(q), remark(q)].filter(Boolean).join(', ')}</i><span class="name">${veiled(q)}</span><span class="stance">${stance(q)}</span>`;
      if (site === 'cargo') return `<p class="cargo${look}">${text}</p>`;
      return `<div class="choice${look}" data-site="${site}"><button type="button" class="part" data-do="site-${site}">${text}<span class="about">${about}${BEHIND[site] ? `<small>${tr(`${BEHIND[site]} 열린다`, `Opens ${BEHIND[site]}`)}</small>` : ''}</span></button></div>`;
    });
    this.paint(this.rack, `<header><h2>${ENEMY[rival].name}</h2><button type="button" class="leave" data-do="leave">${tr(`${LORE.hero} 보기`, `View ${LORE.hero}`)}<kbd>Esc</kbd></button><p>${ENEMY[rival].what}. ${might(danger)}</p></header><div class="parts">${rows.join('')}</div>${this.green ? `<p class="hint">${GLOW} ${CUT}</p>` : ''}`, {
      leave: () => this.back(),
      ...Object.fromEntries(SLOTS.map((s) => [`site-${s}`, () => this.peek(this.scout?.site === s ? null : s)])),
    });
    this.peek(this.scout!.site);
  }

  /** 상대를 보러 가거나 여명에게 돌아온다. */
  private spy(site: Slot | null = this.slot): void {
    const { host, scout } = this;
    if (!host) return;
    const { activeElement } = document;
    if (scout) {
      this.scout = null;
      host.look(this.slot);
    } else this.scout = { site, back: this.rack.contains(activeElement) ? (activeElement as HTMLElement).dataset.do : undefined };
    this.muster();
    this.draw();
    const at = scout ? scout.back : this.scout?.back && this.scout.site && `site-${this.scout.site}`;
    if (at) this.focus(at);
    this.reveal();
  }

  /** 상대의 몸에서 이 자리를 본다. null이면 온몸이다. */
  private peek(site: Slot | null): void {
    const { host, scout } = this;
    if (!host || !scout) return;
    scout.site = site;
    host.look(site, true);
    this.lit = site;
    for (const row of this.rack.querySelectorAll<HTMLElement>('.choice')) row.classList.toggle('here', row.dataset.site === site);
    this.reveal();
  }

  private put(p: Part): void {
    const { host } = this;
    if (!host || host.stock().worn[p.slot].id === p.id) return;
    this.trying = null;
    this.seen = p.id;
    host.equip(p);
    this.draw();
  }

  /** 보고 있는 부품을 뜯어고친다. mod를 고르지 않으면 경량, 절전, 강화, 원래대로를 차례로 돈다. */
  private alter(mod?: Mod): void {
    const { host, slot, seen } = this;
    if (!host || !slot || this.scout) return;
    const part = choices(host.stock(), slot).find((p) => p.id === seen)!;
    if (seen === 0) return this.refuse(this.rack.querySelector('.here'));
    // 마지막 개조를 다시 고르면 원래대로 돌아간다
    host.refit(part, mod ?? MODS[part.mod ? MODS.indexOf(part.mod) + 1 : 0] ?? part.mod!);
    // 고치면 여명이 단 것으로 돌아가 있으므로, 입어 보던 것을 다시 입힌다
    this.trying = null;
    this.draw();
  }

  /** at번째 설계도로 갈아입거나, 지금 차림을 거기에 적는다. 다른 차림이 적혀 있으면 한 번 더 눌러야 덮어쓴다. 온몸을 볼 때만 한다. */
  private sheets(at: number, write: boolean): void {
    const { host } = this;
    if (!host || this.slot || this.scout) return;
    const stock = host.stock();
    const plan = stock.plans[at];
    const cell = (): Element | undefined => this.rack.querySelectorAll('.sheet')[at];
    if (plan === undefined) return;
    if (!write && !plan) return this.refuse(cell());
    const ask = write && plan !== null && !sheet(stock, plan).same && this.asked !== at;
    this.asked = ask ? at : null;
    if (!ask) {
      if (write) host.draft(at);
      else host.dress(at);
    }
    this.draw();
    if (!ask) flash(cell(), 'wrote');
  }

  /** 할 수 없는 일이라고 알린다. */
  private refuse(at: Element | null | undefined): void {
    this.host?.deny();
    flash(at, 'no');
  }

  /** 이 번호의 줄을 본다. 달지 않은 것이면 입어 본다. */
  private view(id: number): void {
    const { host, slot } = this;
    if (!host || !slot) return;
    this.seen = id;
    for (const row of this.rack.querySelectorAll<HTMLElement>('.choice')) row.classList.toggle('here', Number(row.dataset.id) === id);
    this.try(choices(host.stock(), slot).find((p) => p.id === id)!);
    this.measure();
  }

  /** 부품을 입어 본다. null이면 단 것으로 돌아온다. */
  private try(p: Part | null): void {
    const { host } = this;
    if (!host) return;
    const { worn } = host.stock();
    const next = p && worn[p.slot].id !== p.id ? p : null;
    if (next?.id !== this.trying?.id) host.wear(next ? { ...worn, [next.slot]: next } : worn);
    this.trying = next;
  }

  /** 오른쪽의 성능. 온몸을 볼 때는 막대와 계기, 특성만 적고 나머지 수치는 접어 둔다. 자리를 볼 때는 보고 있는 부품이 하는 일과 그것이 바꾸는 것만 적는다. 이름과 장착 여부는 왼쪽 줄에 있으므로 되풀이하지 않는다. */
  private measure(): void {
    const { slot, trying, deep } = this;
    const stock = this.host!.stock();
    const { worn, shelf } = stock;
    const wear: Outfit = trying ? { ...worn, [trying.slot]: trying } : worn;
    const now = tune(worn);
    const next = trying ? tune(wear) : now;
    const [a, b] = [now.body, next.body];
    const about = trying ?? (slot && worn[slot]);
    const own = about?.grade === 'proto' ? SLOT[about.slot].trait : null;
    const traits = [...new Set([...now.traits, ...next.traits])].filter((t) => t !== own && (!slot || now.traits.has(t) !== next.traits.has(t)))
      .map((t) => `<li><b>${TRAIT[t].name}${!slot ? '' : next.traits.has(t) ? `<em class="up">${tr('얻음', 'Gained')}</em>` : `<em class="down">${tr('잃음', 'Lost')}</em>`}</b>${TRAIT[t].what}</li>`);
    const sets = LINES.filter((l) => (slot ? count(worn, l) < 2 : deep) && count(wear, l) === 2).map((l) => `<li class="dim"><b>${LINE[l].name} 2/3</b>${tr('하나 더 달면', 'One more gives')} ${TRAIT[LINE[l].set].name}: ${TRAIT[LINE[l].set].what}</li>`);
    // 온몸의 줄에는 바래는 유물마다 표시가 있고, 뜻은 그 자리를 열면 나온다. 자리를 볼 때는, 팔이 막아 주는 것이 바뀌어 새로 바래는 다른 자리를 알린다
    const burnt = (t: Tune): string => SLOTS.filter((s) => s !== slot && t.sear.has(s)).map((s) => SLOT[s].name).join(', ');
    const pale = slot && burnt(next) && burnt(now) !== burnt(next) ? `<p class="burnt">${tr(`<b>${burnt(next)} 유물</b>쓰면 AP가 바랜다`, `<b>${burnt(next)} relic</b>Using it fades your AP`)}</p>` : '';
    const notes = `${pale}${traits.length + sets.length ? `<ul class="traits">${traits.join('')}${sets.join('')}</ul>` : ''}`;
    // 적어 둔 다른 차림의 바늘. 온몸을 볼 때 한 계기 위에서 견준다
    const drafts = stock.plans.map((plan) => (slot || !plan || sheet(stock, plan).same ? null : tune(dress(stock, plan).worn).body));
    const bare = !slot && shelf.length === 0 && SLOTS.every((s) => worn[s].id === 0);
    const fact = about ? `${deeds(about)}${toll(about, worn)}` : '';
    const story = about?.grade === 'proto' ? `<p class="from">${origin(about)}</p>` : bare ? `<p class="empty">${tr('아직 뜯어 온 부품이 없습니다.', 'You have not brought back any parts yet.')} ${GLOW} ${CUT}</p>` : '';
    const fine = slot ? (trying ? feels([...LOAD, ...POWER, ...EXTRA], now, next, true) : '') : `<button type="button" class="more" aria-expanded="${deep}">${deep ? tr('수치 접기', 'Fewer numbers') : tr('수치 더 보기', 'More numbers')}<kbd>C</kbd></button>${deep ? feels([...LOAD, ...POWER, ...EXTRA], now, next) : ''}`;
    this.board.innerHTML = `${fact && `<div class="fact">${fact}</div>`}${slot ? notes : ''}${spec(now, next, trying !== null)}<div class="gauges">${gauge(tr('무게', 'Weight'), [a.load, a.limit], [b.load, b.limit], drafts.map((d) => d && [d.load, d.limit]), tr('느려지고, 내려앉을 때 굳는다', 'Slower, and you lock up on landing'))}${gauge(tr('전력', 'Power'), [a.use, a.supply], [b.use, b.supply], drafts.map((d) => d && [d.use, d.supply]), tr('무기와 추진 에너지가 늦게 찬다', 'Weapons and thrust refill slowly'))}</div>${fine}${slot ? '' : notes}${story}`;
  }
}
