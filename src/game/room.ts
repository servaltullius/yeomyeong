import { CUES, GROUPS, NONE, type Cue, type CueId, type Picks } from '../audio/catalog';
import { gloss } from '../audio/gloss';
import { aside, FORMER, lay, prior, type Ballot } from '../audio/picks';
import { render, type Synth } from '../audio/synth';
import { tr } from '../core/tongue';

export interface RoomHost {
  synth: Synth | null;
  /** 뒤에서 싸움을 틀거나 끈다. 싸우다 멈추고 들어왔으면 없다. */
  spar: ((on: boolean) => void) | null;
  leave(): void;
}

const button = (cls: string, html: string, onClick: () => void): HTMLButtonElement => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.innerHTML = html;
  b.addEventListener('click', onClick);
  return b;
};

const PICK = tr('이걸로', 'Use this');
const UNSAVED = tr('고른 소리를 저장하지 못했습니다.', 'Could not save your choice.');

/** 파형 그림의 칸 수. */
const BARS = 150;

/** 소리 고르는 방. 자리마다 여러 안을 견주어 하나를 고른다. */
export class Room {
  private readonly root = document.createElement('div');
  private readonly main = document.createElement('section');
  private host: RoomHost | null = null;
  private cue: Cue = CUES[0]!;
  /** 마지막으로 들은 안. Enter를 누르면 이것을 고른다. */
  private heard = '';
  /** 듣거나 고르거나 자리를 옮길 때마다 센다. 읽기를 기다리던 소리가 그 뒤에 끼어들지 않게 한다. */
  private turn = 0;
  private sparring = false;
  /** 저장하지 못했다는 안내. 방을 나갔다 와도 다시 고를 때까지 남는다. */
  private trouble = '';
  /** 한 번 그린 파형은 남겨 둔다. */
  private readonly shapes = new Map<string, Promise<Float32Array>>();

  /** note는 방을 나간 뒤에 생긴 일을 알린다. */
  constructor(
    parent: HTMLElement,
    private readonly ballot: Ballot,
    private readonly note: (text: string) => void,
  ) {
    this.root.className = 'room';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', tr('효과음 고르기', 'Choose sounds'));
    this.root.hidden = true;
    parent.append(this.root);
    window.addEventListener('keydown', (e) => this.key(e));
  }

  open(host: RoomHost): void {
    this.host = host;
    this.sparring = false;
    this.root.hidden = false;
    // 아직 고르지 않은 첫 소리에서 시작한다
    this.cue = CUES.find((c) => !this.ballot.now[c.id]) ?? CUES[0]!;
    this.root.replaceChildren(this.list(), this.main);
    this.draw();
  }

  close(): void {
    const { host } = this;
    if (!host) return;
    this.host = null;
    this.turn++;
    this.root.hidden = true;
    this.root.replaceChildren();
    host.synth?.settle();
    if (this.sparring) host.spar?.(false);
    host.leave();
  }

  private key(e: KeyboardEvent): void {
    if (!this.host || e.ctrlKey || e.altKey || e.metaKey) return;
    const n = /^(?:Digit|Numpad)([0-9])$/.exec(e.code)?.[1];
    // 숫자를 꾹 눌러도 한 번만 한다
    if (n && e.repeat) return;
    if (n === '0') this.pick(NONE);
    else if (n) {
      const take = this.cue.takes[+n - 1];
      if (!take) return;
      this.listen(take.id);
    }
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') this.move(e.code === 'ArrowDown' ? 1 : -1);
    else if (e.code === 'KeyF') this.spar();
    else if (e.code === 'Escape') this.close();
    // 듣기 단추를 누른 뒤의 Enter는 다시 듣기가 아니라 고르기다
    else if (e.key === 'Enter' && this.heard && (!(e.target instanceof HTMLButtonElement) || e.target.classList.contains('hear'))) {
      if (!e.repeat) this.pick(this.heard);
    } else return;
    e.preventDefault();
  }

  private move(by: number): void {
    this.show(CUES[(CUES.indexOf(this.cue) + by + CUES.length) % CUES.length]!);
  }

  private show(cue: Cue): void {
    this.cue = cue;
    this.host?.synth?.settle();
    this.draw();
    // 옮기자마자 지금 쓰는 소리를 들려주어, 무엇을 고르는 자리인지 귀로 알게 한다
    if (this.host?.synth) void this.whenReady(this.host.synth.standing(cue));
  }

