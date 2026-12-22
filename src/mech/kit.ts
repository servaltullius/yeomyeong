import { Euler, Vector3 } from 'three';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { HERO as P } from './paints';

type Draw = (s: Sink) => void;

export function sym(target: Sink, draw: Draw): void {
  const one = new Sink();
  draw(one);
  target.append(one).append(one.mirrored());
}

/** 판 위의 볼트 머리. */
export function bolts(s: Sink, at: readonly Vec3[], rot: Vec3, r = 0.05, paint: Paint = P.steel): void {
  for (const p of at) s.lathe({ at: p, rot, seg: 6, paint, profile: [[r, 0], [r, 0.03], [r * 0.7, 0.045], [0, 0.045]] });
}

/** 분사구. 입구는 -y를 본다. */
export function nozzle(s: Sink, at: Vec3, rot: Vec3, r: number, len: number, outer: Paint = P.frame, core: Paint = P.core): void {
  s.lathe({
    at, rot, seg: 28, paint: outer,
    paints: { 0: core, 1: P.dark, 2: P.dark, 3: P.steel, 5: P.steel, 7: P.dark },
    profile: [
      [0, -len * 0.25], [r * 0.45, -len * 0.25], [r * 0.7, -len * 0.62], [r * 0.93, -len], [r, -len],
      [r * 0.98, -len * 0.86], [r * 0.86, -len * 0.6], [r * 0.9, -len * 0.54], [r * 0.72, -len * 0.3], [r * 0.6, 0], [r * 0.4, len * 0.08], [0, len * 0.08],
    ],
  });
}

/** 장갑 틈으로 보이는 기계 부속. at을 중심으로 w×h 넓이의 판(+z를 본다)에 흩뿌린다. */
export function greeble(s: Sink, at: Vec3, rot: Vec3, w: number, h: number, count: number, seed: number, paints: readonly Paint[] = [P.frame, P.dark, P.steel, P.frame, P.navy]): void {
  let k = seed;
  const rnd = (): number => {
    k = (k * 16807) % 2147483647;
    return k / 2147483647;
  };
  const e = new Euler((rot[0] * Math.PI) / 180, (rot[1] * Math.PI) / 180, (rot[2] * Math.PI) / 180, 'YXZ');
  for (let i = 0; i < count; i++) {
    const v = new Vector3((rnd() - 0.5) * w, (rnd() - 0.5) * h, rnd() * 0.03).applyEuler(e);
    const p: Vec3 = [at[0] + v.x, at[1] + v.y, at[2] + v.z];
    const paint = paints[Math.floor(rnd() * paints.length)]!;
    const kind = rnd();
    if (kind < 0.6) s.box({ size: [0.08 + rnd() * w * 0.32, 0.06 + rnd() * h * 0.2, 0.08 + rnd() * 0.12], at: p, rot, bevel: 0.015, paint });
    else if (kind < 0.85) s.lathe({ at: p, rot: [rot[0] + 90, rot[1], rot[2]], seg: 12, paint, profile: [[0.1, 0], [0.1, 0.09], [0.075, 0.11], [0.05, 0.11], [0.05, 0.07], [0, 0.07]] });
    else s.box({ size: [0.03, h * (0.3 + rnd() * 0.4), 0.05], at: p, rot, bevel: 0.008, paint: P.steel });
  }
}

/** 장갑에 새긴 빛의 홈. 신호가 온몸으로 흐르는 길이다. */
export function lightLine(s: Sink, at: Vec3, rot: Vec3, length: number, width = 0.05): void {
  s.box({ size: [width * 2.4, length + width * 1.6, 0.05], at, rot, bevel: 0.012, paint: P.dark });
  s.box({ size: [width, length, 0.075], at, rot, bevel: 0.01, paint: P.line });
}
