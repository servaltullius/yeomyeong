import { MOST, type Volume } from '../audio/volume';
import { tr } from '../core/tongue';

/** 크기를 옮기는 두 줄. */
const ROWS = [['all', tr('소리 전체', 'Volume')], ['music', tr('음악', 'Music')]] as const;

/** 듣는 크기를 고르는 계기. 움직이는 동안 소리가 바로 바뀐다. 줄마다 놓일 자리는 고리가 정한다. */
export class Faders {
  readonly lines: readonly HTMLElement[];
  readonly inputs: readonly HTMLElement[];
  private readonly rows: readonly { readonly of: (typeof ROWS)[number][0]; readonly row: HTMLElement; readonly input: HTMLInputElement; readonly mark: HTMLOutputElement }[];

  constructor(private volume: Volume, tune: (volume: Volume) => void) {
    this.rows = ROWS.map(([of, name]) => {
      const row = document.createElement('label');
      row.className = 'fader';
      row.innerHTML = `<span>${name}</span><input type="range" min="0" max="${MOST}" step="1"><output></output>`;
      const input = row.querySelector('input')!;
      input.addEventListener('input', () => {
        const to = { ...this.volume, [of]: input.valueAsNumber };
        // 꺼 둔 음악의 크기를 옮기면 다시 듣겠다는 뜻이다
        tune(of === 'music' ? { ...to, silent: false } : to);
      });
      row.addEventListener('pointermove', () => input.focus({ preventScroll: true }));
      return { of, row, input, mark: row.querySelector('output')! };
    });
    this.lines = this.rows.map(({ row }) => row);
    this.inputs = this.rows.map(({ input }) => input);
    this.show(volume);
  }

  show(volume: Volume): void {
    this.volume = volume;
    for (const { of, input, mark } of this.rows) {
      const at = of === 'music' && volume.silent ? 0 : volume[of];
      input.valueAsNumber = at;
      input.style.setProperty('--at', String(at / MOST));
      mark.textContent = at === 0 ? tr('꺼짐', 'Off') : String(at);
    }
  }
}
