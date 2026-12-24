import type { BedTake } from '../audio/beds';
import { CUES, cueOf, type Cue, type CueId } from '../audio/catalog';
import type { Take } from '../audio/cues';
import { makeMaterials, type Materials } from '../audio/materials';
import { render } from '../audio/synth';
import { has, Shelf } from '../audio/tapes';

const RATE = 48000;
/** 크게 들리는 순간을 재는 창(초). 귀가 짧은 소리를 모아 듣는 길이쯤이다. */
const WINDOW = 0.2;

export interface Heard {
  /** 사람 귀에 맞춘 크기(dB). */
  loud: number;
  /** 가장 큰 것과 가장 작은 것의 차이(dB). 녹음의 변형끼리 얼마나 고른지 본다. */
  spread: number;
  peak: number;
  /** 가장 커질 때까지(ms)와, 거기서 30dB 작아질 때까지(ms). */
  attack: number;
  length: number;
  /** 80Hz 아래, 80~250, 250~2000, 2000 위의 몫(%). */
  bands: [number, number, number, number];
  /** 때린 뒤에 남는 소리가 몇 개의 음에 몰린 정도(0~1). 종은 1에 가깝고, 부서지는 소리는 0에 가깝다. */
  ring: number;
}

/** 귀 대신 재는 도구. 개발 서버에서 `__dev.ear`로 쓴다. */
export class Ear {
  private readonly materials: Materials = makeMaterials(RATE);
  private readonly shelf = new Shelf(new OfflineAudioContext(1, 1, RATE), this.materials.tapes);

  /** 읽지 못한 녹음이 있으면 없는 소리를 재게 되므로 멈춘다. */
  private async load(take: Take | BedTake): Promise<void> {
    for (const name of ('tapes' in take && take.tapes) || []) if (!(await this.shelf.read(name))) throw new Error(`녹음을 읽지 못해 잴 수 없다: ${name}`);
  }

  /** 이 컴퓨터에 파일이 있는 안만. 완성된 소리는 git에 올리지 않아 없을 수 있다. */
  private takesOf(cue: Cue): (Take | BedTake)[] {
    return cue.takes.filter((t) => (('tapes' in t && t.tapes) || []).every(has));
  }

  /** 우연이 섞인 소리라 세 번 넘게 돌려 평균을 낸다. 녹음은 변형을 하나씩 돌아가며 모두 잰다. */
  async hear(cue: Cue, take: Take | BedTake, power?: number): Promise<Heard> {
    await this.load(take);
    const { tapes } = this.materials;
    const names = ('tapes' in take && take.tapes) || [];
    const runs = Math.max(3, ...names.map((n) => tapes.get(n)!.length));
    const all = await Promise.all(Array.from({ length: runs }, async (_, i) => {
      const one = { ...this.materials, tapes: new Map([...tapes].map(([n, v]) => [n, [v[i % v.length]!]])) };
      return listen(await render(cue, take, one, span(cue), i + 1, power), cue);
    }));
    const mean = (f: (h: Heard) => number): number => all.reduce((s, h) => s + f(h), 0) / all.length;
    return {
      loud: mean((h) => h.loud), spread: Math.max(...all.map((h) => h.loud)) - Math.min(...all.map((h) => h.loud)), peak: Math.max(...all.map((h) => h.peak)), attack: mean((h) => h.attack), length: mean((h) => h.length), ring: mean((h) => h.ring),
      bands: [0, 1, 2, 3].map((i) => mean((h) => h.bands[i]!)) as Heard['bands'],
    };
  }

  /** 한 줄에 안 하나씩. power를 주면 그 세기로 잰다. 모아 베기의 타격은 2.5다. */
  async report(ids: readonly CueId[] = CUES.map((c) => c.id), power?: number): Promise<string> {
    const rows: string[] = [];
    for (const id of ids) {
      const cue = cueOf(id);
      for (const take of this.takesOf(cue)) {
        const h = await this.hear(cue, take, power);
        rows.push([`${id}/${take.id}`.padEnd(18), h.loud.toFixed(1), `±${(h.spread / 2).toFixed(1)}`, h.peak.toFixed(2), `${h.attack.toFixed(0)}ms`, `${h.length.toFixed(0)}ms`, `울림 ${h.ring.toFixed(2)}`, h.bands.map((b) => b.toFixed(0)).join('/')].join('  '));
      }
    }
    return rows.join('\n');
  }

