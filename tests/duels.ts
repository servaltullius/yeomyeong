// 두 기체를 끝까지 싸우게 하는 시험의 도구. 오래 걸려서 duel.*.test.ts로 나눠 동시에 돌린다.
import { rng } from '../src/core/math';
import type { Battle, Intent } from '../src/game/battle';
import { floater, keyed, masher, type Pilot } from '../src/game/pilots';
import type { FoeKind } from '../src/game/tune';
import { SITES, type TearSlot } from '../src/parts/catalog';
import { equip, felled, fresh, owned, stow } from '../src/parts/hangar';
import { shattered, threat, tune, worth, type Outfit } from '../src/parts/part';
import { rigging } from '../src/parts/rigging';
import { IDLE, make } from './ring';

/** 위험 1부터 한 번씩 이기고 올라오며 더 좋은 부품만 골라 단 차림. 위험 1에서는 기본 부품이다. */
export function climbed(seed: number, danger: number): Outfit {
  const random = rng(1000 + seed);
  let stock = fresh();
  for (let d = 1; d < danger; d++) {
    const kind = d % 2 ? 'mute' : 'after';
    const rig = rigging(kind, d, stock.hunts[kind], owned(stock), stock.next);
    // 한 판에 세 자리를 뜯고 무기를 줍는다. 절반은 모아치기로 온전히 떼어 낸다
    const sites = SITES.filter((s): s is TearSlot => s !== 'cargo');
    const torn = Array.from({ length: 3 }, () => sites.splice(Math.floor(random() * sites.length), 1)[0]!);
    for (const site of [...torn, 'blade'] as const) {
      const part = random() < 0.5 ? rig[site] : shattered(rig[site]);
      stock = stow(stock, part)[0];
      if (stock.worn[part.slot].id === 0 || worth(part) > worth(stock.worn[part.slot])) stock = equip(stock, part.slot, part.id);
    }
    stock = felled(stock, kind);
  }
  return stock.worn;
}

export interface Duel {
  kind: FoeKind;
  seed: number;
  pilot: Pilot;
  danger?: number;
  /** 정하지 않으면 그 단계까지 올라오며 얻은 부품을 단다. */
  worn?: Outfit;
  fps?: number;
}

/** 어느 쪽이 쓰러질 때까지 싸운다. */
export function duel({ kind, seed, pilot, danger = 1, worn = climbed(seed, danger), fps = 60 }: Duel) {
  const g = make(seed, rng(seed), kind);
  // 상대도 그 단계의 차림을 하고 나온다. 떨어진 것을 싸우다 박으면 그것이 내 성능이 된다
  g.battle.fit(tune(worn), threat(danger), { worn, rig: rigging(kind, danger, { day: seed, torn: [] }, owned({ ...fresh(), worn }), 1000), cargo: null, drill: false });
  g.battle.reset();
  g.battle.engage();
  const seconds = g.run(240, () => pilot(g.battle, 1 / fps), () => !g.battle.foeAlive || g.battle.hero.mode === 'down', fps);
  return { ...g, won: !g.battle.foeAlive, seconds };
}

export const mean = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0) / of.length;

export const ahead = (b: Battle): { x: number; z: number } => {
  const to = b.foeActor.position.clone().sub(b.heroActor.position).setY(0).normalize();
  return { x: to.x, z: to.z };
};

/** 한 박자를 되풀이하는 손. 적이 내려서기 전에는 가만히 있는다. */
function beat(period: number, press: (t: number, b: Battle) => Partial<Intent>): Pilot {
  let t = 0;
  return keyed((b, dt) => {
    t = (t + dt) % period;
    return b.foe.mode === 'drop' || !b.foeAlive ? IDLE : { ...IDLE, ...press(t, b) };
  });
}

/** 다 모은 칼을 쥐고 서 있다가, 상대가 휘두르기 시작하면 놓아 끊는다. tears면 무너진 틈에 뜯는다. */
function parrier(tears: boolean): Pilot {
  let t = 0;
  let seen = 0;
  return keyed((b, dt) => {
    if (b.foe.mode === 'drop' || !b.foeAlive) return IDLE;
    t = (t + dt) % 0.1;
    seen = b.foe.mode === 'attack' ? seen + dt : 0;
    const { x, z } = ahead(b);
    if (tears && b.foe.mode === 'stagger' && b.seam.slot) return { ...IDLE, mx: x, mz: z, slash: t < dt };
    return { ...IDLE, charge: !(b.hero.ready && seen >= 0.3) };
  });
}
/** 묵언의 망치가 닿지 않고 돌진하기에는 가까운 거리에서 둘레를 돌며 쏘기만 한다. */
const orbiter = (keep: number): Pilot => keyed((b) => {
  if (b.foe.mode === 'drop' || !b.foeAlive) return IDLE;
  const { x, z } = ahead(b);
  const near = Math.min(Math.max((b.distance - keep) / 4, -1), 1);
  return { ...IDLE, mx: x * near + z, mz: z * near - x, fire: true, pod: b.readiness('pod') === 1 };
});

/** 피하지 않고 한 가지만 되풀이하는 수들. 어느 것도 통해서는 안 된다. */
export const HABITS: Readonly<Record<string, (random: () => number) => Pilot>> = {
  '쫓아가며 베기만': () => masher(),
  '제자리에서 베기만': () => masher(false),
  '모아 베기만': () => beat(1.1, (t, b) => ({ mx: ahead(b).x, mz: ahead(b).z, charge: t < 1 })),
  '돌격해 걷어차기만': () => beat(1.2, (t, b) => ({ mx: ahead(b).x, mz: ahead(b).z, assault: t < 1.05 })),
  '떠서 쏘기만': (random) => floater(random),
  '물러나며 쏘기만': () => beat(1, (_, b) => {
    const { x, z } = ahead(b);
    return { mx: z - x * 0.6, mz: -x - z * 0.6, fire: true, pod: b.readiness('pod') === 1, cannon: b.readiness('cannon') === 1 };
  }),
  '모은 채 끊기만': () => parrier(false),
  '끊고 뜯기만': () => parrier(true),
  '망치 밖에서 돌며 쏘기만': () => orbiter(16.5),
};
