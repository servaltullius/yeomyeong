// 공개되는 곳에 혼자 쓰는 판(private)의 이름이나 글이 섞였는지 본다. 이 저장소는 소스까지 공개되어 있다.
// 그냥 켜면 git이 아는 파일과 아직 푸시하지 않은 커밋을 훑는다: node tools/guard.mjs
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { brotliDecompressSync } from 'node:zlib';
import { runnerImport } from 'vite';
import { leaked, onlyTheirs } from './theirs.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TEXT = /\.(js|mjs|ts|css|html|json|map|md|txt|svg|py)$/i;

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const pick = async (file) => (await runnerImport(join(ROOT, file), { configFile: false, logLevel: 'error' })).module;

/** 막을 이름과 글. 받은 그대로인 폴더에는 private이 없고, 막을 것도 없어 null이다. */
async function banned() {
  if (!existsSync(join(ROOT, 'private'))) return null;
  const [{ NAMES }, { default: own }, { DAWN }, { DAYBREAK }] = await Promise.all(['private/names.ts', 'private/lore.ts', 'src/dawn.ts', 'src/daybreak.ts'].map(pick));
  return { names: NAMES, texts: onlyTheirs(own, [DAWN, DAYBREAK]), title: DAWN.title };
}

// vite는 파일을 읽으며 NODE_ENV를 development로 바꿔 놓는다. 그대로 두면 뒤이은 빌드가 물려받아 개발용이 된다
const { NODE_ENV } = process.env;
const off = await banned();
if (NODE_ENV === undefined) delete process.env.NODE_ENV;
else process.env.NODE_ENV = NODE_ENV;

/** 제목만 그린 글꼴로 볼 만큼 한글이 적은 글꼴. */
const FEW = 100;

/** woff2 글꼴이 그릴 수 있는 한글. 글자표는 바꾸지 않고 묶여 있어 풀기만 하면 읽힌다. */
export function hangulOf(file) {
  let at = 48;
  const long = () => {
    let n = 0;
    for (let i = 0; i < 5; i++) {
      const byte = file[at++];
      n = n * 128 + (byte & 127);
      if (byte < 128) break;
    }
    return n;
  };
  const tables = Array.from({ length: file.readUInt16BE(12) }, () => {
    const flags = file[at++];
    const tag = flags & 63;
    if (tag === 63) at += 4;
    const size = long();
    // 글자 모양(10)과 그 자리(11)는 바꾸어 묶는 것이 보통이고, 나머지는 그 반대다
    const changed = tag === 10 || tag === 11 ? flags >> 6 === 0 : flags >> 6 !== 0;
    return { tag, size: changed ? long() : size };
  });
  const packed = brotliDecompressSync(file.subarray(at, at + file.readUInt32BE(20)));
  let from = 0;
  for (const { tag, size } of tables) {
    if (tag === 0) break;
    from += size;
  }
  const cmap = packed.subarray(from);
  const found = new Set();
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const part = cmap.subarray(cmap.readUInt32BE(8 + i * 8));
    const spans = [];
    if (part.readUInt16BE(0) === 4) {
      const pairs = part.readUInt16BE(6);
      for (let k = 0; k < pairs; k += 2) spans.push([part.readUInt16BE(16 + pairs + k), part.readUInt16BE(14 + k)]);
    } else if (part.readUInt16BE(0) === 12) {
      for (let k = 0; k < part.readUInt32BE(12); k++) spans.push([part.readUInt32BE(16 + k * 12), part.readUInt32BE(20 + k * 12)]);
    }
    for (const [first, last] of spans) for (let c = Math.max(first, 0xac00); c <= Math.min(last, 0xd7a3); c++) found.add(String.fromCharCode(c));
  }
  return [...found];
}

/** 글에 섞인 것을 앞뒤와 함께 돌려준다. 없으면 null이다. */
export const spill = (text) => off && leaked(text, off.names, off.texts);

/** folder의 files 가운데 섞인 것이 있는 첫 파일. 파일 이름도 본다. */
export async function spilled(folder, files) {
  for (const file of off ? files : []) {
    const found = spill(`${file}\n${TEXT.test(file) ? await readFile(join(folder, file), 'utf8') : ''}`);
    if (found) return `${file}: …${found}…`;
    // 제목 글꼴에는 공개판 제목의 글자만 있어야 한다. 다른 글자가 있으면 그것으로 이름을 짜 맞출 수 있다
    if (!/\.woff2$/i.test(file)) continue;
    const drawn = hangulOf(await readFile(join(folder, file)));
    const more = drawn.length < FEW && drawn.filter((c) => !off.title.includes(c));
    if (more && more.length) return `${file}: 제목에 없는 글자 ${more.join('')}`;
  }
  return null;
}

/** 공개될 소스와, 아직 올리지 않은 커밋의 설명과 내용에서 섞인 것을 찾는다. */
export async function spilledSource() {
  const files = git('-c', 'core.quotePath=false', 'ls-files').split('\n').filter((f) => existsSync(join(ROOT, f)));
  // 지운 줄은 이미 공개된 것이거나, 아직 올리지 않은 다른 커밋에서 더한 줄로 걸린다. 여기서 막으면 섞인 것을 지우는 커밋도 올리지 못한다
  const fresh = ['HEAD', '--not', '--remotes=origin'];
  const added = git('log', '-p', '-U0', '--format=', ...fresh).split('\n').filter((line) => !line.startsWith('-') || line.startsWith('---'));
  const commits = spill([git('log', '--format=%B', ...fresh), ...added].join('\n'));
  return (await spilled(ROOT, files)) ?? (commits && `아직 올리지 않은 커밋: …${commits}…`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const found = await spilledSource();
  if (found) {
    console.error(`혼자 쓰는 판의 글이 공개될 곳에 있습니다. ${found}`);
    process.exit(1);
  }
}
