import { tr } from '../core/tongue';
import { LORE } from '../lore';
import type { Lane, Voice } from './desk';

/** 한 번 나고 사라지는 소리들. */
export type ShotId =
  | 'swing' | 'hit' | 'ready' | 'flash' | 'tear'
  | 'step' | 'dash' | 'skid' | 'evade' | 'hurt'
  | 'tell' | 'slam' | 'collapse' | 'explode'
  | 'drop' | 'mount'
  | 'gun' | 'volley' | 'missile' | 'cannon' | 'ping' | 'blast' | 'load' | 'empty'
  | 'rush' | 'leap' | 'land' | 'alert' | 'repair'
  | 'omen' | 'wave' | 'lunge' | 'parry' | 'draw' | 'heave' | 'crescent' | 'ignite' | 'fall' | 'wreck' | 'gate'
  | 'seam' | 'crack' | 'graft'
  | 'falter' | 'down' | 'brace' | 'lock' | 'shard' | 'toll' | 'sigh'
  | 'far' | 'whiz' | 'spool' | 'sear' | 'heed'
  | 'tick' | 'seat' | 'refit' | 'rent' | 'trace';

/** 고를 수 있는 안 하나. 첫 번째 안이 고르기 전의 소리다. */
export interface Take {
  id: string;
  name: string;
  note: string;
  /** 자리마다 정한 크기(loud)로 들리게 맞춘 값. `__dev.ear.match()`로 잰다. */
  trim: number;
  /** 이 안이 트는 녹음. 하나도 읽지 못했으면 다른 안으로 대신한다. */
  tapes?: readonly string[];
  /** 크게 만든 녹음으로 넘어가는 세기. `__dev.ear.steps()`가 그 앞뒤의 크기를 잰다. */
  steps?: readonly number[];
  /** power는 이 소리를 부른 사건의 세기. */
  play(v: Voice, power: number): void;
}

export interface Shot {
  kind: 'shot';
  id: ShotId;
  name: string;
  when: string;
  /** 들어 볼 때 쓰는 세기. 게임에서 가장 자주 나오는 값이다. */
  power: number;
  /** 이만큼 크게 들려야 한다(dB). 모든 안의 trim을 여기에 맞춘다. */
  loud: number;
  /** 지나는 길. 적지 않으면 세상에서 나는 소리다. 세기에 따라 갈리는 것도 있다. */
  lane?: Lane | ((power: number) => Lane);
  /** 이 소리가 울리는 동안 걸음과 분사와 바람과 떼로 나는 포성이 비켜서는 폭(dB)과 시간(초). */
  stir?: (power: number) => readonly [depth: number, seconds: number];
  /** 때리고 나서 남는 꼬리는, 뒤이어 큰 것이 나면 물러난다. 차례가 있는 소리와 되돌아오는 돌은 남긴다. */
  brief?: (power: number) => boolean;
  /** 이 소리가 나는 동안 세상이 멀어지는 폭(dB), 남는 높이(Hz), 시간(초). */
  hush?: readonly [depth: number, tone: number, seconds: number];
  /** 멀리서 나도 이만큼은 가깝게 들린다(0~1). 놓치면 안 되는 소리에 쓴다. */
  carry?: number;
  takes: readonly Take[];
}

/** 녹음을 세기에 맞추어 트는 법. */
interface Reel {
  /** 파일 이름의 앞. 뒤에 안의 이름이 붙는다. */
  of: ShotId;
  /** 이 세기부터 크게 만든 녹음(_big)을 쓴다. */
  big?: number;
  /** 세기 1에서 0이고, 1 오를 때마다 이만큼(반음) 낮아진다. 무거운 것일수록 낮고 느리다. */
  heavy: number;
  /** 세기에 따라 커지는 정도. 0이면 늘 같고, 1이면 세기에 비례한다. */
  swell: number;
}
/** 크기마다 접촉부터 다르게 만든 파일이 따로 있는 소리를 세기에 맞추어 트는 법. */
interface Sized extends Reel {
  /** 이 세기부터 가장 크게 만든 녹음(_max)을 쓴다. */
  max?: number;
  /** 크게 만든 녹음에 곱하는 크기. 문턱을 넘는 순간 갑자기 크게 뛰지 않게 `__dev.ear.steps()`로 재서 정한다. */
  level?: { readonly big?: number; readonly max?: number };
  /** 틀 때마다 빠르기를 흔드는 폭. */
  loose?: number;
}
const ALWAYS = (): boolean => true;
const HIT: Reel = { of: 'hit', big: 1.9, heavy: 1.2, swell: 0.4 };
const SWING: Reel = { of: 'swing', heavy: 3, swell: 0.3 };
const STEP: Reel = { of: 'step', heavy: 3, swell: 1 };
const DASH: Reel = { of: 'dash', heavy: 0, swell: 0 };
const READY: Reel = { of: 'ready', heavy: 0, swell: 0 };
const FLASH: Reel = { of: 'flash', heavy: 0, swell: 0 };
const SKID: Reel = { of: 'skid', heavy: 0, swell: 1 };
const EVADE: Reel = { of: 'evade', heavy: 0, swell: 0 };
const HURT: Reel = { of: 'hurt', heavy: 0, swell: 0 };
const TELL: Reel = { of: 'tell', heavy: 0, swell: 0 };
const COLLAPSE: Reel = { of: 'collapse', heavy: 0, swell: 0 };
const EXPLODE: Reel = { of: 'explode', heavy: 0, swell: 0 };
const DROP: Reel = { of: 'drop', big: 1.5, heavy: 0, swell: 0 };
const MOUNT: Reel = { of: 'mount', heavy: 0, swell: 0 };
const GUN: Reel = { of: 'gun', heavy: 0, swell: 0.8 };
const VOLLEY: Reel = { of: 'volley', heavy: 0, swell: 0.8 };
const MISSILE: Reel = { of: 'missile', heavy: 0, swell: 0.8 };
const CANNON: Reel = { of: 'cannon', heavy: 0, swell: 1 };
const PING: Reel = { of: 'ping', heavy: 0, swell: 0.7 };
const BLAST: Reel = { of: 'blast', heavy: 0, swell: 0.9 };
const LOAD: Reel = { of: 'load', heavy: 0, swell: 0.6 };
const EMPTY: Reel = { of: 'empty', heavy: 0, swell: 0 };
const RUSH: Reel = { of: 'rush', heavy: 0, swell: 0 };
const LEAP: Reel = { of: 'leap', heavy: 0, swell: 0.8 };
const LAND: Reel = { of: 'land', heavy: 0, swell: 1 };
const ALERT: Reel = { of: 'alert', heavy: 0, swell: 0 };
const REPAIR: Reel = { of: 'repair', heavy: 0, swell: 0 };

/** 실제 녹음을 겹쳐 만든 안. 겹치는 법은 sound/build.py에 있다. */
function tape(id: string, name: string, note: string, trim: number, { of, big, heavy, swell }: Reel): Take {
  const small = `${of}_${id}`;
  const large = `${small}_big`;
  return {
    id, name, note, trim,
    tapes: big === undefined ? [small] : [small, large],
    play(v, power) {
      const p = Math.min(power, 2.6);
      // 큰 것과 작은 것 가운데 하나만 읽었으면 있는 것을 쓴다. 들어 본 안과 싸움에서 나는 안이 달라지지 않는다
      v.tape(0, big !== undefined && p >= big ? [large, small] : [small, large], { rate: 2 ** ((heavy * (1 - p)) / 12), peak: 1 - swell + swell * p, wet: 0.2 });
    },
  };
}

/** 전문가가 완성한 소리를 그대로 트는 안. 세기에 따라 크기만 바뀐다. 어느 파일의 어디를 썼는지는 sound/originals.py에 있다. */
function original(id: string, name: string, note: string, trim: number, { of, swell }: Reel): Take {
  const file = `${of}_${id}`;
  return {
    id, name, note, trim,
    tapes: [file],
    play(v, power) {
      v.tape(0, [file], { rate: 1, loose: 0, peak: 1 - swell + swell * Math.min(power, 2.6), wet: 0 });
    },
  };
}

/**
 * 크기마다 따로 만든 녹음을 세기에 맞추어 트는 안.
 * 크게 만든 파일은 그만큼 크게 녹아 있으므로, 문턱을 넘은 뒤로는 세기로 더 키우지 않는다.
 */
