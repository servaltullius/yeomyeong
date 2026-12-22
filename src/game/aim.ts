// 무엇을 겨눌지 고른다. 맞서는 상대는 늘 붙잡고, 잡졸은 보는 쪽에 가까운 것을 저절로 고른다.
import { Vector3 } from 'three';
import { wrapAngle } from '../core/math';
import type { Prey } from './prey';
import type { Terrain } from './terrain';

/** 겨눌 수 있는 가장 먼 거리. */
const FAR = 230;
/** 보는 쪽에서 이만큼(라디안) 벗어나면 저절로 고르지 않는다. */
const CONE = 0.75;
/** 여명의 뒤에 있는 카메라의 자리와, 거기서 이만큼(라디안) 벗어나면 화면 밖이다. */
const SEAT = 34;
const OUT = 0.8;
/** 다시 고르는 사이. 화면마다 고르면 두 표적 사이에서 떤다. */
const LOOK = 0.12;
/** 새 표적이 이만큼 더 나아야 바꾼다. */
const BETTER = 0.16;
/** 가려진 표적을 기억하는 시간. */
const MEMORY = 1.4;
/** 손으로 넘긴 표적은 이만큼 저절로 바뀌지 않는다. */
const STICK = 2.5;

export class Aim {
  private now: Prey | null = null;
  private grip = false;
  private wait = 0;
  private hidden = 0;
  private stick = 0;
  /** 마지막으로 저절로 붙잡은 큰 상대. */
  private met: Prey | null = null;
  private readonly to = new Vector3();

  /** 지금 겨누는 것. 부서지거나 사라진 것은 겨누지 않는다. */
  get prey(): Prey | null {
    return this.now && !this.now.gone ? this.now : null;
  }

  /** 붙잡고 있나. 카메라와 몸이 표적을 따라간다. */
  get held(): boolean {
    return this.grip && this.prey !== null;
  }

  clear(): void {
    this.now = this.met = null;
    this.grip = false;
    this.wait = this.hidden = this.stick = 0;
  }

  take(prey: Prey, grip: boolean): void {
    this.now = prey;
    this.grip = grip;
    this.hidden = 0;
    if (prey.great) this.met = prey;
  }

  /** eye는 여명의 가슴, look은 보는 방향이다. */
  step(dt: number, list: readonly Prey[], eye: Vector3, look: number, terrain: Terrain): void {
    const great = list.find((p) => p.great && !p.gone);
    if (!this.prey) {
      this.now = null;
      this.grip = false;
      this.stick = 0;
      this.wait = 0;
    }
    // 큰 상대가 내려서면 저절로 붙잡는다. 내려오는 동안에는 겨누던 것을 계속 쏜다. 놓거나 넘긴 뒤에는 다시 붙잡지 않는다
    if (great?.exposed && this.met !== great) this.take(great, true);
    const { prey } = this;
    if (prey && !prey.great) {
      this.hidden = this.sees(prey, eye, terrain) ? 0 : this.hidden + dt;
      if (this.hidden > MEMORY) this.now = null;
    }
    this.stick -= dt;
    this.wait -= dt;
    // 붙잡지 않은 것은 화면 밖으로 나가면 놓는다. 등 뒤로 쏘지 않는다
    if (this.prey && !this.grip && this.stick <= 0 && !this.shown(this.prey, eye, look)) this.now = null;
    if (this.held || this.stick > 0 || this.wait > 0) return;
    this.wait = LOOK;
    const best = this.best(list, eye, look, terrain);
    if (!best || best === this.now) return;
    if (!this.prey || this.score(best, eye, look) < this.score(this.prey, eye, look) - BETTER) this.take(best, false);
  }

  /** 붙잡거나 놓는다. 겨누는 것이 없으면 아무 일도 없고 null이다. */
  toggle(): boolean | null {
    if (!this.prey) return null;
    this.grip = !this.grip;
    this.stick = 0;
    return this.grip;
  }

  /** 화면에서 옆에 있는 표적으로 넘긴다. */
  swap(side: 1 | -1, list: readonly Prey[], eye: Vector3, look: number, terrain: Terrain): boolean {
    const from = this.prey ? this.off(this.prey, eye, look) : 0;
    let next: Prey | null = null;
    let least = Infinity;
    for (const p of list) {
      if (p === this.now || p.gone || !p.exposed || !this.sees(p, eye, terrain)) continue;
      // 화면 오른쪽은 각도가 작아지는 쪽이다. 끝에 닿으면 반대쪽 끝에서 이어진다
      const step = wrapAngle(from - this.off(p, eye, look)) * side;
      const turn = step > 0 ? step : step + Math.PI * 2;
      if (turn >= least) continue;
      least = turn;
      next = p;
    }
    if (!next) return false;
    this.take(next, this.grip);
    this.stick = STICK;
    return true;
  }

  /** 앞에 보이는 것들. 지금 겨누는 것이 맨 앞이다. 유도탄을 나눠 보낼 때 쓴다. */
  ahead(list: readonly Prey[], eye: Vector3, look: number, terrain: Terrain, most: number): Prey[] {
    const { prey } = this;
    const rest = list.filter((p) => p !== prey && !p.gone && p.exposed && Math.abs(this.off(p, eye, look)) < CONE * 1.4 && this.score(p, eye, look) < Infinity && this.sees(p, eye, terrain));
    rest.sort((a, b) => this.score(a, eye, look) - this.score(b, eye, look));
    return [...(prey ? [prey] : []), ...rest].slice(0, most);
  }

  private best(list: readonly Prey[], eye: Vector3, look: number, terrain: Terrain): Prey | null {
    const seen = list.filter((p) => !p.gone && p.exposed && Math.abs(this.off(p, eye, look)) < CONE && this.score(p, eye, look) < Infinity);
    seen.sort((a, b) => this.score(a, eye, look) - this.score(b, eye, look));
    return seen.find((p) => this.sees(p, eye, terrain)) ?? null;
  }

  /** 보는 쪽에서 벗어난 각도. 왼쪽이 양수다. */
  private off(p: Prey, eye: Vector3, look: number): number {
    return wrapAngle(Math.atan2(p.at.x - eye.x, p.at.z - eye.z) - look);
  }

  /** 화면 안에 있고 겨눌 수 있는 거리인가. */
  private shown(p: Prey, eye: Vector3, look: number): boolean {
    const x = p.at.x - eye.x;
    const z = p.at.z - eye.z;
    const off = wrapAngle(Math.atan2(x + Math.sin(look) * SEAT, z + Math.cos(look) * SEAT) - look);
    return Math.abs(off) < OUT && Math.hypot(x, z) <= FAR;
  }

  /** 작을수록 먼저 겨눈다. 화면 가운데에 가깝고, 가까이 있는 것이 먼저다. */
  private score(p: Prey, eye: Vector3, look: number): number {
    const d = Math.hypot(p.at.x - eye.x, p.at.z - eye.z);
    return d > FAR ? Infinity : Math.abs(this.off(p, eye, look)) + d / 160;
  }

  private sees(p: Prey, eye: Vector3, terrain: Terrain): boolean {
    return terrain.clear(eye, p.core(this.to));
  }
}
