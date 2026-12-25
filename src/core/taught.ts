// 한 번 일러 준 것들. 다시 켤 때마다 같은 것을 또 일러 주지 않게 이 브라우저에 적어 둔다. 적지 못하면 켜 둔 동안만 기억한다.

const SHELF = 'yeomyeong.taught';

function recall(): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SHELF) ?? '[]');
    return Array.isArray(raw) ? raw.filter((one): one is string => typeof one === 'string') : [];
  } catch {
    return [];
  }
}

export class Taught<K extends string> {
  private readonly known = new Set<string>(recall());

  has(what: K): boolean {
    return this.known.has(what);
  }

  add(what: K): void {
    this.known.add(what);
    try {
      localStorage.setItem(SHELF, JSON.stringify([...this.known]));
    } catch {
      // 저장을 막은 브라우저에서는 다음에 켤 때 한 번 더 일러 준다
    }
  }
}
