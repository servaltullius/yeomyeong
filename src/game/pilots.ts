// 사람 대신 싸우는 조종사. 소리 고르는 방의 싸움과 난이도 시험, 화면 확인에 쓴다.
import { Vector3 } from 'three';
import { clamp, DEG, follow, wrapAngle } from '../core/math';
import type { TearSlot } from '../parts/catalog';
import { HERO_RADIUS, IDLE, type Battle, type Intent } from './battle';
import type { Mission } from './mission';
import type { Prey } from './prey';
import { wayTo } from './seams';

/** 이번 화면의 조작을 정한다. dt는 지난 화면부터 흐른 시간(초), look은 지금 카메라가 보는 쪽이다. 화면 없이 돌릴 때는 look이 없다. */
export type Pilot = (b: Battle, dt: number, look?: number) => Intent;

/** 셈이 어긋나 한 화면 늦어지지 않게 하는 여유(초). */
const HAIR = 1e-6;
/** 무엇이든 닿기 이만큼 전에 피한다(초). */
const AHEAD = 0.07;
/** 총을 쏘며 지키는 거리. */
const KEEP = 32;

/**
 * 손이 실제로 누르는 모양으로 바꾼다. 단추 하나가 두 가지 일을 하기 때문이다.
 * 칼을 누르면 베기와 모으기가, Shift를 누르면 회피와 돌격이 함께 들어온다. input.ts와 같아야 한다.
 */
export function keyed(pilot: Pilot): Pilot {
  let blade = false;
  let shift = false;
  return (b, dt, look) => {
    const want = pilot(b, dt, look);
    const charge = want.charge || want.slash;
    const assault = want.assault || want.dash;
    const out = { ...want, charge, assault, slash: want.slash || (charge && !blade), dash: want.dash || (assault && !shift) };
    blade = charge;
    shift = assault;
    return out;
  };
}

function toward(b: Battle): { x: number; z: number; d: number } {
  const a = b.heroActor.position;
  const f = b.foeActor.position;
  const d = Math.max(b.distance, 0.01);
  return { x: (f.x - a.x) / d, z: (f.z - a.z) / d, d };
}

/** 0.1초마다 한 번씩 누르는 손. */
function tapper(): (dt: number) => boolean {
  let left = 0.1;
  return (dt) => {
    left -= dt;
    if (left > HAIR) return false;
    left = Math.max(left + 0.1, 0);
    return true;
  };
}

/** 가끔 도는 쪽을 바꾸며 상대의 둘레를 돈다. */
function circler(random: () => number): (b: Battle, dt: number, keep?: number) => { mx: number; mz: number } {
  let side = 1;
  let left = 0;
  return (b, dt, keep = KEEP) => {
    left -= dt;
    if (left <= 0) {
      left = 0.8 + random() * 1.4;
      side = random() < 0.5 ? -1 : 1;
    }
    const t = toward(b);
    const ahead = clamp((t.d - keep) / 10, -1, 1);
    const across = side * Math.max(0.45, 1 - Math.abs(ahead));
    return { mx: t.x * ahead + t.z * across, mz: t.z * ahead - t.x * across };
  };
}

/** 베기만 누른다. chases가 아니면 제자리에 서서 누른다. */
export function masher(chases = true): Pilot {
  const tap = tapper();
  return keyed((b, dt) => {
    const slash = tap(dt);
    if (!chases) return { ...IDLE, slash };
    const t = toward(b);
    if (b.foe.mode === 'drop' || !b.foeAlive) return IDLE;
    return { ...IDLE, mx: t.x, mz: t.z, slash };
  });
}

/** 에너지가 닿는 한 떠서 쏘기만 한다. 피하지는 않는다. */
export function floater(random: () => number): Pilot {
  const circle = circler(random);
  return keyed((b, dt) => {
    if (b.foe.mode === 'drop' || !b.foeAlive) return IDLE;
    const high = b.heroActor.position.y;
    return { ...IDLE, ...circle(b, dt, 40), rise: high < 26 && b.energy.left > 4, fire: true, pod: b.readiness('pod') === 1 };
  });
}

/** 무엇을 쓸 줄 아는가. */
export interface Skills {
  guns: boolean;
  blade: boolean;
}

/**
 * 쏘며 둘레를 돌다가, 날아오는 것과 휘두르는 것을 보고 피하고, 틈과 무너진 때에 벤다.
 * 사람처럼 늦거나 빗나가도록 피하는 때에 흔들림을 준다. wobble은 흔들리는 폭(초).
 */
