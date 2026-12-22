// 임무 전장의 모습. 규칙이 쓰는 표(field.ts)를 그대로 읽어 덩어리마다 옷을 입힌다.
// 딛고 설 수 있는 면은 표의 높이와 같게 두고, 벽에 튀어나온 것은 몸이 닿아도 어색하지 않을 만큼만 낸다.
import { Mesh, Object3D, type Material } from 'three';
import { clamp, rng, smooth } from '../core/math';
import { AXIS, DOORS, OPENING, PLOTS, type Plot, type Skin } from '../game/field';
import { Sink, type Paint, type Vec3 } from '../geo/solid';
import { C, cable, container, DEG, plant, Site, truck, type Random } from './works';

const TAN: Paint = { color: 0x8a8276, metal: 0, rough: 0.84 };
const SLATE: Paint = { color: 0x39414b, metal: 0.1, rough: 0.72 };
const BRICK: Paint = { color: 0x5b3a30, metal: 0, rough: 0.86 };
const ASPHALT: Paint = { color: 0x26282b, metal: 0, rough: 0.9 };
const SIGNAL: Paint = { color: 0x5fe0ff, metal: 0, rough: 0.4, glow: 9 };

type Build = (s: Sink, p: Plot, rnd: Random) => void;

const site = (s: Sink, p: Plot): Site => new Site(s, p.x, p.z, p.yaw / DEG);
const pick = <T>(list: readonly T[], rnd: Random): T => list[Math.floor(rnd() * list.length)]!;

/** 네 옆면을 하나씩 돈다. put은 면의 가로 자리, 높이, 바깥으로 나온 정도로 상자를 놓는다. */
function sides(at: Site, w: number, d: number, draw: (long: number, put: (size: Vec3, u: number, y: number, out: number, paint: Paint, bevel?: number) => void, face: number) => void): void {
  for (let face = 0; face < 4; face++) {
    const turned = face % 2 === 1;
    const [long, half] = turned ? [d, w / 2] : [w, d / 2];
    const sign = face < 2 ? 1 : -1;
    draw(long, (size, u, y, out, paint, bevel = 0) => {
      const away = sign * (half + out);
      if (turned) at.box([size[2], size[1], size[0]], [away, y, u], paint, { bevel, omit: [-sign, 0, 0] });
      else at.box(size, [u, y, away], paint, { bevel, omit: [0, 0, -sign] });
    }, face);
  }
}

/** 창에 불이 켜진 칸. 층 단위로 몰려 켜진다. */
const lit = (rnd: Random, busy: boolean): Paint | null => (rnd() < (busy ? 0.5 : 0.07) ? (rnd() < 0.7 ? C.window : C.windowCold) : null);

