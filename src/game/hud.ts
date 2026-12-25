import type { Volume } from '../audio/volume';
import { calm } from '../core/calm';
import { Taught } from '../core/taught';
import { tr } from '../core/tongue';
import { object } from '../core/words';
import { LORE } from '../lore';
import { ENEMY, GRADE, SLOT } from '../parts/catalog';
import { name as called, type Part } from '../parts/part';
import { Faders } from '../ui/faders';
import type { Word } from '../ui/foundry';
import { menu, type Act } from '../ui/menu';
import { LETTER, Orrery, type Leaf, type Page } from '../ui/orrery';
import { hang, type Look } from '../ui/portrait';
import { steady } from '../ui/press';
import { Rift } from '../ui/rift';
import { BRASS, LIVE, NOTE, Scope, fade } from '../ui/scope';
import type { Battle } from './battle';
import { CALL, Dials, MEMO, SILL, taken } from './dials';
import { ending, times, trace, type Result } from './ending';
import type { Mount } from './events';
import type { Goal } from './mission';
import { offers, type Arm } from './readout';
import { NOTCH } from './ring';
import { Sight, type Eyes } from './sight';
import type { FoeKind, Trait } from './tune';

type Key = readonly [key: string, what: string];
/** 처음 몇 번의 출격에서 화면 아래에 적는 조작. 싸우는 데 꼭 필요한 것만 적는다. */
const KEYS: readonly Key[] = tr(
  [['WASD', '이동'], ['Space', '상승'], ['Shift', '회피'], ['Shift 누르기', '돌격'], ['우클릭 누르기', '모아치기']],
  [['WASD', 'Move'], ['Space', 'Rise'], ['Shift', 'Dodge'], ['Hold Shift', 'Assault'], ['Hold right click', 'Charged strike']],
);
/** 시운전은 멈추지 않고 곧바로 나간다. */
const LEAVE: Key = tr(['Esc', '공방으로'], ['Esc', 'Workshop']);
/** 멈춤 화면의 조작표. 앞의 셋은 움직이기, 치기, 돌보기이고 마지막은 앞의 몸에서 이어지는 칼이다. 묶음끼리 띄워 적는다. */
const CHART: readonly (readonly Key[])[] = tr(
  [
    [['WASD', '이동'], ['Space', '상승'], ['Shift', '회피. 꾹 누르면 돌격'], ['Tab, 휠', '표적 붙잡기, 옆 표적으로']],
    [['좌클릭', '왼팔 무기'], ['우클릭', '오른손 무기. 꾹 누르면 모아치기'], ['Q, E', '어깨 무기, 등의 포']],
    [['R', '수리'], ['F 누르기', '떨어진 부품 박기'], ['M', '음악 끄기와 켜기']],
    [['띠에 들 때 Shift', '승부수를 간파한다'], ['맞는 순간 우클릭', '다음 타격이 세진다'], ['회피 중 우클릭', '돌아 나가며 친다'], ['돌격 중 우클릭', '꿰뚫는다'], ['걷어찬 뒤 우클릭', '곧장 내리찍는다'], ['걷어찬 뒤 Space', '높이 솟는다'], ['위에서 우클릭', '내리꽂는다']],
  ],
  [
    [['WASD', 'Move'], ['Space', 'Rise'], ['Shift', 'Dodge. Hold to assault'], ['Tab, wheel', 'Lock on, next target']],
    [['Left click', 'Left-arm gun'], ['Right click', 'Right hand. Hold to charge'], ['Q, E', 'Shoulder and back weapons']],
    [['R', 'Repair'], ['Hold F', 'Fit a fallen part'], ['M', 'Music on or off']],
    [['Shift in the band', 'Break a gambit'], ['Right click on a hit', 'The next strike lands harder'], ['Right click in a dodge', 'Circle out and strike'], ['Right click in an assault', 'Run it through'], ['Right click after a kick', 'Slam straight down'], ['Space after a kick', 'Rise high'], ['Right click from above', 'Plunge']],
  ],
);

