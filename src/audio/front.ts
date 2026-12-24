/**
 * 아무것도 고르지 않았을 때 나는 녹음인가. 배포본은 이것만 먼저 받고, 나머지는 소리 고르는 방에서 부를 때 받는다.
 * 자리마다 거신의 무게가 먼저고, 그것이 없는 자리는 황동 거신의 소리다. names는 이 컴퓨터에 있는 녹음의 이름 전부다.
 */
export function front(name: string, names: ReadonlySet<string>): boolean {
  const [cue, take] = name.split('_');
  return take === 'titan' || (take === 'brass' && !names.has(`${cue}_titan`));
}
