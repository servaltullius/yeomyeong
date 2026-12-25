import { existsSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { crate, CRATES } from './src/audio/front.ts';

const FILE = fileURLToPath(new URL('./src/audio/choices.json', import.meta.url));
const SAVE = fileURLToPath(new URL('./save/', import.meta.url));
const STOCK = `${SAVE}hangar.json`;
const AUDIO = fileURLToPath(new URL('./src/audio/', import.meta.url));
const OWN = fileURLToPath(new URL('./private/lore.ts', import.meta.url));
/** 제목의 글자. 혼자 쓰는 판의 것은 이름표와 함께 둔다. */
const TITLE_FACE = fileURLToPath(new URL('./src/ui/fonts/title.woff2', import.meta.url));
const OWN_FACE = fileURLToPath(new URL('./private/title.woff2', import.meta.url));

/** 쓰다가 끊겨도 앞의 것이 남게, 다 쓴 다음에 바꿔 넣는다. */
async function swap(file, text) {
  const draft = `${file}.tmp`;
  try {
    await writeFile(draft, text);
    await rename(draft, file);
  } catch (error) {
    await rm(draft, { force: true });
    throw error;
  }
}

/** 한 번에 하나씩 한다. 앞의 것이 실패해도 다음 것은 한다. */
function queue() {
  let turn = Promise.resolve();
  return (job) => {
    const mine = turn.then(job);
    turn = mine.catch(() => {});
    return mine;
  };
}

/** 본문을 JSON으로 읽는다. 받을 수 없으면 상태 번호를 던진다. */
async function body(req, limit) {
  // 다른 사이트가 몰래 보내지 못하게, 이 페이지가 보내는 꼴만 받는다
  if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') throw 405;
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > limit) throw 413;
    parts.push(part);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString('utf8'));
  } catch {
    throw 400;
  }
}

/** 소리 고르는 방에서 고른 것을 src/audio/choices.json에 적는다. 개발 서버에서만 켜진다. */
function picks() {
  const inTurn = queue();

  /** 받아들일 수 없는 이름이면 적지 않고 false를 돌려준다. */
  const write = async (server, change) => {
    // 어떤 소리와 안이 있는지는 게임의 목록에 묻는다
    const { clean } = await server.environments.ssr.runner.import('/src/audio/catalog.ts');
    const cue = change?.cue;
    if (typeof cue !== 'string') return false;
    const undo = change.take === null;
    const wanted = clean({ [cue]: undo ? 'none' : change.take });
    if (!Object.hasOwn(wanted, cue)) return false;
    const all = { ...clean(JSON.parse(await readFile(FILE, 'utf8'))), ...wanted };
    if (undo) delete all[cue];
    await swap(FILE, `${JSON.stringify(all, null, 2)}\n`);
    return true;
  };

  return {
    name: 'yeomyeong-picks',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__picks', async (req, res) => {
        const end = (status) => {
          res.statusCode = status;
          res.end();
        };
        try {
          const change = await body(req, 200);
          end((await inTurn(() => write(server, change))) ? 204 : 400);
        } catch (error) {
          if (typeof error === 'number') return end(error);
          server.config.logger.error(`고른 소리를 적지 못했다: ${error}`);
          end(500);
        }
      });
    },
    // 고를 때마다 게임이 새로 열리지 않게 한다. 새 값은 다음에 열 때 읽는다
    hotUpdate({ file }) {
      if (file.includes('/src/audio/choices.json')) return [];
    },
  };
}

/** 모은 부품을 save/hangar.json에 남긴다. 개발 서버에서만 켜진다. */
function stock() {
  const inTurn = queue();

  /** 저장된 글. 아직 없으면 null이다. */
  const load = () => readFile(STOCK, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });

  /** 남아 있는 글의 표시가 창이 본 것(seen) 가운데 있을 때만 바꾼다. 읽지 못하는 것이 섞인 글은 덮어쓰기 전에 옆에 남긴다. */
  const store = async (server, { parse, mark }, text, seen) => {
    const old = await load();
    if (!seen.includes(mark(old))) throw 412;
    await mkdir(SAVE, { recursive: true });
    if (old !== null && !parse(old).intact) {
      const aside = `${SAVE}hangar.broken-${Date.now()}.json`;
      await copyFile(STOCK, aside);
      server.config.logger.warn(`저장 파일에 읽지 못한 것이 있어 ${aside}에 남겼다`);
    }
    await swap(STOCK, text);
  };

  return {
    name: 'yeomyeong-stock',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__stock', async (req, res) => {
        const end = (status, text) => {
          res.statusCode = status;
          res.setHeader('cache-control', 'no-store');
          res.end(text);
        };
        try {
          const hangar = await server.environments.ssr.runner.import('/src/parts/hangar.ts');
          if (req.method === 'GET') {
            const text = await inTurn(load);
            res.setHeader('etag', hangar.mark(text));
            if (text === null) return end(204);
            res.setHeader('content-type', 'application/json');
            return end(200, text);
          }
          const text = JSON.stringify(await body(req, 65536));
          // 하나라도 빠지면 적지 않는다. 조용히 잃는 것보다 알리는 편이 낫다
          if (!hangar.parse(text).intact) return end(400);
          const seen = (req.headers['if-match'] ?? '').split(', ');
          await inTurn(() => store(server, hangar, text, seen));
          end(204);
        } catch (error) {
          if (typeof error === 'number') return end(error);
          server.config.logger.error(`부품을 저장하지 못했다: ${error}`);
          end(500);
        }
      });
    },
  };
}