/** 길가에 선 건물. 세 가지 생김새를 섞는다. */
const tower: Build = (s, p, rnd) => {
  const at = site(s, p);
  const { w, d, top: h } = p;
  const style = Math.floor(rnd() * 3);
  const skin = pick([C.concrete, C.concreteDark, TAN, SLATE, BRICK], rnd);
  const base = 6.4;
  if (style === 2) {
    // 층마다 판이 튀어나온 주차 건물
    at.box([w - 3.4, h - 0.6, d - 3.4], [0, h / 2 - 0.3, 0], C.black, { bevel: 0 });
    const floors = Math.max(3, Math.round(h / 5));
    for (let i = 0; i <= floors; i++) {
      const y = i === floors ? h - 0.7 : (h * i) / floors + 0.7;
      at.box([w, 1.4, d], [0, y, 0], skin, { bevel: 0.12 });
    }
    sides(at, w, d, (long, put) => {
      const n = Math.round(long / 9);
      for (let i = 0; i <= n; i++) put([1.3, h, 1.1], -long / 2 + 0.65 + ((long - 1.3) * i) / n, h / 2, -0.6, C.concrete, 0.1);
      for (let i = 0; i < floors; i++) for (let k = 0; k < n; k++) if (rnd() < 0.3) put([2.4, 0.22, 0.3], -long / 2 + (long * (k + 0.5)) / n, (h * (i + 1)) / floors - 0.3, -1.6, rnd() < 0.75 ? C.windowCold : C.window);
    });
  } else {
    at.box([w, h, d], [0, h / 2, 0], skin, { bevel: 0.2 });
    const floor = 4;
    const floors = Math.floor((h - base - 1.5) / floor);
    sides(at, w, d, (long, put) => {
      const bays = Math.max(3, Math.round(long / (style === 0 ? 5 : 4)));
      const bay = (long - 1.6) / bays;
      const u = (k: number): number => -long / 2 + 0.8 + bay * k;
      // 아래층의 셔터와 처마
      for (let k = 0; k < bays; k += 2) put([bay * 1.5, base * 0.66, 0.4], u(k + 0.9), base * 0.33, 0, rnd() < 0.7 ? C.steelDark : C.steel, 0.05);
      put([long, 0.5, 1.3], 0, base - 0.4, 0.2, C.concreteDark, 0.08);
      for (let k = 1; k < bays; k += 3) put([1.6, 0.16, 0.4], u(k), base - 0.8, 0.5, rnd() < 0.6 ? C.lamp : C.flood);
      if (style === 0) {
        // 세로 기둥 사이로 층마다 유리 띠
        for (let k = 0; k <= bays; k++) put([0.8, h - base, 0.9], clamp(u(k), -long / 2 + 0.4, long / 2 - 0.4), base + (h - base) / 2, 0.1, skin, 0.08);
        for (let i = 0; i < floors; i++) {
          const y = base + 1.4 + i * floor + 1.1;
          put([long - 1.2, 2.2, 0.3], 0, y, 0, C.glass);
          const busy = rnd() < 0.22;
          for (let k = 0; k < bays; k++) {
            const light = lit(rnd, busy);
            if (light) put([bay - 0.9, 2, 0.36], u(k + 0.5), y, 0.02, light);
          }
        }
      } else {
        for (let i = 0; i < floors; i++) {
          const busy = rnd() < 0.2;
          for (let k = 0; k < bays; k++) {
            if (rnd() < 0.12) continue;
            put([bay * 0.56, 1.9, 0.24], u(k + 0.5), base + 1.6 + i * floor + 0.95, 0.02, lit(rnd, busy) ?? C.glass);
          }
          if (i % 3 === 2) put([long, 0.36, 0.5], 0, base + 1.5 + i * floor + 2.9, 0.1, C.concreteDark, 0.05);
        }
        for (let k = 0; k < 2; k++) {
          // 벽을 타고 오르는 배관과 실외기
          const x = u(1 + Math.floor(rnd() * (bays - 1)));
          put([0.5, h - 2, 0.5], x, h / 2, 0.25, rnd() < 0.4 ? C.rust : C.pipe, 0.1);
          for (let y = base + 5; y < h - 5; y += 8) if (rnd() < 0.6) put([1.7, 1.3, 0.9], x + 1.5, y, 0.4, C.steel, 0.06);
        }
      }
    });
  }
  // 옥상의 낮은 턱
  for (const k of [-1, 1]) {
    at.box([w + 0.5, 1.1, 0.7], [0, h + 0.1, k * (d / 2 - 0.1)], C.concreteDark, { bevel: 0.1 });
    at.box([0.7, 1.1, d + 0.5], [k * (w / 2 - 0.1), h + 0.1, 0], C.concreteDark, { bevel: 0.1 });
  }
  if (Math.abs(p.x - AXIS) < 90) {
    // 올라설 수 있는 옥상은 비우고, 귀퉁이에만 돛대를 세운다
    at.lattice([w / 2 - 2, h, d / 2 - 2], [w / 2 - 2, h + 11, d / 2 - 2], 1.2, 0.7, 5, 0.14, C.steel);
    at.box([0.5, 0.5, 0.5], [w / 2 - 2, h + 11.4, d / 2 - 2], C.beacon, { bevel: 0.05 });
    at.box([w * 0.5, 0.3, 2.2], [-w * 0.1, h + 0.1, -d / 2 + 3], C.steel, { bevel: 0.06 });
    return;
  }
  at.box([w * 0.4, 6, d * 0.34], [w * 0.12, h + 3, -d * 0.1], skin, { bevel: 0.15 });
  for (let i = 0; i < 5; i++) at.box([2.6 + rnd() * 3, 1.8 + rnd() * 2, 2.4 + rnd() * 2], [(rnd() - 0.5) * w * 0.8, h + 1.4, (rnd() - 0.5) * d * 0.8], C.steel, { bevel: 0.1, faces: [{ dir: [0, 0, -1], inset: 0.3, depth: 0.2, paint: C.black, slats: 4 }] });
  at.drum(2.6, 5, [-w * 0.26, h + 4, d * 0.2], rnd() < 0.5 ? C.rust : C.pipe, undefined, 22);
  const mast = 12 + rnd() * 16;
  at.lattice([w * 0.12, h + 6, -d * 0.1], [w * 0.12, h + 6 + mast, -d * 0.1], 2, 0.9, 6, 0.2, C.steel);
  at.box([0.7, 0.7, 0.7], [w * 0.12, h + 6.5 + mast, -d * 0.1], C.beacon, { bevel: 0.05 });
};

