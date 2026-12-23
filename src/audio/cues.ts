import { LORE } from '../lore';
import type { Voice } from './desk';

/** 한 번 나고 사라지는 소리들. */
export type ShotId =
  | 'swing' | 'hit' | 'ready' | 'flash' | 'tear'
  | 'step' | 'dash' | 'skid' | 'evade' | 'hurt'
  | 'tell' | 'slam' | 'collapse' | 'explode'
  | 'drop' | 'mount'
  | 'gun' | 'missile' | 'cannon' | 'ping' | 'blast' | 'load' | 'empty'
  | 'rush' | 'leap' | 'land' | 'alert' | 'repair';

/** 고를 수 있는 안 하나. 첫 번째 안이 고르기 전의 소리다. */
export interface Take {
  id: string;
  name: string;
  note: string;
  /** 자리마다 정한 크기(loud)로 들리게 맞춘 값. `__dev.ear.match()`로 잰다. */
  trim: number;
  /** 이 안이 트는 녹음. 하나도 읽지 못했으면 다른 안으로 대신한다. */
  tapes?: readonly string[];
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
      v.tape(0, [file], { rate: 1, steady: true, peak: 1 - swell + swell * Math.min(power, 2.6), wet: 0 });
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
  kind: 'shot', id: 'swing', name: '휘두르기', when: '나나 적이 무기를 휘두를 때', loud: -24, power: 1,
  takes: [
    original('blade', '큰 칼', '크고 무거운 칼이 휙 지나간다. 짧다', 0.52, SWING),
    original('gust', '몰아치는 바람', '바람이 확 몰렸다가 길게 빠진다', 0.33, SWING),
    tape('mass', '지난번 소리', '녹음을 겹쳐 만든 것. 비교하려고 남겼다', 0.46, SWING),
  ],
};

