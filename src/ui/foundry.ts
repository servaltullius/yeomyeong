// 화면의 틀을 굽게 시키고, 다 된 것을 이름으로 내준다. 일꾼을 쓸 수 없으면 여기서 직접 굽는다.
import title from 'virtual:title-face';
import { TITLE, VEIN } from './casts';
import { JAWS } from './fittings';
import type { Order, Ware } from './moulds';
import { FAMILY, SPAN } from './scope';

const shelf = new Map<string, ImageBitmap>();
/** 구워 둔 그림. 아직 없으면 null이다. */
export const cast = (key: string): ImageBitmap | null => shelf.get(key) ?? null;
/** 주조한 글자를 찾는 이름. */
export const lettering = (text: string, size: number): string => `letters/${text}/${size}`;

function stock(key: string, ware: Ware): void {
  if (ware instanceof ImageBitmap) {
    shelf.get(key)?.close();
    shelf.set(key, ware);
  }
  // CSS가 쓰는 것은 이름으로 건다. style.css의 var(--cast-…)가 이 그림이다
  else document.documentElement.style.setProperty(`--cast-${key}`, `url(${URL.createObjectURL(ware)})`);
}

/** 한 묶음을 일꾼 하나에게 맡긴다. 다 된 것은 left에서 뺀다. */
function send(orders: readonly Order[], left: Set<string>): Promise<void> {
  return new Promise((done, fail) => {
    const worker = new Worker(new URL('./foundry.worker.ts', import.meta.url), { type: 'module' });
    const end = (error?: string): void => {
      worker.terminate();
      if (error === undefined) done();
      else fail(new Error(error));
    };
    // 일꾼의 글을 받지 못하면 까닭 없는 사건이 온다
    worker.addEventListener('error', (e) => end(e.message || '일꾼을 부르지 못했다'));
    worker.addEventListener('message', ({ data }: MessageEvent<{ key: string; ware: Ware } | { failed: string }>) => {
      if ('failed' in data) return end(data.failed);
      stock(data.key, data.ware);
      left.delete(data.key);
      if (left.size === 0) end();
    });
    worker.postMessage({ orders, title: new URL(title, location.href).href });
  });
}

async function make(orders: readonly Order[]): Promise<void> {
  const left = new Set(orders.map((o) => o.key));
  try {
    await send(orders, left);
  } catch (error) {
    console.warn('일꾼이 굽지 못해 여기서 굽는다', error);
    const { pour } = await import('./moulds');
    document.fonts.add(await new FontFace(TITLE, `url(${title})`).load());
    await document.fonts.load(`100px ${FAMILY}`, '여명 0');
    for (const order of orders) if (left.has(order.key)) stock(order.key, await pour(order));
  }
}

/** 지금 창의 폭과 높이를 화면의 자로 잰 것. 접힌 창에서 열리면 0이므로, 펴졌을 때 쓸 가장 작은 크기로 굽는다. */
const pane = (): { wide: number; high: number } => {
  const unit = Math.min(innerWidth / SPAN.wide, innerHeight / SPAN.high) || 1;
  return { wide: Math.max(Math.ceil(innerWidth / unit), SPAN.wide), high: Math.max(Math.ceil(innerHeight / unit), SPAN.high) };
};

/** 큰 고리의 높이. 구웠거나 굽고 있는 것과, 필요한 것이다. */
const tall = { made: 0, want: 0, busy: false };

/** 큰 고리를 필요한 높이까지 굽는다. 하나씩 굽고, 그사이 창이 더 길어졌으면 마지막 높이로 한 번만 더 굽는다. */
async function wheel(rest: readonly Order[] = []): Promise<void> {
  tall.busy = true;
  try {
    for (let more = rest; tall.want > tall.made; more = []) {
      tall.made = tall.want;
      await make([{ key: 'orbit', mould: 'orbit', with: [tall.made] }, ...more]);
    }
  } finally {
    tall.busy = false;
  }
}

/** 큰 고리는 창의 높이에 꼭 맞게 굽는다. 창이 더 길어지면 새로 굽고, 그동안은 앞서 구운 것을 쓴다. */
export function orbit(high: number): ImageBitmap | null {
  tall.want = Math.max(tall.want, Math.ceil(high));
  if (tall.want > tall.made && !tall.busy) wheel().catch((error: unknown) => console.error('큰 고리를 다시 굽지 못했다', error));
  return cast('orbit');
}

/** 주조할 글자와 크기. 이 게임의 이름은 따로 그린 글자로 주조한다. crack은 글의 어디가 부러졌는지(0~1)이고, 0이면 온전하다. */
export interface Word { readonly text: string; readonly size: number; readonly face?: 'title'; readonly crack?: number }

/** 불러오는 동안 모두 굽는다. words는 주조할 글자와 크기다. signs는 CSS가 간판으로 거는 글자이고 이름이 앞에 붙는다. */
export function heat(words: readonly Word[], signs: readonly (readonly [key: string, text: string, size: number])[]): Promise<unknown> {
  const { wide, high } = pane();
  tall.want = high;
  const sheet = (mould: Order['mould'], ...args: number[]): Order => ({ key: mould, mould, with: args, sheet: true });
  const piece = (mould: Order['mould'], ...args: number[]): Order => ({ key: mould, mould, with: args });
  return Promise.all([
    make([...(['lintel', 'port', 'yoke', 'socket', 'hull', 'plaque', 'pointer'] as const).map((m) => piece(m)), ...JAWS.flatMap((mid) => (['jaw', 'rule'] as const).map((mould): Order => ({ key: `${mould}/${mid}`, mould, with: [mid] })))]),
    make([sheet('sill', wide), sheet('rail', high), sheet('card'), sheet('mark'), sheet('plate'), sheet('knob'), sheet('face'), ...signs.map(([key, text, size]): Order => ({ key, mould: 'letters', with: [text, size], sheet: true }))]),
    wheel(words.flatMap(({ text, size, face = '', crack = 0 }): Order[] => {
      const args = [text, size, face, crack];
      return [{ key: lettering(text, size), mould: 'letters', with: args }, { key: VEIN + lettering(text, size), mould: 'vein', with: args }];
    })),
  ]);
}