/** 길 쪽을 보는 창고와 동력 시설. */
const hall: Build = (s, p, rnd) => {
  const side = Math.sign(p.x - AXIS);
  if (side === 0) plant(s, p.x, p.z, 0, p.w, p.top, p.d, rnd);
  else plant(s, p.x, p.z, side * -90, p.d, p.top, p.w, rnd);
};

const HUES = [C.red, C.blue, C.green, C.yellow, C.concreteDark, C.rust] as const;
/** 컨테이너 더미. 길이로 둘뿐이라 모두 한쪽 끝이 밖에 드러난다. 속이라고 빼면 뚫려 보인다. */
const stack: Build = (s, p, rnd) => {
  const along = p.w > p.d;
  const [long, wide] = along ? [p.w, p.d] : [p.d, p.w];
  const layers = Math.round(p.top / 2.6);
  const rows = Math.round(wide / 2.5);
  const lift = p.top / layers;
  const at = site(s, p);
  for (let y = 0; y < layers; y++) for (let r = 0; r < rows; r++) for (const k of [-1, 1]) {
    const u = (k * long) / 4 + (rnd() - 0.5) * 0.16;
    const v = (r - (rows - 1) / 2) * (wide / rows);
    // 맨 위의 윗면을 표의 높이에 맞춘다
    container(s, at.at(along ? [u, (y + 1) * lift - 2.6, v] : [v, (y + 1) * lift - 2.6, u]), p.yaw / DEG + (along ? 90 : 0) + (rnd() - 0.5) * 0.7, pick(HUES, rnd));
  }
};