  /** 크게 만든 녹음으로 넘어가는 문턱의 바로 아래와 위에서 잰 크기(dB). 차이가 크면 소리가 갑자기 뛴다. */
  async steps(ids: readonly CueId[] = CUES.map((c) => c.id)): Promise<string> {
    const rows: string[] = [];
    for (const id of ids) {
      const cue = cueOf(id);
      for (const take of this.takesOf(cue)) {
        for (const at of ('steps' in take && take.steps) || []) {
          const [under, over] = [await this.hear(cue, take, at - 0.01), await this.hear(cue, take, at)];
          rows.push([`${id}/${take.id}`.padEnd(18), `세기 ${at}`, `${under.loud.toFixed(1)} → ${over.loud.toFixed(1)}`, `차이 ${(over.loud - under.loud).toFixed(1)}`, `최고 ${over.peak.toFixed(2)}`].join('  '));
        }
      }
    }
    return rows.join('\n');
  }

  /** 안마다 자리에 정한 크기로 들리게 할 trim 값을 찾는다. */
  async match(ids: readonly CueId[] = CUES.map((c) => c.id)): Promise<Record<string, number>> {
    const out: Record<string, number> = {};
    for (const id of ids) {
      const cue = cueOf(id);
      for (const take of this.takesOf(cue)) {
        const goal = cue.loud - ('under' in take ? take.under ?? 0 : 0);
        let trim = take.trim;
        // 크기 제한에 눌리는 소리는 올린 만큼 커지지 않으므로 여러 번 좁힌다
        for (let i = 0; i < 8; i++) {
          const gap = goal - (await this.hear(cue, { ...take, trim } as Take)).loud;
          if (Math.abs(gap) < 0.15) break;
          trim *= 10 ** (gap / 20);
        }
        out[`${id}/${take.id}`] = +trim.toFixed(2);
      }
    }
    return out;
  }

  /** 소리마다 파형과 높낮이 그림을 나란히 그린다. 눈으로 서로 다른지 본다. */
  async sheet(ids: readonly CueId[]): Promise<void> {
    for (const id of ids) for (const take of this.takesOf(cueOf(id))) await this.load(take);
    document.querySelector('#ear')?.remove();
    const c = document.createElement('canvas');
    c.id = 'ear';
    Object.assign(c.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '99' });
    c.width = 1920;
    c.height = 1080;
    document.body.append(c);
    const g = c.getContext('2d')!;
    g.fillStyle = '#05070a';
    g.fillRect(0, 0, c.width, c.height);
    const h = c.height / ids.length;
    for (const [row, id] of ids.entries()) {
      const cue = cueOf(id);
      const takes = this.takesOf(cue);
      const w = c.width / takes.length;
      for (const [col, take] of takes.entries()) {
        const d = (await render(cue, take, this.materials, span(cue))).getChannelData(0);
        paint(g, d, col * w + 4, row * h + 4, w - 8, h - 8);
        g.fillStyle = '#fff';
        g.font = '15px sans-serif';
        g.fillText(`${cue.name} · ${take.name}`, col * w + 12, row * h + 22);
      }
    }
  }
}

const LONG: readonly CueId[] = ['explode', 'sigh'];
const span = (cue: Cue): number => (cue.kind === 'bed' ? cue.seconds : LONG.includes(cue.id) ? 5 : 3);

/** 사람 귀처럼 저음을 덜 듣고 고음을 조금 더 듣게 거른다(BS.1770의 두 단계). */
function weigh(d: Float32Array): Float32Array {
  const pass = (x: Float32Array, b: number[], a: number[]): Float32Array => {
    const y = new Float32Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const v = b[0]! * x[i]! + b[1]! * x1 + b[2]! * x2 - a[0]! * y1 - a[1]! * y2;
      x2 = x1; x1 = x[i]!; y2 = y1; y1 = v;
      y[i] = v;
    }
    return y;
  };
  return pass(pass(d, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]), [1, -2, 1], [-1.99004745483398, 0.99007225036621]);
}

