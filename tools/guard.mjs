// 공개되는 곳에 혼자 쓰는 판(private)의 이름이나 글이 섞였는지 본다. 이 저장소는 소스까지 공개되어 있다.
// 그냥 켜면 git이 아는 파일과 아직 푸시하지 않은 커밋을 훑는다: node tools/guard.mjs
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runnerImport } from 'vite';
import { leaked, onlyTheirs } from './theirs.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TEXT = /\.(js|mjs|ts|css|html|json|map|md|txt|svg|py)$/i;

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const pick = async (file) => (await runnerImport(join(ROOT, file), { configFile: false, logLevel: 'error' })).module;

/** 막을 이름과 글. 받은 그대로인 폴더에는 private이 없고, 막을 것도 없어 null이다. */
async function banned() {
  if (!existsSync(join(ROOT, 'private'))) return null;
  const [{ NAMES }, { default: own }, { DAWN }] = await Promise.all(['private/names.ts', 'private/lore.ts', 'src/dawn.ts'].map(pick));
  return { names: NAMES, texts: onlyTheirs(own, DAWN) };
}

// vite는 파일을 읽으며 NODE_ENV를 development로 바꿔 놓는다. 그대로 두면 뒤이은 빌드가 물려받아 개발용이 된다
const { NODE_ENV } = process.env;
const off = await banned();
if (NODE_ENV === undefined) delete process.env.NODE_ENV;
else process.env.NODE_ENV = NODE_ENV;

/** 글에 섞인 것을 앞뒤와 함께 돌려준다. 없으면 null이다. */
export const spill = (text) => off && leaked(text, off.names, off.texts);

/** folder의 files 가운데 섞인 것이 있는 첫 파일. 파일 이름도 본다. */
export async function spilled(folder, files) {
  for (const file of off ? files : []) {
    const found = spill(`${file}\n${TEXT.test(file) ? await readFile(join(folder, file), 'utf8') : ''}`);
    if (found) return `${file}: …${found}…`;
  }
  return null;
}

/** 공개될 소스와, 아직 올리지 않은 커밋의 설명과 내용에서 섞인 것을 찾는다. */
export async function spilledSource() {
  const files = git('-c', 'core.quotePath=false', 'ls-files').split('\n').filter((f) => existsSync(join(ROOT, f)));
  const commits = spill(git('log', '-p', '--format=%B', 'HEAD', '--not', '--remotes=origin'));
  return (await spilled(ROOT, files)) ?? (commits && `아직 올리지 않은 커밋: …${commits}…`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const found = await spilledSource();
  if (found) {
    console.error(`혼자 쓰는 판의 글이 공개될 곳에 있습니다. ${found}`);
    process.exit(1);
  }
}
