/** 덮개 화면의 단추. */
export interface Act {
  label: string;
  key?: string;
  run: () => void;
}

/** 늘어놓은 단추들. 고른 것은 언제나 하나이고, 마우스와 화살표가 같은 것을 옮긴다. picked는 고른 차례를 듣는다. */
export function menu(acts: readonly Act[], picked: (at: number) => void): HTMLElement {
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
  const pick = (on: HTMLButtonElement): void => {
    for (const b of buttons) b.classList.toggle('on', b === on);
    if (document.activeElement !== on) on.focus({ preventScroll: true });
    picked(buttons.indexOf(on));
  };
  nav.addEventListener('keydown', (e) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code];
    if (!by) return;
    e.preventDefault();
    pick(buttons[(buttons.findIndex((b) => b.classList.contains('on')) + by + buttons.length) % buttons.length]!);
  });
  nav.append(...buttons);
  buttons[0]?.classList.add('on');
  return nav;
}
