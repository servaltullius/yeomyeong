import { Vector3 } from 'three';
import { Ballot } from '../audio/picks';
import { Synth } from '../audio/synth';
import { clamp, follow } from '../core/math';
import { View } from '../gfx/renderer';
import { LORE } from '../lore';
import { ENEMY, SLOTS, SPOILS, type Slot } from '../parts/catalog';
import { advance, equip, stow, type Stock } from '../parts/hangar';
import { roll, threat, tune, worth, type Part } from '../parts/part';
import type { Store } from '../parts/store';
import { Bay } from './bay';
import { Battle, IDLE, type BattleEvent } from './battle';
import { Chase } from './chase';
import type { Act, Hud, Result } from './hud';
import { Input } from './input';
import { Mission } from './mission';
import { reader, type Pilot } from './pilots';
import { Room } from './room';
import { Show } from './show';
import { Tally } from './tally';
import { FIRST, PLAIN, type FoeKind } from './tune';

type Phase = 'title' | 'play' | 'pause' | 'result' | 'room' | 'bay' | 'broken';

const MAX_FRAME = 1 / 15;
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
};
/** 출격 장면에서 카메라가 서는 곳과 보는 곳. 여명을 기준으로 잡아, 바로 달려도 화면에 남는다. */
const OPENING = { at: new Vector3(-13, 0, -30), look: new Vector3(0.5, 0, 10) };

/** 한 판의 흐름. 규칙, 연출, 조작을 한 박자로 돌린다. */
export class Game {
  readonly view: View;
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
  private clock = 0;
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
  private readonly stop = { ...WHOLE, look: new Vector3() };
  /** 소리 고르는 방과 결과 화면의 뒤편. 멈춘 싸움을 그대로 두거나, 여명이 서 있거나, 알아서 싸운다. */
  private backdrop: 'frozen' | 'stand' | 'spar' = 'stand';
  private readonly sparrer = reader(Math.random, 0.04);