  /** 준비되면 들려준다. 그동안 다른 것을 했으면 그만둔다. */
  private async whenReady(coming: Promise<{ id: string } | undefined>): Promise<void> {
    const turn = ++this.turn;
    const take = await coming;
    if (take && turn === this.turn) this.listen(take.id);
  }

  private listen(id: string): void {
    const { host, cue } = this;
    if (!host?.synth) return;
    const take = cue.takes.find((t) => t.id === id)!;
    if (!host.synth.playable(take)) {
      // 듣지 않은 것을 들은 것으로 치지 않는다. 앞서 들은 것도 잊어야 Enter가 엉뚱한 안을 고르지 않는다
      this.heard = '';
      this.root.querySelector('.take.heard')?.classList.remove('heard', 'playing');
      void this.whenReady(host.synth.ready(take).then((ok) => (ok ? take : undefined)));
      return;
    }
    this.turn++;
    this.heard = id;
    host.synth.audition(cue, take);
    for (const row of this.root.querySelectorAll<HTMLElement>('.take')) {
      const on = row.dataset['take'] === id;
      row.classList.toggle('heard', on);
      row.classList.remove('playing');
      if (!on) continue;
      void row.offsetWidth;
      row.classList.add('playing');
      // 다른 단추에 초점이 남아 있으면 Enter가 그 단추를 누른다
      row.querySelector<HTMLElement>('.hear')!.focus();
    }
  }

  private pick(id: string): void {
    const { host, cue, ballot } = this;
    if (!host) return;
    this.turn++;
    // '다 별로'는 한 번 더 누르면 거둔다
    const take = id === NONE && ballot.now[cue.id] === NONE ? undefined : id;
    const done = ballot.now[cue.id] === take ? null : ballot.choose(cue.id, take);
    if (id === NONE) host.synth?.settle();
    else host.synth?.chosen(cue.id);
    this.say('');
    this.mark();
    done?.catch((error: unknown) => {
      console.warn(error);
      // 저장하지 못한 것을 고른 것처럼 두지 않는다
      host.synth?.chosen(cue.id);
      this.say(`${gloss(cue.name)}: ${UNSAVED} ${error instanceof Error ? error.message : ''}`);
      this.mark();
      if (!this.host) this.note(this.trouble);
    });
  }

  /** 앞서 골라 둔 소리를 모두 쓰고 있나. */
  private get reverted(): boolean {
    return (Object.keys(FORMER) as CueId[]).every((id) => this.ballot.now[id] === FORMER[id]);
  }

  /** 앞서 골라 둔 소리로 한꺼번에 되돌리거나, 되돌리기 전에 고르고 있던 것으로 돌아간다. 앞서 고른 적 없는 자리는 그대로 둔다. */
  private revert(): void {
    const { host, ballot } = this;
    if (!host) return;
    this.turn++;
    const ids = Object.keys(FORMER) as CueId[];
    const old = aside();
    const back = this.reverted ? (old ?? {}) : null;
    this.say('');
    try {
      lay(back ? null : prior(ballot.now, old, ids), ids);
    } catch (error) {
      // 적어 두지 못하면 되돌아올 길이 없으므로 바꾸지 않는다
      console.warn(error);
      this.say(error instanceof Error ? error.message : '');
      return;
    }
    for (const id of ids) {
      const take = back ? back[id] : FORMER[id];
      if (ballot.now[id] === take) continue;
      const done = ballot.choose(id, take);
      host.synth?.chosen(id);
      done.catch((error: unknown) => {
        console.warn(error);
        host.synth?.chosen(id);
        // 돌아가지 못했으면 돌아갈 곳을 다시 적어 둔다
        if (back) this.recall(back, ids);
        this.say(`${UNSAVED} ${error instanceof Error ? error.message : ''}`);
        this.mark();
      });
    }
    this.mark();
  }

  /** 돌아갈 곳을 다시 적는다. 이것마저 막혀 있으면 어쩔 수 없다. */
  private recall(picks: Picks, ids: readonly CueId[]): void {
    try {
      lay(picks, ids);
    } catch (error) {
      console.warn(error);
    }
  }

