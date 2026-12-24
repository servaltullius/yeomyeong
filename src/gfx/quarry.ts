// 도시와 거신을 일꾼들에게 깎게 하고, 다 된 것을 이름으로 내준다. 일꾼이 깎지 못한 것은 가져다 쓰는 쪽이 그 자리에서 깎는다.
import { unpack } from '../geo/crate';
import type { Cuts } from './cuts';

type Name = keyof Cuts;

/** 일꾼의 수. 코어가 넷 이하면 셋째가 다른 일꾼과 화면 쪽의 코어를 뺏어, 둘일 때보다 늦게 열린다. */
const crewSize = (): number => (navigator.hardwareConcurrency > 4 ? 3 : 2);
/** 깎는 차례. 시작할 때 먼저 드는 것부터이고, 그 안에서는 오래 걸리는 것부터다. 첫 화면에 보이지 않는 도시가 마지막이다. */
const ORDER = Object.keys({
  peaks: 0, mute: 0, hero: 0, after: 0, arms: 0, muteWounds: 0, afterWounds: 0, limbs: 0, muteGarb: 0, afterGarb: 0, stage: 0, colossi: 0, town: 0,
} satisfies Record<Name, 0>) as Name[];

const shelf: Partial<Cuts> = {};
/** 맡겨 두고 아직 받지 못한 것. close는 받았거나 받지 않기로 했을 때 부른다. */
const orders = new Map<Name, { readonly closed: Promise<void>; readonly close: () => void }>();

/** 일꾼이 깎아 둔 것을 꺼낸다. 없으면 undefined이고, 아직 깎고 있던 것은 다 되어도 받지 않는다. */
export function quarried<K extends Name>(name: K): Cuts[K] | undefined {
  const goods = shelf[name];
  delete shelf[name];
  orders.get(name)?.close();
  return goods;
}

/** 일꾼에게서 아직 올 것이 있는지. */
export const digging = (name: Name): boolean => orders.has(name);

/** 이것들이 다 될 때까지 기다린다. 일꾼이 깎지 못하게 된 것은 기다리지 않는다. */
export async function ready(...names: readonly Name[]): Promise<void> {
  await Promise.all(names.map((name) => orders.get(name)?.closed));
}

/** 모두 맡긴다. 먼저 끝난 일꾼이 다음 것을 집어 간다. */
export function dig(): void {
  for (const name of ORDER) {
    let told = (): void => {};
    const closed = new Promise<void>((go) => (told = go));
    orders.set(name, { closed, close: () => {
      orders.delete(name);
      told();
    } });
  }
  const left = [...ORDER];
  const size = crewSize();
  let crew = size;
  /** 마지막 일꾼이 떠나면 남은 것은 올 데가 없다. */
  const leave = (): void => {
    if (--crew === 0) for (const { close } of [...orders.values()]) close();
  };
  const hire = (): void => {
    const worker = new Worker(new URL('./quarry.worker.ts', import.meta.url), { type: 'module' });
    let now: Name | undefined;
    const next = (): void => {
      do now = left.shift(); while (now && !orders.has(now));
      if (now) return worker.postMessage(now);
      worker.terminate();
      leave();
    };
    // 일꾼의 글을 받지 못하면 까닭 없는 사건이 온다
    worker.addEventListener('error', (e) => {
      console.warn(`일꾼이 ${now}를 깎지 못해 화면 쪽에서 깎는다`, e.message);
      worker.terminate();
      if (now) orders.get(now)?.close();
      leave();
    });
    worker.addEventListener('message', ({ data }: MessageEvent<unknown>) => {
      const order = orders.get(now!);
      if (order) {
        Object.assign(shelf, { [now!]: unpack(data) });
        order.close();
      }
      next();
    });
    next();
  };
  for (let i = 0; i < size; i++) {
    try {
      hire();
    } catch (error) {
      console.warn('일꾼을 부르지 못해 화면 쪽에서 깎는다', error);
      leave();
    }
  }
}
