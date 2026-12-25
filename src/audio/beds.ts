import type { Lane, Voice } from './desk';

/** 끊기지 않고 이어지는 소리들. 세기(0~1)에 따라 커지고 음색이 바뀐다. */
export type BedId = 'jet' | 'charge' | 'wind' | 'hum' | 'bore' | 'moan' | 'whir';

/** 세기를 at 시각부터 level로 옮긴다. */
export type Lever = (level: number, at: number) => void;

export interface BedTake {
  id: string;
  name: string;
  note: string;
  trim: number;
  /** 일부러 정한 크기보다 작게 들리게 하는 폭(dB). */
  under?: number;
  /** 이 안이 트는 녹음. 읽지 못했으면 다른 안으로 대신한다. */
  tapes?: readonly string[];
  build(v: Voice): Lever;
}

export interface Bed {
  kind: 'bed';
  id: BedId;
  name: string;
  when: string;
  /** 들어 볼 때의 길이(초)와, 그동안 세기가 변하는 모양. */
  seconds: number;
  rehearse(t: number): number;
  /** 이만큼 크게 들려야 한다(dB). */
  loud: number;
  lane: Lane;
  /** 남의 몸에서 나서, 울리는 동안 난 자리가 옮겨 가나. */
  roams?: true;
  takes: readonly BedTake[];
}

/**
 * 완성된 녹음 하나를 이어 트는 안. 세기가 0에서 올라올 때마다 처음부터 틀고, 끝까지 가면 from초로 돌아가 되풀이한다.
 * 켜질 때 이미 세기가 다 찼으면(누른 채 간파한 뒤의 힘 모으기) 차오르는 앞부분을 건너뛴다.
 * 세기에 따라 크기만 바뀌며, swell이 0이면 늘 같고 1이면 세기에 비례한다. 전문가의 것을 어디서 잘라 이었는지는 sound/originals.py에 있다.
 */
function original(file: string, name: string, note: string, trim: number, from: number, swell: number): BedTake {
  return {
    id: file.slice(file.indexOf('_') + 1), name, note, trim,
    tapes: [file],
    build(v) {
      let running: ReturnType<Voice['reel']>;
      return (k, at) => {
        // 자세를 섞는 동안 남는 아주 작은 값은 꺼진 것으로 본다
        const on = k > 0.02;
        if (on) running ??= v.reel(file, from, at, k < 1 ? 0 : from);
        running?.level(on ? 1 - swell + swell * k : 0, at);
        if (!on) {
          running?.stop(at);
          running = undefined;
        }
      };
    },
  };
}

/** 지금 나는 소리. 겹친 표는 sound/titan에 있고, git에 올리지 않아 없는 컴퓨터에서는 황동 거신의 소리가 난다. */
const titan = (of: BedId, note: string, trim: number, from: number, swell: number): BedTake => original(`${of}_titan`, '거신의 무게', note, trim, from, swell);
/** 황동 거신의 소리로 만든 안. 만든 법은 sound/brass에 있다. */
const brass = (of: BedId, note: string, trim: number, from: number, swell: number): BedTake => original(`${of}_brass`, '황동 거신', note, trim, from, swell);

const ramp = (t: number, from: number, to: number): number => Math.min(Math.max((t - from) / (to - from), 0), 1);

const jet: Bed = {
  kind: 'bed', id: 'jet', name: '분사 이동', when: '등에서 불을 뿜는 동안. Shift로 달릴 때 가장 크다', loud: -28.5, lane: 'floor', seconds: 2.4,
  rehearse: (t) => ramp(t, 0, 0.35) * (1 - ramp(t, 1.7, 2.1)),
  takes: [
    titan('jet', '큰 불길이 몸을 떠받친다', 0.17, 0.4, 1),
    brass('jet', '굵은 관을 지나는 증기가 몸을 떠받친다', 0.81, 0.4, 1),
    original('jet_flame', '타오르는 불길', '공장 보일러의 가스 불길을 가까이서 녹음했다. 고르게 뿜는다', 0.32, 0.5, 1),
    original('jet_liner', '여객기', '나는 비행기 안에서 녹음한 진짜 제트 소리. 가장 낮다', 1.45, 0.5, 1),
    original('jet_engine', '트럭 배기구', '큰 트럭의 배기구에 대고 녹음했다. 엔진이 우웅 돈다', 0.45, 0.5, 1),
    {
      id: 'stream', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 0.73,
      build(v) {
        const high = v.knob();
        const tone = v.filter('band', 420, 0.5);
        v.loop('white').connect(tone).connect(high);
        const low = v.knob();
        v.loop('brown').connect(v.filter('low', 170)).connect(low);
        return (k, at) => {
          high.gain.setTargetAtTime(k * 0.07, at, 0.05);
          low.gain.setTargetAtTime(k * 0.11, at, 0.05);
          tone.frequency.setTargetAtTime(320 + k * 420, at, 0.08);
        };
      },
    },
  ],
};

