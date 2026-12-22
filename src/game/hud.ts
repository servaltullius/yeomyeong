import type { Vector3, PerspectiveCamera } from 'three';
import { ENEMY, SLOT, TRAIT } from '../parts/catalog';
import type { Haul } from '../parts/hangar';
import { power, worth, type Outfit, type Part } from '../parts/part';
import { title } from './bay';
import type { Battle } from './battle';
import type { Mount } from './events';
import type { RoundKind } from './rounds';
import type { FoeKind, Trait } from './tune';

const el = (cls: string, parent: Element, html = ''): HTMLElement => {
  const e = document.createElement('div');
  e.className = cls;
  e.innerHTML = html;
  parent.append(e);
  return e;
};

const ARC = 2 * Math.PI * 46;
/** 조준점 아래에 걸친 균형 게이지의 길이(120도). */
const POISE = (2 * Math.PI * 57) / 3;

/** 무기 하나의 줄. */
interface Row {
  root: HTMLElement;
  name: HTMLElement;
  left: HTMLElement;
  fill: HTMLElement;
}
type Arm = Mount | 'blade';
/** 무기마다 쏘는 손. 줄의 차례이기도 하다. */
const HANDS: Readonly<Record<Arm, string>> = { gun: '왼클릭', blade: '우클릭', pod: 'Q', cannon: 'E' };
const ARMS = Object.keys(HANDS) as Arm[];
/** 날아오는 것이 이만큼(초) 남으면 피할 때다. */
const CLOSE = 0.55;
/** 이만큼 남았을 때부터 알린다. */
const SOON = 2.6;
/** 날아오는 것의 이름. */
const INBOUND: Readonly<Partial<Record<RoundKind, string>>> = { missile: '유도탄 접근', torpedo: '유도탄 접근', shell: '포탄 접근', crescent: '칼바람 접근' };

/** 바뀌었을 때만 쓴다. 매 프레임 같은 글자를 다시 쓰면 화면을 다시 짜게 된다. */
const write = (e: HTMLElement, text: string): void => {
  if (e.textContent !== text) e.textContent = text;
};
const scale = (e: HTMLElement, v: number): void => {
  e.style.transform = `scaleX(${v.toFixed(3)})`;
};
/** 같은 움직임을 처음부터 다시 튼다. */
const replay = (e: HTMLElement, cls: string): void => {
  e.classList.remove(cls);
  void e.offsetWidth;
  e.classList.add(cls);
};

/** 덮개 화면의 단추. 첫 번째가 가장 크다. */
export interface Act {
  label: string;
  key?: string;
  run: () => void;
}

export interface Result {
  end: 'win' | 'lose' | 'quit';
  seconds: number;
  hurt: number;
  best: number;
  haul: Haul;
  /** 싸울 때 달고 있던 것. */
  worn: Outfit;
  /** 다음에 만날 상대. */
  rival: FoeKind;
}

/** 이번 싸움에서 뜯어낸 것. */
function spoils({ haul, worn, rival }: Result): string {
  const rows = haul.gained.map((p) => {
    const lost = haul.dropped.includes(p);
    const note = lost ? '창고가 차서 버림' : worth(p) > worth(worn[p.slot]) ? '<em class="up">지금 것보다 좋음</em>' : '';
    return `<li><i>${SLOT[p.slot].name}</i>${title(p)}<span class="n">${Math.round(power(p) * 100)}</span><small>${note}</small></li>`;
  });
  const pushed = haul.dropped.filter((p) => !haul.gained.includes(p)).length;
  const lines = [haul.opened ? `위험 ${haul.opened} 단계가 열렸습니다. ${ENEMY[rival].name}이 기다립니다.` : '', pushed ? `창고가 차서 가장 약한 부품 ${pushed}개를 버렸습니다.` : ''].filter(Boolean);
  return `${rows.length ? `<ul class="haul">${rows.join('')}</ul>` : ''}${lines.length ? `<p>${lines.join(' ')}</p>` : ''}`;
}

