import type { Vector3 } from 'three';
import { LORE } from '../lore';
import { BONUS, ENEMY, GRADE, LINE, LINES, MAIN, SLOT, SLOTS, SPOILS, STATS, TRAIT, type Line, type Main, type Slot, type Stat } from '../parts/catalog';
import { choices, met, shelved, SORTIES, type Sortie, type Stock } from '../parts/hangar';
import { count, name, power, threat, tune, worth, type Outfit, type Part } from '../parts/part';
import { gear } from './arms';
import type { Mount } from './events';
import { FOES, type FoeKind, type Tune } from './tune';

export interface BayHost {
  stock(): Stock;
  equip(part: Part): void;
  /** 싸울 상대와 위험 단계, 출격하는 방식을 바꾼다. */
  aim(plan: Partial<Pick<Stock, 'rival' | 'danger' | 'sortie'>>): void;
  /** 이 차림을 입어 본다. */
  wear(worn: Outfit): void;
  /** 카메라가 볼 자리. null이면 온몸을 본다. */
  look(slot: Slot | null): void;
  /** 자리가 화면의 어디에 있나. 0~1이고, 보이지 않으면 null이다. */
  spot(slot: Slot): Vector3 | null;
  /** 이대로 나가면 이어서 설 수 있는 문. 없으면 0이다. */
  gate(): number;
  /** gate번째 문에서 출격한다. 0이면 처음부터다. */
  sortie(gate: number): void;
  leave(): void;
}

const MAINS = Object.keys(MAIN) as Main[];
/** 오각형에 없는 나머지 수치. */
const REST = STATS.filter((s) => !(MAINS as Stat[]).includes(s));

const whole = (v: number): string => `${Math.round(v * 100)}`;
const signed = (v: number): string => `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
/** 수치가 오른 만큼. 줄어드는 것이 좋은 수치는 줄어야 좋아진 것이다. */
const better = (stat: Stat, by: number): boolean => by > 0 === BONUS[stat].range[1] > 0;
const delta = (now: number, next: number, good = next > now): string => {
  const by = Math.round(next * 100) - Math.round(now * 100);
  return by === 0 ? '' : `<em class="${good ? 'up' : 'down'}">${signed(by)}</em>`;
};
/** 무기가 실리는 자리. 나머지 자리는 움직임의 버릇만 바뀐다. */
const MOUNT: Readonly<Record<Exclude<Slot, 'legs' | 'blade'>, Mount>> = { arms: 'gun', shoulders: 'pod', back: 'cannon' };
/** 자리와 계열이 정하는 무기나 버릇 한 줄. */
const habit = (slot: Slot, line: Line): string => {
  if (slot === 'legs' || slot === 'blade') return gear(slot, line);
  const { name, what } = LORE.weapons[MOUNT[slot]][line];
  return `<b>${name}</b>${what}`;
};
export const title = (p: Part): string => `<b class="g-${p.grade}">${name(p)}</b>`;

/** 부품이 어디서 온 것인가. 신의 도구는 계열과 유래가 다르다. */
const origin = (p: Part): string => (p.grade === 'proto' && LORE.relics?.[p.line]?.[p.slot]) || LINE[p.line].from;

/** 뜯어낼 수 있는 때. */
const source = (slot: Slot, rival: string): string => {
  const order = SPOILS.indexOf(slot);
  return order === SPOILS.length - 1 ? `${rival}을 쓰러뜨리면 나옵니다.` : `${rival}의 장갑판을 ${['첫', '두', '세', '네'][order]} 번째로 뜯어내면 나옵니다.`;
};

/** 오각형을 두르는 눈금 고리. */
const DIAL = Array.from({ length: 60 }, (_, i) => {
  const a = (i * 6 * Math.PI) / 180;
  const [c, s, from] = [Math.cos(a), Math.sin(a), i % 12 === 9 ? 62 : i % 3 ? 65 : 63.5];
  return `M${(c * from).toFixed(1)} ${(s * from).toFixed(1)}L${(c * 67).toFixed(1)} ${(s * 67).toFixed(1)}`;
}).join('');

/** 주 능력치 다섯을 오각형으로. next가 있으면 바꿔 달았을 때를 겹쳐 그린다. */
function star(now: Tune, next: Tune): string {
  const all = MAINS.flatMap((m) => [now[m], next[m]]);
  const low = Math.min(...all) * 0.55;
  const high = Math.max(...all);
  const at = (i: number, r: number): [number, number] => {
    const a = ((i * 72 - 90) * Math.PI) / 180;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const ring = (r: (i: number) => number): string => MAINS.map((_, i) => at(i, r(i)).map((v) => v.toFixed(1)).join()).join(' ');
  const shape = (t: Tune): string => ring((i) => (60 * (t[MAINS[i]!] - low)) / (high - low));
  const labels = MAINS.map((m, i) => {
    const [x, y] = at(i, 85);
    const by = Math.round(next[m] * 100) - Math.round(now[m] * 100);
    return `<text x="${x.toFixed(1)}" y="${(y - 3).toFixed(1)}">${MAIN[m].name}</text><text class="n ${by > 0 ? 'up' : by < 0 ? 'down' : ''}" x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}">${whole(next[m])}</text>`;
  }).join('');
  const spokes = MAINS.map((_, i) => `M0 0L${at(i, 60).map((v) => v.toFixed(1)).join(' ')}`).join('');
  return `<svg class="star" viewBox="-112 -100 224 194" role="img" aria-label="${MAINS.map((m) => `${MAIN[m].name} ${whole(next[m])}`).join(', ')}"><circle class="rim" r="67"/><path class="rim" d="${DIAL}"/><polygon class="web" points="${ring(() => 60)}"/><polygon class="web" points="${ring(() => 30)}"/><path class="web" d="${spokes}"/><polygon class="now" points="${shape(now)}"/>${next === now ? '' : `<polygon class="next" points="${shape(next)}"/>`}${labels}</svg>`;
}