const tank: Build = (s, p, rnd) => {
  const at = site(s, p);
  const r = p.w / 2;
  const h = p.top;
  const skin = pick([C.dish, C.concrete, TAN], rnd);
  s.lathe({ at: at.at([0, 0, 0]), seg: 48, paint: skin, paints: { 0: C.concreteDark, 1: C.concreteDark, 5: C.red, 9: C.steelDark }, profile: [[r + 0.5, 0], [r + 0.5, 1], [r, 1.2], [r, h * 0.3], [r + 0.12, h * 0.3 + 0.1], [r + 0.12, h * 0.3 + 0.5], [r, h * 0.3 + 0.6], [r, h * 0.62], [r, h * 0.76], [r, h - 0.7], [r + 0.3, h - 0.6], [r + 0.3, h], [0, h]] });
  for (let i = 0; i < 4; i++) {
    const a = i * 90 * DEG + 0.5;
    at.pipe(0.34, [[Math.sin(a) * (r + 0.7), 0, Math.cos(a) * (r + 0.7)], [Math.sin(a) * (r + 0.7), h - 1.4, Math.cos(a) * (r + 0.7)]], i % 2 ? C.rust : C.pipe, 2);
  }
  // 통을 감고 오르는 계단
  const steps = 26;
  const step = (i: number, up: number): Vec3 => [Math.sin(2 + i * 0.12) * (r + 0.75), (h * i) / steps + up, Math.cos(2 + i * 0.12) * (r + 0.75)];
  for (let i = 0; i < steps; i++) {
    at.beam(step(i, 0.2), step(i + 1, 0.2), 0.7, C.steel);
    at.beam(step(i, 1.3), step(i + 1, 1.3), 0.12, C.yellow);
    if (i % 2 === 0) at.beam(step(i, 0.2), step(i, 1.3), 0.1, C.yellow);
  }
  at.box([1, 0.6, 0.5], [Math.sin(2.2) * r, h * 0.86, Math.cos(2.2) * r], C.flood, { bevel: 0.05, rot: [0, 2.2 / DEG, 0] });
};

const berm: Build = (s, p) => {
  const at = site(s, p);
  const { w, d, top: h } = p;
  at.box([w, h, d], [0, h / 2, 0], C.concrete, { top: [0.96, 0.72], bevel: 0.3 });
  for (const f of [-1, 1]) {
    const n = Math.round(w / 6);
    for (let i = 0; i <= n; i++) at.box([1.1, h * 0.9, 1.4], [-w / 2 + 0.6 + ((w - 1.2) * i) / n, h * 0.45, f * (d / 2 - 0.5)], C.concreteDark, { top: [0.9, 0.3], shift: [0, -f * 0.5], bevel: 0.1 });
    at.box([w * 0.94, 0.7, 0.3], [0, 1.5, f * d * 0.48], C.yellow, { bevel: 0.03 });
  }
};

/** 고가도로의 판. 윗면이 표의 높이다. */
const deck: Build = (s, p, rnd) => {
  const at = site(s, p);
  const { w, d, low, top } = p;
  at.box([w, top - low - 1.2, d], [0, top - (top - low - 1.2) / 2 - 0.1, 0], C.concrete, { bevel: 0.2 });
  at.box([w, 0.2, d - 1.6], [0, top - 0.09, 0], ASPHALT, { bevel: 0 });
  for (const f of [-1, 0, 1]) at.box([w, 1.8, 2.2], [0, low + 0.9, f * d * 0.32], C.concreteDark, { bevel: 0.15 });
  const n = Math.round(w / 9);
  for (let i = 0; i <= n; i++) at.box([1, 1.5, d - 2], [-w / 2 + (w * i) / n, low + 1.3, 0], C.concreteDark, { bevel: 0.08 });
  for (const f of [-1, 1]) {
    at.box([w, 1.2, 0.6], [0, top + 0.4, f * (d / 2 - 0.3)], C.concrete, { bevel: 0.08 });
    at.box([w, 0.24, 0.16], [0, top + 0.5, f * (d / 2 + 0.02)], C.yellow);
    for (let i = 0; i < n; i++) if (i % 2 === 0) at.box([1.6, 0.18, 0.5], [-w / 2 + (w * (i + 0.5)) / n, low + 0.2, f * d * 0.44], rnd() < 0.7 ? C.lamp : C.flood);
  }
  for (let i = 0; i < n * 2; i++) at.box([2.4, 0.04, 0.2], [-w / 2 + (w * (i + 0.5)) / n / 2, top + 0.02, 0], C.dish);
  // 길을 건너는 큰 표지
  for (const f of [-1, 1]) at.box([15, 3.4, 0.4], [f * 9, (low + top) / 2 + 0.4, f * (d / 2 + 0.3)], C.blue, { bevel: 0.08, faces: [{ dir: [0, 0, f], inset: 0.2, depth: 0.05, paint: C.blue }] });
};

