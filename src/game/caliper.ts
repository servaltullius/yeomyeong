// 재는 집게. 네 턱이 상대의 몸과 치켜든 무기 바깥에 물린다. 겨누는 동안 몸 위에는 바늘만 남는다.
// 여기서는 턱이 설 자리만 셈한다. 모양과 눈금은 ring.ts가 긋는다.
import { clamp, follow, lerp } from '../core/math';
import { JAW, type Mid } from '../ui/fittings';
import type { Spot } from '../ui/scope';
import type { Box } from './dials';

export type Side = 'top' | 'right' | 'low' | 'left';

/** 한 턱. (x, y)는 턱을 이루는 호의 가운데이고 mid는 턱이 선 쪽(도)이다. */
export interface Jaw {
  readonly side: Side;
  readonly mid: Mid;
  readonly x: number;
  readonly y: number;
  /** 물릴 자리가 모자라 몸 위로 밀려든 정도(0~1). */
  readonly jam: number;
}

/** 턱이 선 쪽. 각도는 오른쪽이 0이고 시계 방향으로 돈다. */
const SIDES: readonly (readonly [Side, mid: Mid, x: number, y: number])[] = [['top', -90, 0, -1], ['right', 0, 1, 0], ['low', 90, 0, 1], ['left', 180, -1, 0]];
/** 다물었을 때 가운데에서 턱의 안쪽 날까지. 이보다 작은 것을 물면 네 턱이 온전한 고리가 된다. */
export const BITE = JAW.bite;
/** 몸의 윤곽에서 띄우는 틈. 턱은 둥글어서 양 끝이 가운데보다 이만큼 안으로 들어온다. */
const GAP = BITE * (1 - Math.SQRT1_2);
/** 겨눈 것을 따라가는 빠르기와, 턱이 벌어지고 다무는 빠르기. 무기를 치켜들면 곧바로 벌어지고 천천히 다문다. 몸에서 slack보다 멀리 벌어졌으면 그만큼 서둘러 다문다. snap은 승부수를 재려고 원으로 맞물리는 빠르기, lean은 그 원이 몸짓을 따라 기우는 빠르기다. */
const PACE = { chase: 30, open: 20, shut: 3, slack: 120, snap: 18, lean: 6 };
/**
 * 승부수를 재는 원. 안쪽 날이 이루는 원의 가장 작은 반지름과 가장 큰 반지름이다.
 * 크기와 모양이 늘 비슷해야 보자마자 같은 신호로 읽는다. 바로 앞에 붙은 상대의 몸은 원 밖으로 나간다.
 */
export const DISC = { least: 140, most: 170 };
/** 이만큼 밀려들면 다 밀려든 것으로 친다. */
const JAMMED = 70;

/** 남은 틈 gap을 dt 뒤에 얼마나 남길까. 틈이 클수록 빨리 줄고, 작으면 shut의 빠르기로 천천히 준다. 장을 어떻게 나누어 셈해도 같은 값이 나온다. */
function ease(gap: number, dt: number): number {
  const left = Math.exp(-PACE.shut * dt);
  return (gap * left) / (1 + (gap / PACE.slack) * (1 - left));
}

/** 마주 보는 두 턱을 자리 안에 들인다. 겨눈 것이 구석에 있어도 고리보다 좁게 물지는 않는다. */
function within(from: number, to: number, least: number, most: number): readonly [number, number] {
  const [a, b] = [Math.max(from, least), Math.min(to, most)];
  if (b - a >= BITE * 2) return [a, b];
  return b < to ? [b - BITE * 2, b] : [a, a + BITE * 2];
}

/** 선분이 네모 안에 드는 토막. 처음을 0, 끝을 1로 친 두 자리이고, 닿지 않으면 둘 다 0이다. */
export function chord([ax, ay]: Spot, [bx, by]: Spot, [left, top, right, low]: Box): readonly [from: number, to: number] {
  let [from, to] = [0, 1];
  for (const [at, step, near, far] of [[ax, bx - ax, left, right], [ay, by - ay, top, low]] as const) {
    if (step === 0) {
      if (at < near || at > far) return [0, 0];
      continue;
    }
    const [p, q] = [(near - at) / step, (far - at) / step];
    [from, to] = [Math.max(from, Math.min(p, q)), Math.min(to, Math.max(p, q))];
  }
  return from < to ? [from, to] : [0, 0];
}

export class Caliper {
  /** 겨눈 자리. */
  private x = 0;
  private y = 0;
  /** 겨눈 자리에서 네 턱의 안쪽 날까지. */
  private readonly reach: Record<Side, number> = { top: BITE, right: BITE, low: BITE, left: BITE };
  private room: Box = [-Infinity, -Infinity, Infinity, Infinity];
  /** 승부수를 잴 원. 겨눈 자리에서 몸의 한가운데까지, 재는 동안 가장 컸던 몸을 품는 반지름, 지금 몸을 품는 반지름, 원이 설 수 있는 네모다. */
  private readonly disc = { x: 0, y: 0, r: BITE, now: BITE, hall: this.room };
  /** 네 턱이 원으로 맞물린 정도(0~1). */
  round = 0;