export function reader(random: () => number, wobble: number, { guns, blade }: Skills = { guns: true, blade: true }): Pilot {
  const tap = tapper();
  const circle = circler(random);
  let was = '';
  let nth = -1;
  let late = 0;
  /** 이번 타격을 피하려고 누르고 있을 시간(초). */
  let press = 0;
  /** 모아 베기를 앞으로 얼마나 더 누르고 있을지(초). */
  let coil = 0;
  /** 날아오는 것을 한 번 피하고 다음을 볼 때까지. */
  let rest = 0;
  return keyed((b, dt) => {
    const slash = tap(dt) && blade;
    const t = toward(b);
    if (b.foe.mode === 'drop' || !b.foeAlive) return IDLE;
    rest -= dt;
    if (b.foe.mode !== was) {
      was = b.foe.mode;
      nth = -1;
    }
    const blow = b.incoming;
    if (blow && blow.nth !== nth) {
      nth = blow.nth;
      late = (random() - 0.5) * 2 * wobble;
      press = Math.max(0.05, dt);
    }
    const mend = b.hero.kits > 0 && b.hero.hp < b.hero.max * 0.45;
    const shots: Partial<Intent> = guns ? { fire: true, pod: b.readiness('pod') === 1 } : {};
    // 때리는 순간의 조금 앞에서 옆으로 피한다
    if (blow && press > HAIR && blow.left + late <= AHEAD) {
      press -= dt;
      return { ...IDLE, dash: true, mx: t.z, mz: -t.x };
    }
    // 땅을 훑는 파동은 뛰어넘는다
    const a = b.heroActor.position;
    const wave = b.rounds.rings.some((r) => {
      const eta = (Math.hypot(a.x - r.at.x, a.z - r.at.z) - r.r) / r.speed;
      return !r.passed && eta > -0.06 && eta < 0.42;
    });
    if (wave && a.y < 9) return { ...IDLE, ...circle(b, dt), ...shots, rise: true, mend };
    if (b.alarm + late < AHEAD + 0.09 && rest <= 0) {
      rest = 0.3;
      late = (random() - 0.5) * 2 * wobble;
      return { ...IDLE, ...circle(b, dt), ...shots, dash: true };
    }
    if (b.counterLeft > 0 && blade && coil <= HAIR && b.hero.mode === 'free') coil = 8 / 60;
    if (coil > HAIR) {
      coil -= dt;
      return { ...IDLE, charge: coil > HAIR };
    }
    const open = b.foe.mode === 'stagger' || b.foeOpen;
    if (blade && open && b.readiness('blade') === 1) return { ...IDLE, mx: t.x, mz: t.z, slash, mend };
    // 상대가 때리려 하면 욕심내지 않고 물러나며 쏜다
    if (blow) return { ...IDLE, ...circle(b, dt), ...shots, mend };
    if (!guns) return { ...IDLE, mx: t.x, mz: t.z, slash: slash && b.readiness('blade') === 1, mend };
    const cannon = b.readiness('cannon') === 1 && t.d > 18 && b.alarm > 0.8;
    return { ...IDLE, ...circle(b, dt), ...shots, cannon, slash: slash && t.d < 26 && b.readiness('blade') === 1, mend };
  });
}

/** 무너진 상대를 어떻게 뜯나. */
export interface Quarry {
  /** 노리는 자리. 앞의 것부터 뜯는다. 비면 가까운 것을 가른다. */
  aim: readonly TearSlot[];
  /** 모아치기로 온전히, 잇달아 쳐서 빨리, 또는 뜯지 않고 쏘기만. */
  how: 'clean' | 'break' | 'none';
  /** 떨어진 것을 싸우는 도중에 박나. */
  graft: boolean;
  /** 무너진 것을 보고 움직이기까지(초). */
  react: number;
}