function sized(id: string, name: string, wet: number, note: string, trim: number, { of, big, max, level, heavy, swell, loose = 0.02 }: Sized): Take {
  const small = `${of}_${id}`;
  const levels = { [`${small}_big`]: level?.big ?? 1, [`${small}_max`]: level?.max ?? 1 };
  const sizes: { name: string; from: number }[] = [{ name: small, from: -Infinity }];
  if (big !== undefined) sizes.push({ name: `${small}_big`, from: big });
  if (max !== undefined) sizes.push({ name: `${small}_max`, from: max });
  return {
    id, name, note, trim,
    tapes: sizes.map((s) => s.name),
    steps: sizes.slice(1).map((s) => s.from),
    play(v, power) {
      const p = Math.min(power, 2.6);
      const at = sizes.findLastIndex((s) => p >= s.from);
      // 맞는 크기를 읽지 못했으면 작은 쪽부터 찾아 쓴다
      const names = [...sizes.slice(0, at + 1).reverse(), ...sizes.slice(at + 1)].map((s) => s.name);
      v.tape(0, names, { rate: at > 0 ? 1 : 2 ** ((heavy * (1 - p)) / 12), loose: sizes[at]!.name.endsWith('_max') ? 0 : loose, peak: 1 - swell + swell * Math.min(p, big ?? p), levels, wet });
    },
  };
}

/** 지금 나는 소리. 완성된 타격음과 전문가의 녹음을 겹쳤다. 겹친 표는 sound/titan에 있고, git에 올리지 않아 없는 컴퓨터에서는 황동 거신의 소리가 난다. */
const titan = (note: string, trim: number, how: Sized): Take => sized('titan', '거신의 무게', 0.08, note, trim, how);

/** 황동 거신의 소리로 만든 안. 만든 법과 재료는 sound/brass에 있다. */
const brass = (note: string, trim: number, how: Sized): Take => sized('brass', '황동 거신', 0.2, note, trim, how);

/** 이 자리가 따로 생기기 전에 대신 나던 소리. */
function former(file: string, name: string, note: string, trim: number, swell = 0): Take {
  return {
    id: 'former', name, note, trim,
    tapes: [file],
    play(v, power) {
      v.tape(0, [file], { rate: 1, loose: 0, peak: 1 - swell + swell * Math.min(power, 2.6), wet: 0 });
    },
  };
}

/** 다른 자리의 겹친 녹음을 빌려 트는 안. 완성된 소리는 git에 올리지 않아, 그것이 없는 컴퓨터에서는 이것이 난다. */
function borrow(file: string, name: string, note: string, trim: number, rate: number, { swell }: Reel): Take {
  return {
    id: 'spare', name, note, trim,
    tapes: [file],
    play(v, power) {
      v.tape(0, [file], { rate, peak: 1 - swell + swell * Math.min(power, 2.6), wet: 0.2 });
    },
  };
}

const swing: Shot = {
  kind: 'shot', id: 'swing', name: '휘두르기', when: '나나 적이 무기를 휘두를 때', loud: -24, power: 1, brief: ALWAYS,
  takes: [
    titan('큰 팔이 바람을 밀고 지나간다. 무거운 것은 낮게 훑는다', 0.2, { ...SWING, big: 1.3, level: { big: 1.5 } }),
    brass('거대한 팔이 공기를 누르며 지나간다. 무거운 것은 팔 축까지 버틴다', 1.03, { ...SWING, big: 1.3, level: { big: 0.64 } }),
    original('blade', '큰 칼', '크고 무거운 칼이 휙 지나간다. 짧다', 0.52, SWING),
    original('gust', '몰아치는 바람', '바람이 확 몰렸다가 길게 빠진다', 0.33, SWING),
    tape('mass', '지난번 소리', '녹음을 겹쳐 만든 것. 비교하려고 남겼다', 0.46, SWING),
  ],
};

const hit: Shot = {
  kind: 'shot', id: 'hit', name: '무기가 맞을 때', when: '내 무기가 적의 장갑에 박힐 때', loud: -14.4, power: 1.5, brief: (p) => p < 2.4, stir: (p) => (p >= 2.4 ? [10, 0.9] : p >= 1.55 ? [8, 0.35] : [6, 0.2]),
  takes: [
    titan('두꺼운 장갑이 눌리고 땅까지 울린다. 모아치면 부서진 돌이 되돌아온다', 0.53, { ...HIT, big: 1.55, max: 2.4, level: { big: 1.42, max: 1.85 }, heavy: 0 }),
    brass('두꺼운 판 뒤의 빈 통이 눌리는 묵직한 주먹. 모아치면 시간이 부러진다', 1.63, { ...HIT, big: 1.55, max: 2.4, level: { max: 1.2 }, heavy: 0 }),
    original('robot', '거인의 쇳덩이', '데몰리셔의 쇳덩이 타격음. 낮은 울림보다 쇠 부딪는 소리가 앞선다', 0.44, HIT),
    original('slash', '베고 박히는 칼', '큰 칼이 베고 들어가 박힌다. 짧고 날카롭다', 0.69, HIT),
    original('scifi', '육중한 한 방', '낮게 울리는 큰 충격. 가장 무겁고 길다', 0.53, HIT),
    tape('fist', '지난번 소리', '녹음을 겹쳐 만든 것. 비교하려고 남겼다', 1.15, HIT),
  ],
};

function metalHit(v: Voice, raw: number): void {
  const p = Math.min(raw, 2.6);
  // 닿는 찰나의 딱 소리, 그 뒤 바닥으로 꺼지는 저음
  v.hiss(0, { pass: 'high', sweep: [2400, 900], attack: 0.001, decay: 0.03, peak: 0.5, wet: 0.2 });
  v.drop(0, 170, 38 - p * 3, 0.09, 0.34 + p * 0.17, 0.85 + p * 0.12, { dirt: true });
  v.drop(0.012, 84, 27, 0.2, 0.5 + p * 0.24, 0.75);
  v.hiss(0, { of: 'brown', pass: 'low', sweep: [1500 + p * 700, 110], q: 0.6, decay: 0.24 + p * 0.12, peak: 0.9, dirt: true });
  v.hiss(0, { pass: 'band', sweep: [900, 260], q: 0.9, decay: 0.16 + p * 0.07, peak: 0.5, dirt: true, wet: 0.6 });
  v.strike(0.004, p > 1 ? 'slab' : 'panel', { rate: 0.82 - p * 0.08, peak: 0.3 + p * 0.09 });
  v.strike(0.02, 'lid', { rate: 1.12, peak: 0.16 });
  // 뜯긴 조각이 뒤늦게 떨어진다
  for (let i = 0; i < 3 + p * 3; i++) v.strike(0.25 + v.random() * 0.8, i % 2 ? 'lid' : 'sheet', { rate: 2.2 + v.random() * 2.4, peak: 0.02 + v.random() * 0.035 });
}

const ready: Shot = {
  kind: 'shot', id: 'ready', name: '힘이 다 모였을 때', when: '모아치기를 놓아도 된다는 신호', loud: -26, power: 1, lane: 'clear',
  takes: [
    titan('큰 노리쇠가 물리고 몸이 한 번 떤다', 0.12, READY),
    brass('둥근 압력이 차고 큰 잠금쇠가 물린다', 0.52, READY),
    original('cock', '중화기 장전', '무거운 노리쇠가 철컥 물리고 한 번 더 걸린다', 0.3, READY),
    original('reload', '에너지 장전', '철컥 끼운 뒤 전기가 차오르며 끝난다', 0.23, READY),
    original('sheath', '칼 뽑는 소리', '큰 칼이 칼집을 스치며 나온다. 가장 짧고 날카롭다', 0.32, READY),
    {
      id: 'bell', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 0.62,
      play(v) {
        v.tone(0, { wave: 'triangle', pitch: [880], decay: 0.5, peak: 0.09, wet: 1 });
        v.tone(0.06, { wave: 'triangle', pitch: [1760], decay: 0.7, peak: 0.06, wet: 1 });
        v.drop(0, 96, 48, 0.12, 0.3, 0.45);
      },
    },
  ],
};

const flash: Shot = {
  kind: 'shot', id: 'flash', name: '모아치기', when: '모은 힘으로 스쳐 지나가며 칠 때', loud: -25, power: 1, brief: ALWAYS, stir: () => [6, 0.5],
  takes: [
    titan('날이 스치고 묵직한 바람이 뒤따른다', 0.16, FLASH),
    brass('잠금이 풀리고 거대한 날이 공기를 찢으며 지나간다', 0.82, FLASH),
    original('slash', '베고 박히는 칼', '큰 칼이 베고 들어가 박힌다. 가장 짧다', 0.247, FLASH),
    original('beam', '거인의 에너지포', '거대한 기계가 쏘는 에너지 무기. 낮게 터지고 길게 끌린다', 0.174, FLASH),
    original('cannon', '중화기 발사', '굵은 포를 한 발 쏜다. 굵은 저음이 앞선다', 0.186, FLASH),
    {
      id: 'streak', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 0.315,
      play(v) {
        v.hiss(0, { pass: 'high', sweep: [1800, 6500], q: 0.9, attack: 0.012, decay: 0.22, peak: 0.42, wet: 1 });
        v.hiss(0, { pass: 'band', sweep: [300, 2600], q: 1.2, attack: 0.05, decay: 0.2, peak: 0.6, dirt: true, wet: 0.7 });
        v.drop(0, 140, 40, 0.12, 0.3, 0.8);
        v.strike(0.13, 'lid', { rate: 3.4, peak: 0.09, wet: 1 });
      },
    },
  ],
};

