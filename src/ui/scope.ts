// 싸우는 동안의 계기를 긋는 펜. 틀은 구워 둔 황동(fittings.ts)을 놓고, 그 위에서 움직이는 빛과 글만 긋는다. 눈밭 위에서도 읽히게 모든 선에 어두운 밑줄을 깐다.
import { highOf, wideOf, type Art } from './forge';

/** 화면의 색. 틀은 황동, 읽을 것은 상아빛이다. 청록은 거신의 보석과 같은 살아 있는 힘이고 지금 누르면 되는 것이다. 붉은빛은 위협과 손해에만 쓴다. */
export const LINE = '#f5eedd';
export const BRASS = '#e2b968';
export const DIM = '#cbbf9f';
export const LIVE = '#6ff2d4';
export const AMBER = '#ffa53a';
export const RED = '#ff4a30';
export const ROSE = '#ff9c84';
const DARK = '#0b0f10';

/** 화면의 크기를 재는 자. 어떤 창에서도 적어도 이만큼은 들어온다. */
export const SPAN = { wide: 1600, high: 900 };
/** 화면에 적는 글꼴. 한글, 숫자, 영문을 한 벌로 적는다. style.css의 --type과 같아야 한다. */
export const FAMILY = '"Yeomyeong Sans", sans-serif';
/** 장소의 이름처럼 크게 적는 글. 작게 쓰면 가는 획이 사라진다. */
const HEADING = '"Yeomyeong Serif", "Yeomyeong Sans", serif';
/** 가장 작은 글의 크기. 이보다 작게 적지 않는다. 1080p에서 26픽셀이라 소파에서 보거나 휴대폰으로 영상을 볼 때도 읽힌다. */
export const NOTE = 22;
/** 선 밑에 까는 어둠의 두께와 진하기. */
const UNDER = { wide: 3.2, alpha: 0.5 };
/** 글자의 테. 밝은 눈바닥과 불꽃 위에서도 읽히도록 선보다 두껍고 짙다. */
const RIM = { wide: 5.2, alpha: 0.88 };

export type Spot = readonly [x: number, y: number];
export type Align = 'left' | 'center' | 'right';
interface Ink { color?: string; alpha?: number }
export interface Pen extends Ink { width?: number }
interface Type extends Ink { align?: Align; bold?: boolean; /** 장소의 이름처럼 크게 띄우는 글. */ grand?: boolean }
interface Lay { alpha?: number; /** 돌린 각도(라디안). */ turn?: number; size?: number; hub?: Spot }
/** 움직이는 장면 위에 적으므로 여느 글보다 한 단계 굵다. */
type Face = 'plain' | 'bold' | 'grand';
const FACES: Readonly<Record<Face, (size: number) => string>> = {
  plain: (size) => `700 ${size}px ${FAMILY}`,
  bold: (size) => `900 ${size}px ${FAMILY}`,
  grand: (size) => `900 ${size}px ${HEADING}`,
};

export const rad = (deg: number): number => (deg * Math.PI) / 180;
export const clamp = (v: number): number => Math.min(Math.max(v, 0), 1);
/** 끝에서 흐려진다. */
export const fade = (left: number, out = 0.4): number => clamp(left / out);

/** 폭을 기억해 둘 글의 수. 숫자가 자꾸 바뀌므로 넘치면 비운다. */
const WIDTHS = 600;

