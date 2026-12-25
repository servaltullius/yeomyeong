import reels from 'virtual:reels';

/** 녹음으로 만든 소리들. 이름마다 조금씩 다른 변형이 여러 개다. */
export type Tapes = Map<string, readonly AudioBuffer[]>;

/** recorded는 CC0 녹음으로만 만든 것이고, originals는 이용 약관 때문에 git에 올리지 않는 것이라 없을 수 있다. */
const FILES = Object.keys(reels);
/** 답이 없는 서버를 끝없이 기다리지 않는다. 배포본의 큰 묶음(9MB쯤)을 1Mbps 회선으로도 받을 만큼은 준다. */
const PATIENCE = 120000;

/** 파일 이름 끝의 번호가 변형이다: hit_fist_01.ogg */
const nameOf = (path: string): string | undefined => /([a-z_]+)_\d+\.ogg$/.exec(path)?.[1];

/** 소리마다 변형 파일들. 이름이 다르게 생긴 파일은 쓰지 않는다. */
const REELS = Map.groupBy(FILES.filter(nameOf), (path) => nameOf(path)!);

const fetched = new Map<string, Promise<ArrayBuffer | null>>();

/** 주소 하나를 받는다. 이미 받았으면 그것을 주고, 받지 못했으면 다음에 다시 받는다. */
function download(url: string): Promise<ArrayBuffer | null> {
  let file = fetched.get(url);
  if (!file) {
    file = fetch(url, { signal: AbortSignal.timeout(PATIENCE), priority: 'low' }).then((res) => {
      if (!res.ok) throw new Error(`${res.status}`);
      return res.arrayBuffer();
    }).catch((error: unknown) => {
      console.warn(`녹음을 읽지 못했다: ${url}`, error);
      fetched.delete(url);
      return null;
    });
    fetched.set(url, file);
  }
  return file;
}

/** 이 컴퓨터에 파일이 있는 녹음인가. */
export const has = (name: string): boolean => REELS.has(name);

/** 녹음 파일을 미리 내려받는다. 처음 누르기 전에 불러 두면 첫 소리부터 나온다. 다 받거나 못 받으면 끝난다. */
export async function fetchTapes(names: readonly string[]): Promise<void> {
  await Promise.all([...new Set(names.flatMap((name) => REELS.get(name) ?? []).map((path) => reels[path]!.url))].map(download));
}

/** 녹음을 이름으로 꺼내는 자리. 부른 것만 받아 풀고, 다 푼 것부터 into에 채운다. */
export class Shelf {
  private readonly jobs = new Map<string, Promise<boolean>>();

  constructor(
    private readonly ctx: BaseAudioContext,
    private readonly into: Tapes,
  ) {}

  /** 변형을 하나라도 읽었는지 알려 준다. 읽지 못한 것은 다음에 부르면 다시 읽는다. */
  read(name: string): Promise<boolean> {
    let job = this.jobs.get(name);
    if (!job) {
      const mine = Promise.all((REELS.get(name) ?? []).map((path) => this.open(path))).then((all) => {
        const takes = all.filter((b) => b !== null);
        // 읽는 사이에 버린 것은 채우지 않는다
        if (this.jobs.get(name) !== mine) return false;
        if (takes.length > 0) this.into.set(name, takes);
        else this.jobs.delete(name);
        return takes.length > 0;
      });
      this.jobs.set(name, (job = mine));
    }
    return job;
  }

  /** 풀어 둔 것을 버린다. 받아 둔 파일은 남아, 다시 부르면 풀기만 한다. */
  drop(name: string): void {
    this.jobs.delete(name);
    this.into.delete(name);
  }

  private async open(path: string): Promise<AudioBuffer | null> {
    const { url, from, to } = reels[path]!;
    const bytes = await download(url);
    try {
      // 풀면서 원본을 가져가 버리므로 제 구간만 베껴 준다
      return bytes && (await this.ctx.decodeAudioData(bytes.slice(from, to)));
    } catch (error) {
      console.warn(`녹음을 풀지 못했다: ${path}`, error);
      return null;
    }
  }
}