/** 처음 그 몸이 됐을 때 한 번만 일러 주는, 그때 누르면 나오는 것. */
const HINTS = tr(
  { stake: '붉은 원이 띠에 들 때 Shift를 누르면 상대가 무너진다', hit: '맞는 순간에 다시 우클릭하면 다음 타격이 세진다', tear: '떨어지기 전에 F를 누르고 있으면 낚아챈다', dash: '지금 우클릭하면 옆으로 돌아 친다', assault: '돌격하며 우클릭하면 꿰뚫는다', kick: '걷어찬 뒤 우클릭은 내리찍기, Space는 높이 솟기', high: '위에서 우클릭하면 내리꽂는다' },
  { stake: 'Press Shift when the red ring enters the band to stagger the enemy', hit: 'Right click again the moment you hit, and the next strike lands harder', tear: 'Hold F before it lands to snatch it', dash: 'Right click now to circle and strike', assault: 'Right click in an assault to run it through', kick: 'After a kick, right click slams down and Space rises high', high: 'Right click from above to plunge' },
);
/** 이보다 긴 말은 읽을 수 있게 더 오래 띄운다. */
const SHORT = tr<number>(9, 18);
/** 멈춤 화면의 큰 글자. */
const PAUSED = tr('멈춤', 'Pause');
/** 새 장소의 이름을 띄우는 시간. */
const BRIEF = 5;
/** 띄운 것을 서둘러 거두는 데 드는 시간. */
const HUSH = 0.35;

/** 결과가 열리고 이만큼은 자판으로 단추를 누르지 못한다(ms). 싸우며 두드리던 키가 결과를 넘겨 버리지 않게 한다. */
const DEAF = 450;
/** 초점이 있는 단추를 누르는 키. */
const PRESS: readonly string[] = ['Space', 'Enter', 'NumpadEnter'];

/** 시간이 다 벌어졌을 때 계기 전체가 어긋나 비치는 자리와 진하기. */
const ECHOES = [[-15, 5, 0.42], [21, -8, 0.3]] as const;

/** 화면이 뜨기 전에 황동으로 주조해 둘 글자들. 이 게임의 이름과, 버려질 결말의 이름은 부러져 있다. */
export const WORDS: readonly Word[] = [
  { text: LORE.title, size: LETTER.title, face: 'title', crack: LORE.cleft },
  { text: LORE.ends.lose.name, size: LETTER.page, crack: 0.67 },
  ...[PAUSED, LORE.ends.win.name, LORE.ends.quit.name].map((text): Word => ({ text, size: LETTER.page })),
];
/** 공방의 간판. */
export const SIGNS = [['bay', LORE.bay, 60]] as const;

const div = (cls: string, parent: Element): HTMLElement => {
  const e = document.createElement('div');
  e.className = cls;
  parent.append(e);
  return e;
};
/** 같은 움직임을 처음부터 다시 튼다. */
const replay = (e: HTMLElement, cls: string): void => {
  e.className = '';
  void e.offsetWidth;
  e.className = cls;
};

/** 화면 표시. 싸우는 동안의 계기는 캔버스 한 장에 긋고, 고르는 화면은 문서로 짠다. */
export class Hud {
  private readonly plate = document.createElement('canvas');
  private readonly red: HTMLElement;
  private readonly cover: HTMLElement;
  private readonly alarm: HTMLElement;
  private readonly scope: Scope;
  private readonly dials: Dials;
  private readonly sight: Sight;
  private readonly rift = new Rift();
  private readonly orrery: Orrery;
  private on = false;
  private call = { text: '', more: '', left: 0, long: 1 };
  private memo = { text: '', left: 0 };
  /** 화면 아래의 안내가 지난번에 차지한 높이. */
  private base = 0;
  private brief = { name: '', text: '', left: 0 };
  /** 처음 몇 번은 무엇을 해야 하는지 말로도 알려 준다. */
  private lessons = 3;
  private warnings = 2;
  private readonly taught = new Taught<keyof typeof HINTS>();
  /** 처음 몇 번의 출격이라, 누를 키를 화면에 적는다. */
  private green = true;
  /** 풀리지 않은 경고. 잠깐 뜬 안내가 지나가면 다시 이것을 적는다. */
  private woe = '';
  /** 이때까지는 자판으로 누른 것을 듣지 않는다. */
  private deaf = 0;

  constructor(host: HTMLElement) {
    document.title = LORE.title;
    document.querySelector('#boot')!.textContent = LORE.boot;
    this.plate.className = 'plate';
    this.plate.setAttribute('aria-hidden', 'true');
    host.append(this.plate);
    this.red = div('', host);
    const wheel = document.createElement('canvas');
    wheel.className = 'plate wheel';
    wheel.hidden = true;
    wheel.setAttribute('aria-hidden', 'true');
    host.append(wheel);
    this.orrery = new Orrery(wheel);
    this.cover = div('cover', host);
    this.alarm = div('alarm', host);
    this.alarm.setAttribute('role', 'status');
    this.scope = new Scope(this.plate);
    this.sight = new Sight(this.scope);
    this.dials = new Dials(this.scope, this.sight.ring);
    this.guard(host);
    this.show(false);
  }

