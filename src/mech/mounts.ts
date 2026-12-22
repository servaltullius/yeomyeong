// 무기가 달리는 자리. 규칙은 총구를, 모델은 뼈대를 여기서 읽어 서로 어긋나지 않는다.
import type { Vec3 } from '../geo/solid';

/** 왼팔 포의 총구(왼쪽 아래팔 기준). 팔이 뻗은 쪽이 -y다. */
export const GUN_MUZZLE: Vec3 = [1.95, -6.4, 0.1];
/** 묵언의 왼팔 연발포. 팔뚝이 굵어 더 바깥에 단다. */
export const MUTE_GUN_MUZZLE: Vec3 = [2.05, -6.1, 0.1];

/** 왼쪽 어깨 발사대의 윗면 가운데(가슴 기준). */
export const POD_TOP: Vec3 = [2.3, 6.2, -0.5];
/** 칸 사이의 간격. */
const CELL = { small: 0.42, deep: 0.4, big: 1.16 };

/** 발사대의 칸 수를 가로와 세로로 나눈다. */
export const podGrid = (count: number): readonly [number, number] => (count < 4 ? [count, 1] : [4, Math.ceil(count / 4)]);

/** nth번째 유도탄이 나가는 칸(가슴 기준). */
export function podCell(count: number, nth: number): Vec3 {
  const [cols, rows] = podGrid(count);
  const x = (nth % cols) - (cols - 1) / 2;
  const z = Math.floor(nth / cols) - (rows - 1) / 2;
  return [POD_TOP[0] + x * (cols < 4 ? CELL.big : CELL.small), POD_TOP[1], POD_TOP[2] - z * CELL.deep];
}

/** 오른쪽 어깨 포가 도는 축(가슴 기준)과, 축에서 포구까지. */
export interface Swivel {
  axis: Vec3;
  reach: number;
}
export const CANNON: Swivel = { axis: [-2.55, 5.1, -0.6], reach: 6.6 };
/** 묵언의 어깨 포. 힘을 다 푼 뒤에 앞으로 눕는다. */
export const MUTE_CANNON: Swivel = { axis: [-2.9, 5.9, -1.6], reach: 5.2 };
/** 앞으로 누운 포의 포구(가슴 기준). */
export const muzzleOf = ({ axis, reach }: Swivel): Vec3 => [axis[0], axis[1], axis[2] + reach];