/** 황동 공방. 뜯어 온 부품을 골라 여명에 단다. */
export class Bay {
  private readonly root = document.createElement('div');
  private readonly rack = document.createElement('section');
  private readonly frame = document.createElement('aside');
  private readonly foot = document.createElement('footer');
  private readonly tags = new Map<Slot, HTMLButtonElement>();
  private host: BayHost | null = null;
  private slot: Slot | null = null;
  /** 이 자리의 줄 순서(부품 번호). 바꿔 달아도 줄이 움직이지 않게, 들어올 때 한 번만 정한다. */
  private order: number[] = [];
  /** 지금 입어 보는 부품. */
  private trying: Part | null = null;

  constructor(parent: HTMLElement) {
    this.root.className = 'bay';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', LORE.bay);
    this.root.hidden = true;
    this.rack.className = 'rack';
    this.frame.className = 'frame';
    this.foot.className = 'sortie';
    for (const slot of SLOTS) {
      const tag = document.createElement('button');
      tag.type = 'button';
      tag.className = 'tag';
      tag.tabIndex = -1;
      tag.addEventListener('click', () => this.show(slot));
      this.tags.set(slot, tag);
    }
    this.root.append(...this.tags.values(), this.rack, this.frame, this.foot);
    parent.append(this.root);
    window.addEventListener('keydown', (e) => this.key(e));
    // 여명을 돌려 보거나 성능을 읽으려고 빈 곳을 눌러도, 입어 보던 줄을 놓치지 않는다
    window.addEventListener('mousedown', (e) => {
      if (this.host && !(e.target as Element).closest('button')) e.preventDefault();
    });
  }

  open(host: BayHost): void {
    this.host = host;
    this.root.hidden = false;
    this.show(null);
    this.aim(0);
  }

  close(): void {
    this.host = null;
    this.root.hidden = true;
  }

  /** 자리 이름표를 여명 위에 맞춘다. 매 프레임 부른다. */
  follow(): void {
    const { host, root } = this;
    if (!host) return;
    const { clientWidth: w, clientHeight: h } = root;
    for (const [slot, tag] of this.tags) {
      const p = this.slot ? null : host.spot(slot);
      tag.classList.toggle('on', p !== null);
      if (p) tag.style.transform = `translate(${(p.x * w).toFixed(1)}px, ${(p.y * h).toFixed(1)}px)`;
    }
  }

