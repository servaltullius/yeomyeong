const query = window.matchMedia('(prefers-reduced-motion: reduce)');

/** 움직임을 줄여 달라는 설정인가. 켜져 있으면 화면을 밀고 기울이고 당기고 일그러뜨리지 않는다. */
export const calm = (): boolean => query.matches;