/** reader처럼 싸우다가, 상대가 무너지면 노린 쪽으로 돌아가 뜯고 떨어진 것을 박는다. */
export function hunter(random: () => number, wobble: number, { aim, how, graft, react }: Quarry): Pilot {
  const fight = reader(random, wobble);
  const tap = tapper();
  let seen = 0;
  let then = 0;
  let done = false;
  return keyed((b, dt) => {
    const slash = tap(dt);
    const base = fight(b, dt);
    if (b.foe.mode === 'drop') return base;
    const a = b.heroActor.position;
    const calm = !b.foeAlive || (b.incoming?.left ?? 9) > 0.5;
    const drop = graft && calm && b.foe.mode !== 'stagger' ? b.drops.list.find((d) => d.age >= d.flight && d.at.distanceTo(a) < 45) : undefined;
    // 간파한 뒤의 느려진 시간은 그만큼만 센다. 상대가 굳어 있는 시간도 함께 느리게 간다
    seen += b.time - then;
    then = b.time;
    if (b.foe.mode !== 'stagger') {
      seen = 0;
      done = false;
      if (!drop || b.alarm < 0.35) return base;
      const near = drop.at.distanceTo(a) < 7;
      const d = Math.max(Math.hypot(drop.at.x - a.x, drop.at.z - a.z), 0.01);
      return { ...IDLE, mx: near ? 0 : (drop.at.x - a.x) / d, mz: near ? 0 : (drop.at.z - a.z) / d, graft: near, fire: true, pod: b.readiness('pod') === 1, mend: base.mend };
    }
    if (how === 'none') return { ...base, slash: false, charge: false, fire: true, pod: b.readiness('pod') === 1, cannon: b.readiness('cannon') === 1 };
    if (seen < react) return { ...base, slash: false, charge: false };
    const want = aim.find((s) => !b.lost.has(s));
    const { slot, held: gripped } = b.seam;
    done ||= slot === null;
    const there = !want || slot === want || gripped || done || seen > react + 0.75;
    if (!there) {
      // 노린 쪽으로 둘레를 돌아간다
      const turn = wrapAngle((wayTo(want) - b.azimuth) * DEG);
      const t = toward(b);
      const side = turn > 0 ? -1 : 1;
      const ahead = clamp((t.d - 15) / 10, -0.4, 0.7);
      return { ...IDLE, mx: t.x * ahead + t.z * side, mz: t.z * ahead - t.x * side, dash: slash && Math.abs(turn) > 0.9 };
    }
    const t = toward(b);
    if (how === 'clean' && !done) {
      // 휘두르던 칼이 끝나기를 기다리며 누르고 있다가, 다 모이면 놓는다
      return { ...IDLE, mx: t.x, mz: t.z, charge: !b.hero.ready && !b.flashing };
    }
    return { ...IDLE, mx: t.x, mz: t.z, slash };
  });
}

/** 잡졸을 상대로 지키는 거리. */
const RAID = 38;
/**
 * 고개를 돌리는 손. 초당 most(rad)까지 돌고, 볼 곳에 가까워지면 near만큼 잦아든다. quick은 손이 빨라지고 느려지는 빠르기다.
 * 표적은 화면 한가운데에서 aside(rad)만큼 비켜 둔다. 가운데에 두면 여명의 등에 가린다.
 */
const GAZE = { most: 2.2, near: 4, quick: 9, aside: 0.42 };
/** 새 표적을 고를 때, 보던 쪽에서 1rad 벗어난 것을 이만큼(m) 더 먼 것으로 친다. 가까운 것만 좇으면 화면이 앞뒤로 휙휙 돈다. */
const SIDEWAYS = 60;

/** 사람이 마우스를 돌리듯 want 쪽으로 고개를 돌린다. from은 지금 보는 쪽이고, 없으면 지난번에 보던 쪽이다. */
function gazer(): (want: number, dt: number, from?: number) => number {
  let at: number | null = null;
  let speed = 0;
  return (want, dt, from) => {
    at = from ?? at ?? want;
    speed += (clamp(wrapAngle(want - at) * GAZE.near, -GAZE.most, GAZE.most) - speed) * follow(GAZE.quick, dt);
    at = wrapAngle(at + speed * dt);
    return at;
  };
}

/**
 * 임무를 처음부터 끝까지 한다. 보는 쪽에 가까운 것부터 붙잡아 부수며 목표로 나아가고, 상대가 내려오면 reader에게 넘긴다.
 * 길이 막히면 떠서 넘는다. 붙잡지 않은 동안에는 볼 곳으로 고개를 돌린다.
 */
