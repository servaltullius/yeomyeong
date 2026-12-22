import { copyFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const FILE = fileURLToPath(new URL('./src/audio/picks.json', import.meta.url));
const SAVE = fileURLToPath(new URL('./save/', import.meta.url));
const STOCK = `${SAVE}hangar.json`;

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

/** 소리 고르는 방에서 고른 것을 src/audio/picks.json에 적는다. 개발 서버에서만 켜진다. */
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
      if (file.includes('/src/audio/picks.json')) return [];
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

export default defineConfig({ plugins: [picks(), stock()] });
