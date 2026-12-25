/**
 * 아무것도 고르지 않았을 때 나는 녹음인가. 배포본은 이것만 먼저 받고, 나머지는 소리 고르는 방에서 부를 때 받는다.
 * 자리마다 거신의 무게가 먼저고, 그것이 없는 자리는 황동 거신의 소리다. names는 이 컴퓨터에 있는 녹음의 이름 전부다.
 */
export function front(name: string, names: ReadonlySet<string>): boolean {
  const [cue, take] = name.split('_');
  return take === 'titan' || (take === 'brass' && !names.has(`${cue}_titan`));
}

/** 배포본이 소리를 나누어 담는 묶음. 음악은 크므로 함께 나는 장면끼리 묶어, 싸움의 소리를 다 받은 뒤에 차례로 받는다. */
export const CRATES = ['front', 'rest', 'home', 'raid', 'duel'] as const;
export type Crate = (typeof CRATES)[number];
/** 곡마다 담는 묶음. */
const SCENES: Readonly<Record<string, Crate>> = { hearth: 'home', march: 'raid', press: 'raid', mute: 'duel', after: 'duel', second: 'duel', won: 'duel', lost: 'duel' };

export function crate(name: string, names: ReadonlySet<string>): Crate {
  const [cue, song = ''] = name.split('_');
  if (cue !== 'song') return front(name, names) ? 'front' : 'rest';
  const scene = SCENES[song];
  if (!scene) throw new Error(`${name}: 어느 장면의 곡인지 front.ts에 적어야 합니다`);
  return scene;
}
