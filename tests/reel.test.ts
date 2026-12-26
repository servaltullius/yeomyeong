// 맞은 상대의 몸. 어느 쪽에서 어떻게 베었는지가 맞은 몸에서도 읽히고, 꺾인 몸이 제 발과 무기와 땅에서 어긋나지 않는다.
import { Matrix4, Mesh, Vector3, type Object3D, type Quaternion } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { masher } from '../src/game/pilots';
import type { FoeKind } from '../src/game/tune';
import { bendBy, dragBy, HEART } from '../src/mech/flinch';
import * as FORMS from '../src/mech/forms';
import { SOLE } from '../src/mech/pose';
import { outline } from '../src/mech/settle';
import type { BoneName } from '../src/mech/skeleton';
import { COMBOS, FLASH, HEEL, PLUNGE, THRUST, VEER, type Cut } from '../src/mech/strikes';
import { made, wearing } from './hunting';
import { stage } from './stage';

const KINDS = ['mute', 'after'] as const satisfies readonly FoeKind[];
const UP = new Vector3(0, 1, 0);
const [rise, sweep, crash] = COMBOS.dawn;
const heave = COMBOS.mute[0];
/** 몸놀림과 그것이 얹히는 칼, 맞서는 거리. 도약해서 찍는 칼은 바싹 붙어야 떠 있는 상대에게도 닿는다. */
const CUTS: Readonly<Record<string, readonly [Cut, number]>> = {
  scoop: [rise, 9], cleave: [rise, 9], reap: [rise, 9], fold: [sweep, 9], haul: [sweep, 9], wipe: [sweep, 7], whirl: [sweep, 7], batter: [heave, 9], hoist: [heave, 9],
  leap: [crash, 3], hammer: [crash, 3], heel: [HEEL, 3], carve: [VEER, 9], skim: [VEER, 9], pierce: [THRUST, 9], plunge: [PLUNGE, 7], flash: [FLASH, 14],
};

type Stage = Awaited<ReturnType<typeof stage>>;

/** 상대를 무너지지도 다가오지도 않게 붙들어 둔다. */
const hold = ({ battle }: Stage): void => {
  battle.foe.hp = battle.foe.max = 1e6;
  battle.foe.poise = battle.foe.guard = 1e6;
  battle['rockedUntil'] = Infinity;
};

/** 정한 몸놀림으로 벤다. 닿은 장부터 frames장 동안 look을 부른다. 상대가 비켜나 빗나가면 다시 벤다. 끝내 닿지 않으면 시험이 떨어진다. */
function cut(s: Stage, name: string, frames: number, look: (i: number) => void): { dir: Vector3 } {
  const { battle, show, events, frame, near } = s;
  const { hero, foe } = show;
  const [move, gap] = CUTS[name]!;
  battle['repertoire'].pick = (forms: readonly FORMS.Form[]) => (FORMS as unknown as Record<string, FORMS.Form>)[name] ?? forms[0]!;
  battle['moveOf'] = () => move;
  battle['veerTo'] = name === 'skim' ? -1 : 1;
  for (let tries = 0; tries < 4; tries++) {
    for (let i = 0; i < 100; i++) {
      hold(s);
      if (i > 40) near(gap);
      if (i === 41) hero.yaw = Math.atan2(foe.position.x - hero.position.x, foe.position.z - hero.position.z);
      frame(1 / 60);
    }
    const from = events.length;
    battle['begin'](move === FLASH ? 'flash' : move === VEER ? 'veer' : 0);
    for (let i = 0; i < 90; i++) {
      hold(s);
      frame(1 / 60);
      const hit = events.slice(from).find((e) => e.type === 'hit' && e.who === 'foe');
      if (hit?.type !== 'hit') continue;
      const dir = hit.dir.clone();
      look(0);
      for (let k = 1; k <= frames; k++) {
        hold(s);
        frame(1 / 60);
        look(k);
      }
      return { dir };
    }
  }
  throw new Error(`${name}이 빗나갔다`);
}