  /** 자판으로 누른 것을 들을 때가 됐나. 결과가 막 열렸을 때는 아니다. */
  get hears(): boolean {
    return performance.now() >= this.deaf;
  }

  /**
   * 단추 위에서 누르기 시작한 키만 단추를 누른다. 싸우며 누르고 있던 키와, 결과가 막 열렸을 때 두드린 키는 아니다.
   * 마우스로 잇달아 누른 것도 처음 누른 단추에만 듣는다.
   */
  private guard(host: HTMLElement): void {
    const taken = new Set<string>();
    const over = (e: KeyboardEvent): boolean => host.contains(e.target as Node);
    // 화면이 바뀌는 사이에 다른 데서 떼어도 놓치지 않게 창에서 듣는다
    window.addEventListener('keydown', (e) => {
      if (!PRESS.includes(e.code)) return;
      if (!e.repeat) {
        if (over(e) && this.hears) taken.add(e.code);
        else taken.delete(e.code);
      }
      if (over(e) && (e.repeat || !taken.has(e.code))) e.preventDefault();
    }, { capture: true });
    // 스페이스는 뗄 때 눌린 것으로 치는 브라우저도 있다
    window.addEventListener('keyup', (e) => {
      if (PRESS.includes(e.code) && !taken.delete(e.code) && over(e)) e.preventDefault();
    }, { capture: true });
    // 새로 그린 단추도 하는 일이 같으면 같은 단추다
    const takes = steady();
    window.addEventListener('click', (e) => {
      const button = (e.target as Element).closest<HTMLElement>('button');
      if (!takes(e.detail, button?.dataset.do ?? button)) e.stopPropagation();
    }, { capture: true });
  }

  /** 계기를 켜고 끈다. 끄면 벌어져 있던 시간도 맞물린다. */
  show(on: boolean): void {
    this.on = on;
    this.plate.hidden = !on;
    if (on) return;
    this.red.className = '';
    this.rift.reset();
  }

  /** days는 그날을 되풀이한 횟수다. */
  title(acts: readonly Act[], days: number): void {
    this.panel('title', `<h1 class="cast">${LORE.title}</h1><p class="date">${LORE.opening}${days > 0 ? tr(`, ${days}번째`, `. Loop ${days}`) : ''}</p>`, acts, { heads: [LORE.title], small: LORE.notice });
  }

  /** 손가락뿐인 기기에서는 조종할 수 없다. 무거운 조립을 시작하기 전에 알린다. */
  handheld(go: () => void): void {
    this.panel('notice', `<h2>${LORE.title}</h2><p>${tr('키보드와 마우스로 하는 게임입니다. PC의 Chrome이나 Edge에서 이 주소를 열어 주세요.', 'This game needs a keyboard and a mouse. Open this address in Chrome or Edge on a PC.')}</p>`, [{ label: tr('그래도 열기', 'Open anyway'), run: go }]);
  }

  /** order는 지금 할 일이고, 없으면 비운다. tune은 듣는 크기를 옮길 때마다 부른다. */
  pause(acts: readonly Act[], order: string, volume: Volume, tune: (volume: Volume) => void): void {
    this.plate.classList.add('dim');
    this.faders = new Faders(volume, tune);
    this.panel('pause', `<h2 class="cast">${PAUSED}</h2>${order && `<p class="order">${order}</p>`}<div class="keys">${CHART.map((group) => `<dl>${group.map(([key, what]) => `<div><dt>${key}</dt><dd>${what}</dd></div>`).join('')}</dl>`).join('')}</div>`, acts, { heads: [PAUSED], small: tr('그만둬도 뜯은 부품은 가져갑니다', 'You keep the parts you tore off even if you quit'), faders: this.faders });
  }

  /** 멈춤 화면이 떠 있으면 거기 적힌 크기도 맞춘다. */
  volume(volume: Volume): void {
    this.faders?.show(volume);
  }

