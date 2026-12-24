// 규칙과 연출과 카메라를 함께 돌리는 무대. 화면만 없고, 게임이 한 장을 그리는 차례를 그대로 따른다.
import { PerspectiveCamera, Quaternion, Scene, Texture, Vector2, Vector3, Vector4 } from 'three';
import { vi } from 'vitest';
import { rng } from '../src/core/math';
import { Battle, IDLE, type BattleEvent, type Intent } from '../src/game/battle';
import type { FoeKind } from '../src/game/tune';
import type { Actor } from '../src/mech/actor';
import type { BoneName } from '../src/mech/skeleton';

/** 움직임을 줄이는 설정. 게임은 처음 읽을 때 받은 이것을 계속 본다. */
const quiet = { matches: false };

/** 덤비지 않는 상대와 gap만큼 떨어져 맞선 무대를 연다. calm이면 움직임을 줄인 설정이다. */
export async function stage(kind: FoeKind = 'mute', gap = 9, calm = false) {
  quiet.matches = calm;
  vi.stubGlobal('window', { matchMedia: () => quiet });
  vi.spyOn(await import('../src/gfx/decals'), 'decalTexture').mockReturnValue(new Texture());
  const { Show } = await import('../src/game/show');
  const { Chase } = await import('../src/game/chase');
  const { Game } = await import('../src/game/game');
  type Args = ConstructorParameters<typeof Show>;
  const camera = new PerspectiveCamera(46, 16 / 9, 0.3, 2000);
  const fx = { tint: new Vector3(), radialCenter: new Vector2(), waves: Array.from({ length: 8 }, () => new Vector4()), foeLight: new Vector3(), heart: new Vector3() };
  const ground = { clearScars() {}, crack() {}, tracks: { clear() {}, press() {}, forget() {} } };
  const view = { scene: new Scene(), fxScene: new Scene(), camera, pipeline: { shared: {}, fx }, town: { update() {} }, focus() {}, vents: [new Vector3(50, 0, 0)], ground };
  const mute = new Proxy({}, { get: () => () => 0 });
  const chase = new Chase(camera);
  let clock = 0;
  const show = new Show(view as unknown as Args[0], chase, mute as Args[2], () => mute as ReturnType<Args[3]>, () => clock);
  show.face(kind);
  const events: BattleEvent[] = [];
  let told = 0;
  const battle = new Battle(show.hero, { kind, actor: show.foe }, (e) => events.push(e), rng(3));
  battle.reset();
  battle.engage();
  chase.snap(0, show.hero.position);
  const game = Object.assign(Object.create(Game.prototype) as object, { show, chase, view, mission: null });
  const tell = (): boolean => {
    for (; told < events.length; told++) {
      show.handle(events[told]!);
      Game.prototype['direct'].call(game as never, events[told]!);
    }
    return battle.freeze > 0;
  };
  /** 한 장을 그린다. 게임이 흐른 시간을 돌려준다. */
  const frame = (dt: number, intent: Partial<Intent> = {}): number => {
    clock += dt;
    battle['foeCool'] = battle['slipCool'] = 99;
    battle['sideCool'].fill(99);
    const stepped = battle.play(dt, { ...IDLE, ...intent }, (h) => {
      show.afterStep(h, battle);
      return tell();
    });
    tell();
    const { hero, foe } = show;
    chase.update(dt, hero.position, hero.velocity, battle.foeAlive && battle.foe.mode !== 'drop' ? foe.position : null, 0, 0, 0);
    camera.updateMatrixWorld();
    show.frame(dt, stepped, battle);
    return stepped;
  };
  const near = (away = gap): void => {
    const d = show.foe.position.clone().sub(show.hero.position).setY(0).normalize();
    show.foe.position.copy(show.hero.position).addScaledVector(d, away);
  };
  for (let t = 0; t < 8 && battle.foe.mode !== 'stalk'; t += 1 / 60) frame(1 / 60);
  near();
  for (let t = 0; t < 1.5; t += 1 / 60) frame(1 / 60);
  near();
  events.length = told = 0;
  return { battle, show, chase, camera, events, frame, near };
}

/** 화면에 그려진 뼈의 방향과 자리. 기체를 기준으로 한다. */
export function drawn({ body }: Actor, name: BoneName): { q: Quaternion; p: Vector3 } {
  const { group } = body;
  group.updateMatrixWorld(true);
  const bone = body.bones[name];
  return { q: group.getWorldQuaternion(new Quaternion()).invert().multiply(bone.getWorldQuaternion(new Quaternion())), p: group.worldToLocal(bone.getWorldPosition(new Vector3())) };
}
