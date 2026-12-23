// 임무의 차례. 어느 구역에서 무엇을 부숴야 하는지, 언제 문이 열리고 상대가 내려오는지 정한다.
import { Vector3 } from 'three';
import type { Battle } from './battle';
import type { BattleEvent } from './events';
import { ARRIVE, AXIS, DOORS, FIELD, OPENING, PAST, STAGES, STARTS, type Stage, type When } from './field';
import { Terrain } from './terrain';
import type { Troop, TroopKind } from './troops';

/** fight는 구역에서 싸우는 중, go는 다음 구역으로 가는 중, duel은 상대와 맞붙는 중이다. */
export type MissionState = { readonly how: 'fight' | 'go'; readonly nth: number } | { readonly how: 'duel' };

/** 지금 할 일. */
export interface Goal {
  text: string;
  /** 부순 수와 부술 수. 세지 않는 일이면 null이다. */
  count: readonly [number, number] | null;
  /** 가야 할 곳. 갈 곳이 없으면 null이다. */
  to: Vector3 | null;
  /** 부숴야 하는 종류. 가리지 않으면 null이다. */
  target: TroopKind | null;
}

/** 신호가 끊긴 기계가 하나씩 부서지는 사이. */
const FALTER = 0.22;
/** 다음 부대가 나타나기까지. */
const PAUSE = 0.7;

export class Mission {
  state: MissionState = { how: 'fight', nth: 0 };
  /** 넘은 문의 수. 쓰러지면 마지막으로 넘은 문에서 다시 시작한다. */
  passed = 0;
  private waves = 0;
  private pause = 0;
  /** 이번 구역에서 부숴야 하는 것의 수와, 지금까지 나온 수. */
  private due = 0;
  private falter: Troop[] = [];
  private falterIn = 0;
  /** 문짝이 비켜서는 데 남은 시간. */
  private opening = 0;

  constructor(private readonly battle: Battle, private readonly emit: (e: BattleEvent) => void) {}

  /** 여명을 세우고 시작한다. passed는 이미 넘은 문의 수다. */
  begin(passed = 0): void {
    const { battle } = this;
    const terrain = new Terrain(FIELD);
    const at = STARTS[passed]!;
    battle.enter(terrain);
    battle.reset(at.x, at.z, 0);
    this.passed = passed;
    this.falter = [];
    this.opening = 0;
    terrain.unlock(passed);
    if (passed === 0) this.open(0);
    else this.state = { how: 'go', nth: passed - 1 };
  }

  step(dt: number): void {
    const { battle, state } = this;
    const { z } = battle.heroActor.position;
    this.fade(dt);
    if (this.opening > 0 && (this.opening -= dt) <= 0) battle.terrain.unlock((state as { nth: number }).nth + 1);
    if (battle.hero.mode === 'down') return;
    if (state.how === 'fight') this.fight(STAGES[state.nth]!, dt);
    else if (state.how === 'go') {
      if (this.passed <= state.nth && z > DOORS[state.nth]!.z + PAST) {
        this.passed = state.nth + 1;
        // 살아서 넘은 사람이 쓰러졌다 여기서 다시 선 사람보다 불리하지 않게 다 채워 준다
        battle.supply();
        // 문 뒤에 두고 온 것은 이미 창고에 있다
        battle.drops.clear();
        this.emit({ type: 'checkpoint', nth: this.passed });
      }
      const next = STAGES[state.nth + 1];
      if (next) {
        if (z > next.enter) this.open(state.nth + 1);
        return;
      }
      if (z <= ARRIVE) return;
      this.state = { how: 'duel' };
      battle.engage();
      this.emit({ type: 'goal', nth: STAGES.length });
    }
  }

  get goal(): Goal {
    const { state, battle } = this;
    if (state.how === 'duel') return { text: '', count: null, to: null, target: null };
    const stage = STAGES[state.nth]!;
    if (state.how === 'fight') return { text: stage.order, count: stage.target === 'bastion' ? null : [this.due - this.left(stage) - this.coming(stage), this.due], to: null, target: stage.target ?? null };
    const door = DOORS[state.nth]!;
    const past = battle.heroActor.position.z > door.z;
    return { text: stage.next, count: null, to: past ? new Vector3(0, 10, ARRIVE + 30) : new Vector3(door.x, 12, door.z), target: null };
  }

  private open(nth: number): void {
    const stage = STAGES[nth]!;
    this.state = { how: 'fight', nth };
    this.waves = 0;
    this.pause = nth === 0 ? 1.6 : 0;
    this.due = stage.waves.reduce((n, w) => n + w.units.filter((u) => !stage.target || u.kind === stage.target).length, 0);
    this.emit({ type: 'goal', nth });
  }

  /** 아직 부수지 못한 목표의 수. */
  private left(stage: Stage): number {
    return this.battle.troops.left(stage.target);
  }

  /** 앞으로 나올 목표의 수. */
  private coming(stage: Stage): number {
    return stage.waves.slice(this.waves).reduce((n, w) => n + w.units.filter((u) => !stage.target || u.kind === stage.target).length, 0);
  }

  private fight(stage: Stage, dt: number): void {
    const { battle } = this;
    this.pause -= dt;
    const wave = stage.waves[this.waves];
    if (wave && this.due > 0 && this.meets(stage, wave.when)) {
      if (this.pause > 0) return;
      this.waves++;
      this.pause = PAUSE;
      for (const { kind, u, z, y } of wave.units) battle.troops.deploy(kind, AXIS + u, z, Math.PI, y);
      return;
    }
    if (this.waves === 0 || this.left(stage) + this.coming(stage) > 0) return;
    this.clear();
  }

  private meets(stage: Stage, when: When): boolean {
    if (this.waves === 0) return true;
    if ('left' in when) return this.left(stage) <= when.left;
    if ('calm' in when) return this.battle.troops.left() <= when.calm;
    const target = this.battle.troops.list.find((t) => t.kind === stage.target);
    return target !== undefined && target.hp / target.max < when.below;
  }

  /** 구역을 뚫었다. 문이 열리기 시작하고, 남은 기계는 신호가 끊겨 멈췄다가 하나씩 부서진다. */
  private clear(): void {
    const { nth } = this.state as { nth: number };
    this.opening = OPENING;
    this.battle.troops.silence();
    this.falter = [...this.battle.troops.list];
    this.falterIn = FALTER * 2;
    this.state = { how: 'go', nth };
    this.emit({ type: 'gate', nth });
  }

  private fade(dt: number): void {
    if (this.falter.length === 0) return;
    this.falterIn -= dt;
    if (this.falterIn > 0) return;
    this.falterIn = FALTER;
    this.battle.troops.crumble(this.falter.shift()!);
  }
}
