import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { rng } from '../src/core/math';
import { masher } from '../src/game/pilots';
import { FOE } from '../src/game/foes';
import { PLAIN, FIRST } from '../src/game/tune';
import { BLADE } from '../src/mech/hero';
import { make } from './ring';

/** 적을 세워 두고 맞붙은 자리에서 시작한다. */
function faceOff(seed = 1) {
  const g = make(seed);
  g.battle.engage();
  g.run(3, () => ({}), () => g.battle.foe.mode === 'stalk');
  return g;
}
/** 덤비지 않는 적과 맞선다. */
function calm(seed = 1) {
  const g = faceOff(seed);
  g.hush();
  return g;
}
/** 내리찍기를 제때 피한다. */
function dodge(g: ReturnType<typeof make>): void {
  g.send('slam', 14);
  g.run(4, g.sidestep(), () => g.count('evade') > 0);
}

describe('전투 규칙', () => {
  it('적이 떨어져 내려 땅을 밟는다', () => {
    const g = faceOff();
    expect(g.count('land')).toBe(1);
    expect(g.foe.position.y).toBe(0);
  });

  it('세 번 이어 베면 걷어 올리기, 쓸기, 내리찍기가 한 번씩 맞는다', () => {
    const g = faceOff();
    g.run(2.6, (t) => ({ slash: Math.floor(t * 60) % 8 === 0 }), () => g.count('hit') >= 3);
    const moves = g.events.flatMap((e) => (e.type === 'hit' ? [e.move] : []));
    expect(moves).toEqual(['rise', 'sweep', 'crash']);
    expect(g.battle.foe.hp).toBe(g.battle.foe.max - 58 - 72 - 130);
  });

  it('멀리서 베면 파고들지만 몸을 뚫고 지나가지 않는다', () => {
    const g = faceOff();
    let min = Infinity;
    g.run(1.2, (t) => {
      min = Math.min(min, g.battle.distance);
      return { slash: t === 0 };
    });
    expect(g.count('hit')).toBe(1);
    expect(min).toBeGreaterThan(6.5);
  });

  it('스친 뒤 터질 때까지 남은 시간을 미리 안다. 간파해 느려진 동안에도 맞다', () => {
    for (const wait of [null, 0, 0.3]) {
      const g = calm();
      if (wait === null) g.stand(20);
      else {
        dodge(g);
        g.run(wait);
      }
      const armed = () => ({ charge: g.battle.hero.mode !== 'attack' && !g.battle.hero.ready && g.count('graze') === 0 });
      g.run(2, armed, () => g.count('graze') > 0);
      const told = g.battle.omen!;
      const from = g.battle['clock'];
      expect(told).toBeGreaterThanOrEqual(0.4);
      g.run(2, () => ({}), () => g.events.some((e) => e.type === 'hit' && e.move === 'flash'));
      expect(Math.abs(g.battle['clock'] - from - told)).toBeLessThan(0.03);
      expect(g.battle.omen).toBeNull();
      if (wait === 0) expect(told).toBeGreaterThan(0.6);
    }
  });

  it('덜 모으고 떼면 그냥 베고, 다 모으고 떼면 뒤로 지나간 뒤 한 박자 늦게 터진다', () => {
    const g = calm();
    g.stand(20);
    g.run(0.3, () => ({ charge: true }));
    g.run(1.2);
    expect([g.count('release'), g.count('hit')]).toEqual([0, 1]);
    g.events.length = 0;
    g.stand(20);
    const side = Math.sign(g.hero.position.z - g.foe.position.z);
    g.run(1.0, () => ({ charge: true }), () => g.battle.hero.ready);
    expect(g.count('charged')).toBe(1);
    g.run(0.3);
    expect(g.count('graze')).toBe(1);
    expect(g.count('hit')).toBe(0);
    expect(Math.sign(g.hero.position.z - g.foe.position.z)).toBe(-side);
    g.run(1.2, () => ({}), () => g.count('hit') > 0);
    expect(g.count('hit')).toBe(1);
  });

  it('모으려고 든 칼은 휘두르는 소리를 내지 않는다. 그냥 베면 맞기 전에 한 번 낸다', () => {
    // 팔이 빠르면 모으기로 넘어가기 전에 휘두를 때가 먼저 온다
    for (const fps of [30, 60, 144]) for (const haste of [1, 1.2]) {
      const g = calm();
      g.battle.fit({ ...PLAIN, haste }, FIRST);
      // 적이 내려선 충격으로 멈춘 화면이 풀린 뒤에 누른다
      g.run(0.5);
      g.stand(20);
      g.events.length = 0;
      g.run(0.5, (t) => ({ slash: t === 0, charge: true }), () => false, fps);
      expect([fps, haste, g.count('charging'), g.count('swing')]).toEqual([fps, haste, 1, 0]);
      const h = calm();
      h.battle.fit({ ...PLAIN, haste }, FIRST);
      h.run(0.5);
      h.stand(10);
      h.events.length = 0;
      h.run(1, (t) => ({ slash: t === 0 }), () => h.count('hit') > 0, fps);
      expect([fps, ...h.events.flatMap((e) => (e.type === 'swing' || e.type === 'hit' ? [e.type] : []))]).toEqual([fps, 'swing', 'hit']);
    }
  });

  it('몸으로 받는 공격은 휘두르는 소리를 내지 않는다', () => {
    for (const [move, times] of [['rush', 0], ['slam', 1]] as const) {
      const g = calm();
      g.events.length = 0;
      g.send(move, 24);
      g.run(3, () => ({}), () => g.battle.foe.mode === 'stalk');
      expect([move, g.events.filter((e) => e.type === 'swing' && e.who === 'foe').length]).toEqual([move, times]);
    }
  });

  it('내구만 깎아서는 무너지지도 뜯기지도 않고, 바닥나면 마지막 숨이 무너진 뒤에 폭발하며 무기가 떨어진다', () => {
    const g = make();
    g.battle.fit({ ...PLAIN, hull: 1e4, crush: 0 }, FIRST);
    g.battle.reset();
    g.battle.engage();
    g.run(300, () => ({ fire: true, pod: true, cannon: true }), () => g.battle.foe.last);
    expect([g.battle.foe.mode, g.count('stagger'), g.count('tear')]).toEqual(['ignite', 0, 0]);
    g.run(60, () => ({ fire: true, pod: true, cannon: true }), () => g.battle.foe.hp <= 0);
    expect([g.battle.foe.mode, g.count('tear')]).toEqual(['fall', 0]);
    expect(g.count('stagger')).toBeGreaterThan(0);
    g.run(5, () => ({}), () => g.battle.foe.mode === 'gone');
    expect(g.count('explode')).toBe(1);
    expect(g.events.flatMap((e) => (e.type === 'tear' ? [e.site] : []))).toEqual(['blade']);
    expect(g.battle.foeAlive).toBe(false);
  });

  it('여명이 쓰러지면 적은 더 때리지 않는다', () => {
    const g = faceOff();
    g.run(60, () => ({}), () => g.battle.hero.mode === 'down');
    expect(g.battle.hero.hp).toBe(0);
    const hurt = g.count('hurt');
    g.run(6);
    expect(g.count('hurt')).toBe(hurt);
  });

  it('다시 시작하면 처음 상태로 돌아온다', () => {
    const g = faceOff();
    g.run(3, (t) => ({ slash: Math.floor(t * 60) % 7 === 0 }));
    g.battle.reset();
    expect(g.battle.foe).toMatchObject({ hp: g.battle.foe.max, mode: 'away', poise: FOE.mute.guard[0], raged: false });
    expect(g.battle.hero).toMatchObject({ hp: 100, mode: 'free', hits: 0, strain: 0, heat: 0, kits: 3 });
    expect(g.battle.energy.left).toBe(100);
    expect(g.battle.rounds.live).toEqual([]);
    g.battle.engage();
    g.run(3, () => ({}), () => g.battle.foe.mode === 'stalk');
    expect(g.battle.foe.mode).toBe('stalk');
  });
});

