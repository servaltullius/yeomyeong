/**
 * 이어 누른 것(detail 2부터)은 처음 누른 그 단추일 때만 받는다. 처음 누른 뒤 화면이 바뀌어 같은 자리에 온 다른 단추는,
 * 보고 누른 것이 아니다. 자판으로 누른 것은 detail이 0이라 언제나 받는다.
 */
export function steady(): (detail: number, on: unknown) => boolean {
  let first: unknown;
  return (detail, on) => {
    if (detail < 2) first = on;
    return on === first;
  };
}