  /** draw가 얻은 부품의 사진을 건다. */
  result(r: Result, acts: readonly Act[], draw: (look: Look, into: HTMLCanvasElement) => void): void {
    const others = (['win', 'lose', 'quit'] as const).filter((e) => e !== r.end);
    const at = times(r);
    this.deaf = performance.now() + DEAF;
    this.panel('result', ending(r), acts, { heads: [r.end, ...others].map((e) => LORE.ends[e].name), record: trace(r), at });
    hang(this.cover, draw);
  }

  fail(title: string, message: string, ...more: readonly Act[]): void {
    this.panel('notice', `<h2>${title}</h2><p>${message}</p>`, [{ label: tr('다시 불러오기', 'Reload'), run: () => location.reload() }, ...more]);
  }

  private panel(page: Page, html: string, acts: readonly Act[], { heads = [], small = '', record, at = [], faders }: Partial<Pick<Leaf, 'heads' | 'record'>> & { small?: string; at?: readonly number[]; faders?: Faders } = {}): void {
    const { cover } = this;
    cover.className = `cover on ${page}`;
    cover.innerHTML = `${html}${small && `<small>${small}</small>`}`;
    const nav = menu(acts, (i) => this.orrery.aim(i), faders?.inputs);
    cover.append(nav, ...(faders?.lines ?? []));
    const rows = cover.querySelectorAll<HTMLElement>('.haul li');
    this.orrery.open({ page, heads, nav, ...(record && { record }), ...(faders && { inner: faders.lines }), haul: at.map((when, i) => ({ at: when, row: rows[i]! })), more: cover.querySelector<HTMLElement>('.more'), foot: cover.querySelector<HTMLElement>('.foot') });
    nav.querySelector('button')?.focus({ preventScroll: true });
  }

  close(): void {
    this.plate.classList.remove('dim');
    this.cover.className = 'cover';
    this.cover.innerHTML = '';
    this.faders = null;
    this.orrery.close();
  }

  fadeKeys(on: boolean): void {
    this.dials.fadeKeys(on);
  }

  /** 방금 일어난 일을 크게 띄운다. 한 번에 하나뿐이고, 새 말이 앞의 말을 밀어낸다. more는 그 밑에 작게 덧붙이는 한 줄이다. */
  say(text: string, more = ''): void {
    const long = more || text.length > SHORT ? 2.6 : 1.5;
    this.call = { text, more, left: long, long };
  }

  /** 뜯어낸 자리와, 그래서 얻은 부품을 한자리에 알린다. */
  loot(part: Part, clean: boolean): void {
    const { name } = SLOT[part.slot];
    this.say(clean ? tr(`${object(name)} 온전히 뜯었다`, `${name} torn clean off`) : tr(`${object(name)} 깨뜨려 뜯었다`, `${name} torn off, damaged`), `${called(part)}, ${GRADE[part.grade].name}`);
  }

  /** 큰 것을 부쉈다. 같은 순간에 떨어진 짐의 이름은 그 밑에 남긴다. */
  fell(name: string): void {
    const { more, left, long } = this.call;
    this.say(tr(`${name} 격파`, `${name} destroyed`), left === long ? more : '');
  }

  /** 싸움을 막지 않는 짧은 안내. */
  note(text: string): void {
    this.memo = { text, left: 6 };
    // 계기가 없는 화면에서는 경고 자리에 잠깐 적는다
    if (this.on) return;
    this.alarm.textContent = text;
    clearTimeout(this.quiet);
    this.quiet = setTimeout(() => { this.alarm.textContent = this.woe; }, 6000);
  }

  /** 처음 몇 번의 출격에서만 필요한 안내. */
  tip(text: string): void {
    if (this.green) this.note(text);
  }

  /** 지금 몸에서 이어지는 칼을 처음 한 번만 일러 준다. 다른 안내가 떠 있으면 다음으로 미룬다. 익숙해진 뒤에는 멈춤 화면의 조작표가 대신한다. 승부수는 문을 다 뚫어야 만나므로, 몇 번째 출격이든 처음 볼 때 일러 준다. */
  teach(what: keyof typeof HINTS): void {
    if (!this.on || (!this.green && what !== 'stake') || this.taught.has(what) || (this.memo.left > 0 && what !== 'stake')) return;
    this.taught.add(what);
    this.note(HINTS[what]);
  }

