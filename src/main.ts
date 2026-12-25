import { loadPicks } from './audio/picks';
import { prefetch } from './audio/synth';
import { TONGUE, tr } from './core/tongue';
import { Game } from './game/game';
import { Hud, SIGNS, WORDS } from './game/hud';
import { dig, ready } from './gfx/quarry';
import { View } from './gfx/renderer';
import { SLOTS } from './parts/catalog';
import { fresh, type Stock } from './parts/hangar';
import { Store, Unreadable } from './parts/store';
import { heat } from './ui/foundry';

// 영어 글꼴(style.css)과 화면을 읽어 주는 기계가 이것을 본다
document.documentElement.lang = TONGUE;

const boot = document.querySelector<HTMLElement>('#boot')!;
const ui = document.querySelector<HTMLElement>('#ui')!;
const hud = new Hud(ui);
const store = new Store();
// 화면의 틀을 굽는 동안 이쪽에서는 거신과 도시를 짓는다. 굽지 못해도 글과 단추는 그대로 쓴다
const casts = heat(WORDS, SIGNS).catch((error: unknown) => console.error('화면의 틀을 굽지 못했다', error));
// 소리는 처음 누를 때 켜진다. 그때 바로 나오게 고른 녹음과 음악을 미리 받아 둔다. 모두 15MB가 넘어 글꼴과 틀이 온 다음에 부른다
void casts.then(() => prefetch(loadPicks()));
window.addEventListener('pagehide', () => void store.flush());

/** 안내 글이 먼저 그려진 다음에 무거운 일을 시작한다. */
const later = (go: () => void): void => void requestAnimationFrame(() => requestAnimationFrame(go));

/** 밀린 그림을 그릴 틈을 준다. */
const breath = (): Promise<void> => new Promise((go) => setTimeout(go));
/** 불을 넣는 줄의 길이(0~1). */
const heatUp = (k: number): void => boot.style.setProperty('--done', k.toFixed(3));

async function run(stock: Stock): Promise<void> {
  // 가림막은 마우스만 막는다. 다 될 때까지 자판으로도 뒤에 있는 단추를 누르지 못하게 한다
  ui.inert = true;
  // 모양은 일꾼들이 깎는다. 여기서는 다 된 것을 받아 세운다
  await ready('peaks');
  const view = new View(document.querySelector<HTMLCanvasElement>('#view')!);
  heatUp(0.05);
  await breath();
  // 다른 계열의 부품을 입고 나오면 서자마자 드러나므로 그 옷장까지 기다린다
  const garbs = SLOTS.map((slot) => stock.worn[slot].line).filter((line) => line !== 'dawn').map((line) => `${line}Garb` as const);
  await ready('hero', 'mute', 'after', 'muteWounds', 'afterWounds', 'arms', 'limbs', ...garbs);
  const game = new Game(view, hud, ui, stock, store);
  heatUp(0.2);
  await breath();
  // 셰이더는 그래픽 장치가 만들고, 그동안 이쪽에서는 시설을 세운다
  const lit = view.light((k) => heatUp(0.2 + k * 0.7));
  await ready('colossi', 'stage');
  for (const _ of view.raise()) await breath();
  await ready('muteGarb', 'afterGarb');
  game.show.wardrobe.prepare();
  await lit;
  heatUp(0.95);
  await breath();
  // 한 걸음 나아가 카메라와 몸이 자리를 잡은 다음, 싸울 때 쓸 것을 미리 그린다
  game.tick(1 / 60);
  game.show.warm(() => view.render(0, 0));
  // 틀이 다 구워진 다음에 연다. 그래야 첫 화면이 온전한 채로 갈라졌다가 맞물린다
  void casts.then(() => {
    ui.inert = false;
    // 그사이 그래픽 장치와 끊겼으면 그 안내를 남긴다
    if (game.phase === 'title') game.greet();
    boot.classList.add('off');
  });
  let last = performance.now();
  let manual = false;
  const loop = (now: number): void => {
    requestAnimationFrame(loop);
    const real = (now - last) / 1000;
    last = now;
    if (manual) return;
    view.pace(real * 1000);
    game.tick(real);
  };
  requestAnimationFrame(loop);
  if (import.meta.env.DEV) {
    void Promise.all([import('./dev/lab'), import('./dev/ear')]).then(([{ Lab }, { Ear }]) => {
      let ear: InstanceType<typeof Ear> | undefined;
      Object.assign(window, { __dev: { game, lab: new Lab(game, (v) => { manual = v; }), get ear() { return (ear ??= new Ear()); } } });
    });
  }
}

async function start(stock: Stock): Promise<void> {
  try {
    await run(stock);
  } catch (error) {
    console.error(error);
    ui.inert = false;
    boot.classList.add('off');
    const drawable = document.createElement('canvas').getContext('webgl2') !== null;
    hud.fail(tr('시작하지 못했습니다', 'Could not start'), drawable ? tr('조립하다가 오류가 났습니다. 다시 불러와도 같으면 개발자 도구의 콘솔에 원인이 남아 있습니다.', 'Something failed during assembly. If a reload does not help, the console of the developer tools shows the cause.') : tr('이 브라우저에서 3D 그래픽(WebGL2)을 켤 수 없습니다. 하드웨어 가속이 켜져 있는지 확인해 주세요.', 'This browser cannot turn on 3D graphics (WebGL2). Check that hardware acceleration is on.'));
  }
}

const saved = store.load();
// 읽지 못한 채로 시작하면 다음 저장이 모은 부품을 덮어쓴다. 그래서 알리고 멈춘다
saved.catch((error: unknown) => {
  console.error(error);
  boot.classList.add('off');
  const why = error instanceof Error ? error.message : '';
  if (error instanceof Unreadable) {
    hud.fail(tr('부품을 읽지 못했습니다', 'Could not read your parts'), tr(`${why} 처음부터 시작해도 망가진 것은 지우지 않고 따로 남겨 둡니다.`, `${why} If you start over, the damaged save is kept as a separate copy.`), { label: tr('처음부터 시작', 'Start over'), run: () => {
      hud.close();
      boot.classList.remove('off');
      assemble(Promise.resolve(fresh()));
    } });
  } else hud.fail(tr('부품을 읽지 못했습니다', 'Could not read your parts'), tr(`모아 둔 부품은 그대로 있습니다. ${why}`, `The parts you collected are still there. ${why}`));
});

let dug = false;
/** 모양을 일꾼들에게 맡기고 조립을 시작한다. 망가진 부품을 알리고 다시 시작할 때는 이미 맡겼을 수 있다. */
function assemble(stock: Promise<Stock>): void {
  if (!dug) dig();
  dug = true;
  later(() => void stock.then(start, () => {}));
}
if (window.matchMedia('(any-pointer: fine)').matches) assemble(saved);
else {
  boot.classList.add('off');
  hud.handheld(() => {
    hud.close();
    boot.classList.remove('off');
    assemble(saved);
  });
}