/**
 * 소리 파일 목록(virtual:reels). 개발 서버는 파일마다 주소를 주고, 배포본은 몇 묶음으로 합친다. 무엇을 어느 묶음에 담는지는 src/audio/front.ts가 정한다.
 * originals의 이용 약관은 게임에 넣는 것만 허락하고 소리 파일로 내주는 것은 막는다. 받아 오는 횟수도 준다.
 */
function reels() {
  const ID = 'virtual:reels';
  const INSIDE = `\0${ID}`;
  let building = false;

  const pack = async () => {
    const files = [];
    for (const folder of ['recorded', 'originals']) {
      const names = await readdir(`${AUDIO}${folder}`).catch((error) => {
        // originals는 git에 없으므로 받은 그대로 빌드하면 없을 수 있다
        if (error.code === 'ENOENT') return [];
        throw error;
      });
      for (const file of names.filter((n) => n.endsWith('.ogg')).sort()) {
        // 게임이 쓰지 않는 파일이 묶음에 섞여 나가지 않게 한다
        const [, name] = /^([a-z_]+)_\d+\.ogg$/.exec(file) ?? [];
        if (!name) throw new Error(`src/audio/${folder}/${file}: 소리 파일 이름은 hit_fist_01.ogg처럼 지어야 합니다`);
        files.push({ path: `/src/audio/${folder}/${file}`, name, bytes: await readFile(`${AUDIO}${folder}/${file}`) });
      }
    }
    const names = new Set(files.map((f) => f.name));
    return CRATES.map((box) => {
      const parts = [];
      const slices = {};
      let at = 0;
      for (const { path, name, bytes } of files) {
        if (crate(name, names) !== box) continue;
        parts.push(bytes);
        slices[path] = [at, (at += bytes.length)];
      }
      return { bytes: Buffer.concat(parts), slices };
    });
  };

  return {
    name: 'yeomyeong-reels',
    configResolved({ command }) {
      building = command === 'build';
    },
    resolveId(id) {
      if (id === ID) return INSIDE;
    },
    async load(id) {
      if (id !== INSIDE) return;
      if (!building) {
        return `const files = import.meta.glob(['/src/audio/recorded/*.ogg', '/src/audio/originals/*.ogg'], { query: '?url', import: 'default', eager: true });
export default Object.fromEntries(Object.entries(files).map(([path, url]) => [path, { url }]));`;
      }
      const packs = (await pack()).filter((p) => p.bytes.length > 0);
      const lists = packs.map(({ bytes, slices }) => {
        const file = this.emitFile({ type: 'asset', name: 'sound.pack', source: bytes });
        return `[import.meta.ROLLDOWN_FILE_URL_${file}, ${JSON.stringify(slices)}]`;
      });
      return `export default Object.fromEntries([${lists.join(', ')}].flatMap(([url, slices]) => Object.entries(slices).map(([path, [from, to]]) => [path, { url, from, to }])));`;
    },
  };
}

/**
 * 혼자 쓰는 판의 이름표(virtual:own-lore). private/lore.ts가 있으면 개발 서버와 시험이 쓴다.
 * 배포본은 EDITION=own이라고 하지 않는 한 그 파일을 읽지도 않는다. EDITION=public이면 개발 서버도 공개판으로 켠다.
 */
function ownLore() {
  const ID = 'virtual:own-lore';
  const FACE = 'virtual:title-face';
  const NONE = `\0${ID}`;
  let own = false;

  return {
    name: 'yeomyeong-own-lore',
    configResolved({ command }) {
      const edition = process.env.EDITION ?? (command === 'build' ? 'public' : 'own');
      own = edition === 'own' && existsSync(OWN);
    },
    resolveId(id) {
      if (id === ID) return own ? OWN : NONE;
      if (id === FACE) return `\0${FACE}`;
    },
    load(id) {
      if (id === NONE) return 'export default null;';
      // 제목의 글자는 이름마다 따로 그린 글꼴이다
      if (id === `\0${FACE}`) return `export { default } from ${JSON.stringify(`${(own && existsSync(OWN_FACE) ? OWN_FACE : TITLE_FACE).replaceAll('\\', '/')}?url`)};`;
    },
  };
}

// GitHub Pages는 저장소 이름 아래에 올라간다. 어느 주소에 두어도 열리게 상대 경로로 적는다
export default defineConfig({
  base: './',
  plugins: [reels(), ownLore(), picks(), stock()],
  // 일꾼의 코드는 따로 묶는다. 도시와 거신을 깎는 일꾼이 부품의 목록을 거쳐 이름표까지 읽는다
  worker: { plugins: () => [ownLore()] },
  // 글꼴은 작아도 코드에 박지 않고 파일로 둔다. 일꾼이 코드에 박힌 글꼴(data: 주소)을 부르면 엣지 159가 탭을 죽인다(STATUS_BREAKPOINT)
  build: { assetsInlineLimit: (file) => (/\.woff2$/i.test(file) ? false : undefined) },
  // 끝까지 싸우는 모의전은 PC가 바쁘면 기본값인 5초를 넘긴다
  test: { testTimeout: 60_000 },
});