  constructor(
    canvas: HTMLCanvasElement,
    private readonly hud: Hud,
    ui: HTMLElement,
    /** 모은 부품과 단 부품. */
    private stock: Stock,
    private readonly store: Store,
  ) {
    store.told = (why) => hud.warn(why ?? '');
    this.bay = new Bay(ui);
    this.room = new Room(ui, this.ballot, (text) => hud.note(text));
    this.view = new View(canvas);
    this.chase = new Chase(this.view.camera);
    this.show = new Show(this.view, this.chase, hud, () => this.synth, () => this.clock);
    this.battle = new Battle(this.show.hero, { kind: 'mute', actor: this.show.foe }, (e) => this.pending.push(e));
    this.input = new Input(canvas, () => this.phase === 'play');
    this.input.onRelease = () => {
      if (this.phase === 'play') this.pause();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.phase === 'play') this.pause();
      // 다른 창을 보는 동안에는 소리도 쉰다
      if (this.phase === 'room' || this.phase === 'bay') this.synth?.mute(document.hidden);
    });
    canvas.addEventListener('webglcontextlost', () => {
      this.room.close();
      this.bay.close();
      this.phase = 'broken';
      this.synth?.mute(true);
      hud.show(false);
      hud.fail('화면이 끊겼습니다', '그래픽 장치와 연결이 끊겼습니다. 떨어진 부품은 저장했으니, 다시 불러오면 처음부터 싸울 수 있습니다.');
    });
    this.lobby();
  }

  /** 첫 화면. 여명이 해를 등지고 서 있다. */
  private lobby(): void {
    this.stand();
    this.view.aside(0);
    this.synth?.mute(true);
    this.phase = 'title';
    const gate = this.tally.gate(this.stock);
    this.hud.title([
      ...(gate > 0 ? [{ label: `${gate}번째 문에서 출격`, run: () => this.start(gate) }, { label: '처음부터', run: () => this.start() }] : [{ label: '출격', run: () => this.start() }]),
      this.toBay, this.toRoom,
    ]);
  }

  private readonly toBay: Act = { label: LORE.bay, run: () => this.enter() };
  private readonly toRoom: Act = { label: '소리 고르기', run: () => this.choose(false) };

  /** 맞설 상대를 세운다. */
  private meet(kind: FoeKind): void {
    this.show.face(kind);
    this.battle.face({ kind, actor: this.show.foe });
  }

  private stand(): void {
    this.meet(this.stock.rival);
    this.clear();
    this.battle.fit(PLAIN, FIRST);
    this.battle.reset();
    this.show.reset();
    this.pending.length = 0;
    this.chase.cancel();
    this.show.dress(this.stock.worn);
    this.show.hero.place(0, -14, Math.PI);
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

  /** 황동 공방에 들어간다. */
  private enter(): void {
    this.wake();
    this.hud.close();
    this.hud.show(false);
    this.synth?.drive(0, 0);
    this.stand();
    this.phase = 'bay';
    this.view.aside(BAY_SHARE);
    this.spin = 0;
    Object.assign(this.stop, WHOLE);
    this.show.heroBody.group.updateMatrixWorld(true);
    this.stop.look.copy(this.gaze(null));
    this.bay.open({
      stock: () => this.stock,
      equip: (part) => {
        this.keep(equip(this.stock, part.slot, part.id));
        this.show.dress(this.stock.worn);
        this.show.mount(part.slot);
      },
      aim: (plan) => this.keep({ ...this.stock, ...plan }),
      wear: (worn) => this.show.dress(worn),
      look: (slot) => {
        this.aimed = slot;
        this.spin = 0;
      },
      spot: (slot) => {
        const p = this.show.spot(slot).project(this.view.camera);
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
    return slot ? this.show.spot(slot) : this.show.hero.position.clone().setY(9.6);
  }

  /** 황동 공방의 카메라. 자리를 바꾸면 여명을 돌아 미끄러져 간다. */
  private survey(dt: number, turn: number): void {
    const { stop, show } = this;
    const want = this.aimed ? STOPS[this.aimed] : WHOLE;
    this.spin -= turn * 2.4;
    const k = follow(5.5, dt);
    for (const key of ['away', 'up', 'fov'] as const) stop[key] += (want[key] - stop[key]) * k;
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
    this.synth?.drive(0, 0);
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
        this.synth?.drive(0, 0);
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
    const { stock, battle, show, chase, hud } = this;
    this.wake();
    void this.input.capture();
    this.bay.close();
    this.view.aside(0);
    this.hud.close();
    this.meet(stock.rival);
    const raid = stock.sortie === 'raid';
    hud.reset(stock.rival, stock.danger, raid, stock.worn.blade);
    hud.show(true);
    hud.fadeKeys(false);
    this.tally.start(stock, passed);
    battle.fit(tune(stock.worn), threat(stock.danger));
    this.clear();
    battle.reset();
    show.reset();
    show.dress(stock.worn);
    chase.cancel();
    this.pending.length = 0;
    if (raid) {
      this.mission = new Mission(battle, (e) => this.pending.push(e));
      this.mission.begin(passed);
      show.enter(battle.terrain);
      chase.terrain = battle.terrain;
      battle.terrain.roofs = this.view.town.roofs;
    } else {
      battle.engage();
      hud.announce(LORE.arena, `${ENEMY[stock.rival].name}, ${ENEMY[stock.rival].what}`);
    }
    chase.snap(0, show.hero.position);
    this.phase = 'play';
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
          if (!whole) this.hud.note('녹음 파일 일부를 읽지 못해 다른 소리로 대신합니다');
        });
      }
      this.audio?.resume().catch(() => this.hud.note('소리를 켜지 못했습니다'));
      this.synth.mute(false);
    } catch (error) {
      console.warn('소리를 켜지 못했다', error);
      this.hud.note('소리를 켜지 못해 소리 없이 진행합니다');
    }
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
    this.hud.pause([
      { label: '이어서 싸우기', run: resume },
      { label: '그만두기', run: () => this.finish(this.verdict ?? 'quit') },
      { label: '소리 고르기', run: () => this.choose(true) },
    ]);
  }

  /** 정해진 승패. 여명이 먼저 쓰러졌어도 적의 내구를 다 깎았으면 이긴 것이다. */
  private get verdict(): 'win' | 'lose' | null {
    const { hero, foe } = this.battle;
    return foe.hp <= 0 ? 'win' : hero.mode === 'down' ? 'lose' : null;
  }

  private finish(end: Result['end']): void {
    this.phase = 'result';
    this.battle.settle();
    this.backdrop = end === 'quit' ? 'frozen' : 'stand';
    this.hud.show(false);
    if (document.pointerLockElement) document.exitPointerLock();
    const { mission, show, stock, tally } = this;
    const { worn, rival } = stock;
    const run = tally.finish(stock, end, mission && mission.passed, show.hurtCount, show.best);
    const { got } = run;
    const gate = tally.gate(stock);
    const again: Act = gate > 0
      ? { label: '마지막 문에서 다시', key: 'R', run: () => this.start(gate) }
      : { label: got.opened ? `위험 ${got.opened} ${ENEMY[rival].name}에게 출격` : '다시 싸우기', key: 'R', run: () => this.start() };
    this.redo = again.run;
    // 더 좋은 것을 얻었으면 갈아 끼우러 가는 것이 먼저다. 다시 설 문이 있으면 그 문부터 권한다
    const rises = gate === 0 && got.gained.some((p) => !got.dropped.includes(p) && worth(p) > worth(worn[p.slot]));
    const acts = rises ? [this.toBay, again] : [again, this.toBay];
    this.hud.result({
      end, seconds: run.seconds, hurt: run.hurt, best: run.best, haul: got, worn, rival,
      raid: mission && { wrecks: run.wrecks, retries: run.retries, prized: run.prized, passed: mission.passed },
    }, [...acts, this.toRoom]);
  }

  /** 실제 시간 real초만큼 나아가고 한 장 그린다. */
  tick(real: number): void {
    if (this.phase === 'broken') return;
    // 불러오느라 막혀 있던 화면의 첫 장은 이미 지난 때를 알려 준다. 시간은 거꾸로 흐르지 않는다
    const dt = clamp(real, 0, MAX_FRAME);
    this.clock += dt;
    const { battle, show, chase, hud, input, view } = this;
    if (input.restart) {
      input.restart = false;
      if (this.phase === 'result') this.redo();
      else if (this.phase === 'bay') this.start(this.tally.gate(this.stock));
    }
    const [lookX, lookY] = input.takeLook();
    const typed = input.read(chase.steer, chase.yaw);
    const spar = this.phase === 'room' && this.backdrop === 'spar';
    if (this.phase === 'pause' || ((this.phase === 'room' || this.phase === 'result') && this.backdrop === 'frozen')) {
      view.render(0, this.clock);
      return;
    }
    const playing = this.phase === 'play';
    // 적이 무너져 터질 때까지는 마지막 장면을 보여 준다
    const free = (playing || spar) && battle.foe.mode !== 'fall';
    const pilot = spar ? this.sparrer : this.pilot;
    const intent = free ? (pilot ? pilot(battle, dt) : typed) : IDLE;
    const stepped = battle.play(dt, intent, (h) => {
      if (playing) this.mission?.step(h);
      show.afterStep(h, battle);
      return this.flush();
    });
    this.flush();
    if (playing) {
      if (battle.foe.mode !== 'drop' && this.ending < 0) this.tally.run.seconds += dt;
      hud.fadeKeys(this.tally.run.seconds > 12);
    }
    if (playing || spar) this.endCheck(dt);
    const heroAt = show.hero.position;
    if (this.phase === 'title' || (this.phase === 'room' && !spar)) {
      // 해를 등지고 선 모습. 눈과 홈의 빛, 젖은 바닥의 반사가 먼저 보인다.
      show.hero.yaw = Math.PI;
      const a = Math.PI + 0.42 + Math.sin(this.clock * 0.11) * 0.22;
      const r = 25;
      chase.play({ at: new Vector3(heroAt.x + Math.sin(a) * r, 2.6, heroAt.z + Math.cos(a) * r), look: new Vector3(heroAt.x + 6.5, 11, heroAt.z), fov: 45, in: 0, hold: 9, out: 1 });
    }
    if (this.phase === 'bay') {
      show.hero.yaw = Math.PI;
      this.survey(dt, lookX);
    }
    if ((intent.mx !== 0 || intent.mz !== 0) && battle.hero.mode !== 'attack') chase.yield();
    chase.crossing = battle.foePiercing;
    chase.lag = battle.flashing && battle.heroAttackTime < 0.9 ? 0.3 : battle.foePiercing ? 0.6 : battle.hero.mode === 'dash' ? 0.55 : 1;
    const { prey, aim } = battle;
    const held = prey && aim.held && prey.exposed ? prey.at.clone().setY(prey.level) : null;
    chase.update(dt, heroAt, show.hero.velocity, held, lookX, lookY, show.hero.pose.bo * Math.min(show.hero.velocity.length() / 52, 1.35));
    view.unveil(chase.sight, chase.veil, chase.shells, chase.perch);
    // 연출이 이번 프레임의 카메라로 자리를 잡게, 먼저 행렬을 맞춘다
    view.camera.updateMatrixWorld();
    show.frame(dt, stepped, battle);
    hud.update(dt, battle, view.camera, playing ? (this.mission?.goal ?? null) : null);
    this.bay.follow();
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
      if (this.phase === 'play') this.collect(e);
    }
    return this.battle.freeze > 0;
  }

  /** 떨어진 부품은 그 자리에서 정해지고 저장된다. 싸우다 창이 닫혀도 잃지 않는다. 마지막 것은 적이 터질 때 보여 준다. */
  private collect(e: BattleEvent): void {
    if (e.type === 'spoil') {
      const last = e.order === SPOILS.length - 1;
      const part = this.gain(SPOILS[e.order]!, e.clean);
      if (last) {
        const [stock, opened] = advance(this.stock);
        this.tally.run.got = { ...this.tally.run.got, opened };
        this.keep(stock);
        return;
      }
      this.show.drop(part.grade);
      this.hud.loot(part);
    } else if (e.type === 'explode') {
      const part = this.tally.run.got.gained.at(-1);
      if (!part) return;
      this.show.drop(part.grade);
      this.hud.loot(part);
    } else if (e.type === 'wreck') {
      if (e.own) this.tally.run.wrecks++;
      if (e.kind !== 'bastion' || this.tally.run.prized) return;
      // 관문을 지키던 것은 어느 자리든 하나를 내놓는다. 모아 베기로 뜯은 것만큼 좋은 것이 나온다
      this.tally.run.prized = true;
      const part = this.gain(SLOTS[Math.floor(Math.random() * SLOTS.length)]!, true);
      this.show.drop(part.grade);
      this.hud.loot(part);
    }
  }

  /** 뜯어낸 부품 하나를 정해 들여놓는다. */
  private gain(slot: Slot, clean: boolean): Part {
    const { danger, next } = this.stock;
    const part = roll(this.battle.kind, slot, danger, clean, next, Math.random);
    const [stock, over] = stow(this.stock, part);
    const { got } = this.tally.run;
    this.tally.run.got = { ...got, gained: [...got.gained, part], dropped: [...got.dropped, ...over] };
    this.keep(stock);
    return part;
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
      const side = new Vector3(e.dir.z, 0, -e.dir.x);
      const at = e.end.clone().addScaledVector(e.dir, 22).addScaledVector(side, 24).setY(e.end.y + 2.6);
      const left = e.at.clone();
      const look = (): Vector3 => e.end.clone().lerp(left, 0.28).setY(e.end.y + 9.5);
      this.chase.play({ at, look, fov: 46, in: 0, hold: 1.4, out: 0.6, drift: e.dir.clone().multiplyScalar(-1.4), yields: true });
    } else if (e.type === 'fall' && e.who === 'foe') {
      const d = foe.position.clone().sub(hero.position).setY(0).normalize();
      const side = new Vector3(d.z, 0, -d.x);
      // 멀리서 쓰러뜨렸거나 맞고 밀려나도, 터지는 적이 화면 밖으로 나가지 않게 따라간다
      const lead = Math.min(foe.position.distanceTo(hero.position) * 0.4, 6.5);
      const mid = () => foe.position.clone().addScaledVector(d, -lead);
      this.chase.play({ at: () => mid().addScaledVector(side, 27).addScaledVector(d, -9).setY(foe.position.y + 3), look: () => mid().setY(foe.position.y + 8.5), fov: 44, in: 0.35, hold: 3.6, out: 1.2, drift: d.clone().multiplyScalar(1.1), yields: true });
    }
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
    if (this.ending <= (verdict === 'win' ? 3.4 : 2.8)) return;
    // 쓰러지기 전에 쏜 것이 아직 날아가고 있으면 끝까지 본다. 그것이 적을 쓰러뜨리면 이긴 것이다
    if (verdict === 'lose' && this.battle.unsettled) return;
    if (this.phase === 'room') this.spar();
    else this.finish(verdict);
  }
}