const pier: Build = (s, p) => {
  const at = site(s, p);
  const { w, d, top: h } = p;
  at.box([w, h, d], [0, h / 2, 0], C.concrete, { bevel: 0.35, cut: [[1, 0, 1, 0.86], [-1, 0, 1, 0.86], [1, 0, -1, 0.86], [-1, 0, -1, 0.86]] });
  at.box([w + 1, 2, d + 3], [0, h - 1, 0], C.concreteDark, { top: [1.1, 1.2], bevel: 0.2 });
  at.box([w + 0.7, 1.5, d + 0.7], [0, 0.75, 0], C.concreteDark, { bevel: 0.15 });
  for (const y of [2.4, 3.6]) at.box([w + 0.14, 0.6, d + 0.14], [0, y, 0], y < 3 ? C.black : C.yellow, { bevel: 0.3 });
};

const leg: Build = (s, p) => {
  const at = site(s, p);
  at.box([p.w, 3, p.d], [0, 1.5, 0], C.concrete, { bevel: 0.25 });
  at.lattice([0, 3, 0], [0, p.top, 0], p.w - 1, p.w - 1.6, 8, 0.75, C.yellow);
  for (let y = 9; y < p.top - 4; y += 9) at.box([p.w - 1.4, 0.4, p.d - 1.4], [0, y, 0], C.steelDark, { bevel: 0.05 });
};

/** 기중기의 들보. 위에 판을 깔아 설 수 있고, 아래로 갈고리가 늘어졌다. */
const beam: Build = (s, p) => {
  const at = site(s, p);
  const { w, d, low, top } = p;
  at.box([w, 0.8, d], [0, top - 0.4, 0], C.steelDark, { bevel: 0.1 });
  for (const f of [-1, 1]) {
    const z = f * (d / 2 - 0.7);
    for (const y of [low + 0.6, top - 1.2]) at.box([w, 1.2, 1.2], [0, y, z], C.yellow, { bevel: 0.1 });
    const n = Math.round(w / 7);
    for (let i = 0; i < n; i++) {
      const [a, b] = [-w / 2 + 0.6 + ((w - 1.2) * i) / n, -w / 2 + 0.6 + ((w - 1.2) * (i + 1)) / n];
      at.beam([i % 2 ? a : b, low + 0.6, z], [i % 2 ? b : a, top - 1.2, z], 0.7, C.yellow);
    }
    for (let i = 0; i < 6; i++) at.box([1.6, 0.8, 0.5], [-w * 0.4 + w * 0.16 * i, low - 0.1, z], C.flood, { bevel: 0.05 });
  }
  const x = w * 0.2;
  at.box([9, 3, d - 1], [x, low + 0.4, 0], C.steel, { bevel: 0.2 });
  for (const [cx, cz] of [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]] as const) at.beam([x + cx, low - 9, cz], [x + cx, low, cz], 0.2, C.black);
  at.box([5, 3, 4], [x, low - 10, 0], C.yellow, { top: [0.8, 0.8], bevel: 0.25 });
};