const tear: Shot = {
  kind: 'shot', id: 'tear', name: '장갑이 뜯길 때', when: '적의 장갑판이 떨어져 나갈 때', loud: -20, power: 1, stir: () => [6, 0.7],
  takes: [
    titan('두꺼운 판이 버티다 찢겨 나간다', 0.32, { ...HIT, of: 'tear', big: 1.3, level: { big: 1.25 }, heavy: 0, swell: 0 }),
    brass('판이 휘며 버티다가 리벳이 터지고 뜯겨 나온다', 1.03, { ...HIT, of: 'tear', big: 1.3, heavy: 0, swell: 0 }),
    {
      id: 'sheet', name: '찢기는 철판', note: '짧게 찢기고 두 번 울린다', trim: 0.88,
      play(v) {
        v.hiss(0, { pass: 'band', sweep: [1800, 420], q: 3.2, attack: 0.02, decay: 0.5, peak: 0.5, dirt: true, wet: 0.7 });
        v.strike(0.02, 'panel', { rate: 0.55, peak: 0.34 });
        v.strike(0.14, 'lid', { rate: 0.7, peak: 0.24 });
      },
    },
    {
      id: 'bolts', name: '튕기는 볼트', note: '볼트가 타다닥 끊어지고 판이 빠진다. 조각이 많이 튄다', trim: 0.27,
      play(v) {
        for (const [i, t] of [0, 0.045, 0.08].entries()) {
          v.strike(t, 'anvil', { rate: 1.05 + i * 0.36, decay: 0.2, peak: 0.6, dirt: true, wet: 0.5 });
          v.hiss(t, { pass: 'high', sweep: [3000, 1600], attack: 0.0008, decay: 0.022, peak: 0.5, wet: 0.3 });
          v.drop(t, 190, 90, 0.03, 0.08, 0.5, { dirt: true });
        }
        v.drop(0.115, 130, 42, 0.09, 0.32, 0.8, { dirt: true });
        v.strike(0.115, 'panel', { rate: 0.8, decay: 1.1, peak: 0.5 });
        v.strike(0.16, 'scrap', { rate: 0.95, decay: 1.4, peak: 0.6, wet: 0.7 });
      },
    },
    {
      id: 'groan', name: '길게 비틀리는 쇠', note: '뚝 부러진 판이 끼이익 비틀리며 벗겨진다. 가장 아프게 들린다', trim: 0.35,
      play(v) {
        v.strike(0, 'scrape', { rate: 0.55, rateTo: 1.05, attack: 0.03, decay: 0.7, peak: 1.6, pass: 'band', sweep: [800, 2300, 1300], q: 0.7, dirt: true, wet: 0.6 });
        v.tone(0, { wave: 'sawtooth', pitch: [96, 148, 66], attack: 0.03, decay: 0.6, peak: 0.42, dull: [420, 1300, 300], shiver: [37, 0.7], dirt: true, wet: 0.4 });
        v.hiss(0, { pass: 'high', sweep: [2600, 1100], attack: 0.001, decay: 0.05, peak: 0.8, wet: 0.4 });
        v.drop(0, 150, 48, 0.07, 0.24, 0.75, { dirt: true });
        v.strike(0.004, 'sheet', { rate: 0.6, decay: 1.2, peak: 0.3, wet: 0.8 });
      },
    },
    {
      id: 'shed', name: '떨어져 구르는 판', note: '쿵 떨어진 판이 바닥에서 한 번 더 울린다', trim: 0.32,
      play(v) {
        v.hiss(0, { pass: 'band', sweep: [1500, 500], q: 0.8, attack: 0.002, decay: 0.12, peak: 0.7, dirt: true, wet: 0.4 });
        v.drop(0, 122, 38, 0.1, 0.36, 1.1, { dirt: true });
        v.strike(0.004, 'hull', { rate: 1.3, decay: 0.9, peak: 0.6, wet: 0.6 });
        v.drop(0.42, 88, 42, 0.07, 0.2, 0.2);
        v.strike(0.42, 'slab', { rate: 1.25, decay: 1.2, peak: 0.2, wet: 0.8 });
        v.strike(0.58, 'sheet', { rate: 1.3, decay: 0.8, peak: 0.16, wet: 0.8 });
        v.strike(0.45, 'scrap', { rate: 0.8, decay: 1.1, peak: 0.34, wet: 0.7 });
      },
    },
  ],
};

const step: Shot = {
  kind: 'shot', id: 'step', name: '발소리', when: '나와 적이 걸을 때. 싸우는 내내 들린다', loud: -26, power: 1.4, brief: ALWAYS, lane: 'floor',
  takes: [
    titan('땅이 낮게 울리고 관절이 짧게 삐걱인다', 0.09, STEP),
    brass('눈과 돌에 체중이 실린다. 쇳소리를 아낀다', 0.65, STEP),
    original('rusty', '녹슨 거인', '데몰리셔의 발소리. 쿵 디디고 관절이 삐걱댄다', 0.11, STEP),
    original('giant', '육중한 거인', '바닥이 낮게 울리는 발소리. 더 낮고 조금 길다', 0.1, STEP),
    tape('plate', '지난번 소리', '녹음을 겹쳐 만든 것. 비교하려고 남겼다', 0.26, STEP),
  ],
};

const dash: Shot = {
  kind: 'shot', id: 'dash', name: '회피 분사', when: 'Shift로 한순간 튀어 나갈 때', loud: -18.2, power: 1, brief: ALWAYS, stir: () => [5, 0.22],
  takes: [
    titan('불길이 터지며 몸을 민다', 0.39, DASH),
    brass('밸브가 열리고 증기가 몸을 민다', 1.72, DASH),
    original('boom', '제트 폭음', '전투 비행체가 음속을 넘는 소리. 가장 길다', 0.31, DASH),
    original('blast', '공기 대포', '진짜 공기 대포를 쏜 녹음. 가장 짧고, 쏠 때마다 다르다', 0.8, DASH),
    original('launch', '유탄 발사', '유탄 발사기를 쏘는 소리. 셋 가운데 중간 길이다', 0.37, DASH),
    tape('rocket', '지난번 소리', '녹음을 겹쳐 만든 것. 비교하려고 남겼다', 0.91, DASH),
  ],
};

const skid: Shot = {
  kind: 'shot', id: 'skid', name: '긁으며 멈추기', when: '분사로 달리다 발로 땅을 긁으며 설 때', loud: -25, power: 1, brief: ALWAYS,
  takes: [
    titan('돌이 갈리고 쇠가 버틴다', 0.16, SKID),
    brass('언 눈과 돌이 깎인다', 0.78, SKID),
    original('metal', '비틀리는 쇠', '기계의 쇠가 긁히고 비틀린다. 가장 꽉 찬 소리', 0.14, SKID),
    original('rubble', '파이는 땅', '데몰리셔의 잔해 소리. 돌 더미가 와르르 밀린다', 0.17, SKID),
    original('rocks', '튀는 돌덩이', '돌이 떨어져 구른다. 툭툭 끊어진다', 0.29, SKID),
    {
      id: 'drag', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 0.41,
      play(v, raw) {
        const p = Math.min(raw, 1.4);
        v.hiss(0, { pass: 'band', sweep: [2300, 620], q: 4.5, attack: 0.02, decay: 0.34 + p * 0.12, peak: 0.17 * p });
        v.hiss(0, { of: 'brown', pass: 'band', sweep: [420, 110], q: 0.9, attack: 0.015, decay: 0.4, peak: 0.75 * p, dirt: true, wet: 0.4 });
        v.strike(0.02, 'sheet', { rate: 0.62, peak: 0.06 * p, wet: 0.8 });
        v.servo(0.1, 0.05 * p);
      },
    },
  ],
};

const evade: Shot = {
  kind: 'shot', id: 'evade', name: '간파', when: '맞기 직전에 피해 시간이 느려질 때', loud: -22.5, power: 1, lane: 'clear', hush: [8, 900, 0.7],
  takes: [
    titan('동력이 뚝 꺼지며 세상이 멀어진다', 0.27, { ...EVADE, big: 1.5 }),
    brass('톱니 하나가 헛돌고 세상이 멀어진다. 오랜만이면 두 시간이 갈라졌다가 만난다', 0.87, { ...EVADE, big: 1.5 }),
    original('down', '꺼지는 동력', '기계의 힘이 뚝 빠진다. 낮은 울림이 두 번 온다', 0.65, EVADE),
    original('surge', '전기 바람', '공명하는 전기가 휙 지나간다. 피할 때마다 조금씩 다르다', 0.47, EVADE),
    original('rush', '스치는 바람', '큰 바람이 코앞을 스치고 멀어진다. 가장 빨리 끝난다', 0.27, EVADE),
    {
      id: 'inhale', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 0.44,
      play(v) {
        v.hiss(0, { pass: 'band', sweep: [5200, 260], q: 2.4, attack: 0.01, decay: 0.6, peak: 0.3, wet: 1 });
        v.drop(0, 62, 31, 0.5, 0.95, 0.7);
        for (const [f, d] of [[660, 0], [990, 0.05], [1320, 0.1]] as const) v.tone(d, { wave: 'triangle', pitch: [f], decay: 0.5, peak: 0.05, wet: 1 });
      },
    },
  ],
};