  private key(e: KeyboardEvent): void {
    const { host } = this;
    if (!host || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === 'ArrowDown' || e.code === 'ArrowUp') this.step(e.code === 'ArrowDown' ? 1 : -1);
    else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') this.turn(e.code === 'ArrowRight' ? 1 : -1);
    else if (e.code === 'KeyQ' || e.code === 'KeyE') this.aim(e.code === 'KeyE' ? 1 : -1);
    else if (e.code === 'KeyF') this.swap();
    else if (e.code === 'KeyT') this.plan();
    else if (e.code === 'Escape') this.back();
    else return;
    e.preventDefault();
  }

  private back(): void {
    if (this.slot) this.show(null);
    else this.host?.leave();
  }

  /** 줄 사이를 오간다. */
  private step(by: number): void {
    const rows = [...this.rack.querySelectorAll<HTMLElement>('.part')];
    if (rows.length === 0) return;
    const at = rows.indexOf(document.activeElement as HTMLElement);
    rows[at < 0 ? 0 : (at + by + rows.length) % rows.length]!.focus();
  }

  /** 온몸과 다섯 자리를 차례로 돈다. */
  private turn(by: number): void {
    const round = [null, ...SLOTS];
    this.show(round[(round.indexOf(this.slot) + by + round.length) % round.length]!);
  }

  /** 만날 수 있는 다음 상대로 바꾼다. */
  private swap(): void {
    const { host } = this;
    if (!host) return;
    const stock = host.stock();
    const list = met(stock);
    this.pit(list[(list.indexOf(stock.rival) + 1) % list.length]!);
  }

  private pit(rival: FoeKind): void {
    const { host } = this;
    if (!host) return;
    const { rival: now, worn } = host.stock();
    if (rival !== now) {
      host.aim({ rival });
      // 빈 자리에 적힌 '누구를 쓰러뜨리면 나오는지'도 따라 바뀐다
      if (this.slot) this.list(this.slot, (this.trying ?? worn[this.slot]).id);
    }
    this.aim(0);
  }

  /** 임무와 결투를 바꾼다. */
  private plan(sortie?: Sortie): void {
    const { host } = this;
    if (!host) return;
    const now = host.stock().sortie;
    host.aim({ sortie: sortie ?? SORTIES[(SORTIES.indexOf(now) + 1) % SORTIES.length]! });
    this.aim(0);
  }

  private aim(by: number): void {
    const { host } = this;
    if (!host) return;
    const stock = host.stock();
    const { danger, reached, rival, sortie } = stock;
    const next = Math.min(Math.max(danger + by, 1), reached);
    if (next !== danger) host.aim({ danger: next });
    const t = threat(next);
    const gate = host.gate();
    const open = met(stock);
    const foes = FOES.map((f) => {
      const { name, what, meet, lines } = ENEMY[f];
      const line = LINES.reduce((a, b) => (lines[b] > lines[a] ? b : a));
      const known = open.includes(f);
      return `<button type="button" class="rival" data-foe="${f}" aria-pressed="${f === rival}"${known ? '' : ' disabled'}><b>${known ? name : '???'}</b>${(known ? [what, `${LINE[line].name} 부품이 많음`] : ['아직 만나지 못함', `위험 ${meet - 1}을 이기면 나타남`]).map((t) => `<small>${t}</small>`).join('')}</button>`;
    }).join('');
    const plans = SORTIES.map((s) => `<button type="button" class="plan" data-plan="${s}" aria-pressed="${s === sortie}"><b>${LORE.sorties[s].name}</b><small>${LORE.sorties[s].what}</small></button>`).join('');
    this.foot.innerHTML = `<div class="match"><div class="plans" role="group" aria-label="출격하는 방식">${plans}</div><kbd>T</kbd><div class="rivals" role="group" aria-label="상대">${foes}${open.length > 1 ? '<kbd>F</kbd>' : ''}</div><div class="danger"><button type="button" class="less" aria-label="위험 단계 낮추기"${next <= 1 ? ' disabled' : ''}><kbd>Q</kbd>‹</button><p><b>위험 ${next}</b><span>내구 ${whole(t.hull)}% · 공격 ${whole(t.damage)}%</span></p><button type="button" class="more" aria-label="위험 단계 높이기"${next >= reached ? ' disabled' : ''}>›<kbd>E</kbd></button></div></div><div class="depart">${gate ? '<button type="button" class="anew">처음부터</button>' : ''}<button type="button" class="go">${gate ? `<small>${gate}번째 문에서</small>` : ''}출격 <kbd>R</kbd></button></div>`;
    const on = (at: string, run: () => void): void => this.foot.querySelector(at)!.addEventListener('click', run);
    for (const f of FOES) on(`[data-foe="${f}"]`, () => this.pit(f));
    for (const s of SORTIES) on(`[data-plan="${s}"]`, () => this.plan(s));
    on('.less', () => this.aim(-1));
    on('.more', () => this.aim(1));
    on('.go', () => this.host?.sortie(gate));
    if (gate) on('.anew', () => this.host?.sortie(0));
  }