/** 화면 표시. 싸우는 동안에는 눈을 뺏지 않게 가장자리로 물린다. */
export class Hud {
  private readonly root: HTMLElement;
  private readonly heroBar: HTMLElement;
  private readonly heroLag: HTMLElement;
  private readonly foeBox: HTMLElement;
  private readonly foeBar: HTMLElement;
  private readonly foeLag: HTMLElement;
  private readonly poise: SVGCircleElement;
  private readonly lock: HTMLElement;
  private readonly arc: SVGCircleElement;
  private readonly combo: HTMLElement;
  private readonly call: HTMLElement;
  private readonly red: HTMLElement;
  private readonly cover: HTMLElement;
  private readonly keys: HTMLElement;
  private readonly memo: HTMLElement;
  private readonly loots: HTMLElement;
  private readonly perks: HTMLElement;
  private readonly alarm: HTMLElement;
  private readonly rival: HTMLElement;
  private readonly rank: HTMLElement;
  private readonly life: HTMLElement;
  private readonly kits: HTMLElement;
  private readonly core: HTMLElement;
  private readonly energy: HTMLElement;
  private readonly strain: HTMLElement;
  private readonly inbound: HTMLElement;
  private readonly inboundFill: HTMLElement;
  private readonly inboundName: HTMLElement;
  private readonly guard: HTMLElement;
  private readonly range: HTMLElement;
  private readonly rows: Readonly<Record<Arm, Row>>;
  private heroShown = 1;
  private foeShown = 1;
  private comboLeft = 0;
  private comboCount = 0;
  private lessons = 3;
  private warnings = 2;

  constructor(host: HTMLElement) {
    this.root = el('hud', host);
    const me = el('me', this.root, '<p><b>여명</b><span></span></p>');
    this.life = me.querySelector('span')!;
    const bar = el('bar', me);
    this.heroLag = el('lag', bar);
    this.heroBar = el('fill', bar);
    this.kits = el('kits', me, '<kbd>R</kbd>수리<i></i><i></i><i></i>');
    this.perks = el('perk', me);
    this.core = el('core', this.root);
    this.inbound = el('inbound', this.core, '<b></b>');
    this.inboundName = this.inbound.querySelector('b')!;
    this.inboundFill = el('fill', el('bar', this.inbound));
    this.energy = el('fill', el('bar energy', this.core));
    this.strain = el('fill', el('bar strain', this.core));
    const arms = el('arms', this.root);
    this.rows = Object.fromEntries(ARMS.map((arm) => {
      const root = el('arm', arms, `<kbd>${HANDS[arm]}</kbd><b></b><span></span>`);
      return [arm, { root, name: root.querySelector('b')!, left: root.querySelector('span')!, fill: el('fill', el('bar', root)) }];
    })) as unknown as Record<Arm, Row>;
    this.foeBox = el('foe', this.root, '<b></b><i></i>');
    this.rival = this.foeBox.querySelector('b')!;
    this.rank = this.foeBox.querySelector('i')!;
    const fb = el('bar', this.foeBox);
    this.foeLag = el('lag', fb);
    this.foeBar = el('fill', fb);
    this.guard = el('fill', el('bar guard', this.foeBox));
    this.lock = el('lock', this.root, `<svg viewBox="-50 -50 100 100"><path d="M-40-18V-40H-18M18-40H40V-18M40 18V40H18M-18 40H-40V18"/><circle r="46" transform="rotate(-90)" stroke-dasharray="${ARC}" stroke-dashoffset="${ARC}"/><g transform="rotate(30)"><circle class="rail" r="57" stroke-dasharray="${POISE} 999"/><circle class="poise" r="57" stroke-dasharray="${POISE} 999"/></g><path class="mark" d="M-26-26L-14-14M26-26L14-14M26 26L14 14M-26 26L-14 14"/></svg><span></span>`);
    this.range = this.lock.querySelector('span')!;
    this.arc = this.lock.querySelector('circle')!;
    this.poise = this.lock.querySelector('.poise')!;
    this.combo = el('combo', this.root);
    this.call = el('call', this.root);
    this.keys = el('keys', this.root, '<span><kbd>W A S D</kbd>이동</span><span><kbd>Space</kbd>누르는 동안 상승</span><span><kbd>Shift</kbd>회피</span><span><kbd>Shift 누르기</kbd>돌격</span><span><kbd>우클릭 누르기</kbd>모아 베기</span>');
    this.memo = el('note', this.root);
    this.loots = el('loots', this.root);
    this.red = el('red', this.root);
    this.cover = el('cover', host);
    this.alarm = el('alarm', host);
    this.alarm.setAttribute('role', 'status');
    this.show(false);
  }

  show(on: boolean): void {
    this.root.classList.toggle('on', on);
  }

  title(acts: readonly Act[]): void {
    this.panel('title', '<h1>여명</h1><p>끊긴 신호를 되찾는다</p>', acts, '소리를 켜고 하면 훨씬 좋습니다');
  }

  /** 손가락뿐인 기기에서는 조종할 수 없다. 무거운 조립을 시작하기 전에 알린다. */
  handheld(go: () => void): void {
    this.panel('title', '<h1>여명</h1><p>키보드와 마우스로 하는 게임입니다. PC의 Chrome이나 Edge에서 이 주소를 열어 주세요.</p>', [{ label: '그래도 열기', run: go }]);
  }