const hurt: Shot = {
  kind: 'shot', id: 'hurt', name: '내가 맞을 때', when: '적의 공격에 맞았을 때', loud: -16.5, power: 1, brief: ALWAYS, lane: 'clear', stir: () => [6, 0.25], hush: [8, 1000, 0.25],
  takes: [
    titan('장갑 안쪽까지 밀고 들어온다', 0.53, HURT),
    brass('내 장갑 안쪽에서 울린다', 1.36, HURT),
    original('crush', '묵직한 충돌', '낮고 짧게 쿵 부딪고 조각이 떨어진다', 0.58, HURT),
    original('metal', '거인의 쇳덩이', '데몰리셔의 쇳덩이 타격음. 쇠 부딪는 소리가 앞선다', 0.42, HURT),
    original('blast', '포탄 폭발', '박격포탄이 터진다. 가장 길게 남는다', 0.35, HURT),
    {
      id: 'crash', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 0.38,
      play(v) {
        metalHit(v, 1.1);
        v.hiss(0.02, { pass: 'band', sweep: [3200, 1200], q: 5, attack: 0.004, decay: 0.4, peak: 0.14, wet: 0.4 });
      },
    },
  ],
};

const tell: Shot = {
  kind: 'shot', id: 'tell', name: '공격 예고', when: '적이 곧 때린다는 신호. 듣자마자 피해야 한다', loud: -18.5, power: 1, lane: 'clear', stir: () => [7, 0.3], carry: 0.7,
  takes: [
    titan('굵은 톱니가 한 번 물리고 멎는다', 0.29, TELL),
    brass('빗장과 큰 제동쇠가 잠기며 모든 김이 끊긴다', 1.41, TELL),
    original('gears', '거대한 기계', '거대 기계가 드르륵 움직인다. 가장 낮고 길다', 0.36, TELL),
    original('alien', '낯선 신호', '외계 기계가 짧게 두 번 운다. 가장 짧다', 0.39, TELL),
    original('cogs', '맞물리는 톱니', '쇠 톱니가 철컥 물리고 한 번 더 걸린다. 가장 높고 또렷하다', 0.38, TELL),
    {
      id: 'horn', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 2.97,
      play(v) {
        for (const f of [92, 138.5, 185]) v.tone(0, { wave: 'sawtooth', pitch: [f, f * 1.06], over: 0.4, attack: 0.05, decay: 0.42, peak: 0.13, dull: [300, 812, 2200, 2200], wet: 0.7 });
        v.tone(0, { wave: 'triangle', pitch: [2349], decay: 0.22, peak: 0.05, wet: 1 });
      },
    },
  ],
};

const slam: Shot = {
  kind: 'shot', id: 'slam', name: '내려찍기', when: '적의 무기가 땅을 때리거나, 적이 하늘에서 떨어질 때', loud: -14.5, power: 1, brief: ALWAYS, stir: () => [7, 0.4], carry: 0.35,
  takes: [
    titan('땅이 꺼지고 돌이 쏟아진다', 0.81, { of: 'slam', heavy: 0, swell: 0 }),
    brass('거대한 무게가 돌바닥을 누르고, 그다음에 돌이 갈라진다', 1.72, { of: 'slam', heavy: 0, swell: 0 }),
    {
      id: 'blast', name: '땅의 폭발', note: '크게 터지고 자잘하게 부서진다', trim: 0.46,
      play(v) {
        v.drop(0, 120, 24, 0.16, 1.1, 1.15, { dirt: true });
        v.drop(0.03, 58, 21, 0.4, 1.5, 0.85);
        v.hiss(0, { of: 'brown', pass: 'low', sweep: [2600, 70], q: 0.4, attack: 0.003, decay: 0.95, peak: 1.2, dirt: true, wet: 0.9 });
        v.hiss(0.04, { pass: 'band', sweep: [700, 200], q: 0.6, attack: 0.01, decay: 0.5, peak: 0.34, wet: 0.9 });
        v.strike(0.005, 'slab', { rate: 0.6, peak: 0.34 });
        for (let i = 0; i < 9; i++) v.hiss(0.18 + v.random() * 0.9, { pass: 'band', sweep: [500 + v.random() * 1600, 300], q: 3, decay: 0.05, peak: 0.07 });
      },
    },
    {
      id: 'sink', name: '꺼지는 땅', note: '날카로운 소리 없이 땅이 통째로 내려앉는다. 가장 낮다', trim: 0.36,
      play(v) {
        v.tone(0, { wave: 'triangle', pitch: [150, 52], over: 0.07, attack: 0.002, decay: 0.24, peak: 0.8, dirt: true, wet: 0.3 });
        v.drop(0, 88, 22, 0.3, 1.5, 1.4, { dirt: true, wet: 0.5 });
        v.drop(0.05, 47, 20, 0.6, 1.8, 0.9, { wet: 0.4 });
        v.hiss(0, { of: 'brown', pass: 'low', sweep: [900, 220, 45], q: 0.6, attack: 0.006, decay: 1.4, peak: 1.5, dirt: true, wet: 1 });
        v.strike(0.12, 'gravel', { rate: 0.5, decay: 1.9, peak: 0.3, pass: 'low', sweep: [1600, 500], wet: 0.7 });
      },
    },
    {
      id: 'crack', name: '갈라지는 돌바닥', note: '쩍 갈라지고 돌덩이가 쏟아진다. 바닥의 균열과 어울린다', trim: 0.35,
      play(v) {
        for (const [i, t] of [0, 0.022, 0.05, 0.095, 0.15].entries()) v.hiss(t, { pass: 'band', sweep: [2600 - i * 340, 700], q: 0.8, attack: 0.0008, decay: 0.05, peak: 0.95 - i * 0.12, dirt: true, wet: 0.5 });
        v.drop(0, 140, 27, 0.14, 0.9, 1.2, { dirt: true });
        v.drop(0.02, 60, 22, 0.35, 1.2, 0.8);
        v.hiss(0, { of: 'brown', pass: 'low', sweep: [2000, 80], decay: 0.6, peak: 1.1, dirt: true, wet: 0.7 });
        v.strike(0.05, 'gravel', { rate: 0.72, decay: 2.2, peak: 2.2, wet: 0.6 });
        v.strike(0.3, 'gravel', { rate: 0.5, decay: 1.8, peak: 1.6, wet: 0.7 });
      },
    },
    {
      id: 'pile', name: '말뚝 박기', note: '쾅 하는 쇠망치 한 번. 단단하고 짧다', trim: 0.47,
      play(v) {
        v.hiss(0, { pass: 'high', sweep: [3000, 1200], attack: 0.0008, decay: 0.03, peak: 0.8, wet: 0.4 });
        v.strike(0, 'anvil', { rate: 0.36, decay: 1.3, peak: 0.62, dirt: true, wet: 0.7 });
        v.strike(0.003, 'slab', { rate: 0.72, decay: 1.7, peak: 0.55, wet: 0.7 });
        v.drop(0, 165, 34, 0.09, 0.55, 1.35, { dirt: true });
        v.drop(0.015, 70, 25, 0.26, 0.8, 0.8);
        v.hiss(0, { of: 'brown', pass: 'low', sweep: [1500, 90], decay: 0.36, peak: 1, dirt: true, wet: 0.6 });
      },
    },
  ],
};

const collapse: Shot = {
  kind: 'shot', id: 'collapse', name: LORE.poise.broken, when: '적의 관절이 풀려 주저앉을 때', loud: -18, power: 1, stir: () => [4, 0.5], carry: 0.5,
  takes: [
    titan('버티던 축이 꺾이고 몸이 무너져 내린다', 0.37, COLLAPSE),
    brass('축이 걸리고 두 무릎이 차례로 땅에 닿는다', 1.29, COLLAPSE),
    original('mech', '주저앉는 기계', '거대 기계가 세 번 힘을 쓰다 뚝 멎는다. 가장 낮고 꽉 찬다', 0.37, COLLAPSE),
    original('steam', '터진 압축 공기', '데몰리셔의 공기 소리. 높게 뿜고 잦아든다', 0.29, COLLAPSE),
    original('rubble', '무너지는 건물', '돌과 유리가 한꺼번에 쏟아진다', 0.33, COLLAPSE),
    {
      id: 'slump', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 0.62,
      play(v) {
        v.strike(0, 'slab', { rate: 0.5, peak: 0.3 });
        v.drop(0.05, 92, 24, 0.3, 0.9, 0.8);
        v.hiss(0.04, { pass: 'band', sweep: [3400, 700], q: 1.4, attack: 0.03, decay: 0.75, peak: 0.2, wet: 0.6 });
        v.servo(0.02, 0.16);
        v.servo(0.2, 0.1);
      },
    },
  ],
};