/** 구역을 가르는 두꺼운 벽. */
const wall: Build = (s, p, rnd) => {
  const at = site(s, p);
  const { w, d, top: h } = p;
  at.box([w, h, d], [0, h / 2, 0], C.concrete, { top: [1, 0.86], bevel: 0.25 });
  at.box([w + 0.4, 1.2, d - 0.4], [0, h - 0.4, 0], C.concreteDark, { bevel: 0.15 });
  const n = Math.round(w / 11);
  for (const f of [-1, 1]) {
    for (let i = 0; i <= n; i++) at.box([1.8, h * 0.92, 1.8], [-w / 2 + 1 + ((w - 2) * i) / n, h * 0.46, f * (d / 2 - 0.4)], C.concrete, { top: [0.8, 0.5], shift: [0, -f * 0.5], bevel: 0.15 });
    at.pipe(0.5, [[-w / 2, 2.2, f * (d / 2 + 0.7)], [w / 2, 2.2, f * (d / 2 + 0.7)]], C.pipe, 2);
    at.pipe(0.34, [[-w / 2, 3.4, f * (d / 2 + 0.6)], [w / 2, 3.4, f * (d / 2 + 0.6)]], C.rust, 2);
    at.box([w, 1.1, 0.3], [0, h * 0.72, f * (d / 2 - 0.42)], C.yellow, { bevel: 0.03 });
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + 1 + ((w - 2) * (i + 0.5)) / n;
      if (rnd() < 0.45) at.box([5.4, 4, 1], [u, h * 0.5, f * (d / 2 - 0.2)], C.steel, { bevel: 0.1, faces: [{ dir: [0, 0, f], inset: 0.4, depth: 0.25, paint: C.black, slats: 7 }] });
      if (i % 2 === 0) at.box([1.8, 0.7, 0.6], [u, h - 1.6, f * (d / 2 - 0.1)], C.flood, { rot: [f * -30, 0, 0], bevel: 0.05 });
    }
  }
};

/** 문 양옆의 탑. */
const post: Build = (s, p) => {
  const at = site(s, p);
  const { w, d, top: h } = p;
  at.box([w, h, d], [0, h / 2, 0], C.concreteDark, { bevel: 0.35, cut: [[1, 0, 1, 0.9], [-1, 0, 1, 0.9], [1, 0, -1, 0.9], [-1, 0, -1, 0.9]] });
  at.box([w + 0.8, 2.6, d + 0.8], [0, 1.3, 0], C.concrete, { bevel: 0.25 });
  for (let i = 0; i < 4; i++) at.box([w + 0.3, 0.8, d + 0.3], [0, 4 + i * 1.6, 0], i % 2 ? C.black : C.yellow, { bevel: 0.45 });
  for (const f of [-1, 1]) {
    at.box([0.5, h * 0.5, 0.3], [0, h * 0.56, f * (d / 2 + 0.08)], SIGNAL, { bevel: 0.04 });
    at.box([2, h * 0.56, 0.5], [0, h * 0.56, f * (d / 2 - 0.12)], C.black, { bevel: 0.06 });
    at.box([4, 2.6, 0.7], [0, h - 4, f * (d / 2)], C.steel, { bevel: 0.1, faces: [{ dir: [0, 0, f], inset: 0.3, depth: 0.2, paint: C.black, slats: 5 }] });
  }
  at.box([1, 1, 1], [0, h + 0.8, 0], C.beacon, { bevel: 0.1 });
};

/** 문 위를 가로지르는 기계실. */
const lintel: Build = (s, p, rnd) => {
  const at = site(s, p);
  const { w, d, low, top } = p;
  const h = top - low;
  at.box([w, h, d], [0, low + h / 2, 0], C.concreteDark, { bevel: 0.25 });
  for (const f of [-1, 1]) {
    const n = Math.round(w / 6);
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + (w * (i + 0.5)) / n;
      if (i % 2) at.box([4.4, h * 0.52, 0.8], [u, low + h * 0.56, f * (d / 2)], C.steel, { bevel: 0.1, faces: [{ dir: [0, 0, f], inset: 0.35, depth: 0.25, paint: C.black, slats: 6 }] });
      else at.box([3.4, 1.5, 0.3], [u, low + h * 0.62, f * (d / 2 + 0.05)], rnd() < 0.6 ? C.window : C.glass, { bevel: 0.03 });
    }
    at.box([w, 1.3, 0.5], [0, low + 0.9, f * (d / 2 + 0.05)], C.yellow, { bevel: 0.05 });
    at.rail([-w / 2, top, f * (d / 2 - 0.3)], [w / 2, top, f * (d / 2 - 0.3)], 3.4);
  }
};