  reset(): void {
    this.x = this.y = this.round = this.disc.x = this.disc.y = 0;
    this.disc.r = this.disc.now = BITE;
    for (const [side] of SIDES) this.reach[side] = BITE;
  }

  /**
   * 한 걸음 옮긴다. at은 겨누는 자리, body는 몸과 무기가 화면에 놓인 네모, room은 턱의 안쪽 날이 설 수 있는 네모다.
   * 승부수를 재는 동안에는 원이 설 수 있는 hall을 받아 네 턱이 원으로 맞물린다. 그 원은 커지기만 한다. 피할 때를 재는 동안 자가 줄면 붉은 원이 다른 때에 닿는 것처럼 보인다.
   */
  step(dt: number, [x, y]: Spot, body: Box, room: Box, hall: Box | null): void {
    this.x += (x - this.x) * follow(PACE.chase, dt);
    this.y += (y - this.y) * follow(PACE.chase, dt);
    this.room = room;
    const { disc } = this;
    if (hall) disc.hall = hall;
    this.round += (Number(hall !== null) - this.round) * follow(hall ? PACE.snap : PACE.shut, dt);
    // 겨눈 자리는 곧바로 따라가고 몸짓은 천천히 따라가, 무기를 휘둘러도 원이 떨지 않는다
    const lean = follow(hall ? PACE.lean : PACE.snap, dt);
    disc.x += ((body[0] + body[2]) / 2 - x - disc.x) * lean;
    disc.y += ((body[1] + body[3]) / 2 - y - disc.y) * lean;
    const big = Math.max(body[2] - body[0], body[3] - body[1]) / 2 + GAP;
    disc.r += (big - disc.r) * follow(big > disc.r ? PACE.open : hall ? 0 : PACE.snap, dt);
    disc.now += (big - disc.now) * follow(big > disc.now ? PACE.open : PACE.lean, dt);
    // 겨눈 자리에서 재야 상대가 화면을 가로질러도 턱이 끌리지 않는다
    const want: Record<Side, number> = { top: y - body[1], right: body[2] - x, low: body[3] - y, left: x - body[0] };
    for (const [side] of SIDES) {
      const now = this.reach[side];
      const to = Math.max(want[side] + GAP, BITE);
      this.reach[side] = to > now ? now + (to - now) * follow(PACE.open, dt) : to + ease(now - to, dt);
    }
  }

  /** 네 턱의 안쪽 날이 이루는 네모. */
  get frame(): Box {
    const { x, y, reach, room, round, disc } = this;
    const [left, right] = within(x - reach.left, x + reach.right, room[0], room[2]);
    const [top, low] = within(y - reach.top, y + reach.low, room[1], room[3]);
    const r = clamp(disc.r, DISC.least, DISC.most);
    const [cx, cy] = [clamp(x + disc.x, disc.hall[0] + r, disc.hall[2] - r), clamp(y + disc.y, disc.hall[1] + r, disc.hall[3] - r)];
    return [lerp(left, cx - r, round), lerp(top, cy - r, round), lerp(right, cx + r, round), lerp(low, cy + r, round)];
  }

  /** 네 턱이 선 자리. 자리가 남는 데까지 spread만큼 더 벌어지고, 원으로 맞물린 동안에는 벌어지지 않는다. */
  jaws(spread: number): Jaw[] {
    const { x, y, reach, room, round, disc } = this;
    const [left, top, right, low] = this.frame;
    const [mx, my] = [(left + right) / 2, (top + low) / 2];
    const [cx, cy] = [x + disc.x, y + disc.y];
    // 안쪽 날이 선 자리, 막는 것이 없으면 섰을 자리, 더 벌어질 수 있는 끝
    const edge: Record<Side, readonly [at: number, free: number, most: number]> = {
      top: [top, lerp(y - reach.top, cy - disc.now, round), Math.min(room[1], top)],
      right: [right, lerp(x + reach.right, cx + disc.now, round), Math.max(room[2], right)],
      low: [low, lerp(y + reach.low, cy + disc.now, round), Math.max(room[3], low)],
      left: [left, lerp(x - reach.left, cx - disc.now, round), Math.min(room[0], left)],
    };
    return SIDES.map(([side, mid, ux, uy]) => {
      const [at, free, most] = edge[side];
      const out = Math.min(spread, Math.abs(most - at)) * (1 - round) - BITE;
      return { side, mid, x: ux ? at + ux * out : mx, y: uy ? at + uy * out : my, jam: clamp(((free - at) * (ux || uy) - GAP) / JAMMED, 0, 1) };
    });
  }
}