const charge: Bed = {
  kind: 'bed', id: 'charge', name: '힘 모으기', when: '오른쪽 버튼을 누르고 있는 동안', loud: -23.5, lane: 'world', seconds: 1.8,
  rehearse: (t) => (t < 1.35 ? ramp(t, 0, 0.7) : 0),
  takes: [
    titan('charge', '굵은 기관이 치솟고 톱니가 버틴다', 0.34, 2.1, 0.5),
    brass('charge', '톱니가 물리고 판이 버틴다. 다 차면 터질 듯이 떤다', 1.44, 0.7, 0.5),
    original('charge_rev', '치솟는 엔진', '큰 트럭이 가속 페달을 밟는다. 누르고 있으면 점점 올라간다', 0.92, 2.1, 0.5),
    original('charge_spell', '모이는 번개', '전기가 지직거리며 부풀어 오른다. 다 모일 때쯤 가장 크다', 0.26, 0.45, 0.5),
    original('charge_static', '전자기 잡음', '전자기 잡음이 거칠게 끓는다', 0.8, 0.8, 0.5),
    {
      id: 'saw', name: '지난번 소리', note: '코드로 만든 것. 비교하려고 남겼다', trim: 0.72,
      build(v) {
        const hum = v.knob();
        const filter = v.filter('low', 300);
        filter.connect(hum);
        const osc = [55, 55.6, 110.3].map((f) => {
          const o = v.drone('sawtooth', f);
          o.connect(filter);
          return { o, f };
        });
        return (k, at) => {
          hum.gain.setTargetAtTime(k * 0.09, at, 0.04);
          filter.frequency.setTargetAtTime(160 + k * k * 2600, at, 0.04);
          for (const { o, f } of osc) o.frequency.setTargetAtTime(f * (1 + k), at, 0.05);
        };
      },
    },
  ],
};

const wind: Bed = {
  kind: 'bed', id: 'wind', name: '공터의 공기', when: '싸우는 내내 뒤에 깔리는 소리', loud: -34.5, lane: 'floor', seconds: 5,
  rehearse: () => 1,
  takes: [
    brass('wind', '눈 덮인 황동 도시를 지나는 바람', 1.4, 0, 1),
    {
      id: 'gust', name: '바람', note: '천천히 일렁이는 바람', trim: 0.73,
      build(v) {
        const bed = v.knob();
        const tone = v.filter('band', 240, 0.6);
        v.drone('sine', 0.09).connect(v.knob(tone.frequency, 120));
        v.loop('brown').connect(tone).connect(bed);
        return (k, at) => { bed.gain.setTargetAtTime(k * 0.09, at, 0.9); };
      },
    },
    {
      id: 'city', name: '먼 도시', note: '건너편 불빛에서 넘어오는 낮은 웅웅거림', trim: 0.28,
      build(v) {
        const bed = v.knob();
        const tone = v.filter('low', 190, 0.7);
        v.loop('brown', 0.7).connect(tone).connect(v.knob(bed, 0.5));
        v.drone('sine', 0.05).connect(v.knob(tone.frequency, 50));
        const hum = v.filter('low', 240, 0.8);
        for (const f of [60, 60.3, 120.2]) v.drone('triangle', f).connect(hum);
        hum.connect(v.knob(bed, 0.5));
        return (k, at) => { bed.gain.setTargetAtTime(k * 0.13, at, 0.9); };
      },
    },
    {
      id: 'wires', name: '우는 쇠줄', note: '높이 걸린 쇠줄이 바람에 가늘게 운다. 가장 쓸쓸하다', trim: 0.68,
      build(v) {
        const bed = v.knob();
        for (const [f, speed, depth, k] of [[311, 0.11, 26, 1], [466, 0.07, 34, 0.7], [698, 0.13, 40, 0.35]] as const) {
          const tone = v.filter('band', f, 22);
          v.drone('sine', speed).connect(v.knob(tone.frequency, depth));
          v.loop('white', 0.8 + speed).connect(tone).connect(v.knob(bed, k * 9));
        }
        const air = v.filter('band', 230, 0.6);
        v.drone('sine', 0.09).connect(v.knob(air.frequency, 90));
        v.loop('brown').connect(air).connect(v.knob(bed, 0.45));
        return (k, at) => { bed.gain.setTargetAtTime(k * 0.1, at, 0.9); };
      },
    },
    {
      id: 'still', name: '거의 고요', note: '바람을 겨우 들릴 만큼만 남긴다. 타격 소리가 가장 또렷하다', trim: 0.74, under: 10,
      build(v) {
        const bed = v.knob();
        v.loop('brown', 0.6).connect(v.filter('band', 170, 0.5)).connect(bed);
        return (k, at) => { bed.gain.setTargetAtTime(k * 0.028, at, 0.9); };
      },
    },
  ],
};

