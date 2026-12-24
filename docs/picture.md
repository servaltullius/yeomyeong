# 그림과 속도

그림은 모두 코드로 그린다. 여기에는 그 그림을 어떻게 빠르고 또렷하게 유지하는지와, 새로 그릴 때 지킬 것을 적는다.

## 원칙

- **변하지 않는 것은 한 번만 셈한다.** 돌과 쇠의 결, 멈춰 선 도시의 그늘, 잡음은 미리 구워 두고 읽기만 한다. 아주 느리게 변하는 오로라는 한 장면에 한 칸씩만 고친다.
- **보이지 않는 것은 그리지 않는다.** 건물과 산은 칸으로 나눠 화면 밖의 칸을 건너뛴다. 파편과 탄은 살아 있는 것만 보낸다.
- **여러 번 시키지 않는다.** 칸을 하나씩 그리라고 시키면 그래픽 카드는 덜 일해도 시키는 CPU가 바빠진다. 칸들은 한 덩어리로 꿰매 두고, 보이는 것만 골라 한 번에 시킨다.
- **같은 점은 한 번만 보낸다.** 삼각형들이 함께 쓰는 점을 하나로 묶고, 바뀐 자리만 그래픽 카드에 다시 올린다.
- **기다리는 동안 다른 일을 한다.** 셰이더는 한꺼번에 걸어 둔다. 도시와 거신의 모양은 일꾼 셋이 깎는다(`quarry.ts`). 코어가 넷 이하면 둘이 깎는다. 첫 화면에 보이지 않는 도시는 첫 화면이 뜬 뒤에 세우고 조금씩 올린다.
- **느린 기기에서는 눈에 덜 띄는 것부터 낮춘다.** 잰 시간으로 정하고, 싸우는 도중에 자주 바꾸지 않는다.

## 규칙의 자리

| 파일 | 맡은 것 |
|---|---|
| `src/gfx/noise.ts` | 잡음을 풀어 둔 표. 3차원 잡음도 한 번 읽어 낸다 |
| `src/gfx/stone.glsl.ts`, `stone.ts` | 돌, 눈, 얼음의 결. 땅과 도시와 산이 나눠 쓴다 |
| `src/gfx/metal.ts` | 쇠의 결 네 가지와 때, 닳음, 녹의 자리 |
| `src/gfx/still.ts` | 멈춘 도시의 그늘. 멀리 옮겨 갔을 때만 다시 굽는다 |
| `src/gfx/aurora.ts` | 오로라를 펴서 구워 둔 한 장. 예순네 장면에 한 바퀴 고친다 |
| `src/geo/carve.ts` | 점 묶기와 칸 나누기 |
| `src/gfx/quilt.ts` | 칸들을 한 덩어리로 꿰매 보이는 것만 한 번에 그리기 |
| `src/gfx/herd.ts` | 같은 모양 여럿을 한 번에 그리는 묶음 |
| `src/gfx/quality.ts` | 화질의 일곱 단과 그것을 고르는 셈 |
| `src/gfx/upscale.ts` | 작게 그린 그림을 화면 크기로 또렷하게 키우기 |
| `src/gfx/press.ts` | 밝은 모서리를 눌러 담았다가 펴는 식. 가는 황동 테두리가 점선으로 깨지지 않는다 |
| `src/gfx/pipeline.ts` | 틈새 그늘, 두 몸 가르기, 번짐, 빛줄기, 마지막 색 |

## 겹친 두 몸 가르기

황동 거신 둘이 엉겨 싸우면 누가 누구인지 헷갈린다. 재질이 그림의 알파에 누구의 몸인지 적고(`armor.ts`), 화면 처리가 그것을 읽어 맞닿은 둘레에서만 둘을 가른다. 여명은 제 색 그대로 조금 밝아지고, 상대는 그늘지며, 앞선 쪽에서 뒤의 몸과 맞닿은 윤곽에는 한 방향의 빛이 걸린다. 화면에서 맞닿았는지만 보고 실제 거리는 보지 않는다. 상대가 멀리 있어도 화면에서 겹치면 걸리고, 떨어져 보이면 아무것도 하지 않는다. 테두리를 둘러 그리지 않는다. 싸움이 그림에서 떨어져 나와 보인다.

알파의 번호는 그림의 표본이 둘이나 넷일 때만 풀린다. `quality.ts`의 `samples`를 여덟으로 올리지 않는다.

## 몸의 밝기

화면 처리는 뿌연 막을 걷느라 어두운 쪽을 누른다(`pipeline.ts`의 `crisp`). 도시와 하늘은 그래서 또렷해지지만, 판이 여러 겹인 몸은 틈부터 까맣게 뭉친다. 그래서 로봇의 쇠만 둘레의 하늘빛을 더 받는다(`armor.ts`의 `SKYLIT`). 여명이 상대보다 더 받아야 겹쳐 서도 밝은 몸으로 남는다. 화면 처리의 어두운 쪽을 고치면 이 배수도 다시 잡는다.

## 화질의 단

`Governor`가 그래픽 카드가 쓴 시간과 장면 사이의 시간을 함께 본다. 화면이 실제로 늦고 카드도 바쁠 때만 낮추고, 급하지 않으면 장면이 바뀔 때까지 미룬다. 올리는 것은 장면이 바뀔 때만 한다. 머문 단은 그 브라우저에 적어 두어 다음에 거기서 시작한다. 시간을 잴 수 없는 브라우저에서는 두 단씩 내려 보고, 나아지지 않으면 되돌린다.

멈춘 화면은 한 번만 그린다. 창의 크기나 구도가 바뀌면 다시 그린다.

