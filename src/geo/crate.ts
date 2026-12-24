// 깎은 모양을 일꾼에게서 화면으로 넘기려고 싸고 푼다. 값은 베끼지 않고 통째로 건네므로 큰 모양도 바로 넘어간다.
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three';

type Numbers = Float32Array<ArrayBuffer> | Uint16Array<ArrayBuffer> | Uint32Array<ArrayBuffer>;

/** 넘어온 것은 class를 잃으므로 싼 것에는 이름표를 단다. */
const [SHAPE, BALL] = ['crate-shape', 'crate-ball'] as const;
/** 모양 하나를 이루는 값들. */
interface Shape {
  readonly attributes: readonly (readonly [name: string, values: Numbers, size: number])[];
  readonly index: Numbers | null;
  readonly ball: Ball | null;
}
/** 둘레. */
type Ball = readonly [x: number, y: number, z: number, r: number];

const round = ({ center: { x, y, z }, radius }: Sphere): Ball => [x, y, z, radius];
const sphere = ([x, y, z, r]: Ball): Sphere => new Sphere(new Vector3(x, y, z), r);
const plain = (o: unknown): o is Record<string, unknown> => typeof o === 'object' && o !== null && Object.getPrototypeOf(o) === Object.prototype;
const each = (o: Record<string, unknown>, f: (v: unknown) => unknown): Record<string, unknown> => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));

/** 묶음 속의 모양과 둘레를 모두 싼다. 통째로 건넬 자리는 hand에 모은다. */
export function pack(goods: unknown, hand: Set<ArrayBuffer>): unknown {
  if (goods instanceof BufferGeometry) {
    const give = (a: BufferAttribute): Numbers => {
      const array = a.array as Numbers;
      hand.add(array.buffer);
      return array;
    };
    const { index, boundingSphere: ball } = goods;
    const attributes = Object.entries(goods.attributes as Record<string, BufferAttribute>).map(([name, a]) => [name, give(a), a.itemSize] as const);
    return { [SHAPE]: { attributes, index: index && give(index), ball: ball && round(ball) } satisfies Shape };
  }
  if (goods instanceof Sphere) return { [BALL]: round(goods) };
  if (Array.isArray(goods)) return goods.map((v) => pack(v, hand));
  return plain(goods) ? each(goods, (v) => pack(v, hand)) : goods;
}

/** 싼 것을 모양으로 되돌린다. */
export function unpack(goods: unknown): unknown {
  if (Array.isArray(goods)) return goods.map(unpack);
  if (!plain(goods)) return goods;
  if (BALL in goods) return sphere(goods[BALL] as Ball);
  if (!(SHAPE in goods)) return each(goods, unpack);
  const { attributes, index, ball } = goods[SHAPE] as Shape;
  const g = new BufferGeometry();
  for (const [name, values, size] of attributes) g.setAttribute(name, new BufferAttribute(values, size));
  if (index) g.setIndex(new BufferAttribute(index, 1));
  if (ball) g.boundingSphere = sphere(ball);
  return g;
}