const explode: Shot = {
  kind: 'shot', id: 'explode', name: '적의 폭발', when: '이겼을 때. 한 판에 한 번 난다', loud: -10.5, power: 1, stir: () => [12, 2.5], carry: 0.7,
  takes: [
    titan('화로가 터지고 불길이 굴러간다. 끝에 톱니 하나가 혼자 돌다 멎는다', 1.05, EXPLODE),
    brass('화로가 터진다. 끝에 작은 톱니 하나가 혼자 돌다 멎는다', 3.45, EXPLODE),
    original('drone', '떠도는 기계', '떠다니는 기계가 터진다. 가장 낮고, 2초 가까이 묵직하게 이어진다', 0.99, EXPLODE),
    original('urban', '거리 폭발', '건물 사이에서 한 번에 터지고 넓게 퍼진다. 가장 또렷하다', 0.8, EXPLODE),
    original('broadside', '함포 일제 사격', '군함의 대포가 한꺼번에 터진다. 가장 길게 퍼진다', 1.25, EXPLODE),
    {
      id: 'chain', name: '지난번 소리', note: '코드로 만든 것. 네 번 터지고 파편이 길게 떨어진다', trim: 0.54,
      play(v) {
        v.hiss(0, { pass: 'high', sweep: [1500, 400], q: 0.5, attack: 0.001, decay: 0.09, peak: 0.8 });
        for (const [d, k] of [[0, 1], [0.13, 0.7], [0.3, 0.85], [0.62, 0.5]] as const) {
          v.drop(d, 130 * k + 20, 20, 0.3, 1.6 * k + 0.4, 1.2 * k, { dirt: true });
          v.hiss(d, { of: 'brown', pass: 'low', sweep: [3400 * k, 50], q: 0.4, attack: 0.004, decay: 1.9 * k + 0.4, peak: 1.5 * k, dirt: true, wet: 1 });
        }
        for (let i = 0; i < 16; i++) v.strike(0.5 + v.random() * 2.4, (['panel', 'sheet', 'lid'] as const)[i % 3]!, { rate: 0.8 + v.random() * 2.6, peak: 0.03 + v.random() * 0.07, wet: 0.9 });
      },
    },
  ],
};

const drop: Shot = {
  kind: 'shot', id: 'drop', name: '부품이 떨어질 때', when: tr(`뜯어낸 부품이 땅에 떨어져 빛기둥이 설 때. 좋은 등급(${LORE.grades.custom}, ${LORE.grades.proto})은 더 크게 울린다`, `When a torn part lands and its pillar of light rises. The good grades (${LORE.grades.custom}, ${LORE.grades.proto}) ring louder`), loud: -23, power: 1,
  takes: [
    titan('뜯긴 장갑이 땅에 박혀 구른다', 0.28, DROP),
    brass('뜯긴 황동이 눈밭에 박힌다. 좋은 것은 한 번 길게 답한다', 0.91, DROP),
    tape('slab', '박히는 강판', '두꺼운 강판이 땅에 박히고 한 번 더 튄다', 0.52, DROP),
    tape('chain', '무너지는 쇠사슬', '쇠사슬 뭉치가 쏟아진다. 조각이 많다', 0.52, DROP),
    tape('crash', '처박히는 장갑', '우그러진 덩어리가 쿵 처박힌다. 가장 무겁다', 0.51, DROP),
  ],
};

const mount: Shot = {
  kind: 'shot', id: 'mount', name: '부품을 달 때', when: '고른 부품이 몸에 붙을 때와, 날아오는 부품을 낚아챌 때', loud: -20, power: 1,
  takes: [
    titan('물리고, 조이고, 잠긴다', 0.42, MOUNT),
    brass('한 번 물리고 한 번 잠긴다', 1.46, MOUNT),
    tape('wrench', '임팩트 렌치', '철컥 맞물리고 드르륵 볼트를 조인다', 0.76, MOUNT),
    tape('latch', '걸리는 잠금쇠', '철문이 닫히듯 물리고 잠금쇠가 세 번 걸린다', 0.73, MOUNT),
    tape('press', '공기 압착', '쿵 눌러 끼우고 치익 공기를 뱉는다', 0.85, MOUNT),
  ],
};

/** 내가 가장 자주 내는 소리다. 분사하며 쏠 때가 많아, 떼로 나는 포성의 길에 두면 제 분사음에 비켜서느라 묻힌다. 그래서 물러서지 않고, 쏘는 동안 바닥의 소리를 조금 물린다. */
const gun: Shot = {
  kind: 'shot', id: 'gun', name: '포 쏘기', when: '팔에 단 포를 쏠 때. 누르고 있으면 잇달아 난다', loud: -21, power: 1, stir: () => [3, 0.08],
  takes: [
    titan('압축 증기가 탄을 터뜨리듯 밀어낸다. 짧고 단단해 이어 쏴도 한 발씩 갈린다', 0.46, { ...GUN, big: 1.4, level: { big: 0.78 } }),
    brass('증기가 탄을 밀어낸다. 이어 쏘면 눈금처럼 고르다', 1.32, { ...GUN, big: 1.4, level: { big: 0.69 } }),
    original('heavy', '중화기', '굵은 포를 짧게 끊은 것. 저음이 앞선다', 0.34, GUN),
    original('mech', '거대 기계의 포', '낮고 둔하게 쿵 쏜다. 셋 가운데 가장 묵직하다', 0.26, GUN),
    original('alien', '낯선 병기', '전기가 섞인 날카로운 발사음', 0.33, GUN),
    borrow('dash_rocket', '겹친 녹음', '분사음을 빠르게 튼 것. 비교하려고 남겼다', 0.77, 1.7, GUN),
  ],
};

const volley: Shot = {
  kind: 'shot', id: 'volley', name: '상대의 포', when: '상대나 잡졸이 포를 쏠 때. 내 포와 겹쳐도 갈려 들려야 한다', loud: -27, power: 0.8, lane: 'crowd',
  takes: [
    titan('멀리서 둔하게 터진다. 내 포보다 어둡다', 0.14, VOLLEY),
    brass('낮게 눌린 약실이 터지고 철문의 빗장이 곧바로 문다', 0.79, VOLLEY),
    former('gun_heavy', '중화기', '내 포와 같은 소리. 비교하려고 남겼다', 0.2, 0.8),
  ],
};

const missile: Shot = {
  kind: 'shot', id: 'missile', name: tr(`${LORE.seeker} 발사`, `${LORE.seeker} launch`), when: tr(`${LORE.seeker} 여럿이 잇달아 솟을 때`, `When ${LORE.seeker.toLowerCase()}s rise one after another`), loud: -26, power: 1, lane: 'crowd',
  takes: [
    titan('퉁 튀어 나가 불이 붙는다', 0.12, MISSILE),
    brass('작은 뚜껑이 열리고 하나씩 튀어 나간다', 1.62, MISSILE),
    original('launcher', '유탄 발사기', '퉁 하고 튀어 나간다. 가장 짧다', 0.15, MISSILE),
    original('firework', '폭죽 발사', '진짜 폭죽이 쉬익 솟는 녹음', 0.18, MISSILE),
    original('whistle', '휘파람 폭죽', '솟으면서 높게 휘파람을 분다', 0.12, MISSILE),
    borrow('dash_rocket', '겹친 녹음', '분사음을 빠르게 튼 것. 비교하려고 남겼다', 0.4, 1.35, MISSILE),
  ],
};

const cannon: Shot = {
  kind: 'shot', id: 'cannon', name: '어깨 포', when: '버티고 서서 큰 포를 한 발 쏠 때', loud: -15, power: 1, brief: ALWAYS, stir: () => [8, 0.3],
  takes: [
    titan('포구가 터지고 몸이 뒤로 밀린다', 0.7, CANNON),
    brass('멈춰 서서 울리는 굵은 한 음. 포가 걸쇠로 돌아온다', 1.33, CANNON),
    original('broadside', '함포', '군함의 대포. 크고 넓게 퍼진다', 0.77, CANNON),
    original('mortar', '박격포', '짧고 낮게 쾅 터진다', 0.42, CANNON),
    original('beam', '거인의 에너지포', '거대한 기계가 쏘는 에너지 무기. 낮게 터지고 길게 끌린다', 0.55, CANNON),
    borrow('dash_rocket', '겹친 녹음', '분사음을 느리게 튼 것. 비교하려고 남겼다', 1.2, 0.62, CANNON),
  ],
};