## 새로 그릴 때

- 화면의 한 점마다 되풀이하는 셈을 늘리기 전에, 구워 둘 수 있는지 먼저 본다.
- 점마다 자리를 흔들어 적은 걸음을 숨기지 않는다. 작게 그려 키우는 단에서는 그 점무늬가 또렷해진다.
- 결의 높낮이는 기울기로 굽거나 식으로 낸다. 셰이더에서 이웃한 점과 견줘 기울기를 내면 네 점이 한 값을 써서 가는 선에 톱니가 선다.
- 쇠를 한 번 읽는 폭은 19.3미터의 약수로 둔다. 조각마다 좌표가 그 배수로 어긋나 있어, 그래야 넓은 면이 이음매 없이 이어진다. 돌은 읽는 폭이 여럿이라, 한 면의 테두리와 안쪽을 같은 만큼 민다(`solid.ts`의 `slide`).
- 면의 세로 좌표는 놓인 다음에도 위를 본다(`solid.ts`의 `upturn`). 뒤집힌 부품에서 녹물이 위로 흐르지 않게 한다.
- 움직이지 않는 것은 `carve`로 나눠 `sews`로 꿰매고, `Quilt`로 세워 `Still`에 맡긴다. 꿰맨 것은 원점에 두고 옮기지 않는다. 움직이는 것은 `weld`로 점만 묶는다.
- 불러올 때 깎을 큰 모양을 더하면 `cuts.ts`에 깎는 함수를, `quarry.ts`의 `ORDER`에 차례를 적는다. 쓰는 쪽은 `quarried('이름') ?? 깎는 함수()`로 꺼낸다. 깎는 함수는 화면(`document`, 그래픽 장치)을 쓰지 않는다.
- 셰이더의 갈래를 늘리지 않는다. 갈래 하나마다 처음 여는 시간이 1초 넘게 는다. 값만 다르면 uniform으로 둔다.
- `smoothstep`의 앞 값은 뒤 값보다 작아야 한다. 거꾸로 쓰면 기기마다 다르게 그려진다. `tests/shader.test.ts`가 이름에 0에서 1까지 넣어 보고 잡는다. 함수가 든 식은 셈하지 못하니 눈으로 본다.

## 확인하는 법

| 조건 | 확인하는 법 |
|---|---|
| 나누고 묶어도 삼각형이 하나도 빠지거나 바뀌지 않는다 | `tests/picture.test.ts` |
| 일꾼이 깎은 모양은 그 자리에서 깎은 모양과 한 값도 다르지 않다 | `tests/quarry.test.ts` |
| 한 장면이 16.7밀리초를 넘지 않는다 | 고정한 장면을 전과 후가 번갈아 여러 번 재서 가운데 값으로 견준다 |
| 화질을 낮춰도 두 몸이 갈리고 글자가 또렷하다 | 화면 |
| 셰이더에 오류가 없다 | 브라우저의 콘솔. Chrome과 Edge |

## 배운 곳

기계가 느리던 때의 개발자들이 쓰던 수를 찾아 읽고, 생각만 가져와 새로 짰다. 옮긴 코드는 `upscale.ts`의 AMD FSR 1.0(MIT) 하나뿐이고, 그 고지를 파일에 달았다.

| 옛 수 | 여기서 한 일 | 읽은 것 |
|---|---|---|
| 둠은 각도마다의 값을 미리 표로 만들어 두고 찾아 썼다 | 잡음을 표로 풀어 두고 읽는다(`noise.ts`) | [r_main.c](https://raw.githubusercontent.com/id-Software/DOOM/master/linuxdoom-1.10/r_main.c), [GPU Gems 2의 26장](https://developer.nvidia.com/gpugems/gpugems2/part-iii-high-quality-rendering/chapter-26-implementing-improved-perlin-noise), [보간이 256단인 것](https://iquilezles.org/articles/hwinterpolation/) |
| 퀘이크는 빛을 입힌 겉면을 구워 두고 다시 썼다 | 돌과 쇠의 결, 멈춘 도시의 그늘을 구워 둔다(`stone.ts`, `metal.ts`, `still.ts`) | [Black Book 68장](https://raw.githubusercontent.com/jagregory/abrash-black-book/master/src/chapter-68.md) |
| 페르시아의 왕자와 어나더 월드는 배경을 한 번만 그리고 바뀐 데만 고쳤다 | 멈춘 화면을 다시 그리지 않고, 오로라를 한 장면에 한 칸씩 고친다(`renderer.ts`, `aurora.ts`) | [설계 문서](https://www.jordanmechner.com/downloads/popsource.pdf), [코드 읽기](https://fabiensanglard.net/anotherWorld_code_review/index.php) |
| 남코는 불러오는 동안 작은 게임을 하게 했다 | 셰이더를 한꺼번에 걸어 두고, 첫 화면이 뜬 뒤에 도시를 짓는다 | [US5718632A](https://patents.google.com/patent/US5718632A/en), [KHR_parallel_shader_compile](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/) |
| 64KB 데모는 높이 하나에서 색과 거칠기와 기울기를 모두 끌어냈다 | 결을 높이로 짓고 기울기를 식으로 낸다(`stone.glsl.ts`, `metal.ts`) | [ktg](https://raw.githubusercontent.com/farbrausch/fr_public/master/ktg/demo.cpp), [64KB의 질감](https://www.ctrl-alt-test.fr/2018/texturing-in-a-64kb-intro/), [Conspiracy의 글](https://conspiracy.hu/articles/9/), [잡음의 기울기](https://iquilezles.org/articles/morenoise/) |
