import { clean, CUES, type CueId, type Picks } from './catalog';
import bundled from './picks.json';

const SHELF = 'yeomyeong.picks';

/** 이 브라우저에서 고른 것. 고르지 않은 상태로 되돌린 소리는 null로 적어 둔다. */
function shelf(): Record<string, unknown> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SHELF) ?? '{}');
    return typeof raw === 'object' && raw !== null ? { ...raw } : {};
  } catch {
    return {};
  }
}

/**
 * 고른 소리를 읽는다. 개발 서버에서는 picks.json 하나만 보고, 배포본에서는 그 위에 이 브라우저에서 고른 것을 덮는다.
 */
export function loadPicks(file: unknown = bundled): Picks {
  const out = clean(file);
  if (import.meta.env.DEV) return out;
  const own = shelf();
  for (const { id } of CUES) if (own[id] === null) delete out[id];
  return { ...out, ...clean(own) };
}

/** 고른 것 하나를 남긴다. take가 null이면 고르지 않은 상태로 되돌린다. 실패하면 사람이 읽을 까닭을 던진다. */
export async function savePick(cue: CueId, take: string | null): Promise<void> {
  if (import.meta.env.DEV) {
    // 답이 없는 서버를 끝없이 기다리면 뒤에 고른 것도 저장되지 않는다
    const res = await fetch('/__picks', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cue, take }), signal: AbortSignal.timeout(5000) }).catch(() => null);
    if (!res) throw new Error('게임 서버가 켜져 있는지 보고 다시 골라 주세요.');
    if (!res.ok) throw new Error(`파일에 쓰지 못했습니다(${res.status}).`);
    return;
  }
  try {
    localStorage.setItem(SHELF, JSON.stringify({ ...shelf(), [cue]: take }));
  } catch {
    throw new Error('브라우저가 저장을 막고 있습니다.');
  }
}

const put = (picks: Picks, id: CueId, take: string | undefined): void => {
  if (take === undefined) delete picks[id];
  else picks[id] = take;
};

/** 고른 소리들. 고르면 바로 바뀌고, 저장은 고른 차례대로 하나씩 한다. */
export class Ballot {
  /** 지금 고른 것. 게임이 이것을 보고 소리를 낸다. */
  readonly now: Picks;
  /** 저장까지 끝난 것. 저장하지 못하면 여기로 되돌린다. */
  private readonly kept: Picks;
  private readonly last = new Map<CueId, symbol>();
  private line: Promise<void> = Promise.resolve();

  constructor(
    start: Picks = loadPicks(),
    private readonly save: typeof savePick = savePick,
  ) {
    this.now = { ...start };
    this.kept = { ...start };
  }

  /** 저장에 실패하면 되돌리고 까닭을 던진다. 그 사이 같은 소리를 다시 골랐으면 나중 것만 따진다. */
  async choose(cue: CueId, take: string | undefined): Promise<void> {
    const mine = Symbol();
    this.last.set(cue, mine);
    put(this.now, cue, take);
    const job = this.line.then(() => this.save(cue, take ?? null)).then(() => put(this.kept, cue, take));
    this.line = job.catch(() => {});
    try {
      await job;
    } catch (error) {
      if (this.last.get(cue) !== mine) return;
      put(this.now, cue, this.kept[cue]);
      throw error;
    }
  }
}
