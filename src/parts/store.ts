import { tr } from '../core/tongue';
import { fresh, mark, parse, settle, type Stock } from './hangar';

const SHELF = 'yeomyeong.stock';
const PATH = '/__stock';
/** 답이 없는 서버를 끝없이 기다리지 않는다. */
const PATIENCE = 5000;

/** 저장된 글이 있는데 통째로 읽을 수 없다. 원래 글은 건드리지 않았다. */
export class Unreadable extends Error {
  override readonly name = 'Unreadable';
}

const STALE = tr('다른 창에서 부품이 바뀌어 이 창의 것은 저장하지 않았습니다. 다시 불러와 주세요.', 'Your parts changed in another window, so this window did not save. Please reload.');
const again = (why: string): string => tr(`${why} 다음에 부품을 바꾸거나 얻을 때 다시 저장합니다.`, `${why} It saves again the next time you change or gain a part.`);

/** 부품을 남기는 곳. */
export interface Shelf {
  get(): Promise<{ text: string | null; mark: string }>;
  /** 남아 있는 글의 표시가 seen에 있을 때만 바꾼다. 없으면 다른 창이 쓴 것이다. */
  put(text: string, seen: readonly string[]): Promise<void>;
}

/** 개발 서버가 save/hangar.json에 남긴다. */
const file: Shelf = {
  async get() {
    const res = await fetch(PATH, { signal: AbortSignal.timeout(PATIENCE) });
    if (!res.ok) throw new Error(tr(`저장 파일을 읽지 못했습니다(${res.status}).`, `Could not read the save file (${res.status}).`));
    return { text: res.status === 204 ? null : await res.text(), mark: res.headers.get('etag') ?? mark(null) };
  },
  async put(text, seen) {
    // keepalive: 저장하는 사이에 창을 닫거나 다시 불러와도 끝까지 보낸다
    const res = await fetch(PATH, { method: 'POST', headers: { 'content-type': 'application/json', 'if-match': seen.join(', ') }, body: text, keepalive: true, signal: AbortSignal.timeout(PATIENCE) }).catch(() => null);
    if (!res) throw new Error(again(tr('게임 서버가 답하지 않아 저장하지 못했을 수 있습니다.', 'The game server did not answer, so this may not be saved.')));
    if (res.status === 412) throw new Error(STALE);
    if (!res.ok) throw new Error(again(tr(`부품을 파일에 저장하지 못했습니다(${res.status}).`, `Could not save your parts to the file (${res.status}).`)));
  },
};

/** 배포본은 브라우저에 남긴다. 막힌 브라우저에서는 저장소를 꺼내는 것부터 실패하므로, 쓸 때마다 꺼낸다. */
export const inBrowser = (box: () => Pick<Storage, 'getItem' | 'setItem'>, now: () => number): Shelf => ({
  async get() {
    try {
      const text = box().getItem(SHELF);
      return { text, mark: mark(text) };
    } catch {
      throw new Error(tr('브라우저가 저장소를 막고 있습니다. 이 사이트의 데이터 저장을 허용한 뒤 다시 불러와 주세요.', 'The browser is blocking storage. Allow this site to save data, then reload.'));
    }
  },
  async put(text, seen) {
    try {
      const old = box().getItem(SHELF);
      if (!seen.includes(mark(old))) throw new Error(STALE);
      if (old !== null && !parse(old).intact) box().setItem(`${SHELF}.broken-${now()}`, old);
      box().setItem(SHELF, text);
    } catch (error) {
      throw error instanceof Error && error.message === STALE ? error : new Error(again(tr('브라우저가 저장을 막고 있습니다.', 'The browser is blocking the save.')));
    }
  },
});

/** 창고를 읽고, 바뀐 창고를 차례대로 저장한다. 밀려 있으면 가장 나중 것만 쓴다. */
export class Store {
  /** 쓸 때마다 실패한 까닭을, 잘 되었으면 null을 듣는다. */
  told: (why: string | null) => void = () => {};
  private waiting: Stock | null = null;
  private busy: Promise<void> | null = null;
  /** 지금 남아 있을 수 있는 글의 표시. 마지막으로 확인한 것과, 그 뒤에 보냈으나 답을 받지 못한 것들. */
  private seen: string[] = [];

  constructor(private readonly shelf: Shelf = import.meta.env.DEV ? file : inBrowser(() => localStorage, Date.now)) {}

  /** 저장된 창고. 처음이면 새 창고다. 읽지 못하면 까닭을 던진다. */
  async load(): Promise<Stock> {
    const { text, mark } = await this.shelf.get();
    this.seen = [mark];
    if (text === null) return fresh();
    const { stock, older } = parse(text);
    if (!stock) throw new Unreadable(tr('저장된 부품이 망가져 읽을 수 없습니다.', 'Your saved parts are damaged and cannot be read.'));
    return older ? settle(stock) : stock;
  }

  save(stock: Stock): Promise<void> {
    this.waiting = stock;
    return (this.busy ??= this.drain());
  }

  /** 창이 닫힐 때 부른다. 앞의 답을 기다리느라 밀려 있던 것을 지금 보낸다. */
  async flush(): Promise<void> {
    if (this.waiting) await this.send(this.waiting);
  }

  private async drain(): Promise<void> {
    // 한 순간에 얻은 여러 부품은 한 번에 쓴다
    await Promise.resolve();
    while (this.waiting) await this.send(this.waiting);
    this.busy = null;
  }

  private async send(stock: Stock): Promise<void> {
    this.waiting = null;
    const text = JSON.stringify(stock);
    const mine = mark(text);
    const { seen } = this;
    this.seen = [...seen, mine];
    try {
      await this.shelf.put(text, seen);
      this.seen = [mine];
      this.told(null);
    } catch (error) {
      this.told(error instanceof Error ? error.message : String(error));
    }
  }
}
