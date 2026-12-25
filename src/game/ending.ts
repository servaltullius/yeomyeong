// 결과 화면에 적을 것. 싸운 셈은 글로 적고, AP가 오르내린 기록과 얻은 부품은 큰 고리(ui/orrery.ts)가 때에 맞춰 놓는다.
import { tr } from '../core/tongue';
import { LORE } from '../lore';
import { many, subject } from '../core/words';
import { ENEMY, GRADE, SLOT } from '../parts/catalog';
import { name as called, points, worth, type Outfit, type Part } from '../parts/part';
import type { Record } from '../ui/orrery';
import { frame } from '../ui/portrait';
import { DOORS } from './field';
import { LOW } from './readout';
import { SAMPLE, type Beat, type Run } from './tally';
import type { FoeKind } from './tune';

export interface Result {
  end: 'win' | 'lose' | 'quit';
  run: Run;
  /** 싸울 때 달고 있던 것. */
  worn: Outfit;
  /** 맞선 상대와 위험 단계. */
  rival: FoeKind;
  danger: number;
  /** 임무에서 넘은 문의 수. 결투였으면 null이다. */
  passed: number | null;
}

/** 임무에서 쓰러졌을 때 알려 줄 것. 쓰러진 구역마다 다르고, 마지막은 상대와 맞붙는 곳이다. */
const RAID_TIPS = [...LORE.tips.places, LORE.tips.duel];

/** 쓰러진 뒤의 안내. 뜯어낸 부품이 늘어서 있으면 싸우는 요령은 줄인다. */
export function counsel({ end, passed, run }: { end: Result['end']; passed: number | null; run: Pick<Run, 'got' | 'prized'> }): string[] {
  if (end !== 'lose') return [];
  const gate = passed ? [tr(
    `문 ${DOORS.length}개 가운데 ${passed}개를 넘었습니다. 그 문에서 AP와 탄을 채우고 다시 섭니다. ${LORE.bay}에 들렀다 와도 이어집니다.`,
    `You passed ${passed} of ${DOORS.length} gates. You start again at that gate with AP and ammo refilled, even after a stop at the ${LORE.bay}.`,
  )] : [];
  // 문지기의 부품은 마지막 문을 넘은 사람이면 누구나 얻는다. 그것만으로는 줄이지 않는다
  return run.got.gained.length > (run.prized ? 1 : 0) ? gate : [...gate, passed === null ? LORE.tips.duel : RAID_TIPS[passed]!];
}

/** 얻은 부품을 얻은 차례대로. 언제 얻었는지 적히지 않은 것은 싸움이 끝날 때 얻은 것이다. */
function spoils({ beats, got, seconds }: Run): { at: number; part: Part }[] {
  const when = (p: Part): number => beats.find((b) => b.kind === 'tear' && b.part?.id === p.id)?.at ?? seconds;
  return got.gained.map((part) => ({ at: when(part), part })).sort((a, b) => a.at - b.at);
}

function row({ run: { got }, worn }: Result, p: Part): string {
  const broken = got.broken.includes(p.id);
  const lost = got.dropped.some((d) => d.id === p.id);
  const note = lost ? tr('<em class="down">창고가 차서 버림</em>', '<em class="down">Storage full, discarded</em>') : worth(p) > worth(worn[p.slot]) ? tr('<em class="up">지금 것보다 좋음</em>', '<em class="up">Better than yours</em>') : broken ? tr('<em class="down">한 등급 깨짐</em>', '<em class="down">One grade lost</em>') : '';
  return `<li class="g-${p.grade}${lost ? ' lost' : ''}">${frame(p)}<b>${called(p)}</b><span>${GRADE[p.grade].name} ${SLOT[p.slot].name} <strong>${points(p)}</strong>${note && ' '}${note}</span></li>`;
}

