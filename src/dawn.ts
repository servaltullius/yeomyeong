// 이 게임의 이름과 이야기. 배포본은 언제나 이 이름표로 나가고, index.html에 적힌 제목도 이쪽이다.
// 달력에서 사라진 하루가 닫히지 않는다. 사람은 그날을 건너뛰었고 기계만 남았다. 부서진 황동 신이 흩어진 제 몸을 찾아다닌다.
import type { Lore } from './lore';

export const DAWN: Lore = {
  title: '여명',
  // 떠오르는 해처럼 아래에 놓인 ㅇ이 갈라진다
  cleft: 0.88,
  opening: '달력에서 사라진 날',
  boot: '식은 황동에 불을 넣고 있습니다',
  hero: '여명',
  bay: '황동 공방',
  foes: {
    mute: { name: '묵언', what: '두 번째 황동 신' },
    after: { name: '잔광', what: '심장 없이 지은 시제품' },
  },
  lines: {
    dawn: { name: '여명', from: '부서진 날 흩어진 여명의 몸' },
    mute: { name: '묵언', from: '화산 밑에서 짓다 만 묵언의 몸' },
    after: { name: '잔광', from: '심장을 쓰지 않으려던 이들이 지은 잔광의 몸' },
  },
  relics: {
    dawn: {
      blade: '한 번의 울림을 여러 갈래로 가르려고 벼린 칼. 거신의 손에 맞는 크기다',
      arms: '심장을 만져도 손이 타지 않게 지은 장갑. 거신의 손에 맞는 크기다',
    },
    mute: { blade: '멎은 심장을 쳐서 울리려고 벼린 망치. 거신의 손에 맞는 크기다' },
  },
  slots: { blade: '무기', arms: '팔', shoulders: '어깨', legs: '다리', back: '등', jets: '추진기', core: '화로' },
  grades: { stock: '주조품', tuned: '단조품', custom: '장인품', proto: '유물' },
  parts: {
    dawn: {
      blade: ['수정 칼', '갈래 지은 새벽'],
      arms: ['황동 주먹', '타지 않는 손'],
      shoulders: ['황동 어깨 탑', '일곱 부름의 관'],
      legs: ['황동 기둥 다리', '바다를 건넌 발'],
      back: ['황동 증기로', '새벽의 집'],
      jets: ['황동 분사통', '새벽을 민 숨'],
      core: ['새벽 보석', '멎지 않는 심장'],
    },
    mute: {
      blade: ['검은 쇠망치', '첫 울림'],
      arms: ['그을린 손아귀', '불을 쥔 손'],
      shoulders: ['그을린 어깨 벽', '닫힌 분화구'],
      legs: ['그을린 말뚝 다리', '뿌리내린 산'],
      back: ['붉은 증기로', '심장의 메아리'],
      jets: ['그을린 분사통', '산을 든 숨'],
      core: ['붉은 가마', '이름 없는 불'],
    },
    after: {
      blade: ['얇은 시험 날', '첫 번째 획'],
      arms: ['빈 뼈대 팔', '먼저 뻗은 손'],
      shoulders: ['바람 깃 어깨', '소리 없는 날개'],
      legs: ['빈 뼈대 다리', '땅을 잊은 발'],
      back: ['작은 증기로', '비워 둔 심장 자리'],
      jets: ['긴 꼬리 깃', '바람을 앞선 깃'],
      core: ['가둔 불', '빌려 온 심장'],
    },
  },
  weapons: {
    gun: {
      dawn: { name: '증기 연발포', what: '멀리서도 고르게 맞고 꾸준히 울린다' },
      mute: { name: '증기 산탄포', what: '가까울수록 크게 울린다' },
      after: { name: '빛살포', what: '빠르고 아프지만 덜 울린다' },
    },
    pod: {
      dawn: { name: '구체 발사통', what: '구체 여덟 개가 솟았다가 적에게 꽂힌다' },
      mute: { name: '쌍둥이 구체', what: '느린 두 개. 맞으면 크게 울린다' },
      after: { name: '구체 떼', what: '열여섯 개가 사방에서 한꺼번에 모인다' },
    },
    cannon: {
      dawn: { name: '음조포', what: '멈춰 서서 울리는 한 음. 땅에 맞아도 터진다' },
      mute: { name: '저음포', what: '오래 버티고 울리는 가장 낮고 무거운 한 음' },
      after: { name: '고음포', what: '거의 멈추지 않고 쏘는, 창처럼 곧은 한 음' },
    },
  },
  blades: { dawn: '수정 칼', mute: '망치', after: '시험 날' },
  edges: { dawn: '치는 힘과 식는 시간이 고르다', mute: '크게 울리고 천천히 식는다', after: '빨리 식어 자주 친다' },
  poise: { name: '울림', force: '울리는 힘', broken: '울려 무너짐' },
  surge: '고동',
  traits: {
    echo: { name: '겹울림', what: '내리찍기가 한 박자 뒤 같은 자리를 한 번 더 때린다' },
    quake: { name: '여진', what: '내리찍기가 적을 더 크게 울린다' },
    stand: { name: '버팀쇠', what: '한 판에 한 번, 쓰러질 공격을 맞고도 잠시 더 버틴다' },
    ram: { name: '돌입', what: '돌격 분사로 달려들어 처음 맞힌 공격의 피해가 크게 오른다' },
    twice: { name: '이어 뿜기', what: '회피를 곧바로 한 번 더 쓴다' },
    gust: { name: '몰아 뿜기', what: '회피하자마자 돌격하면 곧바로 튀어 나간다' },
    linger: { name: '긴 울림', what: '무너진 상대가 더 오래 굳어 있다' },
    mend: { name: '되살아난 불', what: '간파하면 AP가 돌아온다' },
    steady: { name: '부동', what: '무기를 휘두르는 동안에는 맞아도 동작이 끊기지 않는다' },
    wake: { name: '잔상', what: '회피하고 처음 맞힌 무기 공격의 피해가 오른다' },
  },
  sorties: { raid: { name: '돌파', what: '거리를 뚫고 간다' }, duel: { name: '결투', what: '곧바로 맞붙는다' } },
  seeker: '구체',
  calls: {
    hunted: '구체는 닿기 직전에 Shift',
    bound: '더 나아갈 수 없습니다. 하루가 여기서 끊깁니다',
    slipped: '제때 피하거나 모아쳐야 울린다',
    ignite: { mute: '심장이 깨어난다', after: '가둔 불이 모두 켜진다' },
  },
  losses: {
    mute: { arms: '왼팔 연발포', shoulders: '내려찍기', legs: '돌진', back: '떼지어 쏘기', jets: '도약', core: '침묵' },
    after: { arms: '왼팔 포', shoulders: '쫓아오는 구체', legs: '흘려 피하기', back: '칼바람', jets: '내리꽂기', core: '폭풍' },
  },
  inbound: { missile: '구체 접근', torpedo: '큰 구체 접근', shell: '낮은 음 접근', crescent: '칼바람 접근', scrap: '황동 낙하' },
  troops: {
    drone: { name: '떠도는 구체' },
    walker: { name: '파수병' },
    turret: { name: '신상 쇠뇌' },
    bastion: { name: '문지기 거상', what: '안쪽 문을 지키는 네 발 기계' },
  },
  places: [
    { name: '종의 도시, 바깥 뜰', order: '바깥 뜰의 기계를 모두 부순다', next: '열린 문을 지나 버려진 거리로 들어간다' },
    { name: '버려진 거리', order: '지붕 위의 신상 쇠뇌를 부순다', next: '안쪽 문으로 나아간다' },
    { name: '안쪽 문', order: '파수병을 뚫고 문지기 거상을 부순다', next: '신의 광장으로 들어간다' },
  ],
  arena: '종의 도시, 신의 광장',
  ends: {
    win: { name: '격파', line: '이 결말을 남긴다. 하루는 아직 닫히지 않았다' },
    lose: { name: '쓰러짐', line: '이 결말은 버린다. 같은 날이 다시 열린다' },
    quit: { name: '물러남', line: '결말을 보지 않았다. 같은 날이 그대로 열려 있다' },
  },
  tips: {
    places: [
      '건물 뒤로 숨어 사격을 끊고, 떠도는 구체는 포로, 파수병은 무기로 내리쳐 부수세요. AP가 줄면 R로 수리하세요.',
      '붉은 줄이 그어지면 곧 화살이 날아옵니다. 건물 뒤로 숨으면 쇠뇌가 쏘지 못합니다.',
      '문지기 거상이 앞발을 들면 뛰어오르고, 붉은 줄이 그어지면 건물 뒤로 숨으세요. 울려서 무너지면 다가가 몰아치세요.',
    ],
    duel: '포와 구체로 몸을 울리고, 무너지면 다가가 몰아치세요. 붉은 표시가 조여들면 Shift로 피하고, AP가 줄면 R로 수리하세요.',
  },
};
