// 벽에 숨은 여명. 멀리서 쏘기만 하거나 지붕 위에서 허공만 치는 상대가 있으면, 서서 어깨의 구체만 쏘아도 이긴다.
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { Mission } from '../src/game/mission';
import { FIRST, type FoeKind } from '../src/game/tune';
import type { TearSlot } from '../src/parts/catalog';
import { issued, outfit, tune } from '../src/parts/part';
import { made } from './hunting';
import { IDLE, make } from './ring';

/** 마지막 문 안쪽의 광장까지 걸어가 상대를 불러낸다. */
function meet(kind: FoeKind, seed: number) {
  const g = make(seed + 100, rng(seed + 100), kind);
  const { battle: b, hero, foe } = g;
  const worn = outfit(issued);
  b.fit(tune(worn), FIRST, { worn, rig: outfit((s) => made(s, kind)), cargo: null, drill: false });
  const mission = new Mission(b, (e) => g.events.push(e));
  mission.begin(3);
  const step = (want: Partial<typeof IDLE>): void => mission.step(b.play(1 / 60, { ...IDLE, ...want }, () => b.freeze > 0));
  /** 자리까지 간다. 가는 길에 맞은 것은 치지 않는다. 거기서 얼마나 버티는지만 본다. */
  const walk = (x: number, z: number): void => {
    for (let i = 0; i < 1500; i++) {
      b.hero.hp = b.hero.max;
      const [dx, dz] = [x - hero.position.x, z - hero.position.z];
      const d = Math.hypot(dx, dz);
      if (d < 4) return;
      step({ mx: dx / d, mz: dz / d, look: Math.atan2(dx, dz), dash: i % 40 === 0 });
    }
  };
  walk(22, -80);
  for (let i = 0; i < 60; i++) step({});
  /** 서서 어깨의 구체만 쏘며 버틴 시간(초). until이 참이 되면 그만둔다. */
  const stay = (seconds: number, until: () => boolean = () => false): number => {
    let t = 0;
    for (; t < seconds && b.hero.mode !== 'down' && !until(); t += 1 / 60) step({ pod: b.readiness('pod') === 1, look: Math.atan2(foe.position.x - hero.position.x, foe.position.z - hero.position.z) });
    return t;
  };
  /** 높이 top인 지붕에 올라선다. 48m 앞에서 솟기 시작한다. */
  const climb = (x: number, z: number, top: number): void => {
    for (let i = 0; i < 600; i++) {
      b.hero.hp = b.hero.max;
      const [dx, dz] = [x - hero.position.x, z - hero.position.z];
      const d = Math.hypot(dx, dz) || 1;
      if (d < 3 && !hero.flying && hero.position.y >= top - 0.1) return;
      const over = hero.position.y > top + 0.5 || d < 4;
      step({ mx: over && d > 1 ? dx / d : 0, mz: over && d > 1 ? dz / d : 0, rise: hero.position.y < top + 1.5 && d > 6 });
    }
  };
  /** 상대의 몸에서 자리를 뜯는다. 떨어진 것은 치운다. */
  const strip = (lost: readonly TearSlot[]): void => {
    for (const site of lost) b['tear'](site, true, foe.position.clone(), foe.position.clone().set(0, 0, 1));
    b.drops.clear();
  };
  /** 한자리를 지키는 여명을 seconds초 동안 몬다. 내구는 닳지 않는다. each는 걸음마다 부른다. */
  const guard = (seconds: number, spot: { readonly x: number; readonly y: number; readonly z: number }, each: () => void): void => {
    for (let t = 0; t < seconds; t += 1 / 60) {
      b.hero.hp = b.hero.max;
      b.foe.hp = Math.max(b.foe.hp, b.foe.max * 0.9);
      const [dx, dz] = [spot.x - hero.position.x, spot.z - hero.position.z];
      const d = Math.hypot(dx, dz);
      step({ fire: true, rise: hero.position.y < spot.y, look: Math.atan2(foe.position.x - hero.position.x, foe.position.z - hero.position.z), ...(d > 1 ? { mx: dx / d, mz: dz / d } : {}) });
      each();
    }
  };
  return { ...g, step, walk, climb, strip, stay, guard };
}