  /** 낚아채라는 안내는 부품이 땅에 떨어지면 때가 지났다. 그 자리를 박는 명판에 내준다. */
  private expire(battle: Battle): void {
    if (this.memo.text === HINTS.tear && offers(battle).some(({ near }) => near)) this.memo.left = Math.min(this.memo.left, HUSH);
  }

  private quiet: ReturnType<typeof setTimeout> | undefined;
  private faders: Faders | null = null;

  /** 특성이 힘을 냈다. */
  perk(trait: Trait): void {
    this.dials.perk(trait);
  }

  /** 풀릴 때까지 어느 화면에서나 남는 경고. 비우면 사라진다. */
  warn(text: string): void {
    // 달라진 것이 없으면, 그 자리에 잠깐 띄운 안내를 지우지 않는다
    if (text === this.woe) return;
    this.woe = text;
    clearTimeout(this.quiet);
    this.alarm.textContent = text;
  }

  /** 곧 때린다. 승부수는 띠에 들 때를 기다려야 하므로, 바로 피하라고 하지 않는다. */
  danger(stake: boolean): void {
    // 소리 고르는 방의 싸움은 사람이 하는 것이 아니다
    if (!this.on) return;
    if (this.green && this.lessons > 0 && !stake) {
      this.lessons--;
      this.say(tr('Shift로 피하기', 'Shift to dodge'));
    }
    this.sight.ring.warn();
  }

  /** 쫓아오는 것이 여명을 물었다. */
  hunted(): void {
    if (this.warnings <= 0 || !this.on || !this.green) return;
    this.warnings--;
    this.say(LORE.calls.hunted);
  }

  hurt(): void {
    if (!this.on) return;
    replay(this.red, 'red on');
    this.sight.ring.hurt();
  }

  /** 총알에 긁혔다. 크게 맞은 붉은빛을 가리지 않는다. */
  sting(heavy: boolean): void {
    if (heavy) return this.hurt();
    if (this.on) replay(this.red, 'red sting');
  }

  /** 쏜 것이 맞았다. */
  mark(heavy: boolean): void {
    this.sight.ring.mark(heavy);
  }

  /** 다시 쓸 수 있게 됐다. */
  loaded(mount: Mount): void {
    this.sight.ring.beat(`fresh-${mount}`, 0.3);
  }

  /** 눌렀지만 쓸 수 없다. */
  refuse(what: Arm | 'energy'): void {
    this.sight.ring.beat(what);
  }

  hit(): number {
    return this.sight.ring.hit();
  }

  /** 다음 칼에 힘이 맞물렸다. */
  mesh(): void {
    this.sight.ring.beat('mesh', NOTCH);
  }

  /** 새 장소나 할 일을 잠깐 크게 띄운다. 할 일은 멈춤 화면에도 적혀 있다. 그동안 짧은 말은 비켜 있다. */
  announce(name: string, text: string): void {
    this.brief = { name, text, left: BRIEF };
  }

  /** 크게 띄운 장소의 이름과 떠 있던 안내를 거둔다. 상대가 온 힘을 모으거나 쓰러지는 동안에는 상대만 보여야 한다. */
  hush(): void {
    this.brief.left = Math.min(this.brief.left, HUSH);
    this.memo.left = Math.min(this.memo.left, HUSH);
  }

  /** 시간이 부러진다. 계기가 여러 벌로 갈라졌다가 맞물린다. 움직임 줄이기를 켰으면 갈라지지 않는다. */
  breach(power: number, seconds: number): void {
    if (!calm()) this.rift.open(power, seconds);
  }

  /** 지금 시간이 벌어진 정도. 세계도 이만큼 갈라져 보인다. */
  get rent(): number {
    return Math.max(this.rift.wide, this.orrery.rent);
  }

  /** photo는 부품의 사진을 준다. green이면 처음 몇 번의 출격이라 누를 키를 화면에 적는다. trial이면 멈춤 화면 없이 나가는 시운전이라 나가는 키도 내내 적어 둔다. */
  reset(rival: FoeKind, photo: (look: Look) => HTMLCanvasElement, green: boolean, trial = false): void {
    this.green = green;
    this.dials.reset(ENEMY[rival].name, trial ? [...KEYS, LEAVE] : KEYS, photo, green);
    this.sight.reset(green);
    this.rift.reset();
    this.call.left = this.memo.left = this.brief.left = this.base = 0;
    this.red.className = '';
  }