const BUILD: Readonly<Record<Exclude<Skin, 'gate'>, Build>> = { stack, tank, hall, tower, berm, deck, pier, leg, beam, wall, post, lintel };

/** 문짝 하나. 가운데 이음매를 x=0에 두고 side 쪽으로 뻗는다. */
function leaf(p: Plot, side: number): Sink {
  const s = new Sink();
  const at = new Site(s, 0, 0, 0);
  const w = p.w / 2;
  const { d, top: h } = p;
  at.box([w, h, d - 1.4], [(side * w) / 2, h / 2, 0], C.steelDark, { bevel: 0.15 });
  for (const f of [-1, 1]) {
    for (let i = 0; i < 4; i++) at.box([w - 1, h / 4 - 0.8, 0.9], [(side * w) / 2, (h * (i + 0.5)) / 4, f * (d / 2 - 0.6)], i % 2 ? C.steel : C.concreteDark, { bevel: 0.14, faces: [{ dir: [0, 0, f], inset: 0.8, depth: 0.2, paint: i % 2 ? C.steel : C.concreteDark }] });
    for (let i = 0; i < 9; i++) at.box([2.2, h / 9 - 0.05, 0.4], [side * 1.2, (h * (i + 0.5)) / 9, f * (d / 2 - 0.15)], i % 2 ? C.black : C.yellow, { bevel: 0.04 });
    at.box([0.5, h * 0.8, 0.5], [side * (w - 2), h / 2, f * (d / 2 - 0.1)], C.pipe, { bevel: 0.1 });
  }
  return s;
}

/** 문틀 아래의 신호등 한 줄. */
function lamps(p: Plot, paint: Paint): Sink {
  const s = new Sink();
  const at = new Site(s, p.x, p.z, 0);
  for (const f of [-1, 1]) for (const u of [-0.36, -0.12, 0.12, 0.36]) at.box([4.4, 0.6, 0.5], [u * p.w, p.top + 0.7, f * 6.5], paint, { bevel: 0.05 });
  return s;
}

/** 길가의 작은 것들. 크기를 알려 주는 눈금이고, 부딪히지 않는다. */
function litter(s: Sink, rnd: Random): void {
  const lamp = (x: number, z: number, turn: number): void => {
    const at = new Site(s, x, z, turn);
    at.box([1, 0.8, 1], [0, 0.4, 0], C.concrete, { bevel: 0.08 });
    at.beam([0, 0.6, 0], [0, 10.4, 0], 0.26, C.steelDark);
    at.beam([0, 10.4, 0], [0, 11, 2.6], 0.2, C.steelDark);
    at.box([0.5, 0.22, 1.5], [0, 10.9, 2.6], C.steelDark, { bevel: 0.04 });
    at.box([0.4, 0.1, 1.2], [0, 10.75, 2.6], C.lamp, { bevel: 0 });
  };
  for (let z = -542; z <= -352; z += 27) if (Math.abs(z + 484) > 12) for (const k of [-1, 1]) lamp(AXIS + k * 18.5, z, k * -90);
  for (let z = -726; z <= -586; z += 35) for (const k of [-1, 1]) lamp(AXIS + k * 76, z, k * -90);
  for (let z = -312; z <= -186; z += 31) for (const k of [-1, 1]) lamp(AXIS + k * 74.5, z, k * -90);
  const park = (u: number, z: number, yaw: number): void => truck(s, AXIS + u, z, yaw, pick([C.red, C.blue, C.green, C.yellow], rnd));
  for (const [u, z, yaw] of [[-72, -724, 8], [-72, -712, 4], [70, -742, 174], [34, -738, 96], [70, -640, 12], [-24, -546, 78], [25, -506, 3], [-24, -470, 176], [25, -424, 5], [-25, -370, 182], [84, -462, 90], [-84, -430, 88], [-68, -314, 60], [68, -240, 8], [-70, -214, 170]] as const) park(u, z, yaw);
  // 길을 가로지르는 전선
  for (const [z, y] of [[-430, 38], [-428, 36.5], [-368, 40]] as const) cable(s, [AXIS - 36, y - 8, z], [AXIS + 37, y - 11, z + 6], 5, 0.12);
  // 하역장과 관문의 둘레를 막은 담. 건물 사이로 빠져나갈 수 없음을 보인다
  for (const [z, len, u] of [[-705, 10, 79.5], [-643, 14, 79.5], [-582, 12, 79.5], [-280, 12, 77.5], [-228, 10, 77.5], [-178, 12, 77.5]] as const) for (const k of [-1, 1]) {
    const at = new Site(s, AXIS + k * u, z, 90);
    at.box([len, 9, 1.6], [0, 4.5, 0], C.concreteDark, { bevel: 0.12 });
    at.box([len, 0.5, 2], [0, 9, 0], C.steelDark, { bevel: 0.06 });
    at.rail([-len / 2, 9.2, 0], [len / 2, 9.2, 0], 2.6);
  }
}