  pause(acts: readonly Act[]): void {
    this.panel('pause', '<h2>멈춤</h2>', acts, '그만둬도 떨어진 부품은 가져갑니다');
  }

  result(r: Result, acts: readonly Act[]): void {
    const time = `${Math.floor(r.seconds / 60)}분 ${Math.floor(r.seconds % 60)}초`;
    this.panel(r.end, `<h2>${{ win: '격파', lose: '대파', quit: '철수' }[r.end]}</h2><dl><dt>시간</dt><dd>${time}</dd><dt>맞은 횟수</dt><dd>${r.hurt}</dd><dt>가장 긴 연격</dt><dd>${r.best}</dd></dl>${spoils(r)}${r.end !== 'lose' || r.haul.gained.length ? '' : '<p>포와 유도탄으로 적의 균형을 깎고, 무너졌을 때 칼로 몰아치세요. 붉은 표시가 조여들면 Shift로 피하고, 내구가 줄면 R로 수리하세요.</p>'}`, acts);
  }

  fail(title: string, message: string, ...more: readonly Act[]): void {
    this.panel('lose', `<h2>${title}</h2><p>${message}</p>`, [{ label: '다시 불러오기', run: () => location.reload() }, ...more]);
  }

  private panel(kind: string, html: string, acts: readonly Act[], small = ''): void {
    this.cover.className = `cover on ${kind}`;
    const buttons = acts.map((a, i) => `<button type="button"${i ? ' class="second"' : ''}>${a.label}${a.key ? ` <kbd>${a.key}</kbd>` : ''}</button>`).join('');
    this.cover.innerHTML = `<section>${html}<div>${buttons}</div>${small && `<small>${small}</small>`}</section>`;
    this.cover.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', acts[i]!.run, { once: true }));
  }

  close(): void {
    this.cover.className = 'cover';
    this.cover.innerHTML = '';
  }

  fadeKeys(on: boolean): void {
    this.keys.classList.toggle('dim', on);
  }

  say(text: string, tone: 'cool' | 'hot'): void {
    this.call.textContent = text;
    this.call.className = 'call';
    void this.call.offsetWidth;
    this.call.className = `call on ${tone}`;
  }

  /** 싸움을 막지 않는 짧은 안내. */
  note(text: string): void {
    this.memo.textContent = text;
    this.memo.className = 'note';
    void this.memo.offsetWidth;
    this.memo.className = 'note on';
  }

  /** 부품이 떨어졌다. */
  loot(p: Part): void {
    const row = el('loot', this.loots, `<i>${SLOT[p.slot].name}</i>${title(p)}`);
    row.addEventListener('animationend', () => row.remove());
  }

  /** 특성이 힘을 냈다. */
  perk(trait: Trait): void {
    this.perks.textContent = TRAIT[trait].name;
    this.perks.className = 'perk';
    void this.perks.offsetWidth;
    this.perks.className = 'perk on';
  }

  /** 풀릴 때까지 어느 화면에서나 남는 경고. 비우면 사라진다. */
  warn(text: string): void {
    this.alarm.textContent = text;
  }

  /** 처음 몇 번은 무엇을 해야 하는지 말로도 알려 준다. */
  danger(): void {
    // 소리 고르는 방의 싸움은 사람이 하는 것이 아니다
    if (!this.root.classList.contains('on')) return;
    if (this.lessons > 0) {
      this.lessons--;
      this.say('Shift로 피하기', 'hot');
    }
    replay(this.lock, 'danger');
  }

  /** 유도탄이 여명을 물었다. */
  hunted(): void {
    if (this.warnings <= 0 || !this.root.classList.contains('on')) return;
    this.warnings--;
    this.say('유도탄은 닿기 직전에 Shift', 'hot');
  }

  hurt(): void {
    this.red.classList.remove('sting');
    replay(this.red, 'on');
    this.comboLeft = 0;
  }

  /** 총알에 긁혔다. 크게 맞은 붉은빛을 가리지 않는다. */
  sting(heavy: boolean): void {
    if (heavy) return this.hurt();
    this.red.classList.remove('on');
    replay(this.red, 'sting');
  }

  /** 쏜 것이 맞았다. */
  mark(heavy: boolean): void {
    this.lock.classList.toggle('deep', heavy);
    replay(this.lock, 'hit');
  }

  /** 다시 쓸 수 있게 됐다. */
  loaded(mount: Mount): void {
    replay(this.rows[mount].root, 'fresh');
  }

  /** 눌렀지만 쓸 수 없다. */
  refuse(what: Arm | 'energy'): void {
    replay(what === 'energy' ? this.core : this.rows[what].root, 'no');
  }

