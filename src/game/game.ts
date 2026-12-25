import { Line3, Vector3 } from 'three';
import { Ballot } from '../audio/picks';
import type { ShotId } from '../audio/cues';
import type { Scene } from '../audio/score';
import { Synth } from '../audio/synth';
import { flip, gains, recallVolume, rememberVolume, type Volume } from '../audio/volume';
import { calm } from '../core/calm';
import { clamp, follow, lerp, wrapAngle } from '../core/math';
import { speak, tr, type Tongue } from '../core/tongue';
import { inner } from '../core/words';
import type { View } from '../gfx/renderer';
import { LORE } from '../lore';
import { ENEMY, SLOTS, type Slot } from '../parts/catalog';
import { GREEN, advance, don, draft, dress, equip, felled, kept, owned, planned, refit, scar, stow, type Stock } from '../parts/hangar';
import { alike, threat, tune, worth, type Outfit, type Part } from '../parts/part';
import { burden, rigging, type Rigging } from '../parts/rigging';
import type { Store } from '../parts/store';
import type { Act } from '../ui/menu';
import { SPAN } from '../ui/scope';
import { listen } from '../ui/touch';
import { Bay } from './bay';
import { Battle, IDLE, type BattleEvent } from './battle';
import { Chase, type Shot } from './chase';
import { trace, type Result } from './ending';
import { STAGES } from './field';
import type { Hud } from './hud';
import { Input } from './input';
import { Mission } from './mission';
import { reader, type Pilot } from './pilots';
import { Room } from './room';
import { Show } from './show';
import type { Eyes } from './sight';
import { Tally, deep, type Run } from './tally';
import { FIRST, PLAIN, type FoeKind } from './tune';

type Phase = 'title' | 'play' | 'pause' | 'result' | 'room' | 'bay' | 'broken';

const MAX_FRAME = 1 / 15;
/** 싸우지 않을 때 한 프레임에 도시를 짓는 데 쓰는 시간(밀리초). */
const SPARE = 5;
/** 소리 고르는 방의 판이 가리는 폭. style.css의 .room과 같다. */
const ROOM_SHARE = 0.5;
/** 여명이 서 있기만 할 때. 이미 오른쪽에 서 있어 조금만 민다. */
const STAND_SHARE = 0.16;
/** 황동 공방에서는 양쪽에 판이 있고 왼쪽이 더 넓다. */
const BAY_SHARE = 0.12;
interface Stop {
  /** 여명의 앞을 0으로 한 각도. 왼쪽이 양수다. */
  angle: number;
  away: number;
  /** 보는 곳보다 이만큼 위에 선다. */
  up: number;
  fov: number;
}
/** 황동 공방에서 카메라가 서는 곳. */
const WHOLE: Stop = { angle: 0.5, away: 31, up: -6, fov: 44 };
const STOPS: Record<Slot, Stop> = {
  blade: { angle: -2.1, away: 25, up: 3, fov: 46 },
  arms: { angle: 1.05, away: 16, up: 1, fov: 42 },
  shoulders: { angle: 0.75, away: 15, up: 2, fov: 42 },
  legs: { angle: 0.6, away: 15, up: 0.5, fov: 42 },
  back: { angle: 2.5, away: 20, up: 2, fov: 44 },
  jets: { angle: 2.85, away: 17, up: 0.5, fov: 42 },
  core: { angle: 0.12, away: 13, up: 0.5, fov: 40 },
};
/** 공방에서 상대를 볼 때 상대가 서는 곳과, 큰 몸이라 물러서는 정도. */
const RIVAL_AT = new Vector3(52, 0, -14);
const RIVAL_AWAY = 1.15;
/** 이긴 뒤 결과까지. 떨어진 무기를 박을 틈을 주고, 박으면 곧 넘어간다. */
const AFTERGLOW = { win: 6, lose: 2.8, grafted: 1.2 };
/** 싸우지 않을 때 여명이 서는 곳. */
const STAGE_Z = -14;
/** 첫 화면. 카메라가 서는 각도와 거리, 보는 곳. 제목이 놓일 왼쪽을 비운다. */
const COVER = { angle: Math.PI + 0.42, away: 29, up: 2.8, look: new Vector3(7.4, 9.6, 0), fov: 45 };
/** 결과 화면에서 돌아온 몸을 비추는 자리. 여명의 앞쪽에서 가까이 본다. 벽에 가린 각도는 건너뛴다. */
const RETURN = { angles: [0.6, -0.6, 1.2, -1.2, 2, -2, 2.7], berth: 13, away: 30, up: 3.4, look: 8.6, fallen: 4.5, fov: 42 };
/**
 * 마지막 일격을 옆에서 보는 자리. near와 far 사이에서, 두 몸이 다 담길 만큼 물러선다.
 * side와 up은 두 몸의 한가운데에서 화면의 끝까지 남길 폭과 높이(m)이고, 높이 차는 lift까지만 담는다. ease는 내려서는 몸을 따라 내려오는 빠르기다.
 */
const LAST = { near: 27, far: 60, side: 14, up: 10.5, lift: 27, ease: 3, fov: 44 };
/** 맞선 둘을 땅바닥에서 볼 때 여명에게서 물러서는 거리(m). 한쪽이 떠 있으면 높이 차 1m마다 rise만큼 더 물러선다. */
const FACING = { away: 30, rise: 1.25, fov: 50 };
/** 결과의 글이 가리는 폭. 얻은 것을 늘어놓으면 더 넓다. */
const RESULT_SHARE = { bare: 0.34, haul: 0.62 };
/** 화면마다 내 태엽이 들리는 크기. 싸울 때는 멀리 깔린다. */
const PURR: Record<Phase, number> = { title: 0.6, bay: 1, result: 0.4, play: 0.22, pause: 0, room: 0, broken: 0 };
/** 출격하고 이만큼은 태엽이 또렷하다(초). */
const WAKING = 2.4;
/** 이어지는 소리를 모두 재운다. */
const QUIET = { jet: 0, charge: 0, hum: 0, bore: 0, moan: 0, whir: 0 };
/** 상대가 마지막 숨으로 일어설 때 음악이 멎어 있는 시간(초). */
const GASP = 1.2;
/** 결과의 바늘이 기록을 훑기 시작하는 때(초). */
const SWEEP = 0.35;
/** 출격 장면에서 카메라가 서는 곳과 보는 곳. 여명을 기준으로 잡아, 바로 달려도 화면에 남는다. */
const OPENING = { at: new Vector3(-13, 0, -30), look: new Vector3(0.5, 0, 10) };