const ping: Shot = {
  kind: 'shot', id: 'ping', name: '포탄이 맞을 때', when: '쏜 것이 장갑에 맞을 때. 무기보다 작게 자주 난다', loud: -27.5, power: 1, lane: 'crowd',
  takes: [
    titan('두꺼운 판에 툭 박힌다', 0.12, PING),
    brass('두꺼운 판에 둔하게 박힌다', 1.09, PING),
    original('robot', '거인의 쇳덩이', '데몰리셔의 쇳덩이 타격음을 짧게 끊은 것', 0.14, PING),
    original('debris', '튀는 파편', '낮고 짧게 툭 박힌다', 0.16, PING),
    original('steel', '날 선 쇠', '쇠가 날카롭게 부딪는다. 가장 높다', 0.23, PING),
    borrow('drop_chain', '겹친 녹음', '쇠사슬을 빠르게 튼 것. 비교하려고 남겼다', 0.38, 2.1, PING),
  ],
};

const blast: Shot = {
  kind: 'shot', id: 'blast', name: '폭발', when: '쏜 것이 부딪혀 터질 때. 클수록 크게 난다', loud: -19.5, power: 1, brief: ALWAYS, lane: (p) => (p >= 1.3 ? 'world' : 'crowd'), stir: (p) => (p >= 1.3 ? [5, 0.35] : [2, 0.12]),
  takes: [
    titan('짧고 묵직하게 터진다. 큰 것은 땅을 흔든다', 0.33, { ...BLAST, big: 1.3, level: { big: 1.6 } }),
    brass('공기를 밀어내는 폭발. 큰 탄만 땅을 울린다', 2.07, { ...BLAST, big: 1.3, level: { big: 0.52 } }),
    original('drone', '떠도는 기계', '낮고 묵직하게 터진다', 0.35, BLAST),
    original('mortar', '박격포탄', '짧고 단단하게 터진다', 0.25, BLAST),
    original('urban', '거리 폭발', '한 번에 터지고 넓게 퍼진다. 가장 또렷하다', 0.28, BLAST),
    borrow('drop_crash', '겹친 녹음', '떨어지는 장갑을 느리게 튼 것. 비교하려고 남겼다', 0.8, 0.7, BLAST),
  ],
};

const load: Shot = {
  kind: 'shot', id: 'load', name: '장전', when: '무기를 다시 쓸 수 있게 될 때, 어깨 포를 내려 겨눌 때, 맞는 순간에 눌러 다음 칼이 맞물릴 때', loud: -29, power: 0.6, lane: 'clear',
  takes: [
    titan('굵은 쇠가 물린다', 0.09, LOAD),
    brass('물리고 잠긴다', 0.64, LOAD),
    original('gadget', '돌아가는 장전기', '철컥 돌아가 물린다', 0.47, LOAD),
    original('gears', '톱니 사슬', '사슬이 감기며 철컥 선다', 0.22, LOAD),
    original('bolt', '노리쇠', '쇠가 두 번 짧게 걸린다. 가장 짧다', 0.24, LOAD),
    borrow('mount_latch', '겹친 녹음', '걸리는 잠금쇠를 빠르게 튼 것. 비교하려고 남겼다', 0.38, 1.5, LOAD),
  ],
};

const empty: Shot = {
  kind: 'shot', id: 'empty', name: '쓸 수 없음', when: '장전하는 중에 누르거나 추진 에너지가 바닥났을 때', loud: -31, power: 1, lane: 'clear',
  takes: [
    titan('쇠가 헛걸린다', 0.08, EMPTY),
    brass('압력이 빠진 헛걸림', 0.65, EMPTY),
    original('glitch', '끊기는 신호', '전자음이 지직 끊긴다', 0.14, EMPTY),
    original('casing', '빈 탄피', '빈 쇠붙이가 딸깍 부딪는다', 0.15, EMPTY),
    original('panel', '낮은 경고', '조작판이 짧게 되튕긴다', 0.22, EMPTY),
    borrow('mount_latch', '겹친 녹음', '걸리는 잠금쇠를 아주 빠르게 튼 것. 비교하려고 남겼다', 0.27, 2.3, EMPTY),
  ],
};

const rush: Shot = {
  kind: 'shot', id: 'rush', name: '돌격 분사', when: 'Shift를 누르고 있어 적에게 날아들 때', loud: -17, power: 1, brief: ALWAYS, stir: () => [3, 0.3],
  takes: [
    titan('등 뒤에서 큰 불길이 터져 이어진다', 0.45, RUSH),
    brass('등 뒤의 관이 모두 열린다', 1.24, RUSH),
    original('boom', '제트 폭음', '전투 비행체가 음속을 넘는 소리. 회피 분사보다 길게 남는다', 0.36, RUSH),
    original('flyby', '스쳐 가는 함선', '거대한 것이 낮게 울리며 지나간다. 가장 낮다', 0.69, RUSH),
    original('surge', '몰아치는 충격', '바람이 몰렸다가 쿵 터진다', 0.5, RUSH),
    borrow('dash_rocket', '겹친 녹음', '분사음을 느리게 튼 것. 비교하려고 남겼다', 0.98, 0.75, RUSH),
  ],
};

const leap: Shot = {
  kind: 'shot', id: 'leap', name: '떠오르기', when: '땅을 박차고 오를 때', loud: -23.5, power: 1, brief: ALWAYS,
  takes: [
    titan('땅을 박차고 불길이 밀어 올린다', 0.21, LEAP),
    brass('땅을 밀어 떼어 낸다', 0.75, LEAP),
    original('steam', '압축 공기', '데몰리셔의 공기 소리. 치익 뿜고 잦아든다', 0.15, LEAP),
    original('burst', '터지는 물기둥', '물이 낮게 터져 오른다', 0.24, LEAP),
    original('cannon', '공기 대포', '진짜 공기 대포를 쏜 녹음. 짧게 퉁 친다', 1.04, LEAP),
    borrow('dash_rocket', '겹친 녹음', '분사음을 조금 빠르게 튼 것. 비교하려고 남겼다', 0.52, 1.2, LEAP),
  ],
};

const land: Shot = {
  kind: 'shot', id: 'land', name: '내려앉기', when: '공중에서 땅으로 떨어져 설 때. 빠르게 떨어질수록 크다', loud: -20, power: 1, brief: ALWAYS,
  takes: [
    titan('온 무게가 땅에 박힌다', 0.4, LAND),
    brass('두 다리가 낙하를 받는다', 1.02, LAND),
    original('cannonball', '떨어지는 포탄', '무거운 쇳덩이가 땅에 박힌다. 가장 낮다', 0.61, LAND),
    original('robot', '육중한 거인', '바닥이 낮게 울리는 발소리', 0.29, LAND),
    original('debris', '묵직한 충돌', '낮고 짧게 쿵 부딪고 조각이 떨어진다', 0.38, LAND),
    borrow('step_plate', '겹친 녹음', '발소리를 느리게 튼 것. 비교하려고 남겼다', 0.7, 0.8, LAND),
  ],
};

const alert: Shot = {
  kind: 'shot', id: 'alert', name: tr(`${LORE.seeker} 경고`, `${LORE.seeker} warning`), when: tr(`적이 쏜 ${LORE.seeker} 하나가 나를 물었을 때`, `When an enemy ${LORE.seeker.toLowerCase()} locks on to you`), loud: -27, power: 1, lane: 'clear',
  takes: [
    titan('굵은 톱니가 세 번 다그친다. 전자음이 아니다', 0.12, ALERT),
    brass('둔한 공 하나가 도시에 울린다. 사이렌이 아니다', 0.43, ALERT),
    original('beeps', '짧은 경보', '삑삑삑 세 번 운다', 0.37, ALERT),
    original('panel', '조작판 신호', '조작판이 세 번 짧게 튄다. 가장 조용하다', 0.27, ALERT),
    original('ratchet', '쇠 경보', '쇠 톱니가 드르르 떤다. 전자음이 아니다', 0.28, ALERT),
    borrow('mount_wrench', '겹친 녹음', '임팩트 렌치를 빠르게 튼 것. 비교하려고 남겼다', 0.32, 1.8, ALERT),
  ],
};

const repair: Shot = {
  kind: 'shot', id: 'repair', name: '수리', when: 'R로 AP를 되돌릴 때', loud: -23, power: 1, lane: 'clear',
  takes: [
    titan('큰 축이 다시 물려 돌고 철컥 잠긴다', 0.21, REPAIR),
    brass('새던 관이 닫히고 축이 고르게 돈다', 0.95, REPAIR),
    original('gadget', '맞물리는 장치', '장치가 끼워지고 힘이 도는 소리', 0.29, REPAIR),
    original('confirm', '승인 신호', '맑은 전자음이 차례로 켜진다', 0.5, REPAIR),
    original('beacon', '낮은 신호기', '낮게 한 번 울리고 사그라든다', 0.24, REPAIR),
    borrow('mount_press', '겹친 녹음', '공기 압착음을 빠르게 튼 것. 비교하려고 남겼다', 0.62, 1.25, REPAIR),
  ],
};