const hit: Shot = {
  kind: 'shot', id: 'hit', name: '무기가 맞을 때', when: '내 무기가 적의 장갑에 박힐 때', loud: -15.6, power: 1.5,
  takes: [
    original('robot', '거인의 쇳덩이', '데몰리셔의 쇳덩이 타격음. 낮은 울림보다 쇠 부딪는 소리가 앞선다', 0.39, HIT),
    original('slash', '베고 박히는 칼', '큰 칼이 베고 들어가 박힌다. 짧고 날카롭다', 0.6, HIT),
    original('scifi', '육중한 한 방', '낮게 울리는 큰 충격. 가장 무겁고 길다', 0.47, HIT),
    tape('fist', '지난번 소리', '녹음을 겹쳐 만든 것. 비교하려고 남겼다', 1, HIT),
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
  kind: 'shot', id: 'ready', name: '힘이 다 모였을 때', when: '모아치기를 놓아도 된다는 신호', loud: -26, power: 1,
  takes: [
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
  kind: 'shot', id: 'flash', name: '모아치기', when: '모은 힘으로 스쳐 지나가며 칠 때', loud: -25, power: 1,
  takes: [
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
  kind: 'shot', id: 'tear', name: '장갑이 뜯길 때', when: '적의 장갑판이 떨어져 나갈 때', loud: -20, power: 1,
  takes: [
    {
      id: 'sheet', name: '찢기는 철판', note: '지금 쓰는 소리. 짧게 찢기고 두 번 울린다', trim: 0.88,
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
  kind: 'shot', id: 'step', name: '발소리', when: '나와 적이 걸을 때. 싸우는 내내 들린다', loud: -26, power: 1.4,
  takes: [
    original('rusty', '녹슨 거인', '데몰리셔의 발소리. 쿵 디디고 관절이 삐걱댄다', 0.11, STEP),
    original('giant', '육중한 거인', '바닥이 낮게 울리는 발소리. 더 낮고 조금 길다', 0.1, STEP),
    tape('plate', '지난번 소리', '녹음을 겹쳐 만든 것. 비교하려고 남겼다', 0.26, STEP),
  ],
};

const dash: Shot = {
  kind: 'shot', id: 'dash', name: '회피 분사', when: 'Shift로 한순간 튀어 나갈 때', loud: -20, power: 1,
  takes: [
    original('boom', '제트 폭음', '전투 비행체가 음속을 넘는 소리. 가장 길다', 0.26, DASH),
    original('blast', '공기 대포', '진짜 공기 대포를 쏜 녹음. 가장 짧고, 쏠 때마다 다르다', 0.66, DASH),
    original('launch', '유탄 발사', '유탄 발사기를 쏘는 소리. 셋 가운데 중간 길이다', 0.3, DASH),
    tape('rocket', '지난번 소리', '녹음을 겹쳐 만든 것. 비교하려고 남겼다', 0.73, DASH),
  ],
};

const skid: Shot = {
  kind: 'shot', id: 'skid', name: '긁으며 멈추기', when: '분사로 달리다 발로 땅을 긁으며 설 때', loud: -25, power: 1,
  takes: [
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
  kind: 'shot', id: 'evade', name: '간파', when: '맞기 직전에 피해 시간이 느려질 때', loud: -22.5, power: 1,
  takes: [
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
  kind: 'shot', id: 'hurt', name: '내가 맞을 때', when: '적의 공격에 맞았을 때', loud: -16.5, power: 1,
  takes: [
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
  kind: 'shot', id: 'tell', name: '공격 예고', when: '적이 곧 때린다는 신호. 듣자마자 피해야 한다', loud: -20, power: 1,
  takes: [
    original('gears', '거대한 기계', '거대 기계가 드르륵 움직인다. 가장 낮고 길다', 0.297, TELL),
    original('alien', '낯선 신호', '외계 기계가 짧게 두 번 운다. 가장 짧다', 0.325, TELL),
    original('cogs', '맞물리는 톱니', '쇠 톱니가 철컥 물리고 한 번 더 걸린다. 가장 높고 또렷하다', 0.325, TELL),
    {
      id: 'horn', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 2.5,
      play(v) {
        for (const f of [92, 138.5, 185]) v.tone(0, { wave: 'sawtooth', pitch: [f, f * 1.06], over: 0.4, attack: 0.05, decay: 0.42, peak: 0.13, dull: [300, 812, 2200, 2200], wet: 0.7 });
        v.tone(0, { wave: 'triangle', pitch: [2349], decay: 0.22, peak: 0.05, wet: 1 });
      },
    },
  ],
};

const slam: Shot = {
  kind: 'shot', id: 'slam', name: '내려찍기', when: '적의 무기가 땅을 때리거나, 적이 하늘에서 떨어질 때', loud: -14.5, power: 1,
  takes: [
    {
      id: 'blast', name: '땅의 폭발', note: '지금 쓰는 소리. 크게 터지고 자잘하게 부서진다', trim: 0.46,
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
  kind: 'shot', id: 'collapse', name: LORE.poise.broken, when: '적의 관절이 풀려 주저앉을 때', loud: -18, power: 1,
  takes: [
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
  kind: 'shot', id: 'explode', name: '적의 폭발', when: '이겼을 때. 한 판에 한 번 난다', loud: -10.5, power: 1,
  takes: [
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
  kind: 'shot', id: 'drop', name: '부품이 떨어질 때', when: `뜯어낸 부품이 땅에 떨어져 빛기둥이 설 때. 좋은 등급(${LORE.grades.custom}, ${LORE.grades.proto})은 더 크게 울린다`, loud: -23, power: 1,
  takes: [
    tape('slab', '박히는 강판', '두꺼운 강판이 땅에 박히고 한 번 더 튄다', 0.52, DROP),
    tape('chain', '무너지는 쇠사슬', '쇠사슬 뭉치가 쏟아진다. 조각이 많다', 0.52, DROP),
    tape('crash', '처박히는 장갑', '우그러진 덩어리가 쿵 처박힌다. 가장 무겁다', 0.51, DROP),
  ],
};

const mount: Shot = {
  kind: 'shot', id: 'mount', name: '부품을 달 때', when: '고른 부품이 몸에 붙을 때', loud: -20, power: 1,
  takes: [
    tape('wrench', '임팩트 렌치', '철컥 맞물리고 드르륵 볼트를 조인다', 0.76, MOUNT),
    tape('latch', '걸리는 잠금쇠', '철문이 닫히듯 물리고 잠금쇠가 세 번 걸린다', 0.73, MOUNT),
    tape('press', '공기 압착', '쿵 눌러 끼우고 치익 공기를 뱉는다', 0.85, MOUNT),
  ],
};

const gun: Shot = {
  kind: 'shot', id: 'gun', name: '포 쏘기', when: '팔에 단 포를 쏠 때. 누르고 있으면 잇달아 난다', loud: -26, power: 1,
  takes: [
    original('heavy', '중화기', '굵은 포를 짧게 끊은 것. 저음이 앞선다', 0.19, GUN),
    original('mech', '거대 기계의 포', '낮고 둔하게 쿵 쏜다. 셋 가운데 가장 묵직하다', 0.15, GUN),
    original('alien', '낯선 병기', '전기가 섞인 날카로운 발사음', 0.19, GUN),
    borrow('dash_rocket', '겹친 녹음', '분사음을 빠르게 튼 것. 비교하려고 남겼다', 0.44, 1.7, GUN),
  ],
};

const missile: Shot = {
  kind: 'shot', id: 'missile', name: `${LORE.seeker} 발사`, when: `${LORE.seeker} 여럿이 잇달아 솟을 때`, loud: -26, power: 1,
  takes: [
    original('launcher', '유탄 발사기', '퉁 하고 튀어 나간다. 가장 짧다', 0.15, MISSILE),
    original('firework', '폭죽 발사', '진짜 폭죽이 쉬익 솟는 녹음', 0.18, MISSILE),
    original('whistle', '휘파람 폭죽', '솟으면서 높게 휘파람을 분다', 0.12, MISSILE),
    borrow('dash_rocket', '겹친 녹음', '분사음을 빠르게 튼 것. 비교하려고 남겼다', 0.4, 1.35, MISSILE),
  ],
};

const cannon: Shot = {
  kind: 'shot', id: 'cannon', name: '어깨 포', when: '버티고 서서 큰 포를 한 발 쏠 때', loud: -15, power: 1,
  takes: [
    original('broadside', '함포', '군함의 대포. 크고 넓게 퍼진다', 0.77, CANNON),
    original('mortar', '박격포', '짧고 낮게 쾅 터진다', 0.42, CANNON),
    original('beam', '거인의 에너지포', '거대한 기계가 쏘는 에너지 무기. 낮게 터지고 길게 끌린다', 0.55, CANNON),
    borrow('dash_rocket', '겹친 녹음', '분사음을 느리게 튼 것. 비교하려고 남겼다', 1.2, 0.62, CANNON),
  ],
};

const ping: Shot = {
  kind: 'shot', id: 'ping', name: '포탄이 맞을 때', when: '쏜 것이 장갑에 맞을 때. 무기보다 작게 자주 난다', loud: -27.5, power: 1,
  takes: [
    original('robot', '거인의 쇳덩이', '데몰리셔의 쇳덩이 타격음을 짧게 끊은 것', 0.14, PING),
    original('debris', '튀는 파편', '낮고 짧게 툭 박힌다', 0.16, PING),
    original('steel', '날 선 쇠', '쇠가 날카롭게 부딪는다. 가장 높다', 0.23, PING),
    borrow('drop_chain', '겹친 녹음', '쇠사슬을 빠르게 튼 것. 비교하려고 남겼다', 0.38, 2.1, PING),
  ],
};

const blast: Shot = {
  kind: 'shot', id: 'blast', name: '폭발', when: '쏜 것이 부딪혀 터질 때. 클수록 크게 난다', loud: -19.5, power: 1,
  takes: [
    original('drone', '떠도는 기계', '낮고 묵직하게 터진다', 0.35, BLAST),
    original('mortar', '박격포탄', '짧고 단단하게 터진다', 0.25, BLAST),
    original('urban', '거리 폭발', '한 번에 터지고 넓게 퍼진다. 가장 또렷하다', 0.28, BLAST),
    borrow('drop_crash', '겹친 녹음', '떨어지는 장갑을 느리게 튼 것. 비교하려고 남겼다', 0.8, 0.7, BLAST),
  ],
};

const load: Shot = {
  kind: 'shot', id: 'load', name: '장전', when: '무기를 다시 쓸 수 있게 될 때와, 어깨 포를 내려 겨눌 때', loud: -29, power: 0.6,
  takes: [
    original('gadget', '돌아가는 장전기', '철컥 돌아가 물린다', 0.47, LOAD),
    original('gears', '톱니 사슬', '사슬이 감기며 철컥 선다', 0.22, LOAD),
    original('bolt', '노리쇠', '쇠가 두 번 짧게 걸린다. 가장 짧다', 0.24, LOAD),
    borrow('mount_latch', '겹친 녹음', '걸리는 잠금쇠를 빠르게 튼 것. 비교하려고 남겼다', 0.38, 1.5, LOAD),
  ],
};

const empty: Shot = {
  kind: 'shot', id: 'empty', name: '쓸 수 없음', when: '장전하는 중에 누르거나 추진 에너지가 바닥났을 때', loud: -31, power: 1,
  takes: [
    original('glitch', '끊기는 신호', '전자음이 지직 끊긴다', 0.14, EMPTY),
    original('casing', '빈 탄피', '빈 쇠붙이가 딸깍 부딪는다', 0.15, EMPTY),
    original('panel', '낮은 경고', '조작판이 짧게 되튕긴다', 0.22, EMPTY),
    borrow('mount_latch', '겹친 녹음', '걸리는 잠금쇠를 아주 빠르게 튼 것. 비교하려고 남겼다', 0.27, 2.3, EMPTY),
  ],
};

const rush: Shot = {
  kind: 'shot', id: 'rush', name: '돌격 분사', when: 'Shift를 누르고 있어 적에게 날아들 때', loud: -17, power: 1,
  takes: [
    original('boom', '제트 폭음', '전투 비행체가 음속을 넘는 소리. 회피 분사보다 길게 남는다', 0.36, RUSH),
    original('flyby', '스쳐 가는 함선', '거대한 것이 낮게 울리며 지나간다. 가장 낮다', 0.69, RUSH),
    original('surge', '몰아치는 충격', '바람이 몰렸다가 쿵 터진다', 0.5, RUSH),
    borrow('dash_rocket', '겹친 녹음', '분사음을 느리게 튼 것. 비교하려고 남겼다', 0.98, 0.75, RUSH),
  ],
};

const leap: Shot = {
  kind: 'shot', id: 'leap', name: '떠오르기', when: '땅을 박차고 오를 때', loud: -23.5, power: 1,
  takes: [
    original('steam', '압축 공기', '데몰리셔의 공기 소리. 치익 뿜고 잦아든다', 0.15, LEAP),
    original('burst', '터지는 물기둥', '물이 낮게 터져 오른다', 0.24, LEAP),
    original('cannon', '공기 대포', '진짜 공기 대포를 쏜 녹음. 짧게 퉁 친다', 1.04, LEAP),
    borrow('dash_rocket', '겹친 녹음', '분사음을 조금 빠르게 튼 것. 비교하려고 남겼다', 0.52, 1.2, LEAP),
  ],
};

const land: Shot = {
  kind: 'shot', id: 'land', name: '내려앉기', when: '공중에서 땅으로 떨어져 설 때. 빠르게 떨어질수록 크다', loud: -20, power: 1,
  takes: [
    original('cannonball', '떨어지는 포탄', '무거운 쇳덩이가 땅에 박힌다. 가장 낮다', 0.61, LAND),
    original('robot', '육중한 거인', '바닥이 낮게 울리는 발소리', 0.29, LAND),
    original('debris', '묵직한 충돌', '낮고 짧게 쿵 부딪고 조각이 떨어진다', 0.38, LAND),
    borrow('step_plate', '겹친 녹음', '발소리를 느리게 튼 것. 비교하려고 남겼다', 0.7, 0.8, LAND),
  ],
};

const alert: Shot = {
  kind: 'shot', id: 'alert', name: `${LORE.seeker} 경고`, when: `적이 쏜 ${LORE.seeker} 하나가 나를 물었을 때`, loud: -27, power: 1,
  takes: [
    original('beeps', '짧은 경보', '삑삑삑 세 번 운다', 0.37, ALERT),
    original('panel', '조작판 신호', '조작판이 세 번 짧게 튄다. 가장 조용하다', 0.27, ALERT),
    original('ratchet', '쇠 경보', '쇠 톱니가 드르르 떤다. 전자음이 아니다', 0.28, ALERT),
    borrow('mount_wrench', '겹친 녹음', '임팩트 렌치를 빠르게 튼 것. 비교하려고 남겼다', 0.32, 1.8, ALERT),
  ],
};

const repair: Shot = {
  kind: 'shot', id: 'repair', name: '수리', when: 'R로 내구를 되돌릴 때', loud: -23, power: 1,
  takes: [
    original('gadget', '맞물리는 장치', '장치가 끼워지고 힘이 도는 소리', 0.29, REPAIR),
    original('confirm', '승인 신호', '맑은 전자음이 차례로 켜진다', 0.5, REPAIR),
    original('beacon', '낮은 신호기', '낮게 한 번 울리고 사그라든다', 0.24, REPAIR),
    borrow('mount_press', '겹친 녹음', '공기 압착음을 빠르게 튼 것. 비교하려고 남겼다', 0.62, 1.25, REPAIR),
  ],
};

export const SHOTS = { swing, hit, ready, flash, tear, step, dash, skid, evade, hurt, tell, slam, collapse, explode, drop, mount, gun, missile, cannon, ping, blast, load, empty, rush, leap, land, alert, repair } as const satisfies Record<ShotId, Shot>;