describe('조작이 먹히는가', () => {
  it('하늘에서 떨어지는 적은 땅을 밟기 전까지 베이지 않는다', () => {
    const g = make();
    g.battle.engage();
    g.run(3, (t) => ({ slash: Math.floor(t * 60) % 6 === 0 }), () => g.count('land') > 0);
    const before = g.events.slice(0, g.events.findIndex((e) => e.type === 'land')).map((e) => e.type);
    expect(before).toContain('swing');
    expect(before).not.toContain('hit');
    const h = make();
    h.battle.engage();
    h.battle.hero.mode = 'coil';
    h.battle.hero.charge = 1;
    h.battle.hero.ready = true;
    h.run(0.4);
    expect(h.count('release')).toBe(1);
    expect(h.count('graze')).toBe(0);
  });

  it('바로 위에서든 멀리서든, 놓은 모아 베기는 앞의 상대를 벤다', () => {
    for (const up of [0, 12, 20, 26, 40]) for (const gap of [0.5, 3, 6, 13, 25]) {
      const g = make(3);
      g.battle.reset();
      g.battle.engage();
      g.run(3, () => ({}), () => g.battle.foe.mode === 'stalk');
      g.hush();
      const held = g.foe.position.clone().setY(0);
      g.battle['moveFoe'] = () => {
        g.foe.position.copy(held);
        g.foe.velocity.set(0, 0, 0);
      };
      const { hp } = g.battle.foe;
      g.run(1, () => {
        g.hero.position.set(held.x, up, held.z + gap);
        g.hero.velocity.set(0, 0, 0);
        g.hero.flying = up > 0;
        return { charge: true };
      });
      g.run(1.2);
      expect([up, gap, hp - g.battle.foe.hp]).toEqual([up, gap, 250]);
    }
  });

  it('간파한 뒤 모아 베기를 짧게 누르면 곧바로 되받아친다', () => {
    for (const wait of [0, 0.1, 0.4, 0.8]) {
      const g = faceOff(2);
      dodge(g);
      expect(g.count('evade')).toBe(1);
      g.run(wait);
      const tapped = g.run(0.5, (t) => ({ charge: t < 0.05 }), () => g.count('release') > 0);
      expect(g.count('release')).toBe(1);
      expect(tapped).toBeLessThan(0.05);
      g.run(2.5, () => ({}), () => g.count('hit') > 0);
      expect(g.count('hit')).toBe(1);
    }
  });

  it('멈추면 미리 누른 입력과 모으던 힘을 내려놓는다', () => {
    const g = faceOff();
    g.run(1.2, () => ({ charge: true }), () => g.battle.hero.ready);
    g.battle.letGo();
    g.run(0.4);
    expect(g.count('release')).toBe(0);
    expect(g.battle.hero.mode).toBe('free');
  });

  it('다시 싸울 때 지난 판의 기록이 남지 않는다', () => {
    let source = rng(7);
    const g = make(7, () => source());
    const trace = (): string => {
      const from = g.events.length;
      // 되돌리면서도 주사위를 굴린다(옆 포의 첫 발사까지 걸리는 시간)
      source = rng(7);
      g.battle.reset();
      g.battle.engage();
      g.run(40, (t) => ({ slash: Math.floor(t * 60) % 6 === 0 }), () => !g.battle.foeAlive || g.battle.hero.mode === 'down');
      return g.events.slice(from).map((e) => (e.type === 'hit' || e.type === 'tell' ? `${e.type}:${e.move}` : e.type)).join(' ');
    };
    const first = trace();
    for (let again = 0; again < 3; again++) expect(trace()).toBe(first);
  });
});