/** 마지막 문의 바깥으로 물러나 벽 뒤에 선다. 쓰러질 때까지 걸린 시간(초)이고, 버티면 75초다. */
function hide(kind: FoeKind, seed: number, spot: readonly [number, number], lost: readonly TearSlot[]): number {
  const { walk, strip, stay } = meet(kind, seed);
  for (const [x, z] of [[22, -150], [22, -190], [22 + Math.sign(spot[0] - 22) * 35, -190], spot] as const) walk(x, z);
  strip(lost);
  return stay(75);
}

describe('문밖의 벽 뒤로 물러난 여명', () => {
  it.each([
    ['mute', [-40, -190], []], ['mute', [-40, -190], ['back']], ['mute', [-40, -190], ['back', 'legs']],
    ['after', [-50, -183], []], ['after', [95, -183], []], ['after', [-50, -183], ['back']], ['after', [-52, -177], ['jets']],
  ] as const)('%s은 %j까지 돌아와 쓰러뜨린다. 뜯긴 자리 %j', (kind, spot, lost) => {
    for (let seed = 1; seed <= 4; seed++) expect(hide(kind, seed, spot, lost), `씨앗 ${seed}`).toBeLessThan(75);
  });
});

describe('더 멀리 물러난 여명', () => {
  // 문밖의 저장조와 거리의 탑. 떠서 오는 상대는 문루의 들보를 넘고, 걷는 상대는 멀리서 쏘기만 하지 않고 온다
  it.each([['after', -262, 20], ['mute', -262, 20], ['after', -404, 19], ['mute', -404, 19]] as const)('%s은 z %d의 높이 %d인 지붕에 선 여명을 쓰러뜨린다', (kind, z, top) => {
    for (let seed = 1; seed <= 4; seed++) {
      const { hero, walk, climb, stay } = meet(kind, seed);
      for (const at of [-150, -190, z + 24]) walk(22, at);
      climb(22, z, top);
      expect(hero.position.y, `씨앗 ${seed}`).toBeCloseTo(top, 0);
      expect(stay(60), `씨앗 ${seed}`).toBeLessThan(60);
    }
  });

  // 뛰지도 쏘지도 못하는 묵언은 황동을 하늘로 넘겨 던지고, 떠오르지 못하는 잔광은 찌르며 지붕까지 솟는다
  it.each([
    ['mute', ['back', 'jets'], [22, -404], 19, [22, -380]], ['mute', ['back', 'jets'], [-34, -384], 31, [22, -384]],
    ['mute', ['back', 'jets', 'legs'], [-36, -446], 44, [22, -446]], ['mute', ['back', 'jets'], [22, -484], 27, [22, -440]],
    ['after', ['jets'], [-36, -446], 44, [22, -400]],
  ] as const)('%s은 %j를 뜯겨도 %j의 높이 %d인 지붕에 선 여명을 쓰러뜨린다', (kind, lost, [x, z], top, from) => {
    for (let seed = 1; seed <= 3; seed++) {
      const { hero, walk, climb, strip, stay } = meet(kind, seed);
      for (const [ax, az] of [[22, -150], [22, -190], [22, -300], from] as const) walk(ax, az);
      climb(x, z, top);
      // 막 올라서며 조금 떠 있을 수는 있다
      expect(hero.position.y, `씨앗 ${seed}`).toBeGreaterThan(top - 1);
      strip(lost);
      expect(stay(75), `씨앗 ${seed}`).toBeLessThan(75);
    }
  });

  // 벽 밑, 다리 밑, 탑의 그늘, 구역을 나누는 성벽. 맞힐 수 없는 데서 헛되이 던지거나 찌르지 말고 맞힐 수 있는 데로 옮겨야 한다
  it.each([
    ['mute', ['back', 'jets'], [-36, 44, -446], [-12.4, -446]], ['mute', ['arms', 'back', 'jets'], [22, 27, -484], [22, -482]],
    ['mute', ['back', 'jets'], [64, 40, -509], [42, -440]], ['mute', ['arms', 'back', 'jets'], [-84, 48, -488], [-45, -492]],
    ['mute', ['back', 'jets', 'legs'], [94, 27, -480], [21, -487]],
    ['after', ['back', 'jets'], [58, 12, -225], [57.5, -231.5]], ['after', ['back', 'jets'], [110, 27, -486], [65, -475]],
    ['after', ['arms', 'shoulders', 'back', 'jets', 'legs', 'core'], [-107, 48, -483], [-69, -475]],
    ['after', ['jets'], [-75, 48, -484], [-69, -474]],
  ] as const)('%s은 %j를 뜯겨도 지붕 %j에 버티고 선 여명을 %j에서 오래 놓치지 않는다', (kind, lost, [x, y, z], [fx, fz]) => {
    for (let seed = 1; seed <= 2; seed++) {
      const { hero, foe, events, strip, guard } = meet(kind, seed);
      strip(lost);
      hero.position.set(x, y, z);
      foe.position.set(fx, 0, fz);
      events.length = 0;
      let [quiet, longest] = [0, 0];
      guard(40, { x, y, z }, () => {
        quiet = events.some((e) => e.type === 'hurt' || (e.type === 'bite' && e.who === 'hero')) ? 0 : quiet + 1 / 60;
        longest = Math.max(longest, quiet);
        events.length = 0;
      });
      expect(longest, `씨앗 ${seed}`).toBeLessThan(20);
    }
  });

  it('문벽 너머의 지붕 위를 달리는 여명에게는 멀리 서서 빗나가는 황동만 던지지 않고 문을 지나 쫓아간다', () => {
    const [x, y, z] = [-16, 12, -290];
    let hits = 0;
    for (let seed = 1; seed <= 3; seed++) {
      const { battle: b, hero, foe, events, strip, step } = meet('mute', seed);
      strip(['back', 'jets']);
      b.foe.mode = 'stalk';
      hero.position.set(x, y, z + 7);
      foe.position.set(-27, 0, -358);
      events.length = 0;
      for (let t = 0; t < 40; t += 1 / 60) {
        b.hero.hp = b.hero.max;
        b.foe.hp = b.foe.max;
        const turn = Math.atan2(hero.position.x - x, hero.position.z - z) + 0.6;
        const [dx, dz] = [x + Math.sin(turn) * 7 - hero.position.x, z + Math.cos(turn) * 7 - hero.position.z];
        const d = Math.hypot(dx, dz) || 1;
        step({ mx: dx / d, mz: dz / d, rise: hero.position.y < y - 0.2, look: Math.atan2(foe.position.x - hero.position.x, foe.position.z - hero.position.z) });
      }
      hits += events.filter((e) => e.type === 'hurt' || (e.type === 'bite' && e.who === 'hero')).length;
      expect(foe.position.distanceTo(hero.position), `씨앗 ${seed}`).toBeLessThan(45);
    }
    expect(hits).toBeGreaterThan(30);
  });

  it('맞힐 자리를 잡고 멈춰 선 묵언은 미끄러지는 자세로 굳지 않고, 다가오기를 기다리는 틈 없이 이어 던진다', () => {
    const { battle: b, hero, foe, events, strip, guard } = meet('mute', 1);
    strip(['back', 'jets']);
    b.foe.mode = 'stalk';
    // 첫 합의 승부수를 노리며 다가오는 동안은 지났다
    b['due'] = false;
    hero.position.set(57, 12, -285);
    foe.position.set(42, 0, -368);
    events.length = 0;
    let [skating, still] = [0, 0];
    guard(40, { x: 57, y: 12, z: -285 }, () => {
      if (b.foe.mode !== 'stalk' || b['foeT'] < 0.7 || Math.hypot(foe.velocity.x, foe.velocity.z) > 1) return;
      still++;
      if (foe.target.air > 0.5) skating++;
    });
    expect(still).toBeGreaterThan(0);
    expect(skating).toBe(0);
    expect(events.filter((e) => e.type === 'shot' && e.kind === 'scrap' && e.nth === 0).length).toBeGreaterThan(13);
  });

  it.each([
    // 벽과 석축에 대고 덤비기만 되풀이하지 않는다
    ['mute', [[22, -190], [22, -350], [-58, -358]], []],
    ['mute', [[22, -150], [22, -190], [22, -300], [-25, -313]], ['back', 'jets']],
  ] as const)('%s은 %j로 물러난 여명을 쓰러뜨린다. 뜯긴 자리 %j', (kind, way, lost) => {
    for (let seed = 1; seed <= 4; seed++) {
      const { walk, strip, stay } = meet(kind, seed);
      strip(lost);
      for (const [x, z] of way) walk(x, z);
      expect(stay(100), `씨앗 ${seed}`).toBeLessThan(100);
    }
  });
});

