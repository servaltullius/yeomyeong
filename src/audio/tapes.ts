import reels from 'virtual:reels';

/** 녹음으로 만든 소리들. 이름마다 조금씩 다른 변형이 여러 개다. */
export type Tapes = Map<string, readonly AudioBuffer[]>;

/** recorded는 겹쳐 만든 것, originals는 전문가가 완성한 것을 잘라 내기만 한 것이다. originals는 이용 약관 때문에 git에 올리지 않아 없을 수 있다. */
const FILES = Object.keys(reels);
/** 답이 없는 서버를 끝없이 기다리지 않는다. 배포본의 묶음(9MB쯤)을 1Mbps 회선으로도 받을 만큼은 준다. */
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

/** 녹음 파일을 미리 내려받는다. 처음 누르기 전에 불러 두면 첫 소리부터 나온다. */
export function fetchTapes(): void {
  for (const { url } of Object.values(reels)) void download(url);
}

/** 녹음을 풀어 into에 채운다. 준비된 소리부터 쓸 수 있다. 이름마다, 변형을 하나라도 읽었는지 알려 준다. */
export function loadTapes(ctx: BaseAudioContext, into: Tapes): Map<string, Promise<boolean>> {
  const read = async (path: string): Promise<AudioBuffer | null> => {
    const { url, from, to } = reels[path]!;
    const bytes = await download(url);
    try {
      // 풀면서 원본을 가져가 버리므로 제 구간만 베껴 준다
      return bytes && (await ctx.decodeAudioData(bytes.slice(from, to)));
    } catch (error) {
      console.warn(`녹음을 풀지 못했다: ${path}`, error);
      return null;
    }
  };
  return new Map([...REELS].map(([name, paths]) => [name, Promise.all(paths.map(read)).then((all) => {
    const takes = all.filter((b) => b !== null);
    if (takes.length > 0) into.set(name, takes);
    return takes.length > 0;
  })]));
}