describe('칼을 거두는 때', () => {
  it('칼을 헛쳐도 1.05초면 다 거두고, 그 앞에 눌러 둔 회피가 곧바로 나간다', () => {
    const r = make(1);
    r.battle.engage();
    r.run(1);
    r.foe.position.set(0, 0, 90);
    r.hush();
    let at = Infinity;
    r.run(1.4, (t) => {
      if (r.battle.hero.mode === 'dash') at = Math.min(at, t);
      return { slash: t === 0, dash: Math.abs(t - 0.85) < 1e-6 };
    });
    expect(r.count('swing')).toBe(1);
    expect(at).toBeGreaterThan(1);
    expect(at).toBeLessThan(1.12);
  });

  it('칼을 왼쪽으로 휘두른 채 새 판을 시작해도, 첫 칼은 언제나 선 자세에서 꺼낸다', () => {
    const r = make(1);
    r.battle.engage();
    r.run(1);
    r.hush();
    r.run(1, (t) => ({ slash: t === 0 }), () => r.battle.heroAttackTime > 0.3 && r.hero.sideOf(BLADE.tip) === 'L');
    expect(r.hero.sideOf(BLADE.tip)).toBe('L');
    r.battle.reset();
    expect(r.hero.sideOf(BLADE.tip)).toBe('R');
  });
});