interface Door {
  leaves: readonly [Mesh, Mesh];
  half: number;
  shut: Mesh;
  pass: Mesh;
  /** 열린 정도(0~1)와 열리는 중인지. */
  k: number;
  open: boolean;
}

/** 임무 전장의 건물과 문. */
export class Town {
  readonly group = new Object3D();
  private readonly doors: readonly Door[];

  constructor(material: Material) {
    const rnd = rng(20261223);
    // 화면 밖의 것을 통째로 건너뛰게 구역과 좌우로 나눠 담는다
    const chunks = new Map<string, Sink>();
    const chunk = (x: number, z: number): Sink => {
      const key = `${DOORS.filter((d) => z > d.z).length}/${Math.floor((z % 1000) / 80)}/${Math.sign(Math.round((x - AXIS) / 20))}`;
      const found = chunks.get(key) ?? new Sink();
      chunks.set(key, found);
      return found;
    };
    for (const p of PLOTS) if (p.skin !== 'gate') BUILD[p.skin](chunk(p.x, p.z), p, rnd);
    const small = new Sink();
    litter(small, rnd);
    for (const s of [...chunks.values(), small]) this.group.add(this.mesh(s, material));
    this.doors = DOORS.map((p): Door => {
      const leaves = [-1, 1].map((side) => {
        const mesh = this.mesh(leaf(p, side), material);
        mesh.position.set(p.x, 0, p.z);
        return mesh;
      }) as [Mesh, Mesh];
      const door = { leaves, half: p.w / 2, shut: this.mesh(lamps(p, C.beacon), material), pass: this.mesh(lamps(p, SIGNAL), material), k: 0, open: false };
      this.group.add(...leaves, door.shut, door.pass);
      return door;
    });
    this.reset(0);
  }

  private mesh(s: Sink, material: Material): Mesh {
    const mesh = new Mesh(s.toGeometry(), material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }

  /** 처음 opened개의 문을 열어 두고 나머지는 닫는다. */
  reset(opened: number): void {
    this.doors.forEach((d, i) => {
      d.open = i < opened;
      d.k = d.open ? 1 : 0;
      this.pose(d);
    });
  }

  open(nth: number): void {
    const door = this.doors[nth];
    if (door) door.open = true;
  }

  /** dt는 싸움에서 흐른 시간. 규칙이 문을 터 주는 때와 문짝이 다 비켜선 때가 같다. */
  update(dt: number): void {
    for (const d of this.doors) {
      if (!d.open || d.k >= 1) continue;
      d.k = Math.min(1, d.k + dt / OPENING);
      this.pose(d);
    }
  }

  /** 문짝은 옆으로 미끄러져 벽 속으로 들어간다. */
  private pose(d: Door): void {
    d.leaves.forEach((mesh, i) => (mesh.position.x = AXIS + (i ? 1 : -1) * d.half * 0.98 * smooth(d.k)));
    d.shut.visible = !d.open;
    d.pass.visible = d.open;
  }
}
