import type { WebGLRenderer } from 'three';

/** 화질 한 단. scale은 화면 대비 안쪽 그림의 비율, samples는 테두리를 고르게 하는 표본, shadow는 해 그림자 판의 폭, mirror는 비친 그림의 폭(0이면 비추지 않는다), ao는 틈새 그늘을 셈할 때 둘러보는 수. */
export interface Level {
  readonly scale: number;
  readonly samples: number;
  readonly shadow: number;
  readonly mirror: number;
  readonly ao: number;
}

/** 0이 가장 좋은 그림이다. 눈에 덜 띄는 것부터 낮춘다. */
export const LEVELS: readonly Level[] = [
  { scale: 1, samples: 4, shadow: 4096, mirror: 1024, ao: 9 },
  { scale: 1, samples: 4, shadow: 4096, mirror: 640, ao: 7 },
  { scale: 1, samples: 4, shadow: 2048, mirror: 512, ao: 6 },
  { scale: 0.87, samples: 4, shadow: 2048, mirror: 512, ao: 6 },
  { scale: 0.76, samples: 2, shadow: 2048, mirror: 384, ao: 6 },
  { scale: 0.66, samples: 2, shadow: 2048, mirror: 0, ao: 5 },
  { scale: 0.56, samples: 2, shadow: 2048, mirror: 0, ao: 4 },
];

const LAST = LEVELS.length - 1;
const SHELF = 'grade';

/** 지난번에 이 기기가 머문 단. 처음이거나 저장소를 못 쓰면 가장 좋은 그림에서 시작한다. */
export function recall(): number {
  try {
    const level = Number(localStorage.getItem(SHELF));
    return Number.isInteger(level) && level > 0 ? Math.min(level, LAST) : 0;
  } catch {
    return 0;
  }
}

export function remember(level: number): void {
  try {
    localStorage.setItem(SHELF, String(level));
  } catch {
    // 저장소가 막힌 창에서는 다음에 처음부터 다시 고른다
  }
}

/** 한 번에 모아 보는 장면의 수. */
const WINDOW = 24;
const mid = (list: readonly number[], q: number): number => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * q)] ?? 0;
/** 단마다 드는 일의 어림. 내려갈 단과 올려도 되는지를 고를 때만 쓴다. 앞의 것이 모형의 점, 뒤의 것이 화면의 점이 먹는 몫이다. */
const guess = (l: Level): number => 0.2 + (l.mirror > 0 ? 0.12 : 0) + 0.68 * l.scale ** 2 * (0.92 + l.ao * 0.008) * (l.samples > 2 ? 1 : 0.9);

/**
 * 장면마다 잰 시간으로 화질의 단을 고른다.
 * 낮추기는 화면이 실제로 늦고 그래픽 카드도 바쁠 때만 한다. 필요한 단까지 한 번에 내려가고, 급하지 않으면 장면이 바뀔 때까지 미룬다.
 * 올리기는 장면이 바뀔 때만 한다. 올렸다가 곧 내려오면 다음에는 두 배로 기다린다.
 */
export class Governor {
  private readonly cost = LEVELS.map(guess);
  private gpu: number[] = [];
  private gap: number[] = [];
  /** 최근에 가장 무거웠던 묶음의 시간. 잠깐 가벼운 장면을 보고 올리지 않게 천천히 잊는다. */
  private peak = 0;
  private late = 0;
  private calm = 0;
  private wait = 0;
  private since = 0;
  private settle = 2;
  private raised = false;
  /** 시간을 못 재는 브라우저에서 내려 보기 시작한 단과 그때의 간격. */
  private trial: { from: number; gap: number } | null = null;
  private stuck = false;

  constructor(public level = 0, private readonly budget = 1000 / 60) {}

