import { BufferGeometry, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Texture, type BufferAttribute, type Object3D } from 'three';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { pack, unpack } from '../src/geo/crate';
import type { CUTS } from '../src/gfx/cuts';
import { dig, digging, quarried, ready } from '../src/gfx/quarry';

type Name = keyof typeof CUTS;
/** 진짜 일꾼의 글을 그대로 읽어 온 것. 브라우저 대신 여기서 부른다. */
const shop = { work: (_: MessageEvent<Name>): void => {}, tell: (_: unknown, __?: StructuredSerializeOptions): void => {} };
/** 일꾼이 보는 바깥. 하는 말은 부른 쪽에 전한다. */
const bench = {
  addEventListener: (_: string, work: typeof shop.work) => void (shop.work = work),
  postMessage: (said: unknown, how?: StructuredSerializeOptions) => shop.tell(said, how),
};
let cuts: typeof CUTS;
let names: Name[];
beforeAll(async () => {
  vi.stubGlobal('self', bench);
  await import('../src/gfx/quarry.worker');
  vi.unstubAllGlobals();
  ({ CUTS: cuts } = await import('../src/gfx/cuts'));
  names = Object.keys(cuts) as Name[];
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** 일꾼을 부르는 자리에 세운다. spoil이 참이라고 하는 일에서 쓰러진다. */
function crew(spoil: (name: Name) => boolean = () => false, cores = 8) {
  const hired: { done: Name[]; dead: boolean }[] = [];
  vi.stubGlobal('navigator', { hardwareConcurrency: cores });
  vi.stubGlobal('self', bench);
  vi.stubGlobal('Worker', class extends EventTarget {
    private readonly me = { done: [] as Name[], dead: false };
    constructor() {
      super();
      hired.push(this.me);
    }
    postMessage(name: Name): void {
      expect(this.me.dead).toBe(false);
      setTimeout(() => {
        if (spoil(name)) return void this.dispatchEvent(new Event('error'));
        this.me.done.push(name);
        shop.tell = (said, how) => this.dispatchEvent(new MessageEvent('message', { data: structuredClone(said, how) }));
        shop.work({ data: name } as MessageEvent<Name>);
      });
    }
    terminate(): void {
      this.me.dead = true;
    }
  });
  return hired;
}

/** 담긴 바이트가 모두 같은지. 큰 모양이 많아 네 바이트씩 견준다. */
const alike = (a: ArrayBufferView, b: ArrayBufferView): boolean => {
  if (a.byteLength !== b.byteLength) return false;
  const [x, y] = [a, b].map((v) => (v.byteLength % 4 === 0 ? new Uint32Array(v.buffer, v.byteOffset, v.byteLength / 4) : new Uint16Array(v.buffer, v.byteOffset, v.byteLength / 2))) as [Uint32Array, Uint32Array];
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
};

/** 두 묶음에서 서로 다른 곳을 모두 찾는다. 모양은 넘겨야 할 값을 하나씩 견준다. */
function apart(a: unknown, b: unknown, at = ''): string[] {
  if (a instanceof BufferGeometry && b instanceof BufferGeometry) {
    const bytes = (x: BufferAttribute): string => `${x.array.constructor.name} ${x.itemSize} ${x.normalized} ${x.count}`;
    const same = (x: BufferAttribute | null, y: BufferAttribute | null): boolean => x === y || (!!x && !!y && bytes(x) === bytes(y) && alike(x.array, y.array));
    const [p, q] = [a.attributes, b.attributes] as Record<string, BufferAttribute>[];
    const out = Object.keys({ ...p, ...q }).filter((name) => !same(p![name] ?? null, q![name] ?? null));
    if (!same(a.index, b.index)) out.push('index');
    for (const key of ['boundingSphere', 'boundingBox', 'groups', 'morphAttributes', 'morphTargetsRelative', 'drawRange', 'userData', 'name'] as const) if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) out.push(key);
    return out.map((name) => `${at}.${name}`);
  }
  if (ArrayBuffer.isView(a) && ArrayBuffer.isView(b)) return alike(a, b) ? [] : [at];
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return Object.is(a, b) ? [] : [at];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => apart((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${at}/${k}`));
}

/** 세운 것에서 화면에 닿는 것만 뽑는다. */
const seen = (root: Object3D): unknown[] => {
  const all: unknown[] = [root.userData];
  root.traverse((o) => all.push({ at: o.matrix.elements, spot: o.position.toArray(), shown: o.visible, cast: o.castShadow, catch: o.receiveShadow, order: o.renderOrder, ...(o instanceof Mesh ? { shape: o.geometry as BufferGeometry } : {}) }));
  return all;
};

/** 두 거신이 선 무대를 세우는 일. 그림을 그리는 것만 뺐다. */
async function stagehand() {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
  vi.spyOn(await import('../src/gfx/decals'), 'decalTexture').mockReturnValue(new Texture());
  const { Show } = await import('../src/game/show');
  const { Chase } = await import('../src/game/chase');
  type Args = ConstructorParameters<typeof Show>;
  return () => {
    const scene = new Scene();
    const view = { scene, fxScene: new Scene(), camera: new PerspectiveCamera(), pipeline: { shared: {} } };
    return { scene, show: new Show(view as unknown as Args[0], new Chase(view.camera), new Proxy({}, { get: () => () => 0 }) as Args[2], () => null, () => 0) };
  };
}

describe('일꾼이 깎는 도시와 거신', () => {
  it('건네받은 모양은 그 자리에서 깎은 것과 한 값도 다르지 않다', () => {
    for (const [name, cut] of Object.entries(cuts)) {
      const hand = new Set<ArrayBuffer>();
      const packed = pack(cut(), hand);
      const got = unpack(structuredClone(packed, { transfer: [...hand] }));
      // 베끼지 않고 통째로 건넸다
      expect([...hand].every((b) => b.byteLength === 0), name).toBe(true);
      expect(apart(got, cut()), name).toEqual([]);
    }
  });

  it('셋이 나눠 하나씩만 깎고, 게임을 세울 때 모두 가져다 쓴다', async () => {
    const hired = crew();
    dig();
    expect(names.every(digging)).toBe(true);
    await ready(...names);
    await vi.waitFor(() => expect(hired.every((w) => w.dead)).toBe(true));
    expect(hired.length).toBe(3);
    expect(hired.every((w) => w.done.length > 0)).toBe(true);
    expect(hired.flatMap((w) => w.done).sort()).toEqual([...names].sort());

    const { Town } = await import('../src/gfx/town');
    const { buildStage } = await import('../src/gfx/stage');
    const { buildColossi } = await import('../src/gfx/colossi');
    const { buildPeaks } = await import('../src/gfx/peaks');
    const { PLOTS } = await import('../src/game/field');
    const m = new MeshBasicMaterial();
    const raise = await stagehand();
    const build = () => {
      const town = new Town(m);
      const { scene, show } = raise();
      show.wardrobe.prepare();
      const garb = (['mute', 'after'] as const).flatMap((line) => (['blade', 'arms', 'shoulders', 'legs', 'back', 'jets', 'core'] as const).flatMap((slot) => show.wardrobe.assemble({ slot, line, grade: 'stock', level: 0 }).map((a) => a.shapes)));
      return { town: seen(town.group), roofs: PLOTS.map((p) => town.roofs.of(p)), stage: seen(buildStage(m)), colossi: seen(buildColossi(m)), peaks: seen(buildPeaks()), show: seen(scene), garb };
    };
    const given = build();
    expect(names.filter((name) => quarried(name) !== undefined)).toEqual([]);
    // 선반이 비었으니 이번에는 모두 그 자리에서 깎는다
    expect(apart(given, build())).toEqual([]);
  });

  it('옷장은 두 거신이 선 다음에 와도 버리지 않고 받는다', async () => {
    const garbs = ['muteGarb', 'afterGarb'] as const;
    const raise = await stagehand();
    crew();
    dig();
    // main.ts가 게임을 세우기 전에 기다리는 것들이다
    await ready('hero', 'mute', 'after', 'muteWounds', 'afterWounds', 'arms', 'limbs');
    const { show } = raise();
    // 그 전에 입은 자리는 직접 깎고, 나중에 와도 바꾸지 않는다
    const worn = show.wardrobe.shape({ slot: 'arms', line: 'mute', grade: 'stock', level: 0 });
    expect(garbs.map(digging)).toEqual([true, true]);
    await ready(...garbs);
    show.wardrobe.prepare();
    expect(garbs.map((name) => quarried(name))).toEqual([undefined, undefined]);
    expect(show.wardrobe.shape({ slot: 'arms', line: 'mute', grade: 'stock', level: 0 })).toBe(worn);
    await ready(...names);
    for (const name of names) quarried(name);
  });

  it('코어가 넷 이하면 둘이 나눠 깎는다', async () => {
    const hired = crew(undefined, 4);
    dig();
    await ready(...names);
    expect(hired.length).toBe(2);
    expect(names.filter((name) => quarried(name) === undefined)).toEqual([]);
  });

  it('하나가 쓰러지면 나머지가 이어 깎고, 쓰러진 자리의 것만 남는다', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();
    crew((name) => name === 'stage');
    dig();
    await ready(...names);
    expect(names.filter((name) => quarried(name) === undefined)).toEqual(['stage']);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('일꾼을 부를 수 없어도 끝나고, 쓰는 쪽이 직접 깎는다', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();
    crew(() => true);
    dig();
    await ready(...names);
    vi.stubGlobal('Worker', class { constructor() { throw new Error('막혔다'); } });
    dig();
    await ready(...names);
    expect(names.filter((name) => digging(name) || quarried(name) !== undefined)).toEqual([]);
    expect(warn).toHaveBeenCalledTimes(6);
  });

  it('도시는 일꾼이 다 깎을 때까지 두었다가 세우고, 급하면 직접 짓고 늦게 온 것은 버린다', async () => {
    const { Town } = await import('../src/gfx/town');
    const hired = crew();
    dig();
    const [calm, rushed] = [new Town(new MeshBasicMaterial(), 'later'), new Town(new MeshBasicMaterial(), 'later')];
    expect([calm.step(5), calm.done]).toEqual([false, false]);
    await ready('town');
    while (!calm.done) calm.step(5);

    dig();
    rushed.step(Infinity);
    expect([rushed.done, digging('town')]).toEqual([true, false]);
    await ready(...names);
    await vi.waitFor(() => expect(hired.every((w) => w.dead)).toBe(true));
    expect(quarried('town')).toBeUndefined();
    expect(apart(seen(calm.group), seen(rushed.group))).toEqual([]);
  });
});