  private spar(): void {
    if (!this.host?.spar) return;
    this.sparring = !this.sparring;
    this.host.spar(this.sparring);
    this.mark();
  }

  private say(text: string): void {
    this.trouble = text;
    if (this.host) this.root.querySelector('.say')!.textContent = text;
  }

  /** 왼쪽 목록. 방에 들어올 때 한 번만 만든다. */
  private list(): HTMLElement {
    const side = document.createElement('aside');
    const count = document.createElement('p');
    count.className = 'count';
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', tr('소리 목록', 'Sounds'));
    for (const group of GROUPS) {
      const h = document.createElement('h3');
      h.textContent = gloss(group.name);
      nav.append(h);
      for (const c of group.cues) {
        const b = button('cue', gloss(c.name), () => this.show(c));
        b.dataset['cue'] = c.id;
        nav.append(b);
      }
    }
    side.append(count, nav);
    if (Object.keys(FORMER).length > 0) side.append(button('former', '', () => this.revert()));
    side.append(button('leave', `<kbd>Esc</kbd>${tr('돌아가기', 'Back')}`, () => this.close()));
    return side;
  }

  /** 오른쪽. 지금 고르는 소리의 안들. */
  private draw(): void {
    const { root, main, cue, host } = this;
    if (!host) return;
    this.turn++;
    this.heard = '';
    main.innerHTML = `<header><h2>${gloss(cue.name)}</h2><p>${gloss(cue.when)}</p></header>`;
    for (const [i, take] of cue.takes.entries()) {
      const row = document.createElement('div');
      row.className = 'take';
      row.dataset['take'] = take.id;
      const playable = host.synth?.playable(take) ?? false;
      const [name, about] = [gloss(take.name), gloss(take.note)];
      const hear = button('hear', `<kbd>${i + 1}</kbd><b>${name}${FORMER[cue.id] === take.id ? `<em>${tr('전에 고름', 'Chosen before')}</em>` : ''}</b><div class="wave" style="--long:${cue.kind === 'bed' ? cue.seconds : span(cue)}s"><canvas></canvas><i></i></div><span>${about}</span>`, () => this.listen(take.id));
      hear.setAttribute('aria-label', tr(`${name} 듣기. ${about}`, `Play ${name}. ${about}`));
      const pick = button('pick', PICK, () => this.pick(take.id));
      hear.disabled = !playable;
      row.append(hear, pick);
      main.append(row);
      if (host.synth && !playable) {
        const note = hear.querySelector('span')!;
        note.textContent = tr('녹음을 읽고 있습니다', 'Reading the recording');
        pick.disabled = true;
        const lost = host.synth.absent(take) ? tr('이 컴퓨터에 없어 다른 안이 대신 납니다. 만드는 법은 README에 있습니다', 'Not on this computer, so another option plays instead. The README explains how to make it') : tr('녹음 파일을 읽지 못했습니다. 게임을 다시 불러와 주세요', 'Could not read the recording. Please reload the game');
        void host.synth.ready(take).then((ok) => {
          note.textContent = ok ? about : lost;
          hear.disabled = pick.disabled = !ok;
        });
      }
      void this.sketch(cue, take.id, hear.querySelector('canvas')!);
    }
    const foot = document.createElement('footer');
    foot.append(button('none', `<kbd>0</kbd>${tr('다 별로예요', 'None of these')}`, () => this.pick(NONE)));
    if (host.spar) foot.append(button('spar', '', () => this.spar()));
    main.append(foot);
    const say = document.createElement('p');
    say.className = 'say';
    say.setAttribute('role', 'status');
    say.textContent = this.trouble || (host.synth ? '' : tr('소리 장치를 켤 수 없어 들려드리지 못합니다. 스피커를 연결한 뒤 다시 열어 주세요.', 'No sound device could be started. Connect speakers and open this again.'));
    main.append(say);
    const help = document.createElement('small');
    help.innerHTML = `<kbd>1</kbd>${cue.takes.length > 1 ? `~<kbd>${cue.takes.length}</kbd>` : ''} ${tr('듣기', 'Play')} <kbd>Enter</kbd> ${tr('고르기', 'Choose')} <kbd>↑</kbd><kbd>↓</kbd> ${tr('다른 소리', 'Other sounds')}`;
    main.append(help);
    this.mark();
    root.querySelector('.cue.on')?.scrollIntoView({ block: 'nearest' });
  }