export function raider(mission: () => Mission, random: () => number, wobble: number): Pilot {
  const duel = reader(random, wobble);
  const tap = tapper();
  const gaze = gazer();
  let side = 1;
  let turn = 0;
  let rest = 0;
  /** 마지막으로 보던 쪽. */
  let facing = 0;
  let late = 0;
  let climb = 0;
  /** 에너지가 비어 땅에서 채우는 중인가. */
  let spent = false;
  /** 겨눈 것을 보지 못하고 헤맨 시간. */
  let stuck = 0;
  const run = keyed((b, dt, from) => {
    const slash = tap(dt);
    const a = b.heroActor.position;
    const eye = b.heroActor.trunk(new Vector3());
    const goal = mission().goal;
    const { prey } = b;
    const { held } = b.aim;
    const target = held && prey?.exposed ? prey : nearest(b, a, from ?? facing);
    const to = target ? target.at.clone() : (goal.to ?? new Vector3(a.x, 0, a.z + 40));
    const d = Math.max(Math.hypot(to.x - a.x, to.z - a.z), 0.01);
    const look = gaze(Math.atan2(to.x - a.x, to.z - a.z) + (target ? GAZE.aside : 0), dt, from);
    facing = look;
    const sees = target !== null && b.terrain.clear(eye, target.core(new Vector3()));
    // 화면에 들어와 겨눠진 것을 붙잡는다. 그때부터 카메라가 따라간다
    const hold = !held && prey !== null && prey.exposed && b.terrain.clear(eye, prey.core(new Vector3()));
    const aimed = sees && prey !== null;
    rest -= dt;
    turn -= dt;
    climb -= dt;
    if (turn <= 0) {
      turn = 0.9 + random() * 1.4;
      side = random() < 0.5 ? -1 : 1;
    }
    if (b.energy.left < 6) spent = true;
    else if (b.energy.left > Math.min(85, b.energy.full * 0.85)) spent = false;
    stuck = target && !sees && !spent ? stuck + dt : 0;
    if (stuck > 1.6) {
      climb = 1;
      stuck = 0.8;
    }
    const way = b.terrain.detour(a, to, HERO_RADIUS, new Vector3()).sub(a).setY(0);
    if (way.lengthSq() > 0.01) way.normalize();
    const ahead = !target ? 1 : sees ? clamp((d - RAID) / 10, -1, 1) : 1;
    const across = target && sees ? side * Math.max(0.5, 1 - Math.abs(ahead)) : 0;
    const move = { mx: way.x * ahead + way.z * across, mz: way.z * ahead - way.x * across };
    const base: Intent = { ...IDLE, ...move, look, hold, mend: b.hero.kits > 0 && b.hero.hp < b.hero.max * 0.45 };
    const wave = b.rounds.rings.some((r) => {
      const eta = (Math.hypot(a.x - r.at.x, a.z - r.at.z) - r.r) / r.speed;
      return !r.passed && eta > -0.06 && eta < 0.42;
    });
    const above = target ? target.level - a.y : 0;
    const rise = wave || (!spent && (climb > 0 || (above > 4 && d < 60)));
    if (b.alarm + late < AHEAD + 0.09 && rest <= 0) {
      rest = 0.4;
      late = (random() - 0.5) * 2 * wobble;
      return { ...base, rise, fire: aimed, dash: true, mx: way.z * side, mz: -way.x * side };
    }
    if (!target) return { ...base, assault: b.energy.left > 30 && d > 60 };
    const reach = b.away < 38 && b.readiness('blade') === 1 && Math.abs(above) < 16;
    return { ...base, rise, fire: aimed, pod: aimed && b.readiness('pod') === 1, cannon: aimed && target.girth > 2.5 && b.readiness('cannon') === 1, slash: slash && aimed && reach && b.energy.left > 30 };
  });
  return (b, dt, look) => (mission().state.how === 'duel' ? duel(b, dt) : run(b, dt, look));
}

/** 가장 가까운 잡졸. 높이가 다르거나 보는 쪽(look)에서 벗어나 있으면 더 먼 것으로 친다. */
function nearest(b: Battle, from: Vector3, look: number): Prey | null {
  let found: Prey | null = null;
  let least = Infinity;
  for (const t of b.troops.list) {
    if (!t.exposed) continue;
    const off = Math.abs(wrapAngle(Math.atan2(t.at.x - from.x, t.at.z - from.z) - look));
    const d = Math.hypot(t.at.x - from.x, t.at.z - from.z) + Math.abs(t.at.y - from.y) * 0.5 + off * SIDEWAYS;
    if (d >= least) continue;
    least = d;
    found = t;
  }
  return found;
}