  /** gpu는 카드가 쓴 시간(못 재면 null), gap은 앞 장면과의 사이. 모두 밀리초다. 단이 바뀌면 true. */
  push(gpu: number | null, gap: number): boolean {
    // 탭이 가려졌다 돌아왔다
    if (gap > 250) {
      this.clear(0.5);
      return false;
    }
    if (this.settle > 0) {
      this.settle -= gap / 1000;
      return false;
    }
    this.since += gap / 1000;
    this.gap.push(gap);
    if (gpu !== null) this.gpu.push(gpu);
    if (this.gap.length < WINDOW) return false;
    const wide = mid(this.gap, 0.75);
    const busy = this.gpu.length >= WINDOW / 3 ? mid(this.gpu, 0.75) : null;
    this.gap = [];
    this.gpu = [];
    this.peak = Math.max(busy ?? 0, this.peak * 0.985);
    const onTime = wide < this.budget * 1.08;
    this.late = !onTime && (busy === null || busy > this.budget * 0.85) ? this.late + 1 : 0;
    this.calm = onTime && this.roomy(busy) ? this.calm + (WINDOW * wide) / 1000 : 0;
    if (this.trial && onTime) this.trial = null;
    if (this.late < 2 || this.stuck) return false;
    if (this.trial && this.level === LAST && wide > this.trial.gap * 0.95) {
      // 끝까지 내려도 그대로면 카드 탓이 아니다. 그림만 나빠졌으니 되돌린다
      this.stuck = true;
      return this.move(this.trial.from);
    }
    return wide > this.budget * 1.5 || this.late >= 8 ? this.lower(busy, wide) : false;
  }

  /** 출격, 결과, 공방처럼 그림이 통째로 바뀌는 순간에 부른다. 단이 바뀌면 true. */
  cut(): boolean {
    if (this.late >= 2 && !this.stuck) return this.lower(this.peak || null, this.budget * 1.2);
    if (this.stuck || this.level === 0 || this.calm < Math.max(this.wait, this.peak > 0 ? 6 : 20)) return false;
    this.raised = true;
    return this.move(this.level - 1);
  }

  private roomy(busy: number | null): boolean {
    const up = this.cost[this.level - 1];
    return up !== undefined && (busy === null || (this.peak * up) / this.cost[this.level]! < this.budget * 0.82);
  }

  private lower(busy: number | null, wide: number): boolean {
    if (this.level >= LAST) return false;
    if (this.raised && this.since < 60) this.wait = Math.min(Math.max(this.wait * 2, 30), 240);
    this.raised = false;
    if (busy === null) {
      this.trial ??= { from: this.level, gap: wide };
      return this.move(Math.min(this.level + 2, LAST));
    }
    const fits = this.cost.findIndex((c, i) => i > this.level && (busy * c) / this.cost[this.level]! < this.budget * 0.85);
    return this.move(fits < 0 ? LAST : fits);
  }

  private move(to: number): boolean {
    this.peak *= this.cost[to]! / this.cost[this.level]!;
    this.level = to;
    this.since = 0;
    // 새 그림판을 만드는 동안 튄 값은 버린다
    this.clear(0.4);
    return true;
  }

  private clear(settle: number): void {
    this.gpu = [];
    this.gap = [];
    this.late = 0;
    this.calm = 0;
    this.settle = settle;
  }
}

interface TimerExt {
  readonly TIME_ELAPSED_EXT: number;
  readonly GPU_DISJOINT_EXT: number;
}

/** 그래픽 카드가 한 장면에 쓴 시간. 결과는 몇 장면 뒤에 온다. 잴 수 없는 브라우저에서는 늘 null이다. */
export class GpuClock {
  private readonly gl: WebGL2RenderingContext;
  private readonly ext: TimerExt | null;
  private readonly free: WebGLQuery[] = [];
  private readonly sent: WebGLQuery[] = [];
  private open: WebGLQuery | null = null;

  constructor(renderer: WebGLRenderer) {
    this.gl = renderer.getContext() as WebGL2RenderingContext;
    this.ext = this.gl.getExtension('EXT_disjoint_timer_query_webgl2') as TimerExt | null;
    if (this.ext) for (let i = 0; i < 4; i++) this.free.push(this.gl.createQuery()!);
  }

  begin(): void {
    const q = this.ext && this.free.pop();
    if (!q) return;
    this.gl.beginQuery(this.ext!.TIME_ELAPSED_EXT, q);
    this.open = q;
  }

  end(): void {
    if (!this.open) return;
    this.gl.endQuery(this.ext!.TIME_ELAPSED_EXT);
    this.sent.push(this.open);
    this.open = null;
  }

  /** 새로 도착한 값(밀리초). 없으면 null. */
  read(): number | null {
    const { gl, ext } = this;
    const q = this.sent[0];
    if (!ext || !q || !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return null;
    this.sent.shift();
    this.free.push(q);
    const ns = gl.getQueryParameter(q, gl.QUERY_RESULT) as number;
    return gl.getParameter(ext.GPU_DISJOINT_EXT) ? null : ns / 1e6;
  }
}
