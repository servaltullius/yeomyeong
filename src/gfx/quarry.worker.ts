// 도시와 거신을 깎는 일꾼. 화면이 멈추지 않게 따로 돈다. 이름을 받으면 그것을 깎아 돌려준다.
import { pack } from '../geo/crate';
import { CUTS } from './cuts';

self.addEventListener('message', ({ data: name }: MessageEvent<keyof typeof CUTS>) => {
  const hand = new Set<ArrayBuffer>();
  const goods = pack(CUTS[name](), hand);
  self.postMessage(goods, { transfer: [...hand] });
});