/** 꺾인 만큼 옮겨 간 뼈의 자리와 숙은 각도. 규칙의 자세와 견준다. */
const moved = ({ show: { foe } }: Stage, bone: 'head' | 'hips'): Vector3 => foe.rig.seen(bone).p.clone().sub(foe.rig.joint(bone).p);
const bow = ({ show: { foe } }: Stage): number => {
  const tilt = ({ q }: { q: Quaternion }): number => {
    const up = UP.clone().applyQuaternion(q);
    return (Math.atan2(up.z, up.y) * 180) / Math.PI;
  };
  return tilt(foe.rig.seen('chest')) - tilt(foe.rig.joint('chest'));
};

/** 그리는 무기의 꼭짓점. 무기 기준이다. */
function points(weapon: Object3D): Vector3[] {
  weapon.updateMatrixWorld(true);
  const inverse = weapon.matrixWorld.clone().invert();
  const found = new Map<string, Vector3>();
  weapon.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const { position } = part.geometry.attributes, local = new Matrix4().multiplyMatrices(inverse, part.matrixWorld);
    for (let i = 0; i < position.count; i++) {
      const p = new Vector3().fromBufferAttribute(position, i).applyMatrix4(local);
      found.set([p.x, p.y, p.z].map((v) => Math.round(v * 10)).join(), p);
    }
  });
  return [...found.values()];
}

/** 세계에서 가장 낮은 꼭짓점의 높이. */
function bottom(part: Object3D, all: readonly Vector3[]): number {
  part.updateWorldMatrix(true, false);
  // 세계의 높이는 행렬의 둘째 줄이다
  const [, x, , , , y, , , , z, , , , w] = part.matrixWorld.elements;
  let low = Infinity;
  for (const p of all) low = Math.min(low, x! * p.x + y! * p.y + z! * p.z + w!);
  return low;
}

afterEach(() => vi.unstubAllGlobals());

describe('칼날에 끌려가는 몸', () => {
  const away = new Vector3(0, 0, -1);
  const [chest, shin] = [new Vector3(0, HEART, 1.5), new Vector3(0, 3, 1.5)];
  const side = (x: number, y = 0): Vector3 => new Vector3(x, y, 0).normalize();

  it('왼쪽으로 베면 왼쪽으로, 오른쪽으로 베면 똑같이 오른쪽으로 끌려간다', () => {
    const [l, r] = [dragBy(side(1), away, chest, 1), dragBy(side(-1), away, chest, 1)];
    expect(l.x).toBeGreaterThan(0.5);
    expect(l.lean).toBeLessThan(-15);
    expect(l.twist).toBeGreaterThan(15);
    for (const k of ['x', 'lean', 'twist'] as const) expect(r[k]).toBeCloseTo(-l[k], 6);
    for (const k of ['pitch', 'z', 'sink', 'arm'] as const) expect(r[k]).toBeCloseTo(l[k], 6);
  });

  it('걷어 올리면 솟으며 젖혀지고, 내려 베면 주저앉으며 숙는다', () => {
    const [up, down] = [dragBy(side(0.6, 0.8), away, chest, 1), dragBy(side(0.6, -0.8), away, chest, 1)];
    expect(up.sink).toBeLessThan(-0.5);
    expect(up.toss).toBeGreaterThan(1);
    expect(up.pitch).toBeLessThan(-20);
    expect(down.sink).toBeGreaterThan(1);
    expect(down.pitch).toBeGreaterThan(8);
  });

  it('다리를 베면 다리가 끌려간 반대쪽으로 넘어가고, 걷어 올리는 칼은 다리에 닿아도 온몸을 끌고 간다', () => {
    const [flat, up] = [dragBy(side(1), away, shin, 1), dragBy(side(0.7, 0.7), away, shin, 1)];
    expect(flat.x).toBeGreaterThan(0);
    expect(flat.lean).toBeGreaterThan(8);
    expect(up.lean).toBeLessThan(-8);
  });

  it('가로지르지 않고 곧게 밀고 들어온 칼은 끌지 않고 민다. 그 사이는 끊기지 않는다', () => {
    const push = bendBy(away, chest, 1);
    expect(dragBy(new Vector3(), away, chest, 1)).toEqual(push);
    const near = dragBy(new Vector3(1e-4, 0, 0), away, chest, 1);
    for (const k of Object.keys(push) as (keyof typeof push)[]) expect(Math.abs(near[k] - push[k])).toBeLessThan(0.05);
  });
});