const hum: Bed = {
  kind: 'bed', id: 'hum', name: '거신의 공회전', when: '내 거신 안에서 태엽과 축이 도는 소리. 공방에서는 또렷하고 싸울 때는 멀다', loud: -27, lane: 'floor', seconds: 5,
  rehearse: () => 1,
  takes: [
    titan('hum', '깊은 곳에서 큰 기관이 돈다', 0.27, 0, 1),
    brass('hum', '큰 축이 눈금을 하나씩 넘긴다. 한 치도 어긋나지 않는다', 1.09, 0, 1),
  ],
};

const bore: Bed = {
  kind: 'bed', id: 'bore', name: '부품을 밀어 넣는 동안', when: 'F를 누르고 있는 동안', loud: -24, lane: 'clear', seconds: 1.4,
  rehearse: (t) => (t < 0.75 ? ramp(t, 0, 0.7) : 0),
  takes: [
    titan('bore', '굵은 톱니가 쇠를 파고든다', 0.35, 0.7, 0),
    brass('bore', '굵은 톱니가 한 이씩 물리며 몸에 파고든다', 0.96, 0.7, 0),
  ],
};

/** 상대의 몸이 도는 소리를 들어 볼 때, 다가와 온 힘을 모으고 멀어지는 모양. */
const prowl = (t: number): number => 0.45 + 0.55 * ramp(t, 1, 2.4) * (1 - ramp(t, 3.2, 4.4));

const moan: Bed = {
  kind: 'bed', id: 'moan', name: '묵언의 몸', when: '묵언이 가까이 있는 동안. 움직이거나 힘을 모으면 커진다', loud: -27, lane: 'floor', roams: true, seconds: 5,
  rehearse: prowl,
  takes: [
    titan('moan', '큰 화로가 앓고 굵은 톱니가 무겁게 갈린다', 0.27, 0.3, 1),
    brass('hum', '내 거신의 공회전과 같은 소리로 대신한다', 1.32, 0, 1),
  ],
};

const whir: Bed = {
  kind: 'bed', id: 'whir', name: '잔광의 몸', when: '잔광이 가까이 있는 동안. 움직이거나 힘을 모으면 커진다', loud: -28, lane: 'floor', roams: true, seconds: 5,
  rehearse: prowl,
  takes: [
    titan('whir', '가벼운 태엽이 쉬지 않고 돌고 김이 샌다', 0.18, 0.3, 1),
    brass('bore', '부품을 밀어 넣을 때와 같은 소리로 대신한다', 0.98, 0.7, 1),
  ],
};

export const BEDS = { jet, charge, wind, hum, bore, moan, whir } as const satisfies Record<BedId, Bed>;