  private show(slot: Slot | null): void {
    const { host } = this;
    if (!host) return;
    const from = this.slot;
    this.slot = slot;
    this.try(null);
    host.look(slot);
    if (!slot) return this.overview(from);
    const stock = host.stock();
    this.order = choices(stock, slot).map((p) => p.id);
    this.list(slot, stock.worn[slot].id);
  }

  /** 온몸. 자리마다 지금 단 부품을 보여 준다. from은 방금 보고 나온 자리다. */
  private overview(from: Slot | null): void {
    const stock = this.host!.stock();
    this.rack.innerHTML = `<header><button type="button" class="leave"><kbd>Esc</kbd>돌아가기</button><h2>${LORE.bay}</h2></header>`;
    this.rack.querySelector('.leave')!.addEventListener('click', () => this.back());
    const list = document.createElement('div');
    list.className = 'parts';
    for (const slot of SLOTS) {
      const p = stock.worn[slot];
      const spare = shelved(stock, slot);
      const rises = spare.some((s) => worth(s) > worth(p));
      const row = this.row(`<i>${SLOT[slot].name}</i>${title(p)}<span class="n">${whole(power(p))}</span><small>${rises ? '<em class="up">더 좋은 부품이 있음</em>' : spare.length ? `창고에 ${spare.length}개` : ''}</small>`, () => this.show(slot));
      list.append(row);
      if (slot === from) row.focus({ preventScroll: true });
      const tag = this.tags.get(slot)!;
      tag.innerHTML = `<i></i><span>${SLOT[slot].name}</span>`;
      tag.className = `tag g-${p.grade}${rises ? ' rises' : ''}`;
    }
    this.rack.append(list);
    if (stock.shelf.length === 0 && SLOTS.every((s) => stock.worn[s].id === 0)) this.rack.insertAdjacentHTML('beforeend', '<p class="empty">아직 뜯어 온 부품이 없습니다. 적의 장갑판을 부수면 떨어지고, 지더라도 떨어진 것은 가져옵니다. 모아치기로 뜯으면 좋은 것이 더 자주 나옵니다.</p>');
  }

