/** 연기, 증기, 눈보라처럼 뒤를 흐리는 것이 모이는 층. 본 화면에 곧바로 그리지 않고 따로 한 장에 모은 뒤 얹는다. */
export const VEIL = 1;

/** 막이 아무리 겹쳐도 몸 앞에서 가릴 수 있는 가장 큰 몫. */
const LIMIT = 0.2;
/** 몸 앞에서 불과 섬광의 빛이 눌리는 세기. 맞는 순간의 번쩍임이 죽지 않게 약하게 둔다. */
const GLARE = 0.12;
/** 몸의 윤곽 바로 바깥에서 함께 걷히는 정도. */
const HEM = 0.5;

/**
 * 한자리에 모인 막에서 몸 앞에 남길 몫. c는 겹쳐 모은 색(가린 만큼 곱해져 있다)과 가린 몫, body는 그 자리를 몸이 덮은 몫이다.
 * 가린 몫이 0.1이면 열에 아홉을 남기고, 짙을수록 많이 걷어 LIMIT에서 멈춘다. 볕을 다 받은 증기의 두 배(3.4, 2.6, 2)보다 밝은 것은 불과 섬광이므로 약하게만 누른다.
 * 색은 셋을 같은 배로 줄인다. 따로 줄이면 불빛을 받은 증기를 걷은 자리에 붉은 빛만 얼룩으로 남는다.
 */
export const VEIL_GLSL = /* glsl */ `
float thinned(float a, float body){ return 1. / sqrt(1. + body * ${(1 / LIMIT ** 2 - 1).toFixed(2)} * a * a); }
float kept(float r, float g, float b, float a, float body){
  float mist = min(1., a * min(3.4 / max(r, 1e-4), min(2.6 / max(g, 1e-4), 2. / max(b, 1e-4))));
  float glow = (1. - mist) * (r * .2126 + g * .7152 + b * .0722);
  return mix(1. / (1. + body * ${GLARE.toFixed(2)} * glow), thinned(a, body), mist);
}
vec4 parted(vec4 c, float body){ return vec4(c.rgb * kept(c.r, c.g, c.b, c.a, body), c.a * thinned(c.a, body)); }
float hem(float near){ return smoothstep(.04, .5, near) * ${HEM.toFixed(2)}; }`;
