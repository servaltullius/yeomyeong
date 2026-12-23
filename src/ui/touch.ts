/** 화면의 단추가 내는 소리. tick은 고른 줄이 바뀔 때, seat은 눌러 정할 때 난다. */
export type Touch = 'tick' | 'seat';

/** 손이 움직인 지 이만큼 안에 바뀐 것만 손으로 바꾼 것으로 친다(ms). 화면이 스스로 옮긴 초점에는 소리를 내지 않는다. */
const HAND = 90;
/** 누른 소리가 나고 이만큼은 눈금 소리를 내지 않는다(ms). 눌러서 바뀐 화면이 한 번 더 딸깍이지 않게 한다. */
const REST = 140;

/**
 * root 안의 단추를 짚거나 누를 때마다 소리를 낸다. mute에 맞는 것 안에서는 내지 않는다.
 * 돌려주는 함수는 다른 소리를 이미 냈다고 알린다. 그 누름에는 seat을 겹쳐 내지 않는다.
 */
export function listen(root: HTMLElement, mute: string, play: (id: Touch) => void): () => void {
  let hand = -Infinity;
  let rung = -Infinity;
  let on = '';
  let due = 0;
  const ring = (): void => {
    rung = performance.now();
    clearTimeout(due);
  };
  const button = (e: Event): HTMLButtonElement | null => {
    const b = e.target instanceof Element ? e.target.closest('button') : null;
    return b && !b.closest(mute) ? b : null;
  };
  const point = (e: Event): void => {
    const b = button(e);
    if (!b) return;
    // 같은 줄을 다시 그린 것은 바뀐 것이 아니다
    const name = b.dataset['do'] ?? b.textContent ?? '';
    const now = performance.now();
    if (name === on) return;
    on = name;
    if (now - hand >= HAND || now - rung <= REST) return;
    // 누른 단추가 초점을 옮긴 것일 수 있다. 이번 누름이 다 끝난 뒤에 낸다
    clearTimeout(due);
    due = window.setTimeout(() => play('tick'));
  };
  for (const type of ['pointermove', 'keydown']) window.addEventListener(type, () => { hand = performance.now(); }, { capture: true, passive: true });
  root.addEventListener('focusin', point);
  root.addEventListener('pointerover', point);
  root.addEventListener('click', (e) => {
    // 이 누름이 온 뒤에 난 소리는 그 일이 낸 것이다
    if (!button(e) || rung >= e.timeStamp) return;
    ring();
    play('seat');
  });
  return ring;
}
