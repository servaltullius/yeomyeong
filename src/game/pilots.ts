// 사람 대신 싸우는 조종사. 소리 고르는 방의 싸움과 난이도 시험, 화면 확인에 쓴다.
import { clamp } from '../core/math';
import { IDLE, type Battle, type Intent } from './battle';

/** 이번 화면의 조작을 정한다. dt는 지난 화면부터 흐른 시간(초). */
export type Pilot = (b: Battle, dt: number) => Intent;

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
  return (b, dt) => {
    const want = pilot(b, dt);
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