  /** 고른 표시만 다시 매긴다. 듣고 있던 자리와 초점은 그대로 둔다. */
  private mark(): void {
    const { root, host, cue } = this;
    if (!host) return;
    const picks = this.ballot.now;
    for (const b of root.querySelectorAll<HTMLElement>('.cue')) {
      const id = b.dataset['cue'] as CueId;
      b.classList.toggle('on', id === cue.id);
      b.toggleAttribute('aria-current', id === cue.id);
      b.classList.toggle('done', picks[id] !== undefined && picks[id] !== NONE);
      b.classList.toggle('bad', picks[id] === NONE);
    }
    for (const row of root.querySelectorAll<HTMLElement>('.take')) {
      const on = picks[cue.id] === row.dataset['take'];
      row.classList.toggle('on', on);
      const b = row.querySelector<HTMLElement>('.pick')!;
      b.textContent = on ? tr('골랐음', 'Chosen') : PICK;
      b.setAttribute('aria-pressed', String(on));
    }
    const none = root.querySelector<HTMLElement>('.none')!;
    none.classList.toggle('on', picks[cue.id] === NONE);
    none.setAttribute('aria-pressed', String(picks[cue.id] === NONE));
    const spar = root.querySelector<HTMLElement>('.spar');
    if (spar) {
      spar.innerHTML = `<kbd>F</kbd>${this.sparring ? tr('싸움 끄기', 'Stop the fight') : tr('싸움 보며 듣기', 'Listen during a fight')}`;
      spar.setAttribute('aria-pressed', String(this.sparring));
    }
    const former = root.querySelector<HTMLElement>('.former');
    if (former) former.textContent = !this.reverted ? tr('전에 고른 소리로', 'Back to my earlier choices') : aside() ? tr('되돌리기 전 소리로', 'Back to before that') : tr('처음 소리로', 'Back to the defaults');
    const chosen = CUES.filter((c) => picks[c.id]).length;
    root.querySelector('.count')!.textContent = tr(`${CUES.length}개 중 ${chosen}개 정함`, `${chosen} of ${CUES.length} chosen`);
  }

  /** 소리의 모양을 그린다. 짧은지 긴지, 한 번인지 여러 번인지 보인다. */
  private async sketch(cue: Cue, id: string, canvas: HTMLCanvasElement): Promise<void> {
    const synth = this.host?.synth;
    if (!synth) return;
    const key = `${cue.id}/${id}`;
    let shape = this.shapes.get(key);
    if (!shape) {
      const take = cue.takes.find((t) => t.id === id)!;
      shape = synth.ready(take).then(() => render(cue, take, synth.desk.materials, cue.kind === 'bed' ? cue.seconds : span(cue))).then((b) => bars(b.getChannelData(0)));
      this.shapes.set(key, shape);
    }
    try {
      const data = await shape;
      if (!canvas.isConnected) return;
      const g = canvas.getContext('2d')!;
      canvas.width = BARS * 4;
      canvas.height = 64;
      g.fillStyle = '#fff';
      const top = Math.max(...data, 1e-6);
      for (const [i, v] of data.entries()) {
        const h = Math.max(2, Math.sqrt(v / top) * 60);
        g.fillRect(i * 4, 32 - h / 2, 2.4, h);
      }
    } catch (error) {
      // 그림이 없어도 듣고 고를 수 있다
      this.shapes.delete(key);
      console.warn('파형을 그리지 못했다', error);
    }
  }
}

/** 파형으로 보여 줄 길이(초). */
const span = (cue: Cue): number => LONG[cue.id] ?? 1.6;
const LONG: Partial<Record<CueId, number>> = { explode: 5, sigh: 4, fall: 3, down: 3, slam: 2.4, collapse: 2.4, gate: 2.4, ignite: 2.4, toll: 2, trace: 2 };

function bars(d: Float32Array): Float32Array {
  const out = new Float32Array(BARS);
  const n = d.length / BARS;
  for (let i = 0; i < BARS; i++) for (let k = Math.floor(i * n); k < (i + 1) * n; k++) out[i] = Math.max(out[i]!, Math.abs(d[k]!));
  return out;
}