const NOTES: Readonly<{ [kind in Beat['kind']]: (part?: Part) => string }> = {
  hurt: () => tr('크게 맞음', 'Heavy hit'),
  mend: () => tr('수리', 'Repair'),
  stand: () => tr('다시 섬', 'Stood again'),
  tear: (part) => (part ? called(part) : ''),
  graft: (part) => (part ? tr(`${SLOT[part.slot].name} 박음`, `${SLOT[part.slot].name} fitted`) : ''),
};

/** 싸우는 동안의 AP와 고비들. 너무 짧은 싸움은 새길 것이 없다. */
export function trace({ end, run }: Pick<Result, 'end' | 'run'>): Record | undefined {
  const { life, beats, seconds } = run;
  if (seconds < 2 || life.length < 2) return undefined;
  const left = (s: number): number => {
    const i = Math.min(s / SAMPLE, life.length - 1);
    const [a, b] = [life[Math.floor(i)]!, life[Math.min(Math.floor(i) + 1, life.length - 1)]!];
    return a + (b - a) * (i % 1);
  };
  const n = Math.max(2, Math.ceil(seconds / SAMPLE));
  const mine = new Set(run.got.gained.map((p) => p.id));
  const marks = beats.filter((b) => b.kind !== 'tear' || !b.part || !mine.has(b.part.id))
    .map(({ at, kind, part }) => ({ at, kind: kind === 'hurt' ? 'hurt' : 'mark', text: NOTES[kind](part) }) as const);
  return {
    seconds,
    low: LOW,
    life: Array.from({ length: n + 1 }, (_, i) => (i === n && end === 'lose' ? 0 : left((seconds * i) / n))),
    beats: [...marks, ...spoils(run).map(({ at }) => ({ at, kind: 'haul' }) as const)].sort((a, b) => a.at - b.at),
  };
}

/** 얻은 부품이 놓일 때. ending이 적은 줄과 차례가 같다. */
export const times = ({ run }: Pick<Result, 'run'>): number[] => spoils(run).map(({ at }) => at);

/** 결과 화면에 적을 것. 단추는 부르는 쪽이 단다. */
export function ending(r: Result): string {
  const { run, end, rival, danger } = r;
  const time = `${Math.floor(run.seconds / 60)}:${`${Math.floor(run.seconds % 60)}`.padStart(2, '0')}`;
  const facts = [
    [tr('상대', 'Enemy'), ENEMY[rival].name],
    [tr('위험', 'Danger'), `${danger}`],
    [tr('시간', 'Time'), time],
    [tr('맞은 횟수', 'Hits taken'), `${run.hurt}`],
    [tr('최고 연격', 'Best chain'), `${run.best}`],
    ...(r.passed === null ? [] : [[tr('부순 기계', 'Machines wrecked'), `${run.wrecks}`], ...(run.retries ? [[tr('문에서 다시 섬', 'Gate restarts'), `${run.retries}`]] : [])]),
  ];
  const opened = run.got.opened ? `<p class="opened">${tr(`${subject(`위험 ${run.got.opened}`)} 열렸습니다`, `Danger ${run.got.opened} unlocked`)}</p>` : '';
  const rows = spoils(run).map(({ part }) => row(r, part)).join('');
  const pushed = run.got.dropped.filter((p) => !run.got.gained.some((g) => g.id === p.id)).length;
  const foot = [...(pushed ? [tr(`창고가 차서 부품 ${pushed}개를 버렸습니다.`, `Storage was full, so you discarded ${many(pushed, 'part')}.`)] : []), ...counsel(r)];
  return `<h2 class="cast">${LORE.ends[end].name}</h2><p class="fate">${LORE.ends[end].line}</p><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${opened}${rows && `<ul class="haul" aria-label="${tr('얻은 부품', 'Parts gained')}">${rows}</ul><p class="more" hidden></p>`}${foot.length ? `<div class="foot">${foot.map((p) => `<p>${p}</p>`).join('')}</div>` : ''}`;
}