/** 화면 한 장. 자리는 화면 가운데를 0으로 하고 SPAN의 자로 잰다. */
export class Scope {
  /** 지금 창에 들어오는 폭과 높이. SPAN보다 작아지지 않는다. */
  wide = SPAN.wide;
  high = SPAN.high;
  /** 지금부터 긋는 것 모두에 곱하는 진하기. 출격할 때 계기를 차례로 켠다. */
  veil = 1;
  private readonly g: CanvasRenderingContext2D;
  /** 재 둔 글의 폭. 같은 글을 장면마다 다시 잰다. */
  private readonly widths = new Map<string, number>();

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.g = canvas.getContext('2d')!;
    // 화면에 쓰기 전에 글꼴을 부른다. 아직 없으면 첫 싸움의 글이 다른 글꼴로 나온다
    for (const face of Object.values(FACES)) void document.fonts.load(face(NOTE), '여명 0').then(() => this.widths.clear());
  }

  /** 지우고 창의 크기에 맞춘다. */
  begin(): void {
    const { canvas, g } = this;
    const { clientWidth: w, clientHeight: h } = canvas;
    const dense = Math.min(devicePixelRatio || 1, 2);
    const [pw, ph] = [Math.round(w * dense), Math.round(h * dense)];
    if (canvas.width !== pw || canvas.height !== ph) Object.assign(canvas, { width: pw, height: ph });
    const unit = Math.min(w / SPAN.wide, h / SPAN.high) || 1;
    this.wide = w / unit;
    this.high = h / unit;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, pw, ph);
    g.setTransform(dense * unit, 0, 0, dense * unit, pw / 2, ph / 2);
  }

  /** 점을 잇는 선. shut이면 끝을 처음에 잇는다. */
  line(points: readonly Spot[], { width = 1.6, color = LINE, alpha = 1 }: Pen = {}, shut = false): void {
    this.stroke((g) => {
      points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (shut) g.closePath();
    }, width, color, alpha);
  }

  /** 떨어진 선 여럿을 한 번에. */
  lines(list: readonly (readonly [Spot, Spot])[], { width = 1.6, color = LINE, alpha = 1 }: Pen = {}): void {
    this.stroke((g) => list.forEach(([[ax, ay], [bx, by]]) => {
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
    }), width, color, alpha);
  }

  /** 호. 각도는 오른쪽이 0이고 시계 방향으로 돈다. */
  arc(x: number, y: number, r: number, from: number, to: number, { width = 1.6, color = LINE, alpha = 1 }: Pen = {}): void {
    if (to > from) this.stroke((g) => g.arc(x, y, r, rad(from), rad(to)), width, color, alpha);
  }

  /** 어두운 유리알. 가운데가 짙어 그 위의 글이 읽힌다. */
  glass(x: number, y: number, r: number): void {
    const { g } = this;
    const deep = g.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, alpha] of [[0, 0.9], [0.8, 0.8], [1, 0.62]] as const) deep.addColorStop(at, `rgb(9 13 15 / ${alpha})`);
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.globalAlpha = this.veil;
    g.fillStyle = deep;
    g.fill();
  }

  /** 가장자리가 풀리는 타원 그늘. 밝은 눈밭이나 복잡한 건물 위에 글이 놓일 자리를 가라앉힌다. */
  shade(x: number, y: number, rx: number, ry: number, alpha: number): void {
    const { g } = this;
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const soft = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, k] of [[0, 1], [0.45, 0.86], [0.75, 0.36], [1, 0]] as const) soft.addColorStop(at, `rgb(9 13 15 / ${k})`);
    g.globalAlpha = alpha * this.veil;
    g.fillStyle = soft;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  /** 어두운 창 안의 등불. 앞에 놓인 것의 윤곽이 산다. */
  lamp(x: number, y: number, r: number, alpha: number): void {
    const { g } = this;
    const glow = g.createRadialGradient(x, y - r * 0.2, 0, x, y, r);
    glow.addColorStop(0, 'rgb(214 178 112)');
    glow.addColorStop(1, 'rgb(214 178 112 / 0)');
    g.globalAlpha = alpha * this.veil;
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /** 밑줄 없이 옅게 칠한 면. */
  wash(points: readonly Spot[], color: string, alpha: number): void {
    const { g } = this;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.globalAlpha = alpha * this.veil;
    g.fillStyle = color;
    g.fill();
  }

  /** 속을 채운 모양. */
  fill(points: readonly Spot[], { color = LINE, alpha = 1 }: Ink = {}): void {
    if (alpha <= 0) return;
    const { g } = this;
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.globalAlpha = alpha * UNDER.alpha * this.veil;
    g.strokeStyle = DARK;
    g.lineWidth = UNDER.wide;
    g.stroke();
    g.globalAlpha = alpha * this.veil;
    g.fillStyle = color;
    g.fill();
  }

  /** 마름모꼴 보석. */
  gem(x: number, y: number, half: number, { color = LINE, alpha = 1 }: Ink = {}, lit = true): void {
    const dots: Spot[] = [[x, y - half * 1.25], [x + half, y], [x, y + half * 1.25], [x - half, y]];
    if (lit) this.fill(dots, { color, alpha });
    else this.line(dots, { width: 1.4, color, alpha: alpha * 0.8 }, true);
  }

  /** 네 모서리를 쳐 낸 판의 둘레. */
  private plate(x: number, y: number, w: number, h: number, cut: number): void {
    const { g } = this;
    g.beginPath();
    for (const [px, py] of [[x + cut, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + h - cut], [x + w - cut, y + h], [x + cut, y + h], [x, y + h - cut], [x, y + cut]] as const) g.lineTo(px, py);
    g.closePath();
  }

  /** 어두운 바탕에 가는 테를 두른, 모서리를 쳐 낸 칸. */
  box(x: number, y: number, w: number, h: number, { color = BRASS, alpha = 1, width = 1.4 }: Pen = {}): void {
    if (alpha <= 0) return;
    const { g } = this;
    g.globalAlpha = alpha * 0.55 * this.veil;
    g.fillStyle = DARK;
    this.plate(x, y, w, h, Math.min(h * 0.24, 12));
    g.fill();
    g.globalAlpha = alpha * this.veil;
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  }

  /** 홈에 찬 빛 한 토막. 유리관에 든 것처럼 위쪽에 윤이 나고 아래쪽이 짙다. */
  part(x0: number, x1: number, y: number, width: number, color: string, alpha = 1): void {
    if (x1 - x0 < 0.5 || alpha <= 0) return;
    const { g } = this;
    const [top, long] = [y - width / 2, x1 - x0];
    g.globalAlpha = alpha * this.veil;
    g.fillStyle = color;
    g.fillRect(x0, top, long, width);
    if (width < 6) return;
    g.globalAlpha = alpha * 0.34 * this.veil;
    g.fillStyle = DARK;
    g.fillRect(x0, top + width * 0.62, long, width * 0.38);
    g.globalAlpha = alpha * 0.5 * this.veil;
    g.fillStyle = '#fff';
    g.fillRect(x0, top + width * 0.14, long, width * 0.16);
  }

  /** 호로 된 계기. mid에서 양쪽으로 half만큼 벌어지고, from의 자리에서부터 찬다. */
  dial(x: number, y: number, r: number, mid: number, half: number, share: number, { width = 6, color = LINE, alpha = 1, from = 'mid' }: Pen & { from?: 'mid' | 'start' | 'end' } = {}): void {
    if (alpha <= 0) return;
    const [a, b] = [mid - half, mid + half];
    this.bed(x, y, r, a, b, width, alpha);
    const long = half * 2 * clamp(share);
    if (long > 0.4) {
      const at = from === 'start' ? a : from === 'end' ? b - long : mid - long / 2;
      this.arc(x, y, r, at, at + long, { width, color, alpha });
    }
  }

  /** 계기가 차기 전의 빈 홈. */
  bed(x: number, y: number, r: number, from: number, to: number, width: number, alpha = 1): void {
    const { g } = this;
    g.beginPath();
    g.arc(x, y, r, rad(from), rad(to));
    g.globalAlpha = alpha * 0.5 * this.veil;
    g.lineWidth = width + 1.5;
    g.strokeStyle = DARK;
    g.stroke();
  }

  /** 지금까지 그은 것 모두를 어긋나게 한 벌 더 깐다. 원래 것의 밑에 놓인다. */
  echo(dx: number, dy: number, alpha: number): void {
    const { g, canvas } = this;
    const { a } = g.getTransform();
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-over';
    g.globalAlpha = alpha;
    g.drawImage(canvas, dx * a, dy * a);
    g.restore();
  }

  /** 글. y는 글자의 가운데 높이다. 폭을 돌려준다. */
  text(line: string, x: number, y: number, size: number, { color = LINE, align = 'left', alpha = 1, bold = false, grand = false }: Type = {}): number {
    const { g } = this;
    if (alpha <= 0) return 0;
    const face = grand ? 'grand' : bold ? 'bold' : 'plain';
    g.font = FACES[face](size);
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = RIM.wide;
    g.strokeStyle = DARK;
    g.globalAlpha = alpha * RIM.alpha * this.veil;
    g.strokeText(line, x, y);
    g.lineJoin = 'miter';
    g.globalAlpha = alpha * this.veil;
    g.fillStyle = color;
    g.fillText(line, x, y);
    return this.long(line, size, face);
  }

  /** 빛깔로 채운 쪽지. 가운데가 x다. 놓치면 안 되는 말에만 쓴다. */
  tag(line: string, x: number, y: number, size: number, color: string, alpha = 1): void {
    if (alpha <= 0) return;
    const { g } = this;
    const [w, h] = [this.measure(line, size, 'bold') + size * 1.1, size * 1.45];
    g.globalAlpha = alpha * 0.94 * this.veil;
    g.fillStyle = color;
    this.plate(x - w / 2, y - h / 2, w, h, h * 0.26);
    g.fill();
    g.globalAlpha = alpha * this.veil;
    g.fillStyle = DARK;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(line, x, y + size * 0.03);
  }

  /** 구워 둔 그림을 놓는다. x와 y는 그림의 가운데이고, hub를 주면 그림의 가운데에서 그만큼 떨어진 점이다. 돌리는 축도 그 점이다. */
  put(art: Art | HTMLCanvasElement | null, x: number, y: number, { alpha = 1, turn = 0, size = 1, hub = [0, 0] }: Lay = {}): void {
    if (!art || alpha <= 0) return;
    const { g } = this;
    const [w, h] = [wideOf(art) * size, highOf(art) * size];
    g.save();
    g.globalAlpha = alpha * this.veil;
    g.translate(x, y);
    g.rotate(turn);
    g.drawImage(art, -w / 2 - hub[0] * size, -h / 2 - hub[1] * size, w, h);
    g.restore();
  }

  measure(line: string, size: number, face: Face = 'plain'): number {
    this.g.font = FACES[face](size);
    return this.long(line, size, face);
  }

  /** 지금 글꼴로 쓴 글의 폭. 적어 둔 폭은 크기와 글꼴로 찾는다. 붓에 물린 글꼴의 이름을 되읽으면 폭을 새로 재는 것만큼 걸린다. */
  private long(line: string, size: number, face: Face): number {
    const { g, widths } = this;
    const key = `${size}|${face}|${line}`;
    let width = widths.get(key);
    if (width === undefined) {
      if (widths.size >= WIDTHS) widths.clear();
      widths.set(key, (width = g.measureText(line).width));
    }
    return width;
  }

  /** 글을 폭에 맞춰 낱말 사이에서 나눈다. */
  wrap(line: string, size: number, width: number): string[] {
    const rows: string[] = [];
    for (const word of line.split(' ')) {
      const last = rows.at(-1);
      if (last !== undefined && this.measure(`${last} ${word}`, size) <= width) rows[rows.length - 1] = `${last} ${word}`;
      else rows.push(word);
    }
    return rows;
  }

  private stroke(path: (g: CanvasRenderingContext2D) => void, width: number, color: string, alpha: number): void {
    if (alpha <= 0) return;
    const { g } = this;
    g.beginPath();
    path(g);
    g.globalAlpha = alpha * UNDER.alpha * this.veil;
    g.lineWidth = width + UNDER.wide;
    g.strokeStyle = DARK;
    g.stroke();
    g.globalAlpha = alpha * this.veil;
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  }
}