describe('뼈대', () => {
  it('어떤 동작에서도 숫자가 깨지지 않고, 오른손이 손잡이에서 벗어나지 않는다', () => {
    const g = faceOff();
    let worst = 0;
    const palm = new Vector3();
    g.run(12, (t) => {
      const w = g.hero.rig.weapon.position;
      const h = g.hero.rig.joint('handR');
      palm.set(0, -0.9, 0).applyQuaternion(h.q).add(h.p);
      worst = Math.max(worst, palm.distanceTo(w));
      expect(Number.isFinite(w.x + w.y + w.z)).toBe(true);
      return { slash: Math.floor(t * 60) % 9 === 0, charge: t % 4 > 3, mx: Math.sin(t), dash: Math.floor(t * 60) % 97 === 0 };
    });
    expect(worst).toBeLessThan(1.2);
  });
});

describe('싸움의 맛', () => {
  it('화면이 1초에 30번이든 144번이든 같은 연격이 같은 피해를 준다', () => {
    const damage = [30, 60, 144, 240].map((fps) => {
      const g = faceOff();
      let held = 0;
      g.run(3, () => ({ slash: held++ % Math.round(fps / 8) === 0 }), () => g.count('hit') >= 3, fps);
      return g.battle.foe.max - g.battle.foe.hp;
    });
    expect(damage).toEqual([260, 260, 260, 260]);
  });

  it('달리다 손을 떼면 한 번 긁으며 미끄러지다 서고, 조금 움직이다 서면 긁지 않는다', () => {
    const g = calm();
    g.run(0.5, (t) => (t < 0.1 ? { mx: -1 } : {}));
    expect(g.count('skid')).toBe(0);
    let fastest = 0;
    g.run(0.9, () => {
      fastest = Math.max(fastest, g.hero.velocity.length());
      return { mx: 1 };
    });
    const from = g.hero.position.clone();
    const took = g.run(1.5, () => ({}), () => g.hero.velocity.length() < 1);
    expect(fastest).toBeGreaterThan(30);
    expect(g.count('skid')).toBe(1);
    expect(g.hero.position.distanceTo(from)).toBeGreaterThan(4);
    expect(g.battle.skidding).toBe(false);
    expect(took).toBeLessThan(1);
  });

  it('칼은 맞는 순간에 베는 중이고, 서 있거나 피하는 동안에는 아니다', () => {
    const g = faceOff();
    expect(g.battle.heroCuts).toBe(false);
    let idle = 0;
    let cutting = 0;
    const seen = new Set<number>();
    g.run(2.6, (t) => {
      if (g.battle.heroCuts) cutting++;
      else if (g.battle.hero.mode === 'attack') idle++;
      if (g.count('hit') > seen.size) {
        seen.add(g.count('hit'));
        expect(g.battle.heroCuts).toBe(true);
      }
      return { slash: Math.floor(t * 60) % 8 === 0 };
    }, () => g.count('hit') >= 3);
    expect(cutting).toBeGreaterThan(0);
    // 치켜들고 거두는 동안에는 궤적이 없어야 한다
    expect(idle).toBeGreaterThan(cutting);
    const d = faceOff(2);
    d.run(0.5, (t) => {
      expect(d.battle.heroCuts).toBe(false);
      return { mx: 1, dash: t === 0 };
    });
    expect(d.count('dash')).toBe(1);
  });

  it('느린 동작에서도 화면마다 움직인다', () => {
    const g = faceOff();
    // 착지할 때 걸린 멈춤이 풀린 다음부터 잰다
    g.run(0.3);
    g.battle.slowdown(0.22, 1);
    const times: number[] = [];
    g.run(0.5, () => {
      times.push(g.battle.time);
      return {};
    });
    for (let i = 1; i < times.length; i++) expect(times[i]! - times[i - 1]!).toBeCloseTo(0.22 / 60, 6);
  });

  it('쓰러진 여명에게서 적이 물러난다', () => {
    const g = make(3);
    const pilot = masher();
    g.battle.engage();
    g.run(90, () => pilot(g.battle, 1 / 60), () => g.battle.hero.mode === 'down');
    expect(g.count('hit')).toBeGreaterThan(5);
    // 휘두르던 동작을 마친 다음에 물러난다
    g.run(5);
    expect(g.battle.hero.mode).toBe('down');
    expect(g.battle.distance).toBeGreaterThan(16);
  });
});