/** 새로 나눈 자리에서 녹음을 세기에 맞추어 트는 법. */
const EVEN = { heavy: 0, swell: 0 } as const;

const omen: Shot = {
  kind: 'shot', id: 'omen', name: '먼저 튀는 돌', when: '모아치기가 터지기 바로 앞. 아직 맞지 않은 상대에게서 돌이 먼저 튄다', loud: -20, power: 1, carry: 0.6,
  takes: [
    brass('돌 셋이 튀고, 정적이 오고, 그다음에 맞는다. 맞은 뒤 같은 돌이 되돌아온다', 2.04, { of: 'omen', ...EVEN, loose: 0 }),
  ],
};

const wave: Shot = {
  kind: 'shot', id: 'wave', name: '땅을 타는 파동', when: '땅이 갈라지며 파동이 번질 때. 뛰어넘으라는 신호이기도 하다', loud: -19, power: 1, carry: 0.5,
  takes: [
    titan('땅속이 갈라지며 옆으로 달려간다', 0.4, { of: 'wave', ...EVEN }),
    brass('균열이 옆으로 달려가 멀어진다', 1.81, { of: 'wave', ...EVEN }),
  ],
};

const lunge: Shot = {
  kind: 'shot', id: 'lunge', name: '적이 파고들 때', when: '상대가 몸을 던지거나 비켜 뛸 때. 무거운 상대는 더 낮고 길다', loud: -22, power: 1, brief: ALWAYS,
  takes: [
    titan('큰 몸이 불을 뿜으며 달려든다', 0.22, { of: 'lunge', ...EVEN, big: 1.25, level: { big: 1.6 }, swell: 0.5 }),
    brass('김보다 무게가 앞선다', 1.16, { of: 'lunge', ...EVEN, big: 1.25, level: { big: 0.69 }, swell: 0.5 }),
    former('dash_boom', '제트 폭음', '내 회피 분사와 같은 소리. 비교하려고 남겼다', 0.2, 0.5),
  ],
};

const parry: Shot = {
  kind: 'shot', id: 'parry', name: '흘려 피함', when: '상대가 내 칼을 읽고 옆으로 비켜설 때', loud: -25, power: 1, lane: 'clear',
  takes: [
    titan('무거운 몸이 바람을 끌며 비켜선다', 0.18, { of: 'parry', ...EVEN }),
    brass('가벼운 관절이 매끄럽게 비켜선다. 칼은 닿지 않는다', 0.83, { of: 'parry', ...EVEN }),
    former('dash_boom', '제트 폭음', '내 회피 분사와 같은 소리. 비교하려고 남겼다', 0.14),
  ],
};

const draw: Shot = {
  kind: 'shot', id: 'draw', name: '포를 겨눌 때', when: '쇠뇌나 큰 포가 나를 겨눌 때. 한 박자 뒤에 쏜다', loud: -26, power: 1, lane: 'clear', carry: 0.5,
  takes: [
    titan('사슬이 감기고 걸쇠가 선다', 0.11, { of: 'draw', ...EVEN }),
    brass('권양기가 감기고 걸린다', 0.93, { of: 'draw', ...EVEN }),
  ],
};

const heave: Shot = {
  kind: 'shot', id: 'heave', name: '앞발을 들 때', when: '거상이 앞발을 들 때. 곧 땅을 굴러 파동을 낸다', loud: -22, power: 1, lane: 'clear', carry: 0.6,
  takes: [
    titan('무거운 다리가 들리고 쇠가 운다', 0.25, { of: 'heave', ...EVEN }),
    brass('무거운 다리가 들리고 관절이 버틴다', 0.81, { of: 'heave', ...EVEN }),
  ],
};

const crescent: Shot = {
  kind: 'shot', id: 'crescent', name: '날아오는 칼바람', when: '상대의 칼이 압력을 떼어 날릴 때', loud: -21, power: 1, brief: ALWAYS, carry: 0.4,
  takes: [
    titan('찢긴 바람이 날아온다', 0.26, { of: 'crescent', ...EVEN }),
    brass('찢긴 공기와 떠는 황동', 0.92, { of: 'crescent', ...EVEN }),
    former('flash_slash', '베고 박히는 칼', '모아치기와 같은 소리. 비교하려고 남겼다', 0.38),
  ],
};

const ignite: Shot = {
  kind: 'shot', id: 'ignite', name: '힘을 모두 풀 때', when: '상대가 남은 힘을 모두 풀 때. 한 판에 한 번 난다', loud: -16, power: 1, stir: () => [6, 1.2], carry: 0.6,
  takes: [
    titan('톱니가 빨라지다 화로가 활짝 열린다', 0.53, { of: 'ignite', ...EVEN }),
    brass('눈금이 촘촘해지며 화로가 열린다', 1.46, { of: 'ignite', ...EVEN }),
    former('collapse_steam', '터진 압축 공기', '무너질 때와 같은 소리. 비교하려고 남겼다', 0.35),
  ],
};

const fall: Shot = {
  kind: 'shot', id: 'fall', name: '적이 쓰러질 때', when: '마지막 일격을 맞은 상대가 주저앉을 때. 터지기 전까지 이어진다', loud: -17, power: 1, stir: () => [6, 2.4], carry: 0.7,
  takes: [
    titan('박자가 어긋나고 몸통이 땅을 꺼뜨리며 내려앉는다', 0.46, { of: 'fall', ...EVEN, loose: 0 }),
    brass('박자가 어긋나고 몸통이 내려앉는다. 다 끝난 뒤에 날 소리가 먼저 한 번 들린다', 1.16, { of: 'fall', ...EVEN, loose: 0 }),
  ],
};

const wreck: Shot = {
  kind: 'shot', id: 'wreck', name: '작은 기계가 부서질 때', when: '길을 막던 기계가 부서질 때', loud: -19, power: 1, brief: ALWAYS,
  takes: [
    titan('몸통이 터지고 잔해가 흩어진다', 0.36, { of: 'wreck', ...EVEN, swell: 0.6 }),
    brass('몸통이 꺼지고 톱니 하나가 혼자 몇 눈금 돌다 멎는다', 1.63, { of: 'wreck', ...EVEN, swell: 0.6 }),
  ],
};

const gate: Shot = {
  kind: 'shot', id: 'gate', name: '문이 열릴 때', when: '황동 문이 열릴 때', loud: -18, power: 1, carry: 0.6,
  takes: [
    titan('빗장이 빠지고 큰 문짝이 끝에 부딪혀 멎는다', 0.4, { of: 'gate', ...EVEN }),
    brass('빗장이 빠지고 거대한 문짝이 끝에 닿아 멎는다', 1.28, { of: 'gate', ...EVEN }),
    former('collapse_steam', '터진 압축 공기', '무너질 때와 같은 소리. 비교하려고 남겼다', 0.28),
  ],
};

const seam: Shot = {
  kind: 'shot', id: 'seam', name: '이음매가 벌어질 때', when: '무너진 상대에게서 뜯을 자리가 드러날 때', loud: -24, power: 1, lane: 'clear',
  takes: [
    titan('잠금이 풀리고 틈에서 김이 샌다', 0.11, { of: 'seam', ...EVEN }),
    brass('볼트가 풀리고 틈에서 화로의 숨이 샌다', 0.95, { of: 'seam', ...EVEN }),
  ],
};

const crack: Shot = {
  kind: 'shot', id: 'crack', name: '이음매에 금이 갈 때', when: '이음매를 때렸지만 아직 갈라지지 않았을 때', loud: -20, power: 1,
  takes: [
    titan('판이 휘다 걸린다', 0.31, { of: 'crack', ...EVEN, swell: 0.5 }),
    brass('판이 휘다 걸려 다음 한 방을 기다린다', 1.31, { of: 'crack', ...EVEN, swell: 0.5 }),
  ],
};

const graft: Shot = {
  kind: 'shot', id: 'graft', name: '부품이 몸에 박힐 때', when: '뜯은 부품이 내 몸에 박히는 순간', loud: -16, power: 1, lane: 'clear', stir: () => [6, 0.5],
  takes: [
    titan('몸속까지 박히고 잠긴다', 0.48, { of: 'graft', ...EVEN, loose: 0 }),
    brass('안쪽 턱에 박히고, 조임쇠가 막히고, 증기가 새 관으로 옮겨 간다', 1.45, { of: 'graft', ...EVEN, loose: 0 }),
    former('mount_wrench', '임팩트 렌치', '공방에서 달 때와 같은 소리. 비교하려고 남겼다', 1.18),
  ],
};

const falter: Shot = {
  kind: 'shot', id: 'falter', name: '내 균형이 무너질 때', when: '몰아 맞아 몸이 굳을 때', loud: -17, power: 1, lane: 'clear', stir: () => [6, 0.8],
  takes: [
    titan('안쪽이 크게 울리고 힘이 빠진다', 0.54, { of: 'falter', ...EVEN }),
    brass('내 안의 눈금이 헛돌다 다시 물린다', 1.44, { of: 'falter', ...EVEN }),
    former('collapse_steam', '터진 압축 공기', '상대가 무너질 때와 같은 소리. 비교하려고 남겼다', 0.32),
  ],
};

