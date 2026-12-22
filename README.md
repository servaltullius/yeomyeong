# 여명

거대 로봇을 몰고 싸우며 부품을 모으고, 격납고에서 사무자동화산업기사를 공부하는 게임. 지금은 전투 한 장면과 부품 수집까지 있다.
무엇을 왜 만드는지는 [의도 문서](docs/intent/mecha-study-game.md), 시험 범위는 [출제기준 정리](docs/exam-scope.md)에 있다.

## 실행

```powershell
npm run dev -- --open
```

http://localhost:5190 이 열린다. 하드웨어 가속이 켜진 Chrome이나 Edge가 필요하다.

| 조작 | 키 |
|---|---|
| 이동 / 분사 이동 | W A S D / Shift를 누른 채 이동 |
| 베기 (세 번 이어짐) | 왼쪽 클릭, J |
| 모아 베기 | 오른쪽 버튼을 누르고 있다가 놓기, K |
| 회피 | Space |
| 시점 | 마우스 |
| 멈춤 / 다시 싸우기 | Esc / 결과 화면에서 R |

묵언의 장갑을 뜯어내면 부품이 떨어지고, 지거나 그만둬도 떨어진 것은 가져온다. 모아 베기로 뜯으면 좋은 등급이 더 자주 나온다. 격납고에서 칼, 팔, 어깨, 다리, 등을 바꿔 달면 모양과 성능이 함께 바뀐다. 가장 높은 위험 단계를 이기면 다음 단계가 열리고, 상대도 부품도 세진다.

| 격납고 | 키 |
|---|---|
| 자리 옮기기 / 부품 고르기 | ← → / ↑ ↓ |
| 달기 | Enter, 클릭 |
| 여명 돌려 보기 | 빈 곳을 누른 채 끌기 |
| 위험 단계 | Q E |
| 출격 / 돌아가기 | R / Esc |

모은 부품은 `save/hangar.json`에 남고 git에는 올리지 않는다. 부품은 떨어지는 순간 저장되어, 싸우다 창을 닫아도 남는다. 읽지 못하는 것이 섞여 있으면 살릴 수 있는 것만 읽고, 다음에 저장할 때 원래 파일을 `save/hangar.broken-….json`으로 남긴다. 게임을 두 창에서 열면 늦게 저장하려는 창은 저장하지 않고 화면에 알린다. 배포본에서는 그 브라우저에만 남는다.

첫 화면, 멈춤, 결과 화면의 '소리 고르기'에서 소리 19가지를 하나씩 정한다. 소리마다 서너 가지가 있고, 고르면 바로 게임에 들어간다.

| 소리 고르기 | 키 |
|---|---|
| 듣기 / 들은 것으로 고르기 | 1~4 / Enter |
| 다 별로라고 표시 (다시 누르면 거둠) | 0 |
| 다른 소리로 | ↑ ↓ |
| 싸움을 틀어 놓고 듣기 (싸우다 멈추고 들어왔을 때는 없음) | F |
| 돌아가기 | Esc |

고른 것은 `src/audio/picks.json`에 남는다. `npm run build`로 만든 배포본에서는 그 브라우저에만 남는다.

적이 때리기 직전에 피하면 시간이 느려지고, 그동안 모아 베기가 바로 찬다. 때리려는 적은 모아 베기를 맞거나 균형이 바닥나야 끊긴다.

## 구조