/** 한 판의 흐름. 규칙, 연출, 조작을 한 박자로 돌린다. */
export class Game {
  readonly chase: Chase;
  readonly show: Show;
  readonly battle: Battle;
  readonly input: Input;
  phase: Phase = 'title';
  /** 부대를 뚫고 가는 임무. 결투면 null이다. */
  mission: Mission | null = null;
  /** 조종을 대신하는 함수. 확인할 때만 쓴다. */
  pilot: Pilot | null = null;
  private readonly ballot = new Ballot();
  private synth: Synth | null = null;
  private audio: AudioContext | null = null;
  private loudness: Volume = recallVolume();
  private clock = 0;
  /** 출격한 때. */
  private begunAt = -Infinity;
  /** 이번 누름에 다른 소리를 이미 냈다고 단추의 소리에 알린다. */
  private readonly rang: () => void;
  private readonly tally = new Tally();
  private ending = -1;
  /** 결과 화면에서 R이 하는 일. */
  private redo = (): void => this.start();
  private pending: BattleEvent[] = [];
  private readonly room: Room;
  private readonly bay: Bay;
  /** 황동 공방에서 보는 자리와, 끌어서 돌린 각도. */
  private aimed: Slot | null = null;
  private spin = 0;
  /** 공방에서 여명 대신 상대의 몸을 보고 있나. */
  private spying = false;
  /** 시운전 중인가. 얻은 것도 싸운 기록도 남기지 않는다. */
  private trial = false;
  /** 이번에 맞선 상대와 위험 단계. 이기면 다음으로 넘어가므로 나갈 때 적어 둔다. */
  private met: Pick<Stock, 'rival' | 'danger'> = { rival: 'mute', danger: 1 };
  /** 계기가 세계를 보는 눈. */
  private readonly eyes: Eyes;
  private readonly stop = { ...WHOLE, look: new Vector3() };
  /** 소리 고르는 방과 결과 화면의 뒤편. 멈춘 싸움을 그대로 두거나, 여명이 서 있거나, 알아서 싸운다. */
  private backdrop: 'frozen' | 'stand' | 'spar' = 'stand';
  private readonly sparrer = reader(Math.random, 0.04);

