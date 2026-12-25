// 화면에 쓰는 말. 이름표와 표들이 파일을 읽는 순간 글이 정해지므로, 말은 켤 때 한 번 고르고 바꾸면 처음부터 다시 불러온다.

export const TONGUES = ['ko', 'en'] as const;
export type Tongue = (typeof TONGUES)[number];

const SHELF = 'yeomyeong.tongue';

/** kept는 전에 고른 말, wanted는 브라우저가 바라는 말들이다. 고른 적이 없으면 바라는 것 가운데 아는 말을 쓰고, 아는 말이 없으면 영어로 쓴다. */
export function choose(kept: string | null, wanted: readonly string[]): Tongue {
  for (const word of kept === null ? wanted : [kept, ...wanted]) {
    const known = TONGUES.find((t) => word.toLowerCase().split('-')[0] === t);
    if (known) return known;
  }
  return 'en';
}

function recall(): string | null {
  try {
    return localStorage.getItem(SHELF);
  } catch {
    return null;
  }
}

/** 지금 쓰는 말. 일꾼과 시험에는 읽을 화면이 없으므로 한국어다. */
export const TONGUE: Tongue = typeof document === 'undefined' ? 'ko' : choose(recall(), navigator.languages);

/** 지금 쓰는 말의 것을 고른다. 글은 쓰는 자리에서 두 말을 나란히 적는다. */
export function tr(ko: string, en: string): string;
export function tr<T>(ko: T, en: NoInfer<T>): T;
export function tr<T>(ko: T, en: T): T {
  return TONGUE === 'ko' ? ko : en;
}

/** 다른 말로 바꾸고 다시 불러온다. 적어 두지 못하면 다시 불러와도 그대로이므로 바꾸지 못했다고 알린다. */
export function speak(tongue: Tongue): boolean {
  try {
    localStorage.setItem(SHELF, tongue);
  } catch {
    return false;
  }
  location.reload();
  return true;
}
