// 황동을 굽는 일꾼. 화면이 멈추지 않게 따로 돈다.
import tall from './fonts/tall.woff2?url';
import hangul from './fonts/hangul.woff2?url';
import { TITLE } from './casts';
import { pour, type Order } from './moulds';

/** 일꾼은 화면의 글꼴을 모르므로 스스로 부른다. */
async function face(name: string, url: string): Promise<void> {
  const font = await new FontFace(name, `url(${url})`, { weight: '400 900' }).load();
  (self as unknown as { fonts: FontFaceSet }).fonts.add(font);
}

self.addEventListener('message', async ({ data: { orders, title } }: MessageEvent<{ readonly orders: readonly Order[]; readonly title: string }>) => {
  try {
    if (orders.some((o) => o.mould === 'letters')) await Promise.all([face(TITLE, title), face('Yeomyeong Tall', tall), face('Yeomyeong Hangul', hangul)]);
    for (const order of orders) {
      const ware = await pour(order);
      self.postMessage({ key: order.key, ware }, { transfer: ware instanceof ImageBitmap ? [ware] : [] });
    }
  } catch (error) {
    self.postMessage({ failed: error instanceof Error ? error.message : String(error) });
  }
});