- `src/geo`, `src/mech`: 코드로 깎는 기체. 뼈대, 자세, 동작, 여명(`hero.ts`)과 묵언(`foe.ts`), 관절을 따라 늘고 줄어드는 유압 피스톤(`struts.ts`)
- `src/gfx`: 하늘, 바닥 반사, 무대(`stage.ts`), 장갑 재질(`armor.ts`)과 그 위의 정비 표식(`decals.ts`), 후처리(`pipeline.ts`)
- `src/fx`: 불꽃, 연기, 궤적, 방향별 분사(`flames.ts`), 떠다니는 재와 안개(`air.ts`), 떨어진 부품의 빛기둥(`beacon.ts`), 파편
- `src/audio`: 소리. 타격, 휘두르기, 발소리, 회피, 분사, 힘 모으기, 간파, 피격, 공격 예고, 균형 붕괴처럼 싸우는 내내 나는 소리와 묵언의 폭발은 전문가가 완성한 소리(`originals/`)를 그대로 틀고, 부품 소리는 실제 녹음을 겹쳐 만든 파일(`recorded/`)을 튼다. 둘 다 `tapes.ts`가 읽는다. 나머지와 비교용 '지난번 소리' 일부는 계산으로 만든 재료(`materials.ts`)를 쓴다. 모두 `desk.ts`에서 합친다. 한 번 나는 소리(`cues.ts`)와 이어지는 소리(`beds.ts`)마다 서너 가지 안이 있고, `synth.ts`가 고른 안을 낸다. 고른 것을 파일에 적는 일은 `vite.config.js`가 맡는다
- `src/game/room.ts`: 소리 고르는 방
- `src/parts`: 부품의 종류와 확률, 이름(`catalog.ts`), 부품 하나를 굴리고 성능으로 바꾸는 규칙(`part.ts`), 창고(`hangar.ts`), 저장(`store.ts`)
- `src/mech/lineMute.ts`, `lineAfter.ts`, `wardrobe.ts`: 묵언과 잔광 계열의 모양, 단 부품에 맞춰 갈아입히는 옷장
- `src/game/bay.ts`: 격납고 화면
- `src/game/battle.ts`: 전투 규칙. 화면을 모르고, 한 걸음이 1/120초를 넘지 않게 나아가며 사건만 내보낸다
- `src/game/show.ts`: 그 사건을 이펙트, 소리, 카메라로 바꾼다
- `src/game/chase.ts`: 뒤따르는 카메라. 무작위로 흔들지 않고, 여명이 적을 가리지 않게 비켜선다
- `src/dev/lab.ts`: 개발 서버에서만 켜지는 확인 도구(`__dev.lab`). 자동 조종과 연속 장면 찍기. 소리의 크기를 재고 그림으로 보는 `ear.ts`(`__dev.ear`)도 있다. 소리를 고치면 `__dev.ear.match()`로 크기(`trim`)를 다시 맞춘다
- `src/game/pilots.ts`: 사람 대신 싸우는 조종사. 소리 고르는 방의 싸움과 난이도 시험이 쓴다

## 소리 만들기

`src/audio/originals`는 [Sonniss의 무료 묶음](https://sonniss.com/gameaudiogdc) GDC 2021-2023 2번 압축 파일(3.01GB)에서 잘라 낸 것이다. `sound/originals.py`가 어느 파일의 어디를 쓰는지 적어 두고 만든다. FFmpeg가 있어야 한다. 음색은 건드리지 않고, 터지기 직전에서 시작하도록 앞을 자르고 긴 것은 뒤를 줄인다. 누르고 있는 동안 이어지는 분사와 힘 모으기는 되풀이되는 자리의 끝을 시작과 겹쳐 이음매를 없앤다(`LOOPS`).

```powershell
python sound/originals.py "$HOME\Downloads\Sonniss.com-GDC2023-GameAudioBundle2of14.zip"
```

[이용 약관](https://sonniss.com/gdc-bundle-license)은 게임에 넣는 것은 허락하지만, 소리 파일을 따로 공개하는 것과 AI를 가르치는 데 쓰는 것은 막는다. 그래서 `originals`는 git에 올리지 않는다. 이 폴더가 없으면 게임은 '지난번 소리'를 낸다.

`src/audio/recorded`의 파일은 `sound/build.py`가 만든다. 설계를 고친 뒤 다시 만든다. 이름의 앞부분을 적으면 그 소리만 만든다.

```powershell
python sound/build.py drop_ mount_
```

처음 한 번은 Claude Code에 [sfx-skill](https://github.com/owoevan-dev/sfx-skill)을 깔고 녹음을 받아야 한다(풀면 4.1GB, `~/.sfx-skill/library`). Python에 NumPy가 있어야 하고 FFmpeg도 필요하다. 게임을 하는 데에는 필요 없다.

녹음은 [FSD50K](https://zenodo.org/records/4060432)에서 CC0로 공개된 것만 썼다. `build.py`의 번호는 Freesound의 소리 번호다. 만든 뒤에는 `__dev.ear.match()`로 `cues.ts`의 크기(`trim`)를 다시 맞춘다. `__dev.ear.report()`의 '울림'은 때린 뒤에 남는 소리가 몇 개의 음에 몰린 정도로, 클수록 종처럼 띵 하고 울린다.

`npm test`는 전투 규칙과 난이도, 부품이 싸움에 먹히는지와 저장했다 읽어도 그대로인지, 카메라, 칼 궤적, 모든 소리가 잘못된 값 없이 나는지, 녹음 파일이 빠지거나 남지 않는지, 고른 소리가 빠짐없이 저장되는지를, `npm run build`는 타입 검사와 배포본을 확인한다.