describe.each(KINDS)('%s가 맞는 동작', (kind) => {
  it('어느 몸놀림으로 베어도 베인 몸이 칼이 지나간 쪽으로 간다. 올려 베기와 내려 베기는 30도 넘게 다르고, 찌르면 배를 감싼다', async () => {
    const s = await stage(kind);
    const { foe, hero } = s.show;
    const bows: Record<string, number> = {};
    for (const name of Object.keys(CUTS)) {
      const head = new Vector3(), hips = new Vector3();
      const hit = cut(s, name, 5, (i) => {
        if (i < 5) return;
        head.copy(moved(s, 'head'));
        hips.copy(moved(s, 'hips'));
        bows[name] = bow(s);
      });
      if (name === 'pierce') {
        expect(hips.z, name).toBeLessThan(-0.5);
        expect(bows[name], name).toBeGreaterThan(10);
        continue;
      }
      // 여명에게서 본 화면에서 견준다. 앞뒤로 간 것은 뺀다. 다리를 베면 머리는 남고 골반이 끌려간다
      const [away, edge, went] = [foe.position.clone().sub(hero.position).setY(0).normalize(), hit.dir.clone(), foe.outward(name === 'reap' ? hips : head)];
      if (name === 'reap') edge.y = went.y = 0;
      if (name === 'flash') away.copy(hit.dir).cross(UP).normalize();
      for (const v of [edge, went]) v.addScaledVector(away, -v.dot(away));
      expect(edge.normalize().dot(went.normalize()), name).toBeGreaterThan(0.6);
    }
    expect(bows['cleave']! - bows['scoop']!).toBeGreaterThan(30);
    expect(bows['cleave']! - bows['hoist']!).toBeGreaterThan(30);
  });

  it('그리는 몸만 꺾는다. 옆으로 베어도 규칙의 몸은 옆으로 밀리지 않는다', async () => {
    const s = await stage(kind);
    const { foe, hero } = s.show;
    for (const name of ['haul', 'batter']) {
      const slide = new Vector3();
      cut(s, name, 0, () => slide.copy(s.battle.foeSlide));
      const away = foe.position.clone().sub(hero.position).setY(0).normalize();
      expect(slide.dot(away), name).toBeGreaterThan(6);
      expect(slide.addScaledVector(away, -slide.dot(away)).length(), name).toBeLessThan(0.5);
    }
  });

  it('어떻게 맞아도 그린 발과 무기가 땅에 묻히지 않고, 손이 무기를 놓치지 않는다', async () => {
    const s = await stage(kind);
    const { rig, body: { bones } } = s.show.foe;
    const parts = [bones.footL, bones.footR, rig.weapon].map((part) => [part, points(part)] as const);
    for (const name of Object.keys(CUTS)) cut(s, name, 45, (i) => {
      const at = `${name} ${i}번째 장`;
      for (const [part, all] of parts) expect(bottom(part, all), `${at} ${part.name || '무기'}`).toBeGreaterThan(-0.06);
      expect(rig.seen('handR').p.distanceTo(rig.weapon.position), `${at} 오른손`).toBeLessThan(rig.joint('handR').p.distanceTo(rig.held.p) + 0.25);
    });
  });

  it('두들겨 맞는 동안 그린 무기가 한 장 튀었다가 되돌아오지 않는다', async () => {
    const s = await stage(kind);
    const { battle, show: { foe }, events, frame } = s;
    const pilot = masher(false), path: Vector3[] = [], struck: boolean[] = [];
    const tip = outline((foe.rig.weapon.children[0] as Mesh).geometry).at(-1)![0];
    for (let i = 0; i < 1500; i++) {
      if (battle.foe.hp < battle.foe.max * 0.2) battle.foe.hp = battle.foe.max;
      const told = events.length;
      frame(1 / 60, pilot(battle, 1 / 60));
      struck.push(events.length > told);
      foe.rig.weapon.updateWorldMatrix(true, false);
      path.push(foe.rig.weapon.localToWorld(new Vector3(0, tip, 0)));
      if (i < 2 || struck[i] || struck[i - 1]) continue;
      const [a, b, c] = path.slice(-3) as [Vector3, Vector3, Vector3];
      const [there, back] = [b.clone().sub(a), c.clone().sub(b)];
      const far = there.dot(back) < 0 && b.y > 0 ? Math.min(there.length(), back.length()) : 0;
      expect(far, `${i - 1}번째 장`).toBeLessThan(0.7);
    }
  });
});