  hit(): number {
    this.comboCount = this.comboLeft > 0 ? this.comboCount + 1 : 1;
    this.comboLeft = 2.6;
    this.combo.innerHTML = `<b>${this.comboCount}</b>연격`;
    replay(this.combo, 'pop');
    return this.comboCount;
  }

  reset(rival: FoeKind, danger: number): void {
    this.rival.textContent = ENEMY[rival].name;
    this.rank.textContent = `${ENEMY[rival].what} · 위험 ${danger}`;
    this.loots.replaceChildren();
    this.perks.className = 'perk';
    this.heroShown = this.foeShown = 1;
    this.comboLeft = 0;
    for (const row of Object.values(this.rows)) row.root.classList.remove('fresh', 'no');
    this.core.classList.remove('no');
  }

  update(dt: number, battle: Battle, heart: Vector3, camera: PerspectiveCamera): void {
    const hp = battle.hero.hp / battle.hero.max;
    const fp = battle.foe.hp / battle.foe.max;
    this.heroShown = Math.max(hp, this.heroShown - dt * 0.35);
    this.foeShown = Math.max(fp, this.foeShown - dt * 0.22);
    scale(this.heroBar, hp);
    scale(this.heroLag, this.heroShown);
    scale(this.foeBar, fp);
    scale(this.foeLag, this.foeShown);
    const poise = Math.max(battle.foe.poise, 0) / battle.foe.guard;
    this.poise.style.strokeDasharray = `${(POISE * poise).toFixed(1)} 999`;
    scale(this.guard, poise);
    this.gauges(battle);
    this.lock.classList.toggle('weak', poise < 0.35);
    this.lock.classList.toggle('read', battle.foe.reads);
    this.lock.classList.toggle('broken', battle.foe.mode === 'stagger');
    this.heroBar.classList.toggle('low', hp < 0.35);
    this.foeBox.classList.toggle('on', battle.foeAlive && battle.foe.mode !== 'drop');
    this.comboLeft -= dt;
    this.combo.classList.toggle('on', this.comboLeft > 0 && this.comboCount > 1);

    const p = heart.clone().project(camera);
    const seen = battle.locked && battle.foeAlive && p.z < 1 && battle.foe.mode !== 'drop';
    this.lock.classList.toggle('on', seen);
    if (seen) {
      const { clientWidth: w, clientHeight: h } = this.root;
      write(this.range, `${Math.round(battle.range * 2)}`);
      this.lock.style.transform = `translate(${((p.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-p.y * 0.5 + 0.5) * h).toFixed(1)}px)`;
    }
    const charge = battle.hero.mode === 'coil' ? battle.hero.charge : battle.counterLeft > 0 ? 1 : 0;
    this.arc.style.strokeDashoffset = `${ARC * (1 - charge)}`;
    this.lock.classList.toggle('ready', charge >= 1);
  }

  /** 여명의 몸과 무기. */
  private gauges(battle: Battle): void {
    const { hero, energy, rack } = battle;
    write(this.life, `${Math.ceil(hero.hp)}`);
    this.kits.querySelectorAll('i').forEach((pip, i) => pip.classList.toggle('spent', i >= hero.kits));
    this.kits.classList.toggle('urge', hero.kits > 0 && hero.hp < hero.max * 0.35);
    scale(this.energy, energy.left / 100);
    this.core.classList.toggle('dry', energy.dry);
    scale(this.strain, battle.heroShaken ? 1 : hero.strain / 100);
    this.core.classList.toggle('shaken', battle.heroShaken);
    this.core.classList.toggle('tense', hero.strain > 68);
    const { inbound } = battle;
    const name = inbound && inbound.left < SOON ? INBOUND[inbound.kind] : undefined;
    this.inbound.classList.toggle('on', name !== undefined);
    if (inbound && name) {
      write(this.inboundName, name);
      this.inbound.classList.toggle('close', inbound.left < CLOSE);
      scale(this.inboundFill, 1 - inbound.left / SOON);
    }
    for (const arm of ARMS) {
      const row = this.rows[arm];
      const ready = battle.readiness(arm);
      write(row.name, arm === 'blade' ? '칼' : rack[arm].name);
      const gun = arm === 'gun' && !rack.reloading;
      write(row.left, gun ? `${rack.left}` : arm === 'pod' && rack.queued > 0 ? '발사' : ready >= 1 ? '' : arm === 'blade' ? '식는 중' : '장전');
      scale(row.fill, gun ? rack.left / rack.gun.mag : ready);
      row.root.classList.toggle('wait', ready < 1);
    }
  }
}