function listen(buffer: AudioBuffer, cue: Cue): Heard {
  const d = buffer.getChannelData(0);
  const k = weigh(d);
  const win = Math.floor(RATE * WINDOW);
  let sum = 0;
  let most = 0;
  for (let i = 0; i < k.length; i++) {
    sum += k[i]! ** 2 - (i >= win ? k[i - win]! ** 2 : 0);
    most = Math.max(most, sum);
  }
  const hop = Math.floor(RATE * 0.004);
  const env: number[] = [];
  for (let i = 0; i + hop <= d.length; i += hop) {
    let e = 0;
    for (let n = 0; n < hop; n++) e += d[i + n]! ** 2;
    env.push(Math.sqrt(e / hop));
  }
  const top = env.indexOf(Math.max(...env));
  let end = env.length - 1;
  while (end > top && env[end]! < env[top]! * 0.0316) end--;
  const bands: Heard['bands'] = [0, 0, 0, 0];
  const n = 4096;
  for (let i = 0; i + n <= d.length; i += n / 2) {
    const p = spectrum(d, i, n);
    for (let b = 1; b < p.length; b++) {
      const f = (b * RATE) / n;
      bands[f < 80 ? 0 : f < 250 ? 1 : f < 2000 ? 2 : 3]! += p[b]!;
    }
  }
  const total = bands.reduce((a, b) => a + b, 0) || 1;
  let peak = 0;
  for (const x of d) {
    if (!Number.isFinite(x)) throw new Error(`${cue.id}: 소리가 깨졌다`);
    peak = Math.max(peak, Math.abs(x));
  }
  return { loud: 10 * Math.log10(most / win + 1e-12), spread: 0, peak, attack: top * 4, length: (end - top) * 4, bands: bands.map((b) => (b / total) * 100) as Heard['bands'], ring: ring(d, top * hop + Math.floor(RATE * 0.08)) };
}

/** 때린 뒤 200~8000Hz에서 가장 센 좁은 봉우리 여섯이 차지하는 몫. */
function ring(d: Float32Array, from: number): number {
  const n = 8192;
  const at = (f: number): number => Math.round((f * n) / RATE);
  const p = spectrum(d, from, n).slice(at(200), at(8000));
  const total = p.reduce((a, b) => a + b, 0) || 1;
  let got = 0;
  for (let k = 0; k < 6; k++) {
    const i = p.indexOf(Math.max(...p));
    for (let j = Math.max(0, i - 3); j < Math.min(p.length, i + 4); j++) {
      got += p[j]!;
      p[j] = 0;
    }
  }
  return got / total;
}

/** 주파수마다의 힘. n은 2의 거듭제곱. */
function spectrum(d: Float32Array, from: number, n: number): Float32Array {
  const re = new Float32Array(n);
  const im = new Float32Array(n);
  const bits = Math.log2(n);
  for (let i = 0; i < n; i++) {
    let r = 0;
    for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
    re[r] = (d[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  }
  for (let size = 2; size <= n; size *= 2) {
    const half = size / 2;
    for (let k = 0; k < half; k++) {
      const c = Math.cos((-2 * Math.PI * k) / size);
      const s = Math.sin((-2 * Math.PI * k) / size);
      for (let i = k; i < n; i += size) {
        const j = i + half;
        const x = re[j]! * c - im[j]! * s;
        const y = re[j]! * s + im[j]! * c;
        re[j] = re[i]! - x;
        im[j] = im[i]! - y;
        re[i]! += x;
        im[i]! += y;
      }
    }
  }
  const out = new Float32Array(n / 2);
  for (let i = 0; i < out.length; i++) out[i] = re[i]! ** 2 + im[i]! ** 2;
  return out;
}

function paint(g: CanvasRenderingContext2D, d: Float32Array, x: number, y: number, w: number, h: number): void {
  const n = 2048;
  const cols = Math.floor(w / 2);
  const rows = Math.floor(h / 2);
  const image = g.createImageData(cols, rows);
  for (let c = 0; c < cols; c++) {
    const p = spectrum(d, Math.floor((c / cols) * (d.length - n)), n);
    for (let r = 0; r < rows; r++) {
      const f = 25 * (14000 / 25) ** (1 - r / rows);
      const db = 10 * Math.log10(p[Math.min(p.length - 1, Math.round((f * n) / RATE))]! + 1e-9);
      const v = Math.min(Math.max((db + 25) / 70, 0), 1);
      const o = (r * cols + c) * 4;
      image.data.set([255 * Math.min(1, v * 1.7), 255 * v ** 1.6, 255 * Math.max(0, 0.32 * Math.sin(v * 3.1) + (v - 0.7) * 1.4), 255], o);
    }
  }
  const t = document.createElement('canvas');
  t.width = cols;
  t.height = rows;
  t.getContext('2d')!.putImageData(image, 0, 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(t, x, y, w, h);
  g.strokeStyle = 'rgb(255 255 255 / .55)';
  g.beginPath();
  for (let c = 0; c < w; c++) {
    let top = 0;
    for (let i = Math.floor((c / w) * d.length); i < ((c + 1) / w) * d.length; i++) top = Math.max(top, Math.abs(d[i]!));
    g.moveTo(x + c, y + h);
    g.lineTo(x + c, y + h - top * h * 0.3);
  }
  g.stroke();
}