describe('꺾인 몸의 어긋남', () => {
  it('묵언이 어떻게 맞아도 발이 디딘 자리를 지키고, 자루가 다리를 지나지 않고, 왼손이 땅에 닿지 않고, 무기를 놓치지 않는다', async () => {
    const s = await stage('mute');
    const { foe } = s.show;
    const { rig } = foe;
    for (const name of Object.keys(CUTS)) cut(s, name, 45, (i) => {
      if (!rig.flinch.on) return;
      const at = `${name} ${i}번째 장`;
      const bone = (n: Parameters<typeof rig.seen>[0]): Vector3 => rig.seen(n).p;
      for (const short of Object.values(rig['short'])) expect(short.length(), `${at} 발`).toBeLessThan(0.06);
      expect(bone('handL').y, `${at} 왼손`).toBeGreaterThan(Math.min(2.1, rig.joint('handL').p.y - 0.1));
      expect(bone('handR').distanceTo(rig.weapon.position), `${at} 오른손`).toBeLessThan(rig.joint('handR').p.distanceTo(rig.held.p) + 0.25);
      for (const side of ['L', 'R'] as const) for (const [a, b] of [[`thigh${side}`, `shin${side}`], [`shin${side}`, `foot${side}`]] as const) {
        const leg = bone(b).clone().sub(bone(a));
        for (let y = -5.5; y < -0.8; y += 0.5) {
          const p = new Vector3(0, y, 0).applyQuaternion(rig.weapon.quaternion).add(rig.weapon.position).sub(bone(a));
          const t = Math.min(Math.max(p.dot(leg) / leg.lengthSq(), 0), 1);
          expect(p.addScaledVector(leg, -t).length(), `${at} 자루와 ${side} 다리`).toBeGreaterThan(0.8);
        }
      }
    });
  });

  it('땅을 피하는 데 쓰는 윤곽이 어느 무기든 다 덮는다', async () => {
    const { show } = await stage('mute');
    for (const line of ['dawn', 'mute', 'after'] as const) {
      show.dress(wearing(made('blade', line, 'custom')));
      const bulk = outline((show.hero.rig.weapon.children[0] as Mesh).geometry);
      for (const p of points(show.hero.rig.weapon)) {
        const next = bulk.findIndex(([at]) => at >= p.y - 1e-3);
        expect(next, `${line} ${p.y.toFixed(2)}m`).toBeGreaterThanOrEqual(0);
        const [from, to] = [bulk[Math.max(next - 1, 0)]!, bulk[next]!];
        expect(Math.hypot(p.x, p.z), `${line} ${p.y.toFixed(2)}m`).toBeLessThan(Math.max(from[1], to[1]) + 1e-3);
      }
    }
  });

  it.each(['mute', 'after'] as const)('%s의 무기로 갈아 끼운 여명이 맞아도, 꺾여서 새로 땅에 묻히지 않는다', async (line) => {
    const s = await stage('mute', 10);
    const { battle, show: { hero }, frame, near, events } = s;
    s.show.dress(wearing(made('blade', line, 'custom')));
    const { weapon, held } = hero.rig, all = points(weapon), low = new Vector3();
    for (const blow of ['sweep', 'slam'] as const) {
      near();
      const told = events.length;
      battle['assail'](blow);
      for (let i = 0; i < 150; i++) {
        battle.hero.hp = battle.hero.max;
        frame(1 / 60);
        const ruled = Math.min(...all.map((p) => hero.spot('root', low.copy(p).applyQuaternion(held.q).add(held.p).toArray(), new Vector3()).y));
        expect(bottom(weapon, all), `${blow} ${i}번째 장`).toBeGreaterThan(Math.min(ruled, 0) - 0.1);
      }
      expect(events.slice(told).some((e) => e.type === 'hurt'), blow).toBe(true);
    }
  });

  it('칼에 밀려나는 묵언은 발을 들어 옮기지 않고 땅을 긁으며 끌려간다', async () => {
    const s = await stage('mute');
    const { foe } = s.show;
    for (const name of ['haul', 'batter']) {
      const from = new Vector3(), gone = { L: 0, R: 0 }, was = { L: new Vector3(), R: new Vector3() };
      let high = 0;
      cut(s, name, 40, (i) => {
        if (i === 0) from.copy(foe.position);
        for (const side of ['L', 'R'] as const) {
          const { p } = foe.rig.seen(`foot${side}`);
          const [x, z] = foe.toWorld(p.x, p.z);
          if (i > 0) gone[side] += Math.hypot(x - was[side].x, z - was[side].z);
          was[side].set(x, 0, z);
          high = Math.max(high, p.y - SOLE);
        }
      });
      const went = foe.position.distanceTo(from);
      expect(went, name).toBeGreaterThan(1.5);
      expect(Math.min(gone.L, gone.R), `${name} 끌려간 발`).toBeGreaterThan(went * 0.6);
      expect(high, `${name} 든 높이`).toBeLessThan(0.5);
    }
  });

  it('옆으로 베인 묵언은 꺾였던 허리가 펴진 뒤에도 골반이 끌려간 두 발 위에 남는다', async () => {
    const s = await stage('mute');
    const { foe, hero } = s.show;
    for (const name of ['haul', 'reap', 'batter']) {
      const gone = { L: 0, R: 0, hips: 0 };
      const { dir } = cut(s, name, 35, (i) => {
        if (i < 35) return;
        const away = foe.position.clone().sub(hero.position).setY(0).normalize();
        const side = new Vector3(-away.z, 0, away.x);
        const off = (bone: BoneName): number => foe.outward(foe.rig['shown'].get(bone)!.p.clone().sub(foe.rig['ruled'].get(bone)!.p)).dot(side);
        Object.assign(gone, { L: off('footL'), R: off('footR'), hips: off('hips') });
      });
      const away = foe.position.clone().sub(hero.position).setY(0).normalize(), toward = Math.sign(dir.dot(new Vector3(-away.z, 0, away.x)));
      expect(gone.hips * toward, name).toBeGreaterThan(0.6);
      expect(gone.hips * toward, `${name} 두 발의 가운데`).toBeGreaterThan(((gone.L + gone.R) / 2) * toward * 0.7);
    }
  });

  it('잔광이 어느 쪽으로 미끄러져도 늘어뜨린 칼이 땅에 묻히지 않는다', async () => {
    const { battle, show: { foe }, frame } = await stage('after', 20);
    const all = points(foe.rig.weapon);
    let low = Infinity;
    for (let i = 0; i < 1500; i++) {
      frame(1 / 60, { mx: Math.sin(i / 70), mz: Math.cos(i / 110) * 0.6 });
      if (battle.foe.mode === 'stalk') low = Math.min(low, bottom(foe.rig.weapon, all));
    }
    expect(low).toBeGreaterThan(-0.06);
  });
});