  /** goal은 지금 할 일. 없으면 null이다. */
  update(dt: number, battle: Battle, eyes: Eyes, goal: Goal | null): void {
    if (!this.on) return;
    this.rift.step(dt);
    const { wide } = this.rift;
    this.scope.begin();
    const { ring } = this.sight;
    ring.lid = this.called ? CALL.low + (this.call.more ? CALL.more : 0) : SILL;
    ring.sill = this.base;
    this.sight.draw(dt, battle, eyes, goal, wide, this.dials.faced);
    this.dials.draw(dt, battle, eyes.staged);
    this.expire(battle);
    this.base = Math.max(this.dials.guided, this.dials.offer(battle, this.telling), this.words(dt));
    for (const [x, y, alpha] of ECHOES) if (wide > 0.02) this.scope.echo(x * wide, y * wide, alpha * wide);
  }

  /** 크게 띄운 말이 화면에 있나. 할 일을 크게 띄우는 동안에는 비켜난다. */
  private get called(): boolean {
    return this.call.left > 0 && this.brief.left <= 0;
  }

  /** 짧은 안내가 화면에 있나. */
  private get telling(): boolean {
    return this.memo.left > 0 && this.brief.left <= 0;
  }

  /** 띄운 말을 적고, 화면 아래에서 차지한 높이를 돌려준다. */
  private words(dt: number): number {
    const { scope: c, call, memo, brief } = this;
    call.left -= dt;
    // 할 일을 크게 띄우는 자리와 겹친다. 그것이 사라진 뒤에 읽을 시간을 다 준다
    if (brief.left <= 0) memo.left -= dt;
    brief.left -= dt;
    const top = -c.high / 2;
    if (this.called) {
      const alpha = fade(call.left, 0.3);
      // 선이 가운데에서 벌어지며 말이 나온다
      const half = c.measure(call.text, 30, 'bold') / 2 + 40;
      const wide = half * Math.min((call.long - call.left) / 0.12, 1);
      c.shade(0, top + (CALL.top + CALL.low) / 2, half * 1.3, 40, 0.5 * alpha);
      for (const y of [top + CALL.top, top + CALL.low]) c.line([[-wide, y], [wide, y]], { width: 1.5, color: BRASS, alpha: alpha * 0.85 });
      c.text(call.text, 0, top + (CALL.top + CALL.low) / 2 + 1, 30, { align: 'center', bold: true, alpha });
      if (call.more) c.text(call.more, 0, top + CALL.low + 20, NOTE, { align: 'center', color: LIVE, alpha });
    }
    const high = this.telling ? this.whisper(memo.text, fade(memo.left)) : 0;
    if (brief.left > 0) {
      const alpha = Math.min(fade(brief.left, 0.5), fade(BRIEF - brief.left, 0.2));
      const y = top + 200;
      const wide = Math.max(c.measure(brief.name, 60, 'grand'), 420) / 2 + 40;
      c.text(brief.name, 0, y, 60, { align: 'center', grand: true, alpha });
      c.line([[-wide, y + 44], [wide, y + 44]], { width: 1.5, color: BRASS, alpha });
      for (const side of [-1, 1]) c.gem(side * wide, y + 44, 6, { color: BRASS, alpha });
      c.wrap(brief.text, 27, 820).forEach((row, i) => c.text(row, 0, y + 74 + i * 38, 27, { align: 'center', alpha }));
    }
    return high;
  }

  /** 안내 글. 겨눔 고리가 다니는 곳을 비켜, 조작 안내 바로 위에 자막처럼 적는다. 좁은 창에서는 양쪽 계기의 위로 올라간다. 화면 아래에서 차지한 높이를 돌려준다. */
  private whisper(text: string, alpha: number): number {
    const { scope: c } = this;
    const [hull, arms] = taken(c);
    const between = 2 * Math.min(-hull![2], arms![0]) - 40;
    const fits = between >= 420;
    const rows = c.wrap(text, 26, Math.min(840, fits ? between : c.wide - 80));
    const low = fits ? c.high / 2 - MEMO : Math.min(hull![1], arms![1]) - 30;
    const y = low - (rows.length - 1) * 36;
    c.shade(0, (y + low) / 2, Math.max(...rows.map((row) => c.measure(row, 26))) * 0.66 + 30, 34 + (low - y) * 0.7, 0.75 * alpha);
    rows.forEach((row, i) => c.text(row, 0, y + i * 36, 26, { align: 'center', alpha }));
    return c.high / 2 - y + 24;
  }
}
