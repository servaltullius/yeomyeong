// 지금 커밋한 판을 빌드해 gh-pages 가지에 올린다. 원본 소리(originals)가 git에 없어서 GitHub가 아니라 이 PC에서 빌드한다.
// 뒤에 적은 말은 커밋 설명 끝에 붙는다: npm run pages -- "덧붙일 말"
import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spilled, spilledSource } from './guard.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
const BRANCH = 'gh-pages';

const git = (args, env = {}) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } }).trim();
const stop = (why) => {
  console.error(why);
  process.exit(1);
};

const originals = await readdir(join(ROOT, 'src/audio/originals')).catch(() => []);
if (originals.length === 0) stop('src/audio/originals가 비어 있습니다. README의 「소리 만들기」대로 먼저 만들어 주세요.');
if (git(['status', '--porcelain'])) stop('커밋하지 않은 변경이 있습니다. 올린 판이 어느 커밋인지 알 수 있게 먼저 커밋해 주세요.');

/** 링크로 나가는 판은 우리 이름만 쓴다. */
const halt = (where, found) => {
  if (found) stop(`${where}에 혼자 쓰는 판의 글이 있습니다. ${found}\nEDITION을 켜 두었으면 지우고, 아니면 그 글을 고친 뒤 다시 해 주세요.`);
};
halt('소스', await spilledSource());

// 빠진 소리가 있는 판을 올리지 않는다
execFileSync('npx vitest run tests/sound.test.ts -t "녹음을 쓰는 안마다" --reporter=dot', { cwd: ROOT, stdio: 'inherit', shell: true });
execFileSync('npm run build', { cwd: ROOT, stdio: 'inherit', shell: true });
const files = await readdir(DIST, { recursive: true });
// 이용 약관은 소리를 게임에 넣는 것만 허락한다. 낱개 파일로 나가면 안 된다
const loose = files.filter((f) => /\.(ogg|wav|mp3|flac)$/i.test(f));
if (loose.length > 0) stop(`낱개 소리 파일이 배포본에 있습니다: ${loose.join(', ')}`);
halt('배포본', await spilled(DIST, files));
// 개발용으로 빌드된 판은 개발 서버에서 부품을 읽으려다 링크에서 열리지 않는다
for (const file of files.filter((f) => /\.(js|css|html)$/.test(f))) {
  const text = await readFile(join(DIST, file), 'utf8');
  if (text.includes('/__stock')) stop(`${file}이 개발용으로 빌드되었습니다. NODE_ENV를 지우고 다시 해 주세요.`);
  // 일꾼이 코드에 박힌 글꼴을 부르면 엣지 159가 탭을 죽인다
  if (/data:(font|application\/(x-)?font)/.test(text)) stop(`${file}에 글꼴이 박혀 있습니다. vite.config.js의 assetsInlineLimit을 확인해 주세요.`);
}
await writeFile(join(DIST, '.nojekyll'), '');

const source = git(['rev-parse', '--short', 'HEAD']);
const last = git(['ls-remote', 'origin', `refs/heads/${BRANCH}`]).split(/\s/)[0];
if (last) git(['fetch', '--quiet', 'origin', last]);

// 작업 폴더와 스테이지를 건드리지 않게, 임시 목록에 dist만 담아 커밋한다
const box = await mkdtemp(join(tmpdir(), 'yeomyeong-pages-'));
try {
  const env = { GIT_INDEX_FILE: join(box, 'index') };
  git(['-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', `--work-tree=${DIST}`, 'add', '--all', '--force', '.'], env);
  const tree = git(['write-tree'], env);
  if (last && tree === git(['rev-parse', `${last}^{tree}`])) {
    console.log('올라가 있는 판과 같습니다.');
  } else {
    const notes = [`게임 올리기 (${source})`, ...process.argv.slice(2)].flatMap((m) => ['-m', m]);
    const commit = git(['commit-tree', tree, ...(last ? ['-p', last] : []), ...notes]);
    git(['push', 'origin', `${commit}:refs/heads/${BRANCH}`]);
    console.log(`${BRANCH}에 올렸습니다. 1~2분 뒤에 링크에 나타납니다.`);
  }
} finally {
  await rm(box, { recursive: true, force: true });
}
