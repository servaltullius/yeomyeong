/** 덮개 화면의 단추. */
export interface Act {
  label: string;
  key?: string;
  run: () => void;
}

/** 늘어놓은 단추들. 고른 것은 언제나 하나이고, 마우스와 화살표가 같은 것을 옮긴다. picked는 고른 차례를 듣는다.
 *  below는 단추들 아래에 이어지는 계기다. 위아래 화살표로 드나들고, 좌우 화살표는 계기의 값을 옮긴다. */
export function menu(acts: readonly Act[], picked: (at: number) => void, below: readonly HTMLElement[] = []): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'menu';
  const buttons = acts.map(({ label, key, run }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `${label}${key ? `<kbd>${key}</kbd>` : ''}`;
    b.addEventListener('click', run, { once: true });
    b.addEventListener('pointermove', () => pick(b));
    b.addEventListener('focus', () => pick(b));
    return b;
  });
  const stops: readonly HTMLElement[] = [...buttons, ...below];
  let at = 0;
  const pick = (on: HTMLElement): void => {
    at = stops.indexOf(on);
    for (const b of buttons) b.classList.toggle('on', b === on);
    if (document.activeElement !== on) on.focus({ preventScroll: true });
    picked(at);
  };
  const walk = (e: KeyboardEvent, by: number | undefined): void => {
    if (!by) return;
    e.preventDefault();
    pick(stops[(at + by + stops.length) % stops.length]!);
  };
  nav.addEventListener('keydown', (e) => walk(e, { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code]));
  for (const stop of below) {
    stop.addEventListener('focus', () => pick(stop));
    stop.addEventListener('keydown', (e) => walk(e, { ArrowDown: 1, ArrowUp: -1 }[e.code]));
  }
  nav.append(...buttons);
  buttons[0]?.classList.add('on');
  return nav;
}
