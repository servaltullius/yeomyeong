// 재는 집게. 조준 고리의 네 턱이 상대의 몸을 덮지 않고, 피할 때를 재는 동안 흔들리지 않는지 본다.
import { BoxGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, SphereGeometry, Vector3, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { BITE, Caliper, DISC, chord } from '../src/game/caliper';
import type { Box } from '../src/game/dials';
import { girth } from '../src/game/girth';
import { JAW } from '../src/ui/fittings';

const FREE: Box = [-2000, -2000, 2000, 2000];
const settle = (c: Caliper, body: Box, room = FREE, hall: Box | null = null, seconds = 4): void => {
  for (let t = 0; t < seconds; t += 1 / 60) c.step(1 / 60, [(body[0] + body[2]) / 2, (body[1] + body[3]) / 2], body, room, hall);
};
/** 네 턱의 호가 지나는 점들. 안쪽 날까지 본다. */
const steel = (c: Caliper, spread = 0): (readonly [x: number, y: number])[] => c.jaws(spread).flatMap(({ x, y, mid }) => Array.from({ length: 19 }, (_, i) => {
  const a = ((mid - 45 + i * 5) * Math.PI) / 180;
  return [x + Math.cos(a) * JAW.bite, y + Math.sin(a) * JAW.bite] as const;
}));
const inside = ([x, y]: readonly [number, number], [l, t, r, b]: Box): boolean => x > l + 1 && x < r - 1 && y > t + 1 && y < b - 1;

describe('재는 집게', () => {
  it('작은 것을 물면 네 턱이 한 고리로 닫힌다', () => {
    const c = new Caliper();
    settle(c, [-300, -300, 300, 300]);
    settle(c, [100, 40, 140, 100]);
    for (const { x, y } of c.jaws(0)) expect([x, y].map(Math.round)).toEqual([120, 70]);
  });

  it.each<[string, Box]>([['보통 거리', [-60, -120, 220, 170]], ['무기를 치켜든 상대', [-40, -260, 210, 170]], ['코앞의 상대', [-250, -240, 330, 320]], ['옆으로 누운 상대', [-400, 60, 200, 190]]])('%s의 몸 위에는 턱이 얹히지 않는다', (_, body) => {
    const c = new Caliper();
    settle(c, body);
    for (const spread of [0, 26]) expect(steel(c, spread).filter((p) => inside(p, body))).toEqual([]);
    expect(c.jaws(0).every(({ jam }) => jam < 0.01)).toBe(true);
  });

  it('무기를 치켜들면 0.15초 안에 비켜나고, 내린 뒤에는 천천히 다문다', () => {
    const c = new Caliper();
    const [low, high]: Box[] = [[-120, -120, 120, 150], [-120, -320, 120, 150]];
    settle(c, low!);
    const at = (): number => c.frame[1];
    for (let i = 0; i < 9; i++) c.step(1 / 60, [0, 0], high!, FREE, null);
    expect(at()).toBeLessThan(-310);
    for (let i = 0; i < 9; i++) c.step(1 / 60, [0, 0], low!, FREE, null);
    expect(at()).toBeLessThan(-200);
  });

  it('화면 가득 벌어졌던 턱도 0.4초 안에 몸 곁으로 돌아온다. 화면이 초당 몇 장이든 같다', () => {
    const left = (fps: number, seconds: number): number => {
      const c = new Caliper();
      settle(c, [-790, -120, 120, 150]);
      for (let i = 0; i < Math.round(seconds * fps); i++) c.step(1 / fps, [0, 0], [-120, -120, 120, 150], FREE, null);
      return c.frame[0];
    };
    expect(left(60, 0)).toBeLessThan(-780);
    expect(left(60, 0.4)).toBeGreaterThan(-210);
    for (const fps of [30, 120, 240]) expect(Math.abs(left(fps, 0.2) - left(60, 0.2))).toBeLessThan(1);
  });

  /** 네 턱이 이루는 네모의 반지름. 폭과 높이가 다르면 원이 아니다. */
  const disc = (c: Caliper): number => {
    const [l, t, r, b] = c.frame;
    expect(r - l).toBeCloseTo(b - t);
    return (r - l) / 2;
  };

  it.each<[string, Box]>([['웅크린 상대', [-120, -140, 120, 140]], ['옆으로 벌린 상대', [-190, -60, 150, 90]], ['멀리 있는 상대', [-30, -40, 30, 40]], ['코앞의 상대', [-420, -330, 420, 330]]])('승부수가 시작되면 0.3초 안에 %s를 두고도 네 턱이 비슷한 크기의 원으로 맞물린다', (_, body) => {
    const c = new Caliper();
    // 재기 전의 턱은 크게 벌어져 있을 수도, 다물려 있을 수도 있다
    for (const before of [[-420, -200, 300, 330], [-30, -40, 30, 40]] as const) {
      settle(c, before);
      settle(c, body, FREE, FREE, 0.3);
      expect(c.round).toBeGreaterThan(0.99);
      settle(c, body, FREE, FREE, 1);
      expect(disc(c)).toBeGreaterThan(DISC.least - 1);
      expect(disc(c)).toBeLessThan(DISC.most + 1);
    }
  });

  it('승부수를 재는 원은 치켜든 무기를 품고, 재는 동안 줄지 않는다', () => {
    const c = new Caliper();
    const [crouch, raised, swung]: Box[] = [[-100, -120, 100, 120], [-100, -190, 100, 120], [-100, -120, 100, 120]];
    settle(c, crouch!);
    settle(c, crouch!, FREE, FREE, 1);
    const small = disc(c);
    settle(c, raised!, FREE, FREE, 1);
    const big = disc(c);
    expect(big).toBeGreaterThan(small + 10);
    expect(c.frame[1]).toBeLessThan(-190);
    settle(c, swung!, FREE, FREE, 1);
    expect(disc(c)).toBeCloseTo(big);
    // 바로 앞에 붙으면 턱이 몸 위에 얹혀 흐려지고, 물러나면 원이 커진 채로도 다시 또렷하다
    settle(c, [-400, -330, 400, 330], FREE, FREE, 1);
    expect(c.jaws(0).every(({ jam }) => jam > 0.9)).toBe(true);
    settle(c, swung!, FREE, FREE, 1);
    expect(c.jaws(0).every(({ jam }) => jam < 0.01)).toBe(true);
    expect(disc(c)).toBeCloseTo(DISC.most, 0);
    // 끝나면 몸에 맞춰 돌아온다
    settle(c, crouch!);
    expect(c.frame[2]).toBeLessThan(130);
  });

  it('승부수를 재는 원은 상대가 화면 끝에 있어도 자리 안에 온전히 든다', () => {
    const hall: Box = [-700, -360, 700, 300];
    for (const x of [-760, 0, 760]) for (const y of [-430, 0, 430]) {
      const c = new Caliper();
      settle(c, [x - 160, y - 160, x + 160, y + 160], FREE, hall);
      disc(c);
      const [l, t, r, b] = c.frame;
      expect(l > hall[0] - 1 && t > hall[1] - 1 && r < hall[2] + 1 && b < hall[3] + 1, `${x},${y}: ${c.frame.map(Math.round)}`).toBe(true);
    }
  });

  it('자리가 모자라면 자리 안에 서고, 얼마나 밀려들었는지 알린다', () => {
    const c = new Caliper();
    const room: Box = [-640, -230, 580, 380];
    settle(c, [-200, -400, 200, 300], room);
    const [top, right, low, left] = c.jaws(26);
    expect(c.frame[1]).toBeCloseTo(-230);
    expect(top!.y - JAW.bite).toBeCloseTo(-230);
    expect(top!.jam).toBe(1);
    expect([right!.jam, low!.jam, left!.jam]).toEqual([0, 0, 0]);
    // 겨눈 것이 화면 끝에 있어도 고리보다 좁게 물지 않는다
    settle(c, [900, 500, 960, 560], room);
    const [l, t, r, b] = c.frame;
    expect([r, b]).toEqual([580, 380]);
    expect([r - l, b - t].map(Math.round)).toEqual([BITE * 2, BITE * 2]);
  });

  it('화면이 초당 몇 장이든 같은 데에 선다', () => {
    const run = (rate: number): Box => {
      const c = new Caliper();
      for (let i = 0; i < rate * 0.5; i++) c.step(1 / rate, [40, 10], [-160, -200, 240, 220], FREE, null);
      return c.frame;
    };
    const [slow, fast] = [run(30), run(240)];
    slow.forEach((v, i) => expect(Math.abs(v - fast[i]!)).toBeLessThan(0.5));
  });
});

describe('몸의 둘레', () => {
  const paint = new MeshBasicMaterial();
  /** view로 본 몸의 네모. */
  const seen = (root: Object3D, view: Matrix4, soil = -Infinity): number[] => {
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    girth(root, view, soil, (_, left, top, right, low) => void [Math.min(box[0]!, left), Math.min(box[1]!, low), Math.max(box[2]!, right), Math.max(box[3]!, top)].forEach((v, i) => (box[i] = v)));
    return box;
  };
  /** 몸의 양 끝. 앞과 옆에서 원근 없이 보아 세 축을 얻는다. */
  const span = (root: Object3D): Vector3[] => {
    const [x0, y0, x1, y1] = seen(root, new Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1));
    const [z0, , z1] = seen(root, new Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1));
    return [new Vector3(x0, y0, z0), new Vector3(x1, y1, z1)];
  };

  it('팔에 매단 무기의 끝까지 넣고, 감춘 것과 떼로 그리는 것은 뺀다', () => {
    const body = new Group();
    body.position.set(10, 0, 0);
    const arm = new Group();
    arm.position.y = 5;
    arm.rotation.z = Math.PI / 2;
    const maul = new Mesh(new BoxGeometry(1, 8, 1), paint);
    maul.position.y = 4;
    const hidden = new Mesh(new BoxGeometry(100, 100, 100), paint);
    hidden.visible = false;
    arm.add(maul);
    body.add(new Mesh(new BoxGeometry(4, 10, 2), paint), arm, hidden, new InstancedMesh(new BoxGeometry(90, 90, 90), paint, 3));
    const [least, most] = span(body);
    expect(least!.toArray().map((n) => +n.toFixed(3))).toEqual([2, -5, -1]);
    expect(most!.toArray().map((n) => +n.toFixed(3))).toEqual([12, 5.5, 1]);
  });

  it('점이 많은 둥근 모양도 끝을 5% 안으로 짚는다', () => {
    const body = new Group();
    body.add(new Mesh(new SphereGeometry(10, 96, 64), paint));
    for (const at of span(body)) for (const n of at.toArray()) expect(Math.abs(Math.abs(n) - 10)).toBeLessThan(0.5);
  });

  it('돌고 늘어난 조각도 카메라로 옮긴 여덟 귀퉁이와 같은 네모를 얻는다', () => {
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    eye.position.set(30, 25, 60);
    eye.lookAt(0, 8, 0);
    eye.updateMatrixWorld();
    const view = new Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    const body = new Group();
    body.position.set(4, 1, -6);
    body.rotation.set(0.3, 1.1, -0.4);
    const block = new Mesh(new BoxGeometry(6, 14, 3), paint);
    block.position.set(-2, 7, 3);
    block.rotation.set(-0.7, 0.2, 0.9);
    block.scale.set(1, 1.6, 0.5);
    body.add(block);
    const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => new Vector3(x * 3, y * 7, z * 1.5))));
    for (const soil of [-Infinity, 5]) {
      const got = seen(body, view, soil);
      const dots = corners.map((p) => p.clone().applyMatrix4(block.matrixWorld)).map((p) => p.setY(Math.max(p.y, soil)).project(eye));
      const want = [Math.min(...dots.map(({ x }) => x)), Math.min(...dots.map(({ y }) => y)), Math.max(...dots.map(({ x }) => x)), Math.max(...dots.map(({ y }) => y))];
      got.forEach((v, i) => expect(v).toBeCloseTo(want[i]!, 5));
    }
  });

  it('카메라의 뒤에 있는 조각은 화면에 자리가 없다', () => {
    const eye = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
    eye.updateMatrixWorld();
    const body = new Group();
    const back = new Mesh(new BoxGeometry(2, 2, 2), paint);
    back.position.z = 20;
    body.add(back);
    const view = new Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
    expect(seen(body, view)[0]).toBe(Infinity);
    back.position.z = -20;
    expect(seen(body, view)[0]).toBeLessThan(0);
  });
});

describe('몸을 가로지르는 선', () => {
  const box: Box = [-100, -50, 100, 50];

  it('네모 안에 드는 토막만 가려낸다', () => {
    expect(chord([-200, 0], [200, 0], box)).toEqual([0.25, 0.75]);
    expect(chord([0, 0], [0, 100], box)).toEqual([0, 0.5]);
    expect(chord([-50, -20], [50, 20], box)).toEqual([0, 1]);
    // 귀퉁이를 비스듬히 스친다
    const [a, b] = chord([50, -100], [150, 0], box);
    expect([a, b]).toEqual([0, 0]);
  });

  it('닿지 않거나 나란히 비켜 가면 토막이 없다', () => {
    expect(chord([-200, 80], [200, 80], box)).toEqual([0, 0]);
    expect(chord([150, -200], [150, 200], box)).toEqual([0, 0]);
    expect(chord([200, 0], [400, 0], box)).toEqual([0, 0]);
    expect(chord([300, 300], [300, 300], box)).toEqual([0, 0]);
  });
});
