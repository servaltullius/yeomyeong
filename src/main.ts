import { fetchTapes } from './audio/tapes';
import { Game } from './game/game';
import { Hud } from './game/hud';
import { fresh, type Stock } from './parts/hangar';
import { Store, Unreadable } from './parts/store';

const boot = document.querySelector<HTMLElement>('#boot')!;
const ui = document.querySelector<HTMLElement>('#ui')!;
const hud = new Hud(ui);
const store = new Store();
// 소리는 처음 누를 때 켜진다. 그때 바로 나오게 녹음을 미리 받아 둔다
fetchTapes();
window.addEventListener('pagehide', () => void store.flush());

function run(stock: Stock): void {
  const game = new Game(document.querySelector<HTMLCanvasElement>('#view')!, hud, ui, stock, store);
  // 한 걸음 나아가 카메라와 몸이 자리를 잡은 다음, 싸울 때 쓸 것을 미리 그린다
  game.tick(1 / 60);
  game.show.warm(() => game.view.render(0, 0));
  boot.classList.add('off');
  let last = performance.now();
  let manual = false;
  const loop = (now: number): void => {
    requestAnimationFrame(loop);
    const real = (now - last) / 1000;
    last = now;
    if (!manual) game.tick(real);
  };
  requestAnimationFrame(loop);
  if (import.meta.env.DEV) {
    void Promise.all([import('./dev/lab'), import('./dev/ear')]).then(([{ Lab }, { Ear }]) => {
      let ear: InstanceType<typeof Ear> | undefined;
      Object.assign(window, { __dev: { game, lab: new Lab(game, (v) => { manual = v; }), get ear() { return (ear ??= new Ear()); } } });
    });
  }
}

function start(stock: Stock): void {
  try {
    run(stock);
  } catch (error) {
    console.error(error);
    boot.classList.add('off');
    const drawable = document.createElement('canvas').getContext('webgl2') !== null;
    hud.fail('시작하지 못했습니다', drawable ? '기체를 조립하다가 오류가 났습니다. 다시 불러와도 같으면 개발자 도구의 콘솔에 원인이 남아 있습니다.' : '이 브라우저에서 3D 그래픽(WebGL2)을 켤 수 없습니다. 하드웨어 가속이 켜져 있는지 확인해 주세요.');
  }
}

const saved = store.load();
// 읽지 못한 채로 시작하면 다음 저장이 모은 부품을 덮어쓴다. 그래서 알리고 멈춘다
saved.catch((error: unknown) => {
  console.error(error);
  boot.classList.add('off');
  const why = error instanceof Error ? error.message : '';
  if (error instanceof Unreadable) {
    hud.fail('부품을 읽지 못했습니다', `${why} 처음부터 시작해도 망가진 것은 지우지 않고 따로 남겨 둡니다.`, { label: '처음부터 시작', run: () => {
      hud.close();
      start(fresh());
    } });
  } else hud.fail('부품을 읽지 못했습니다', `모아 둔 부품은 그대로 있습니다. ${why}`);
});

// 안내 글이 먼저 그려진 다음에 무거운 조립을 시작한다
const assemble = (): void => void requestAnimationFrame(() => requestAnimationFrame(() => void saved.then(start, () => {})));
if (window.matchMedia('(any-pointer: fine)').matches) assemble();
else {
  boot.classList.add('off');
  hud.handheld(() => {
    hud.close();
    boot.classList.remove('off');
    assemble();
  });
}