  constructor(
    readonly view: View,
    private readonly hud: Hud,
    ui: HTMLElement,
    /** 모은 부품과 단 부품. */
    private stock: Stock,
    private readonly store: Store,
  ) {
    store.told = (why) => hud.warn(why ?? '');
    this.bay = new Bay(ui);
    this.room = new Room(ui, this.ballot, (text) => hud.note(text));
    const { canvas } = view;
    this.chase = new Chase(this.view.camera);
    this.show = new Show(this.view, this.chase, hud, () => this.synth, () => this.clock);
    const { chase } = this;
    this.eyes = { get staged() { return chase.staged; }, camera: this.view.camera, seam: (slot) => this.show.mark(slot), seat: (slot) => this.show.spot(slot), body: (who) => this.show[who].body.group, blade: () => this.show.hero.rig.weapon };
    this.battle = new Battle(this.show.hero, { kind: 'mute', actor: this.show.foe }, (e) => this.pending.push(e));
    this.input = new Input(canvas, () => this.phase === 'play');
    this.input.onRelease = () => {
      if (this.phase !== 'play') return;
      if (this.trial) this.enter();
      else this.pause();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.phase === 'play') {
        if (this.trial) this.enter();
        else this.pause();
      }
      this.hearken();
    });
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyM' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      this.tuneTo(flip(this.loudness));
      hud.note(this.loudness.silent ? tr('음악을 껐습니다. M을 다시 누르면 켜집니다', 'Music off. Press M again to turn it on') : tr('음악을 켰습니다', 'Music on'));
    });
    this.rang = listen(ui, '.room', (id) => this.synth?.play(id));
    // 브라우저는 처음 누르기 전까지 소리를 막는다. 첫 화면에서 아무 데나 눌러도 켜지게 한다
    for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, () => {
      if (this.phase === 'title' && this.audio?.state !== 'running') this.wake();
    }, { capture: true });
    canvas.addEventListener('webglcontextlost', () => {
      this.room.close();
      this.bay.close();
      this.phase = 'broken';
      this.synth?.mute(true);
      this.synth?.score.follow({ at: 'hush' });
      hud.show(false);
      hud.fail(tr('화면이 끊겼습니다', 'The picture was lost'), tr('그래픽 장치와 연결이 끊겼습니다. 떨어진 부품은 저장했으니, 다시 불러오면 처음부터 싸울 수 있습니다.', 'The graphics device disconnected. The parts that fell are saved, so you can reload and fight from the start.'));
    });
    this.lobby();
  }

  /** 첫 화면. 여명이 해를 등지고 서 있다. */
  private lobby(): void {
    this.stand();
    this.view.aside(0);
    this.synth?.mute(false);
    this.phase = 'title';
    // 화면이 바뀌며 옮겨 간 초점에는 눈금 소리를 겹치지 않는다
    this.rang();
    this.greet();
    if (!calm()) this.synth?.play('rent');
  }

  /** 단추를 누른 것에 어울리는 소리를 대신 낸다. */
  private chime(id: ShotId): void {
    this.synth?.play(id);
    this.rang();
  }

  /** 첫 화면의 글과 고를 것들을 편다. */
  greet(): void {
    const gate = this.tally.gate(this.stock);
    this.hud.title([
      ...(gate > 0 ? [{ label: tr(`${gate}번째 문에서 출격`, `Deploy at gate ${gate}`), run: () => this.start(gate) }, { label: tr('처음부터', 'Restart'), run: () => this.start() }] : [{ label: tr('출격', 'Deploy'), run: () => this.start() }]),
      this.toBay,
      // 효과음 고르기는 만드는 사람의 일이다. 배포본에서는 멈춤 화면에만 둔다
      ...(import.meta.env.DEV ? [this.toRoom] : []),
      this.toOther,
    ], this.stock.days);
  }

  /** 다른 말로 바꾼다. 그 말을 아는 사람이 찾으므로 그 말로 적는다. */
  private readonly toOther: Act = { label: tr('English', '한국어'), run: () => {
    if (!speak(tr<Tongue>('en', 'ko'))) this.hud.note(tr('브라우저가 저장을 막고 있어 언어를 바꾸지 못했습니다', 'The browser is blocking storage, so the language did not change'));
  } };
  private readonly toBay: Act = { label: LORE.bay, run: () => this.enter() };
  private readonly toRoom: Act = { label: tr('효과음 고르기', 'Choose sounds'), run: () => this.choose(false) };

  /** 맞설 상대를 세운다. */
  private meet(kind: FoeKind): void {
    this.show.face(kind);
    this.battle.face({ kind, actor: this.show.foe });
  }

  private stand(): void {
    this.synth?.recall();
    this.meet(this.stock.rival);
    this.clear();
    this.battle.fit(PLAIN, FIRST);
    this.battle.reset();
    this.show.reset();
    this.pending.length = 0;
    this.chase.cancel();
    this.show.dress(this.stock.worn);
    this.show.hero.place(0, STAGE_Z, Math.PI);
  }

  /** 임무를 걷고 신의 광장으로 되돌린다. */
  private clear(): void {
    this.mission = null;
    this.battle.enter();
    this.show.enter(null);
    this.chase.terrain = null;
  }

  private keep(stock: Stock): void {
    this.stock = stock;
    void this.store.save(stock);
  }

  /** 다음에 나가면 상대가 입고 나올 것과, 임무라면 문지기가 지고 올 짐. */
  private get issue(): { rig: Rigging; cargo: Part | null } {
    const { stock } = this;
    const hunt = stock.hunts[stock.rival];
    return {
      rig: rigging(stock.rival, stock.danger, hunt, owned(stock), stock.next),
      cargo: stock.sortie === 'raid' ? burden(stock.rival, stock.danger, hunt, stock.next) : null,
    };
  }

  /** 공방에서 고쳐 저장하고 곧바로 입어 본다. */
  private suit(stock: Stock): void {
    this.keep(stock);
    this.show.dress(stock.worn);
  }

  /** 황동 공방에 들어간다. */
  private enter(): void {
    this.wake();
    this.hud.close();
    this.hud.show(false);
    this.synth?.drive(QUIET);
    if (document.pointerLockElement) document.exitPointerLock();
    this.trial = this.spying = false;
    this.stand();
    this.phase = 'bay';
    this.view.cut();
    this.view.aside(BAY_SHARE);
    this.spin = 0;
    Object.assign(this.stop, WHOLE);
    this.show.heroBody.group.updateMatrixWorld(true);
    this.stop.look.copy(this.gaze(null));
    this.bay.open({
      stock: () => this.stock,
      equip: (part) => {
        this.rang();
        this.suit(equip(this.stock, part.slot, part.id));
        this.show.mount(part.slot);
      },
      refit: (part, mod) => {
        this.chime('refit');
        this.suit(refit(this.stock, part.id, mod));
      },
      draft: (at) => {
        this.chime('seat');
        this.keep(draft(this.stock, at));
      },
      dress: (at) => {
        const plan = this.stock.plans[at];
        if (!plan) return;
        this.chime('mount');
        this.suit(dress(this.stock, plan));
      },
      deny: () => this.chime('empty'),
      drill: () => {
        this.chime('seat');
        this.trial = true;
        this.sortie(0);
      },
      rig: () => {
        const { rig, cargo } = this.issue;
        return { worn: rig, cargo };
      },
      aim: (plan) => {
        this.chime('seat');
        this.keep({ ...this.stock, ...plan });
        this.meet(this.stock.rival);
        this.show.present(this.spying ? this.issue.rig : null, RIVAL_AT);
      },
      wear: (worn) => this.show.dress(worn),
      look: (slot, foe = false) => {
        this.aimed = slot;
        this.spin = 0;
        if (foe !== this.spying) {
          this.chime('seat');
          this.spying = foe;
          this.show.present(foe ? this.issue.rig : null, RIVAL_AT);
        }
        this.show.outline(slot, foe);
      },
      hint: (slot) => this.show.outline(slot, this.spying),
      portray: this.show.portraits.hang,
      spot: (slot) => {
        const p = (this.spying ? this.show.mark(slot) : this.show.spot(slot)).project(this.view.camera);
        return p.z < 1 ? p.set(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5, 0) : null;
      },
      gate: () => this.tally.gate(this.stock),
      sortie: (gate) => this.start(gate),
      leave: () => {
        this.bay.close();
        this.lobby();
      },
    });
  }

  /** 황동 공방의 카메라가 바라볼 곳. */
  private gaze(slot: Slot | null): Vector3 {
    if (this.spying) return slot ? this.show.mark(slot) : RIVAL_AT.clone().setY(9);
    return slot ? this.show.spot(slot) : this.show.hero.position.clone().setY(9.6);
  }

  /** 황동 공방의 카메라. 자리를 바꾸면 여명을 돌아 미끄러져 간다. */
  private survey(dt: number, turn: number): void {
    const { stop, show } = this;
    const want = this.aimed ? STOPS[this.aimed] : WHOLE;
    this.spin -= turn * 2.4;
    const k = follow(5.5, dt);
    // 좁은 창에서는 그만큼 물러나야 고른 자리가 두 판 사이에 다 들어온다
    const narrow = this.aimed ? Math.max(1, SPAN.wide / SPAN.high / this.view.camera.aspect) : 1;
    const away = want.away * (this.spying ? RIVAL_AWAY : 1) * narrow;
    for (const [key, to] of [['away', away], ['up', want.up], ['fov', want.fov]] as const) stop[key] += (to - stop[key]) * k;
    stop.angle += (want.angle + this.spin + Math.sin(this.clock * 0.24) * 0.05 - stop.angle) * k;
    stop.look.lerp(this.gaze(this.aimed), k);
    const a = show.hero.yaw + stop.angle;
    const at = new Vector3(stop.look.x + Math.sin(a) * stop.away, clamp(stop.look.y + stop.up, 2, 40), stop.look.z + Math.cos(a) * stop.away);
    this.chase.play({ at, look: stop.look, fov: stop.fov, in: 0, hold: 9, out: 1 });
  }

  /** 소리 고르는 방에 들어간다. 싸우다 왔으면 그 싸움을 멈춘 채로 두고, 나갈 때 돌아온다. */
  private choose(midway: boolean): void {
    this.wake();
    this.hud.close();
    this.hud.show(false);
    this.show.whole();
    this.synth?.drive(QUIET);
    if (!midway) this.stand();
    this.backdrop = midway ? 'frozen' : 'stand';
    this.phase = 'room';
    this.view.aside(midway ? ROOM_SHARE : STAND_SHARE);
    this.room.open({
      synth: this.synth,
      spar: midway ? null : (on) => {
        this.stand();
        this.backdrop = on ? 'spar' : 'stand';
        this.view.aside(on ? ROOM_SHARE : STAND_SHARE);
        this.synth?.drive(QUIET);
        if (on) this.spar();
      },
      leave: () => {
        if (!midway) return this.lobby();
        this.view.aside(0);
        this.hud.show(true);
        this.pause();
      },
    });
  }

  /** 구경할 싸움을 처음부터 튼다. */
  private spar(): void {
    this.stand();
    this.ending = -1;
    this.chase.snap(0, this.show.hero.position);
    this.battle.engage();
  }

  /** 출격한다. passed는 이미 넘은 문의 수. 임무에서 쓰러져 마지막 문에서 다시 설 때만 쓴다. */
  start(passed = 0): void {
    this.trial = false;
    this.sortie(passed);
  }

  private sortie(passed: number): void {
    // 같은 날을 한 번 더 산다
    if (!this.trial) this.keep({ ...this.stock, days: this.stock.days + 1 });
    const { stock, battle, show, chase, hud, trial } = this;
    // 첫 화면을 띄우자마자 나가면 덜 지은 건물이 남아 있을 수 있다
    this.view.found();
    this.wake();
    this.synth?.recall();
    void this.input.capture();
    this.bay.close();
    this.view.aside(0);
    this.hud.close();
    this.meet(stock.rival);
    const raid = stock.sortie === 'raid' && !trial;
    hud.reset(stock.rival, show.portraits.keep, trial || stock.days <= GREEN, trial);
    hud.show(true);
    hud.fadeKeys(false);
    this.met = { rival: stock.rival, danger: stock.danger };
    if (!trial) this.tally.start(stock, passed);
    const gear = { ...this.issue, worn: stock.worn, drill: trial };
    battle.fit(tune(stock.worn), threat(stock.danger), gear);
    this.clear();
    battle.reset();
    show.reset();
    show.dress(stock.worn);
    chase.cancel();
    this.pending.length = 0;
    this.view.cut();
    show.load(gear.rig, gear.cargo, () => this.view.render(0, this.clock));
    if (raid) {
      this.mission = new Mission(battle, (e) => this.pending.push(e));
      this.mission.begin(passed);
      show.enter(battle.terrain);
      chase.terrain = battle.terrain;
      battle.terrain.roofs = this.view.town.roofs;
    } else {
      battle.engage();
      if (trial) hud.announce(tr('시운전', 'Test run'), tr('상대는 맞기만 하고, 뜯긴 자리는 6초 뒤 다시 붙는다', 'The enemy only takes hits, and torn parts come back after 6 seconds'));
      else hud.announce(LORE.arena, tr(`${ENEMY[stock.rival].name}, ${ENEMY[stock.rival].what}`, `${ENEMY[stock.rival].name}, ${inner(ENEMY[stock.rival].what)}`));
    }
    chase.snap(0, show.hero.position);
    this.phase = 'play';
    this.begunAt = this.clock;
    this.ending = -1;
    this.input.drop();
    this.reveal();
  }

  /** 여명의 뒤에서 낮게 앞을 비춘다. */
  private reveal(): void {
    const p = this.show.hero.position;
    this.chase.play({ at: () => p.clone().add(OPENING.at).setY(p.y + 2.6), look: () => p.clone().add(OPENING.look).setY(p.y + 12.5), fov: 52, in: 0, hold: 1.1, out: 0.8, drift: new Vector3(0.6, 0, 2.2), yields: this.mission !== null });
  }

  /** 소리를 켠다. 장치가 없거나 막혀 있어도 싸움은 시작하고, 다음에 다시 켜 본다. */
  private wake(): void {
    try {
      if (!this.synth) {
        this.audio ??= new AudioContext();
        this.synth = new Synth(this.audio, this.ballot.now);
        void this.synth.loaded.then((whole) => {
          if (!whole) this.hud.note(tr('녹음 파일 일부를 읽지 못해 다른 소리로 대신합니다', 'Some recordings could not be read, so other sounds stand in for them'));
        });
      }
      this.audio?.resume().catch(() => this.hud.note(tr('소리를 켜지 못했습니다', 'Could not turn the sound on')));
      this.synth.mute(false);
      this.hearken();
    } catch (error) {
      console.warn('소리를 켜지 못했다', error);
      this.hud.note(tr('소리를 켜지 못해 소리 없이 진행합니다', 'The sound could not start, so the game goes on without it'));
    }
  }

  /** 고른 크기를 소리 장치에 알린다. 다른 창을 보는 동안에는 소리도 쉰다. */
  private hearken(): void {
    const { all, music } = gains(this.loudness);
    this.synth?.volume(document.hidden ? 0 : all, music);
  }

  /** 듣는 크기를 바꾸고 남긴다. */
  private tuneTo(volume: Volume): void {
    this.loudness = volume;
    rememberVolume(volume);
    this.hearken();
    this.hud.volume(volume);
  }

  /** 지금 화면과 싸움이 어느 장면인지 음악에 알린다. */
  private get scene(): Scene {
    const { phase, mission, battle: { hero, foe } } = this;
    if (phase === 'room') return { at: 'hush' };
    if (phase !== 'play' && phase !== 'pause') return { at: 'rest' };
    const state = mission?.state;
    return {
      at: 'field', rival: this.met.rival, raged: foe.raged,
      how: this.trial ? 'go' : state?.how ?? 'duel',
      soon: state !== undefined && state.how !== 'duel' && state.nth === STAGES.length - 1,
      over: hero.mode === 'down' || foe.mode === 'fall' || foe.mode === 'gone',
    };
  }

  /** 장면에 맞는 곡을 깔고, 상대가 온 힘을 모으거나 내 심장이 멎어 가면 물러나게 한다. 멈춤 화면에서는 싸움의 곡을 멀리 둔다. */
  private conduct(): void {
    const score = this.synth?.score;
    if (!score) return;
    const { phase, battle } = this;
    score.lean(phase === 'pause' ? 'aside' : phase !== 'play' ? 'full' : battle.stake ? 'held' : battle.hero.brink > 0 ? 'faint' : 'full');
    score.follow(this.scene);
  }

  /** 음악을 끊고 맺는 순간들. */
  private punctuate(e: BattleEvent): void {
    const score = this.synth?.score;
    if (e.type === 'defy') score?.gasp(GASP);
    else if (e.type === 'explode') score?.close('won');
    else if (e.type === 'fall' && e.who === 'hero' && this.verdict !== 'win') score?.close('lost');
  }

  private pause(): void {
    this.phase = 'pause';
    this.battle.letGo();
    this.synth?.mute(true);
    const resume = (): void => {
      this.wake();
      void this.input.capture();
      this.hud.close();
      // 멈춘 동안 누른 것은 버린다. 이어 할 때 저절로 움직이지 않는다
      this.input.drop();
      this.phase = 'play';
    };
    this.rang();
    this.hud.pause([
      { label: tr('이어서 싸우기', 'Resume'), run: resume },
      { label: tr('그만두기', 'Quit'), run: () => this.finish(this.verdict ?? 'quit') },
      { label: tr('효과음 고르기', 'Choose sounds'), run: () => this.choose(true) },
    ], this.mission?.goal.text ?? '', this.loudness, (volume) => {
      this.tuneTo(volume);
      this.chime('tick');
    });
  }

  /** 정해진 승패. 여명이 먼저 쓰러졌어도 적의 내구를 다 깎았으면 이긴 것이다. */
  private get verdict(): 'win' | 'lose' | null {
    const { hero, foe } = this.battle;
    return foe.hp <= 0 ? 'win' : hero.mode === 'down' ? 'lose' : null;
  }

  private finish(end: Result['end']): void {
    this.phase = 'result';
    this.view.cut();
    this.battle.settle();
    this.backdrop = end === 'quit' ? 'frozen' : 'stand';
    this.hud.show(false);
    // 멈춘 싸움을 뒤에 두면 세계를 다시 셈하지 않는다. 벌어져 있던 시간과 울리던 소리를 여기서 거둔다
    this.show.whole();
    this.synth?.recall();
    this.synth?.drive(QUIET);
    this.synth?.mute(false);
    if (document.pointerLockElement) document.exitPointerLock();
    const { mission, show, stock, tally } = this;
    const run = tally.finish(stock, end, mission && mission.passed, show.hurtCount, show.best);
    this.view.aside(run.got.gained.length > 0 ? RESULT_SHARE.haul : RESULT_SHARE.bare);
    if (this.backdrop === 'stand') this.present();
    this.report(end, run, stock.worn);
  }

  /** 돌아온 몸을 앞에서 비춘다. 쓰러졌으면 쓰러진 몸을 낮게 본다. */
  private present(): void {
    const { hero } = this.show;
    const { angles, away, up, look, fallen, fov } = RETURN;
    const from = (angle: number): Vector3 => new Vector3(Math.sin(hero.yaw + angle) * away, up, Math.cos(hero.yaw + angle) * away).add(hero.position);
    const eye = hero.position.clone().setY(hero.position.y + look);
    // 이긴 상대가 아직 서 있으면 그 몸도 앞을 가린다
    const foe = this.battle.foe.mode === 'gone' ? null : this.show.foe.position.clone().setY(eye.y);
    const clear = (at: Vector3): boolean => (this.chase.terrain?.seen(eye, at) ?? true) && (!foe || new Line3(eye, at).closestPointToPoint(foe, true, new Vector3()).distanceTo(foe) > RETURN.berth);
    const angle = angles.find((a) => clear(from(a))) ?? angles[0]!;
    const high = (): number => (this.battle.hero.mode === 'down' ? fallen : look);
    this.chase.play({ at: () => from(angle + (calm() ? 0 : Math.sin(this.clock * 0.13) * 0.05)), look: () => hero.position.clone().setY(hero.position.y + high()), fov, in: 0, hold: Infinity, out: 1 });
  }

  /** 결과를 보여 준다. fused는 싸우다 박은 것까지 입은 차림이다. */
  private report(end: Result['end'], run: Run, fused: Outfit): void {
    const { mission, stock, tally } = this;
    // 문에서 이어 서는 사이에 버려진 부품은 되돌릴 수 없다
    const left = kept(stock, run.left, fused);
    const { worn, rival } = stock;
    const { got } = run;
    const gate = tally.gate(stock);
    const again: Act = gate > 0
      ? { label: tr('마지막 문에서 다시', 'Again from the last gate'), key: 'R', run: () => this.start(gate) }
      : { label: got.opened ? tr(`위험 ${got.opened} ${ENEMY[rival].name}에게 출격`, `Face ${ENEMY[rival].name} at danger ${got.opened}`) : tr('다시 싸우기', 'Fight again'), key: 'R', run: () => this.start() };
    this.redo = again.run;
    // 더 좋은 것을 얻었으면 갈아 끼우러 가는 것이 먼저다. 다시 설 문이 있으면 그 문부터 권한다
    const rises = gate === 0 && got.gained.some((p) => !got.dropped.some((d) => d.id === p.id) && worth(p) > worth(worn[p.slot]));
    const acts = rises ? [this.toBay, again] : [again, this.toBay];
    // 싸우다 박은 것이 마음에 들지 않으면 나갈 때 차림으로 되돌린다. 되돌린 것도 다시 되돌릴 수 있다
    if (!alike(left, fused)) {
      const back = alike(worn, left);
      acts.push({
        label: back ? tr('싸우다 박은 차림으로', 'Wear the parts fitted in battle') : tr('나갈 때 차림으로', 'Wear what you left with'),
        run: () => {
          this.suit(dress(this.stock, planned(back ? fused : left)));
          this.report(end, run, fused);
        },
      });
    }
    if (!calm()) {
      this.synth?.play('rent');
      if (trace({ end, run })) this.synth?.play('trace', 1, undefined, SWEEP);
    }
    this.hud.result({ end, run, worn, ...this.met, passed: mission && mission.passed }, acts, this.show.portraits.hang);
  }

  /** 실제 시간 real초만큼 나아가고 한 장 그린다. */
  tick(real: number): void {
    if (this.phase === 'broken') return;
    // 불러오느라 막혀 있던 화면의 첫 장은 이미 지난 때를 알려 준다. 시간은 거꾸로 흐르지 않는다
    const dt = clamp(real, 0, MAX_FRAME);
    const { battle, show, chase, hud, input, view } = this;
    if (input.restart) {
      input.restart = false;
      // 쓰러지며 두드리던 수리가 결과를 넘겨 버리지 않게 한다
      if (this.phase === 'result' && hud.hears) this.redo();
      else if (this.phase === 'bay') this.start(this.tally.gate(this.stock));
    }
    const [lookX, lookY] = input.takeLook();
    const typed = input.read(chase.steer, chase.yaw);
    const spar = this.phase === 'room' && this.backdrop === 'spar';
    if (this.phase === 'pause' || ((this.phase === 'room' || this.phase === 'result') && this.backdrop === 'frozen')) {
      if (this.phase === 'result') show.portraits.step();
      // 시간이 서 있어 그림도 그대로다. 창의 크기나 구도가 바뀐 때만 다시 그린다
      if (view.stale) view.render(0, this.clock);
      this.conduct();
      return;
    }
    this.clock += dt;
    const playing = this.phase === 'play';
    // 적이 무너져 터질 때까지는 마지막 장면을 보여 준다
    const free = (playing || spar) && battle.foe.mode !== 'fall';
    const pilot = spar ? this.sparrer : this.pilot;
    const intent = free ? (pilot ? pilot(battle, dt, chase.yaw) : typed) : IDLE;
    const stepped = battle.play(dt, intent, (h) => {
      if (playing) this.mission?.step(h);
      show.afterStep(h, battle);
      return this.flush();
    });
    this.flush();
    if (playing) {
      if (!this.trial && battle.foe.mode !== 'drop' && this.ending < 0) this.tally.pass(dt, battle.hero.hp / battle.hero.max);
      hud.fadeKeys(!this.trial && this.tally.run.seconds > 12);
    }
    if (playing || spar) this.endCheck(dt);
    this.conduct();
    const heroAt = show.hero.position;
    if (this.phase === 'title' || (this.phase === 'room' && !spar)) {
      // 해를 등지고 선 모습. 눈과 홈의 빛, 젖은 바닥의 반사가 먼저 보인다.
      show.hero.yaw = Math.PI;
      const { angle, away, up, look, fov } = COVER;
      const a = angle + Math.sin(this.clock * 0.11) * 0.035;
      chase.play({ at: new Vector3(heroAt.x + Math.sin(a) * away, up, heroAt.z + Math.cos(a) * away), look: look.clone().add(heroAt), fov, in: 0, hold: 9, out: 1 });
    }
    if (this.phase === 'bay') {
      show.hero.yaw = Math.PI;
      this.survey(dt, lookX);
    }
    if ((intent.mx !== 0 || intent.mz !== 0) && battle.hero.mode !== 'attack') chase.yield();
    chase.crossing = battle.foePiercing;
    chase.lag = battle.flashing && battle.heroAttackTime < 0.9 ? 0.3 : battle.foePiercing ? 0.6 : battle.hero.mode === 'dash' || battle.veering ? 0.55 : 1;
    chase.rounding = battle.veering;
    const { prey, aim } = battle;
    const held = prey && aim.held && prey.exposed ? prey.at.clone().setY(prey.level) : null;
    // 조종사가 고개를 돌린 만큼 카메라도 돈다. 표적을 붙잡고 있으면 카메라가 스스로 따라간다
    const turned = pilot && !held && intent.look !== null ? wrapAngle(chase.yaw - intent.look) : lookX;
    chase.update(dt, heroAt, show.hero.velocity, held, turned, lookY, show.hero.pose.bo * Math.min(show.hero.velocity.length() / 52, 1.35));
    view.unveil(chase.sight, chase.veil, chase.shells, chase.perch);
    // 연출이 이번 프레임의 카메라로 자리를 잡게, 먼저 행렬을 맞춘다
    view.camera.updateMatrixWorld();
    if (this.phase === 'bay') this.bay.follow();
    show.purr = playing && this.clock - this.begunAt < WAKING ? 1 : PURR[spar ? 'play' : this.phase];
    show.frame(dt, stepped, battle);
    hud.update(dt, battle, this.eyes, this.mission?.goal ?? null);
    // 공방과 결과 화면에 걸 부품 사진과, 아직 덜 지은 도시를 틈틈이 만든다
    if (!playing) {
      show.portraits.step();
      view.found(SPARE);
    }
    view.render(dt, this.clock);
  }

  /** 쌓인 사건을 연출로 넘긴다. 시간을 멈추는 사건이 있었는지 돌려준다. */
  private flush(): boolean {
    if (this.pending.length === 0) return false;
    const list = this.pending;
    this.pending = [];
    for (const e of list) {
      this.show.handle(e);
      this.direct(e);
      if (this.phase === 'play') {
        this.punctuate(e);
        this.collect(e);
      }
    }
    return this.battle.freeze > 0;
  }

  /** 뜯은 것과 박은 것은 그 순간 저장된다. 싸우다 창이 닫혀도 잃지 않는다. 무기는 쓰러뜨린 순간 들어오고, 적이 터질 때 보여 준다. */
  private collect(e: BattleEvent): void {
    const { battle, tally } = this;
    if (this.trial) {
      if (e.type === 'tear') this.hud.loot(e.part, e.clean);
      return;
    }
    if (e.type === 'tear') {
      if (e.site !== 'blade') {
        if (e.site === 'cargo') tally.run.prized = true;
        this.gain(scar(this.stock, battle.kind, e.site), e.part, e.clean);
        tally.note('tear', e.part);
      }
      this.hud.loot(e.part, e.clean);
    } else if (e.type === 'fall' && e.who === 'foe') {
      const [stock, opened] = advance(felled(this.stock, battle.kind));
      this.gain(stock, battle.prize, battle.prize === battle.rig.blade);
      tally.run.got = { ...tally.run.got, opened };
    } else if (e.type === 'graft') {
      tally.note('graft', e.part);
      const [stock, over] = don(this.stock, e.part, this.borne);
      // 자리가 없어 버렸던 것도 박으면 다시 내 것이다
      tally.run.got = { ...tally.run.got, dropped: tally.run.got.dropped.filter((p) => p.id !== e.part.id) };
      this.note(over);
      this.keep(stock);
      if (this.ending >= 0) this.ending = Math.max(this.ending, AFTERGLOW.win - AFTERGLOW.grafted);
    } else if (e.type === 'wreck' && e.own) tally.run.wrecks++;
    else if (e.type === 'mend') tally.note('mend');
    else if (deep(e, battle.hero.max)) tally.note('hurt');
  }

  /** 뜯어낸 부품 하나를 들여놓는다. */
  private gain(from: Stock, part: Part, clean: boolean): void {
    const { got } = this.tally.run;
    this.tally.run.got = { ...got, gained: [...got.gained, part], broken: clean ? got.broken : [...got.broken, part.id] };
    const [stock, over] = stow(from, part, this.borne);
    this.note(over);
    this.keep(stock);
  }

  /** 자리가 모자라 버린 것을 적어 둔다. */
  private note(over: readonly Part[]): void {
    const { got } = this.tally.run;
    this.tally.run.got = { ...got, dropped: [...got.dropped, ...over] };
  }

  /** 나갈 때 입은 것은 창고가 넘쳐도 가장 나중에 버린다. 결과 화면에서 그 차림으로 되돌릴 수 있어야 한다. */
  private get borne(): ReadonlySet<number> {
    const { left } = this.tally.run;
    return new Set(SLOTS.map((s) => left[s].id));
  }

  /** 카메라가 자리를 바꾸는 순간들. */
  private direct(e: BattleEvent): void {
    const { hero, foe } = this.show;
    if (e.type === 'engage' && this.mission) {
      this.glance(foe.position, 14, 1.5);
    } else if (e.type === 'deploy' && e.kind === 'bastion') {
      this.glance(e.at, e.at.y + 12, 1);
    } else if (e.type === 'graze' && e.great) {
      // 여명이 멈출 자리의 왼쪽 앞에서 기다린다. 뒤에 남은 적은 한 박자 늦게 터진다
      // 바로 옆의 적에게는 몸을 돌리며 지나가고 벽에서는 미끄러지므로, 칼을 든 쪽이 아니라 실제로 지나갈 길을 따른다
      const road = e.end.clone().sub(hero.position).setY(0);
      const dir = road.length() > 4 ? road.normalize() : e.dir;
      const side = new Vector3(dir.z, 0, -dir.x);
      const at = e.end.clone().addScaledVector(dir, 22).addScaledVector(side, 24).setY(e.end.y + 2.6);
      const left = e.at.clone();
      // 베인 상대가 미끄러져 가도 터지는 순간에 화면 안에 있게 따라 본다
      const look = (): Vector3 => e.end.clone().lerp(e.who === 'foe' ? foe.position : left, 0.28).setY(e.end.y + 9.5);
      this.chase.play({ at, look, fov: 46, in: 0, hold: 1.4, out: 0.6, drift: dir.clone().multiplyScalar(-1.4), yields: true });
    } else if (e.type === 'defy') {
      this.beside({ in: 0.3, hold: 0.7, out: 0.6 });
    } else if (e.type === 'fall' && e.who === 'hero') {
      // 무릎 꿇은 여명 곁의 땅바닥에서, 자기를 쓰러뜨린 것을 올려다본다. 길에서 기계에게 쓰러졌으면 볼 상대가 없다
      if (this.battle.foeAlive) this.beside({ in: 0.6, hold: AFTERGLOW.lose + 1, out: 1 });
    } else if (e.type === 'fall' && e.who === 'foe') {
      const d = foe.position.clone().sub(hero.position).setY(0).normalize();
      // 마지막 한 방이 박히는 것을 때린 자리에서 먼저 보고, 세상이 느린 사이에 보던 쪽 옆으로 내려앉는다
      const side = this.chase.side(d, foe.position);
      // 베고 지나가 멈춰 선 여명까지는 함께 담는다. 더 멀리서 쓰러뜨렸으면 터지는 적만 따라간다
      const both = foe.position.distanceTo(hero.position) < 46;
      // 달리던 여명은 쓰러뜨린 뒤에도 미끄러지므로 둘 사이를 그때그때 다시 잰다
      const apart = () => (both ? hero.position.clone().sub(foe.position).setY(0).clampLength(0, 56) : d.clone().multiplyScalar(-13));
      const mid = () => foe.position.clone().addScaledVector(apart(), 0.5);
      // 뛰어올라 때렸으면 떠 있는 몸까지 담는다
      const low = () => (both ? Math.min(foe.position.y, hero.position.y) : foe.position.y);
      const gap = () => (both ? Math.min(Math.abs(foe.position.y - hero.position.y), LAST.lift) : 0);
      let high = gap();
      const half = Math.tan((LAST.fov * Math.PI) / 360);
      const wide = () => clamp(Math.max((apart().length() / 2 + LAST.side) / (half * this.view.camera.aspect), (high / 2 + LAST.up) / half), LAST.near, LAST.far);
      const at = (dt: number): Vector3 => {
        high += (gap() - high) * follow(LAST.ease, dt);
        return mid().addScaledVector(side, wide()).addScaledVector(d, -9).setY(low() + 3);
      };
      this.chase.play({ at, look: () => mid().setY(low() + 8.5 + high / 2), fov: LAST.fov, wait: 0.42, in: 0.7, hold: 3.1, out: 1.2, drift: d.clone().multiplyScalar(1.1), yields: true });
    }
  }

  /** 맞선 두 몸의 옆, 땅바닥에서 올려다본다. 지금 카메라가 있는 쪽에 선다. 붙어 있으면 둘 사이를 옆에서 보고, 멀리 맞섰으면 여명의 등 쪽으로 물러나 둘을 함께 담는다. */
  private beside(timing: Pick<Shot, 'in' | 'hold' | 'out' | 'yields'>): void {
    const { hero, foe } = this.show;
    const [a, b] = [hero.position, foe.position];
    const d = b.clone().sub(a).setY(0);
    const gap = d.length();
    const far = clamp((gap - 12) / 30, 0, 1);
    d.normalize();
    const side = new Vector3(d.z, 0, -d.x);
    if (this.view.camera.position.clone().sub(a).dot(side) < 0) side.negate();
    const low = (): number => Math.min(a.y, b.y);
    const tall = (): number => Math.min(Math.abs(a.y - b.y), LAST.lift);
    const along = lerp(gap * 0.4, -24, far);
    const foot = a.clone().addScaledVector(d, along);
    let high = tall();
    // 어디에 서든 여명에게서 같은 거리를 지킨다. 한쪽이 떠 있으면 그 몸까지 담기게 더 물러서고, 내려서면 다시 다가선다
    const at = (dt: number): Vector3 => {
      high += (tall() - high) * follow(LAST.ease, dt);
      const away = FACING.away + high * FACING.rise;
      return foot.clone().addScaledVector(side, Math.sqrt(away * away - along * along)).setY(low() + 2);
    };
    this.chase.play({ at, look: () => a.clone().lerp(b, 0.55).setY(low() + 10 + high / 2), fov: FACING.fov, drift: d.clone().multiplyScalar(0.9), ...timing });
  }

  /** 여명의 어깨 너머로 큰 적이 떨어질 자리를 본다. */
  private glance(at: Vector3, height: number, hold: number): void {
    const { hero } = this.show;
    const d = at.clone().sub(hero.position).setY(0).normalize();
    const side = new Vector3(d.z, 0, -d.x);
    this.chase.play({ at: () => hero.position.clone().addScaledVector(d, -30).addScaledVector(side, 13).setY(hero.position.y + 5), look: at.clone().setY(height), fov: 44, in: 0.45, hold, out: 0.8, yields: true });
  }

  private endCheck(dt: number): void {
    const { verdict } = this;
    // 이겼으면 적이 터져 사라질 때까지 보여 준다
    if (!verdict || (verdict === 'win' && this.battle.foe.mode !== 'gone')) return;
    this.ending = Math.max(this.ending, 0) + dt;
    if (this.ending <= AFTERGLOW[verdict]) return;
    // 쓰러지기 전에 쏜 것이 아직 날아가고 있으면 끝까지 본다. 그것이 적을 쓰러뜨리면 이긴 것이다
    if (verdict === 'lose' && this.battle.unsettled) return;
    if (this.phase === 'room') return this.spar();
    this.rang();
    this.finish(verdict);
  }
}
