/**
 * 테두리를 고르게 하는 네 표본은 빛의 세기 그대로 평균 난다. 아주 밝은 표본이 하나라도 끼면 그 점은 통째로 하얘져, 가는 쇠 모서리가 점선이나 톱니로 보인다.
 * 그래서 화면에 보일 밝기에 가깝게 눌러 적고, 평균을 낸 다음에 편다. 번짐과 노출은 편 값을 쓴다.
 */
export const PRESS_UNIFORMS = { uPress: { value: 0 } };

/** 적을 때. uPress가 0이면 그대로 둔다. */
export const PRESS_GLSL = /* glsl */ `uniform float uPress;
vec3 pressed(vec3 c){ if (uPress < .5) return c; c = clamp(c, 0., 200.); return c / (1. + max(c.r, max(c.g, c.b))); }`;

/** 읽을 때. */
export const FREE_GLSL = /* glsl */ `vec3 freed(vec3 c){ return c / max(1. - max(c.r, max(c.g, c.b)), .004); }`;