  /** 한 자리에 달 수 있는 것을 늘어놓고, 번호가 focus인 줄에 초점을 둔다. */
  private list(slot: Slot, focus: number): void {
    const stock = this.host!.stock();
    const worn = stock.worn[slot];
    const { main } = SLOT[slot];
    const scrolled = this.rack.querySelector('.parts')?.scrollTop ?? 0;
    this.rack.innerHTML = `<header><button type="button" class="leave"><kbd>Esc</kbd>온몸 보기</button><h2>${SLOT[slot].name}</h2><p>${MAIN[main].name} · ${MAIN[main].what}</p></header>`;
    this.rack.querySelector('.leave')!.addEventListener('click', () => this.back());
    const list = document.createElement('div');
    list.className = 'parts';
    const parts = choices(stock, slot).sort((a, b) => this.order.indexOf(a.id) - this.order.indexOf(b.id));
    let here: HTMLElement | null = null;
    for (const p of parts) {
      const on = p === worn;
      const notes = p.bonuses.map((b) => `${BONUS[b.stat].name} ${signed(b.value)}%`);
      const kind = p.level === 0 ? '처음부터 단 부품' : `${LINE[p.line].name} ${GRADE[p.grade].name} · 위험 ${p.level}`;
      const row = this.row(`${title(p)}<span class="n">${whole(power(p))}${on ? '' : delta(power(worn), power(p))}</span><small>${on ? '<strong>장착 중</strong> · ' : ''}${kind}</small><small class="gear">${habit(slot, p.line)}</small>${p.grade === 'proto' ? `<small class="g-proto">${TRAIT[SLOT[slot].trait].name}: ${TRAIT[SLOT[slot].trait].what}</small>` : ''}${notes.length ? `<small>${notes.join(' · ')}</small>` : ''}`, () => this.put(p));
      row.classList.toggle('on', on);
      row.setAttribute('aria-current', String(on));
      row.addEventListener('focus', () => this.try(p));
      // 보고 있는 줄은 언제나 하나다. 올린 것과 Enter로 달리는 것이 다르지 않게, 마우스도 초점을 옮긴다.
      // 방향키로 넘기다 목록이 굴러 커서 밑에 들어온 줄은 건드리지 않는다
      row.addEventListener('pointermove', (e) => {
        if ((e.movementX || e.movementY) && document.activeElement !== row) row.focus({ preventScroll: true });
      });
      list.append(row);
      if (p.id === focus) here = row;
    }
    this.rack.append(list);
    this.rack.insertAdjacentHTML('beforeend', shelved(stock, slot).length ? '<p class="hint">올리면 입어 보고, 누르면 답니다 <kbd>↑</kbd><kbd>↓</kbd> <kbd>Enter</kbd></p>' : `<p class="empty">창고에 이 자리의 부품이 없습니다. ${source(slot, ENEMY[stock.rival].name)}</p>`);
    list.scrollTop = scrolled;
    here!.focus();
  }

  private row(html: string, onClick: () => void): HTMLButtonElement {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'part';
    row.innerHTML = html;
    row.addEventListener('click', onClick);
    return row;
  }

  private put(p: Part): void {
    const { host } = this;
    if (!host || host.stock().worn[p.slot].id === p.id) return;
    this.trying = null;
    host.equip(p);
    this.list(p.slot, p.id);
  }

  /** 부품을 입어 본다. null이면 단 것으로 돌아온다. */
  private try(p: Part | null): void {
    const { host } = this;
    if (!host) return;
    const { worn } = host.stock();
    const next = p && worn[p.slot].id !== p.id ? p : null;
    if (next?.id !== this.trying?.id) host.wear(next ? { ...worn, [next.slot]: next } : worn);
    this.trying = next;
    this.measure();
  }

  /** 오른쪽의 성능. 입어 보는 동안에는 달라지는 만큼을 함께 보여 준다. */
  private measure(): void {
    const { worn } = this.host!.stock();
    const wear: Outfit = this.trying ? { ...worn, [this.trying.slot]: this.trying } : worn;
    const now = tune(worn);
    const next = this.trying ? tune(wear) : now;
    const rest = REST.filter((s) => Math.round(next[s] * 100) !== 100 || Math.round(now[s] * 100) !== 100)
      .map((s) => `<li>${BONUS[s].name}<span>${whole(next[s])}%${delta(now[s], next[s], better(s, next[s] - now[s]))}</span></li>`);
    const traits = [...new Set([...now.traits, ...next.traits])].map((t) => {
      const mark = !now.traits.has(t) ? 'gain' : !next.traits.has(t) ? 'lose' : '';
      return `<li class="${mark}"><b>${TRAIT[t].name}</b>${TRAIT[t].what}</li>`;
    });
    const sets = LINES.map((l) => [l, count(wear, l)] as const).filter(([, n]) => n > 0 && n < 3)
      .map(([l, n]) => `<li class="dim"><b>${LINE[l].name} ${n}/3</b>셋을 맞추면 ${TRAIT[LINE[l].set].name}: ${TRAIT[LINE[l].set].what}</li>`);
    const about = this.trying ?? (this.slot && worn[this.slot].level > 0 ? worn[this.slot] : null);
    this.frame.innerHTML = `${star(now, next)}${rest.length ? `<ul class="rest">${rest.join('')}</ul>` : ''}${traits.length + sets.length ? `<ul class="traits">${traits.join('')}${sets.join('')}</ul>` : ''}${about ? `<p class="from">${origin(about)}</p>` : ''}`;
  }
}
