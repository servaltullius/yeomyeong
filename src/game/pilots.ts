// 사람 대신 싸우는 조종사. 소리 고르는 방의 싸움과 난이도 시험, 화면 확인에 쓴다.
import type { Battle, Intent } from './battle';

/** 이번 화면의 조작을 정한다. dt는 지난 화면부터 흐른 시간(초). */
export type Pilot = (b: Battle, dt: number) => Intent;

/** 셈이 어긋나 한 화면 늦어지지 않게 하는 여유(초). */
const HAIR = 1e-6;

const IDLE: Intent = { mx: 0, mz: 0, dash: false, boost: false, slash: false, charge: false };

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

/** 베기만 누른다. chases가 아니면 제자리에 서서 누른다. */
export function masher(chases = true): Pilot {
  const tap = tapper();
  return (b, dt) => {
    const slash = tap(dt);
    if (!chases) return { ...IDLE, slash };
    const t = toward(b);
    if (b.foe.mode === 'drop' || !b.foeAlive) return IDLE;
    return { ...IDLE, mx: t.x, mz: t.z, boost: t.d > 20, slash: t.d < 20 && slash };
  };
}

/**
 * 예고를 보고 피하고, 틈에 벤다. 사람처럼 늦거나 빗나가도록 피하는 때에 흔들림을 준다.
 * wobble은 흔들리는 폭(초).
 */
export function reader(random: () => number, wobble: number): Pilot {
  const tap = tapper();
  let seen = 0;
  let was = '';
  let late = 0;
  /** 모아 베기를 앞으로 얼마나 더 누르고 있을지(초). */
  let coil = 0;
  return (b, dt) => {
    const slash = tap(dt);
    const t = toward(b);
    if (b.foe.mode === 'drop' || !b.foeAlive) return IDLE;
    if (b.foe.mode !== was) {
      if (b.foe.mode === 'attack') late = (random() - 0.5) * 2 * wobble;
      if (b.foe.mode === 'stagger') coil = 58 / 60;
      was = b.foe.mode;
      seen = 0;
    }
    seen += dt;
    if (b.foe.mode === 'attack') {
      // 때리는 순간의 조금 앞에서 옆으로 피한다
      const when = b.foe.move === 'slam' ? 1.0 : b.foe.move === 'sweep' ? 0.8 : 0.74 + Math.max(t.d - 12, 0) / 60;
      if (seen >= when + late && seen < when + late + Math.max(0.05, dt)) return { ...IDLE, dash: true, mx: t.z, mz: -t.x };
      if (b.counterLeft === 0 && seen < when + 0.4) return IDLE;
    }
    if (b.counterLeft > 0 && coil <= HAIR && b.hero.mode === 'free') coil = 8 / 60;
    if (coil > HAIR) {
      coil -= dt;
      return { ...IDLE, charge: coil > HAIR };
    }
    return { ...IDLE, mx: t.x, mz: t.z, boost: t.d > 20, slash: t.d < 20 && slash };
  };
}