const down: Shot = {
  kind: 'shot', id: 'down', name: '내가 쓰러질 때', when: '내 거신이 무릎을 꿇을 때', loud: -17, power: 1, lane: 'clear', stir: () => [8, 2],
  takes: [
    titan('힘이 꺼지고 무릎이 땅에 박힌다', 0.49, { of: 'down', ...EVEN, loose: 0 }),
    brass('박자가 하나씩 빠지다 멎는다', 1.45, { of: 'down', ...EVEN, loose: 0 }),
  ],
};

const brace: Shot = {
  kind: 'shot', id: 'brace', name: '포를 겨누며 버틸 때', when: '어깨 포를 내려 겨눌 때', loud: -25, power: 1, lane: 'clear',
  takes: [
    titan('발이 박히고 폐쇄기가 물린다', 0.11, { of: 'brace', ...EVEN }),
    brass('폐쇄기가 물리고 발이 박힌다', 0.61, { of: 'brace', ...EVEN }),
    former('load_gadget', '돌아가는 장전기', '장전과 같은 소리. 비교하려고 남겼다', 0.56),
  ],
};

const lock: Shot = {
  kind: 'shot', id: 'lock', name: '조준이 붙을 때', when: '조준 고리가 상대를 붙잡을 때', loud: -30, power: 1, lane: 'clear',
  takes: [
    titan('굵은 고리가 제자리에 물린다', 0.09, { of: 'lock', ...EVEN, swell: 0.5 }),
    brass('계기의 고리들이 제 눈금에 맞물린다', 0.66, { of: 'lock', ...EVEN, swell: 0.5 }),
    former('load_gadget', '돌아가는 장전기', '장전과 같은 소리. 비교하려고 남겼다', 0.32, 0.5),
  ],
};

const shard: Shot = {
  kind: 'shot', id: 'shard', name: '조각이 떨어질 때', when: '뜯긴 조각이 눈과 돌에 떨어질 때. 우르르 난다', loud: -24, power: 1, lane: 'floor',
  takes: [
    titan('묵직한 조각이 툭툭 떨어진다', 0.19, { of: 'shard', ...EVEN, swell: 1 }),
    brass('작지만 얇지 않은 황동 조각', 3.1, { of: 'shard', ...EVEN, swell: 1 }),
    former('step_giant', '육중한 거인', '발소리와 같은 소리. 비교하려고 남겼다', 0.18, 1),
  ],
};

const toll: Shot = {
  kind: 'shot', id: 'toll', name: '도시의 시계', when: '출격할 때와 새 구역에 들어설 때', loud: -20, power: 1, lane: 'clear',
  takes: [
    titan('도시의 큰 시계가 땅을 울리며 한 눈금 넘어간다', 0.35, { of: 'toll', ...EVEN }),
    brass('도시의 큰 시계가 한 눈금 넘어간다', 1, { of: 'toll', ...EVEN }),
    former('ready_reload', '에너지 장전', '힘이 다 모였을 때와 같은 소리. 비교하려고 남겼다', 0.45),
  ],
};

const sigh: Shot = {
  kind: 'shot', id: 'sigh', name: '먼 기계의 숨', when: '이따금 도시 어딘가에서', loud: -31, power: 1, lane: 'floor',
  takes: [
    titan('멀리서 큰 것이 돌아눕는다', 0.08, { of: 'sigh', ...EVEN }),
    brass('어디서 났는지 모를 만큼 멀고 크다', 1.14, { of: 'sigh', ...EVEN }),
  ],
};

const far: Shot = {
  kind: 'shot', id: 'far', name: '도시의 먼 기계', when: '도시 어딘가에서 문이 닫히고 사슬이 감기고 김이 샐 때', loud: -31, power: 1, lane: 'floor',
  takes: [
    titan('먼 문이 닫히고 사슬이 감기고 김이 샌다. 골목을 돌아 울린다', 0.1, { of: 'far', ...EVEN, loose: 0.05 }),
    brass('먼 기계의 숨과 같은 소리로 대신한다', 1.15, { of: 'sigh', ...EVEN, loose: 0.05 }),
  ],
};

const whiz: Shot = {
  kind: 'shot', id: 'whiz', name: '곁을 스치는 포탄', when: '적의 탄이 맞지 않고 내 몸 가까이 지나갈 때', loud: -25, power: 1,
  takes: [
    titan('굵은 탄이 공기를 찢고 지나간다', 0.18, { of: 'whiz', ...EVEN, swell: 0.6, loose: 0.08 }),
    brass('칼날의 바람과 같은 소리로 대신한다', 0.58, { of: 'crescent', ...EVEN, swell: 0.6, loose: 0.08 }),
  ],
};

const spool: Shot = {
  kind: 'shot', id: 'spool', name: '돌격 앞의 분사', when: '돌격하려고 등의 관에 압력을 채울 때', loud: -25, power: 1,
  takes: [
    titan('굵은 관이 부풀며 떨다가 끊긴다', 0.2, { of: 'spool', ...EVEN }),
    brass('사슬이 감기는 소리로 대신한다', 1.04, { of: 'draw', ...EVEN }),
  ],
};

const sear: Shot = {
  kind: 'shot', id: 'sear', name: '유물이 몸을 태울 때', when: '쥔 유물이 힘의 값으로 내 몸을 태울 때', loud: -23, power: 1, lane: 'clear',
  takes: [
    titan('단 쇠가 장갑을 지지고 안쪽이 운다', 0.28, { of: 'sear', ...EVEN }),
    brass('판에 금이 가는 소리로 대신한다', 0.93, { of: 'crack', ...EVEN }),
  ],
};

const heed: Shot = {
  kind: 'shot', id: 'heed', name: '버릇을 읽혔을 때', when: '상대가 내 버릇을 알아채고 태엽을 고쳐 물 때', loud: -24, power: 1, lane: 'clear', carry: 0.7,
  takes: [
    titan('굵은 톱니가 새 자리에 물린다', 0.12, { of: 'heed', ...EVEN }),
    brass('도시의 시계가 넘어가는 소리로 대신한다', 0.63, { of: 'toll', ...EVEN }),
  ],
};

const tick: Shot = {
  kind: 'shot', id: 'tick', name: '고른 줄이 바뀔 때', when: '메뉴와 공방에서', loud: -33, power: 1, lane: 'panel',
  takes: [
    titan('굵은 바늘이 한 눈금 넘어간다', 0.09, { of: 'tick', ...EVEN }),
    brass('큰 계기의 바늘이 한 눈금 넘어간다', 0.9, { of: 'tick', ...EVEN }),
  ],
};

const seat: Shot = {
  kind: 'shot', id: 'seat', name: '정할 때', when: '메뉴와 공방에서 누를 때', loud: -28, power: 1, lane: 'panel',
  takes: [
    titan('다이얼이 묵직하게 물린다', 0.09, { of: 'seat', ...EVEN }),
    brass('다이얼이 제자리에 물린다', 0.81, { of: 'seat', ...EVEN }),
  ],
};

const refit: Shot = {
  kind: 'shot', id: 'refit', name: '개조할 때', when: '공방에서 부품을 고쳐 만들 때', loud: -22, power: 1, lane: 'panel',
  takes: [
    titan('망치로 치고 조인다', 0.23, { of: 'refit', ...EVEN }),
    brass('망치 한 번과 조임 두 번', 0.97, { of: 'refit', ...EVEN }),
  ],
};

const rent: Shot = {
  kind: 'shot', id: 'rent', name: '계기가 갈라질 때', when: '첫 화면과 결과 화면이 열릴 때', loud: -25, power: 1, lane: 'panel',
  takes: [
    brass('닫히는 소리가 먼저 나고, 갈라졌다가, 그제야 닫힌다', 1.46, { of: 'rent', ...EVEN, loose: 0 }),
  ],
};

const trace: Shot = {
  kind: 'shot', id: 'trace', name: '기록을 새길 때', when: '결과 화면에서 바늘이 싸움을 훑을 때', loud: -31, power: 1, lane: 'panel',
  takes: [
    brass('촘촘한 눈금이 끝에서 느려져 멎는다', 0.6, { of: 'trace', ...EVEN, loose: 0 }),
  ],
};

export const SHOTS = {
  swing, hit, ready, flash, tear, step, dash, skid, evade, hurt, tell, slam, collapse, explode, drop, mount, gun, volley, missile, cannon, ping, blast, load, empty, rush, leap, land, alert, repair,
  omen, wave, lunge, parry, draw, heave, crescent, ignite, fall, wreck, gate, seam, crack, graft, falter, down, brace, lock, shard, toll, sigh, far, whiz, spool, sear, heed, tick, seat, refit, rent, trace,
} as const satisfies Record<ShotId, Shot>;