describe('건물 벽에 붙어 선 여명', () => {
  it.each(['mute', 'after'] as const)('%s이 그 지붕 위에 있으면 곧 내려와서 친다', (kind) => {
    for (const [x, z] of [[-51, -204], [-51, -254], [95, -204], [95, -254]] as const) {
      const { battle: b, hero, foe, stay } = meet(kind, 1);
      b.foe.mode = 'stalk';
      // 벽에서 3m 떨어져 서고, 상대는 그 벽의 지붕 끝에서 5m 안쪽에 둔다
      hero.position.set(x, 0, z);
      const roof = b.terrain.around(foe.position.set(x < 0 ? -59 : 103, 1, z))[0]!;
      foe.position.y = roof.top;
      expect(roof.top).toBeGreaterThan(30);
      const { hp } = b.hero;
      expect(stay(12, () => foe.position.y < 9), `${x}, ${z}`).toBeLessThan(5);
      stay(12);
      expect(b.hero.hp, `${x}, ${z}`).toBeLessThan(hp);
    }
  });

  it('문루 밑에 들어가 머리 위가 막혔으면 트인 쪽으로 내려앉아 들어온다', () => {
    for (let seed = 1; seed <= 4; seed++) {
      const { hero, foe, stay } = meet('after', seed);
      hero.position.set(1, 0, -166);
      foe.position.set(-6, 40, -166);
      expect(stay(12, () => foe.position.y < 9), `씨앗 ${seed}`).toBeLessThan(5);
      expect(stay(40), `씨앗 ${seed}`).toBeLessThan(40);
    }
  });

  it('구역의 끝에 있는 벽 위에서도 굳지 않고 문으로 돌아 들어온다', () => {
    for (const x of [-36, -16, 74]) {
      const { battle: b, hero, foe, stay } = meet('after', 1);
      b.foe.mode = 'stalk';
      hero.position.set(x, 0, -555);
      foe.position.set(x - 10, 30, -570);
      expect(stay(40), `${x}`).toBeLessThan(40);
    }
  });

  it.each([[60, -329.7, 50, -295], [14.2, -262, -15, -240]] as const)('추진기를 뜯긴 잔광은 벽(%d, %d)에 등을 댄 여명에게도 쉬지 않고 덤비고, 구역 밖으로 밀어내지 않는다', (x, z, fx, fz) => {
    let blows = 0;
    let least = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const { battle: b, hero, foe, strip, guard } = meet('after', seed);
      strip(['jets']);
      b.foe.mode = 'stalk';
      hero.position.set(x, 0, z);
      foe.position.set(fx, 0, fz);
      let was = false;
      guard(30, { x, y: 0, z }, () => {
        const now = b.foe.mode === 'attack';
        if (now && !was) blows++;
        was = now;
        least = Math.min(least, hero.position.z);
      });
    }
    // 트인 곳에서는 1분에 열여섯 번쯤 덤빈다
    expect(blows / 2).toBeGreaterThan(13);
    expect(least).toBeGreaterThanOrEqual(-330);
  });

  it.each([[-13.5, 12, -446, 25, -420], [-70, 27, -484, -40, -484]] as const)('높이 뜨거나 다리 끝에 선 여명(%d, %d, %d)의 머리 위로 치솟아 허공을 베지 않는다', (x, y, z, fx, fz) => {
    let above = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const { battle: b, hero, foe, guard } = meet('after', seed);
      b.foe.mode = 'stalk';
      hero.position.set(x, y, z);
      foe.position.set(fx, y, fz);
      guard(20, { x, y, z }, () => {
        if (foe.position.y > hero.position.y + 14) above += 1 / 60;
      });
    }
    expect(above / 80).toBeLessThan(0.15);
  });

  it('지붕 위에서 기중기의 들보에 머리가 끼어 굳지 않고 내려와서 친다', () => {
    for (let seed = 1; seed <= 3; seed++) {
      const { battle: b, hero, foe, guard } = meet('mute', seed);
      b.foe.mode = 'stalk';
      hero.position.set(-50, 0, -662);
      foe.position.set(-34, 25, -648);
      let low = 0;
      guard(15, { x: -50, y: 0, z: -662 }, () => {
        if (foe.position.y < 9) low += 1 / 60;
      });
      expect(low, `씨앗 ${seed}`).toBeGreaterThan(5);
    }
  });

  it('뛰지도 쏘지도 못하게 된 묵언이 던지는 손이 벽에 가린 자리에서 벽에만 던지지 않고 다가와서 친다', () => {
    const { battle: b, hero, foe, strip, guard } = meet('mute', 1);
    strip(['back', 'jets', 'legs']);
    b['foeSlide'].set(0, 0, 0);
    hero.position.set(77, 0, -289.6);
    foe.position.set(59, 0, -269.6);
    foe.velocity.set(0, 0, 0);
    foe.yaw = Math.atan2(hero.position.x - foe.position.x, hero.position.z - foe.position.z);
    b.foe.mode = 'stalk';
    // 쉬는 틈이 늘 가장 짧아서, 던지는 사이에는 걸을 새가 없다
    Object.assign(b, { random: () => 0.02, foeT: 0, foeCool: 0.2 });
    let near = 0;
    let t = 0;
    guard(20, { x: 77, y: 0, z: -289.6 }, () => {
      t += 1 / 60;
      if (!near && foe.position.distanceTo(hero.position) < 13) near = t;
    });
    expect(near).toBeGreaterThan(0);
    expect(near).toBeLessThan(10);
  });

  it.each([[88, -492], [48, -492], [60, -492]] as const)('다리 밑(%d, %d)에서 뛰어 찌르다 머리가 걸린 잔광이 풀려나며 순간 이동하지 않는다', (x, z) => {
    const { battle: b, hero, foe, strip, guard } = meet('after', 1);
    strip(['jets']);
    hero.position.set(52.1, 42.4, -514.8);
    foe.position.set(x, 0, z);
    foe.yaw = Math.atan2(hero.position.x - x, hero.position.z - z);
    b['assail']('lance');
    const was = foe.position.clone();
    let most = 0;
    guard(1.5, { x: 52.1, y: 42.4, z: -514.8 }, () => {
      most = Math.max(most, foe.position.distanceTo(was));
      was.copy(foe.position);
    });
    expect(most).toBeLessThan(7);
  });

  it('추진기를 뜯긴 잔광은 뛰어 찌르며 물러날 때 파고드는 여명을 끝까지 떼어 놓으려고 튀지 않는다', () => {
    for (const [d, y] of [[13, 12], [17, 16], [25, 22]] as const) {
      const { battle: b, hero, foe, strip, step } = meet('after', 1);
      strip(['jets']);
      hero.position.set(22, y, -100);
      hero.flying = true;
      foe.position.set(22, 0, -100 - d);
      foe.yaw = 0;
      b['assail']('lance');
      let back = 0;
      for (let t = 0; t < 0.84; t += 1 / 60) {
        const [dx, dz] = [foe.position.x - hero.position.x, foe.position.z - hero.position.z];
        const far = Math.hypot(dx, dz) || 1;
        step({ mx: dx / far, mz: dz / far, rise: hero.position.y < y, look: Math.atan2(dx, dz), dash: t > 0.3 && t < 0.32 });
        back = Math.max(back, (foe.velocity.x * dx + foe.velocity.z * dz) / far);
      }
      expect(back, `거리 ${d}`).toBeLessThan(30);
    }
  });

  it('다리 밑에 선 여명을 다리 위에서 헛치지 않고 내려와서 친다', () => {
    for (const x of [-24, 66]) {
      const { battle: b, hero, foe, stay } = meet('mute', 1);
      b.foe.mode = 'stalk';
      hero.position.set(x, 0, -484);
      foe.position.set(x, 27, -484);
      expect(stay(12, () => foe.position.y < 9), `${x}`).toBeLessThan(6);
      expect(stay(40), `${x}`).toBeLessThan(40);
    }
  });
});
