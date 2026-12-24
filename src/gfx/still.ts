import {
  DepthTexture, DirectionalLight, LessEqualCompare, LinearFilter, Mesh, NearestFilter, Object3D, OrthographicCamera, RedFormat, ShaderChunk, UnsignedIntType, WebGLRenderTarget, type WebGLRenderer,
} from 'three';
import { SUN_DIR } from './world';

/** 멈춘 그늘이 덮는 넓이의 절반. 세로는 해를 따라 누운 땅으로 치면 네 배 가까이 길다. */
const HALF = { x: 300, y: 160 };
const MAP = { x: 4096, y: 2048 } as const;
/** 싸우는 자리가 이만큼 옮겨 가면 다시 굽는다. */
const STRAY = 80;

/** 그늘을 받는 재질의 uniforms에 함께 넣는다. 해의 그늘과 멈춘 도시의 그늘이다. */
export const SHADE_UNIFORMS = { uSunDepth: { value: null as DepthTexture | null }, uStillDepth: { value: null as DepthTexture | null } };

const SHADE = /* glsl */ `
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform highp sampler2DShadow uSunDepth, uStillDepth;
// 기울기를 0으로 주어야 갈림길 안에서도 읽는다. textureLod는 이웃 점과의 기울기를 써서, 읽지 않아도 될 면까지 모두 읽게 된다
#define tap(at) textureGrad(map, at, vec2(0.), vec2(0.))
/** 그늘지지 않은 몫(0~1). 그래픽 카드가 네 칸을 한꺼번에 견줘 섞어 주므로, 네 번 읽어 열여섯 칸을 고르게 푼다. */
float shadeOf(highp sampler2DShadow map, vec2 size, float bias, vec4 coord){
  vec3 s = coord.xyz / coord.w; s.z += bias;
  if (s.x < .002 || s.x > .998 || s.y < .002 || s.y > .998 || s.z > 1.) return 1.;
  vec2 at = s.xy * size + .5, k = fract(at), base = floor(at) - .5, w0 = 2. - k, w1 = 1. + k;
  vec2 a = (base - 1. + 1. / w0) / size, b = (base + 1. + k / w1) / size;
  return (w0.x * w0.y * tap(vec3(a, s.z)) + w1.x * w0.y * tap(vec3(b.x, a.y, s.z))
    + w0.x * w1.y * tap(vec3(a.x, b.y, s.z)) + w1.x * w1.y * tap(vec3(b, s.z))) / 9.;
}
#undef tap
#endif
`;

/** three의 빛 셈을 바꾼다. 해(0번)는 두 그늘을 함께 받고, 등진 면에서는 그늘을 읽지 않는다. 빛이 없는 1번과 닿지 않는 점 빛은 건너뛴다. 재질을 만들기 전에 부른다. */
export function installShade(): void {
  const chunk = ShaderChunk as unknown as Record<string, string>;
  const swap = (name: string, from: string, to: string): void => {
    if (!chunk[name]!.includes(from)) throw new Error(`three의 ${name}이 바뀌었다`);
    chunk[name] = chunk[name]!.replace(from, () => to);
  };
  const call = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  swap('shadowmap_pars_fragment', 'float texture2DCompare(', `${SHADE}\n\tfloat texture2DCompare(`);
  // 처음 나오는 것이 점 빛이다
  swap('lights_fragment_begin', call, `if ( directLight.visible ) ${call}`);
  const text = chunk['lights_fragment_begin']!;
  const from = text.indexOf('getDirectionalLightInfo( directionalLight, directLight );');
  const to = text.indexOf(call, from);
  if (from < 0 || to < 0) throw new Error('three의 lights_fragment_begin이 바뀌었다');
  chunk['lights_fragment_begin'] = `${text.slice(0, from)}getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0 && UNROLLED_LOOP_INDEX == 0
		if ( receiveShadow && max( dot( geometryNormal, directLight.direction ), dot( geometryClearcoatNormal, directLight.direction ) ) > 0. ) {
			float lit = shadeOf( uSunDepth, directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, vDirectionalShadowCoord[ 0 ] );
			#if NUM_DIR_LIGHT_SHADOWS > 1
			if ( lit > 0. ) lit *= shadeOf( uStillDepth, directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, vDirectionalShadowCoord[ 1 ] );
			#endif
			directLight.color *= lit;
		}
		#endif
		#if !defined( USE_SHADOWMAP ) || NUM_DIR_LIGHT_SHADOWS < 2 || UNROLLED_LOOP_INDEX != 1
		${call}
		#endif${text.slice(to + call.length)}`;
}

/** 빛의 그림자 판을, 그래픽 카드가 견주며 읽을 수 있는 깊이로 만들어 단다. */
export function castDepth(renderer: WebGLRenderer, light: DirectionalLight, x: number, y: number): DepthTexture {
  light.shadow.map?.depthTexture?.dispose();
  light.shadow.map?.dispose();
  const depthTexture = new DepthTexture(x, y, UnsignedIntType);
  depthTexture.compareFunction = LessEqualCompare;
  depthTexture.minFilter = depthTexture.magFilter = LinearFilter;
  const { shadow } = light;
  shadow.mapSize.set(x, y);
  // 색은 아무도 읽지 않으니 가장 작은 것으로 둔다
  shadow.map = new WebGLRenderTarget(x, y, { format: RedFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthTexture });
  // 판을 직접 달면 three가 카메라의 틀을 대신 셈해 주지 않는다
  shadow.camera.updateProjectionMatrix();
  // 물에 비친 모습은 그림자보다 먼저 그린다. 첫 장면에서도 읽을 것이 있어야 한다
  renderer.initRenderTarget(shadow.map);
  return depthTexture;
}

/** 움직이지 않는 도시와 그 그늘. 해가 멈춰 있으니 그늘은 자리를 옮길 때만 한 번 굽는다. */
export class Still {
  readonly group = new Object3D();
  private readonly light = new DirectionalLight(0xffffff, 0);
  private readonly blind = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly none = new WebGLRenderTarget(1, 1);
  private stale = true;

  /** movers는 도시에 섞여 있지만 움직이는 것. 해의 그림자가 맡는다. */
  constructor(private readonly renderer: WebGLRenderer, private readonly movers: () => ReadonlySet<Object3D>) {
    const { shadow } = this.light;
    this.light.castShadow = true;
    shadow.autoUpdate = false;
    shadow.bias = -0.0005;
    shadow.normalBias = 0.16;
    const cam = shadow.camera;
    [cam.left, cam.right, cam.top, cam.bottom, cam.near, cam.far] = [-HALF.x, HALF.x, HALF.y, -HALF.y, 1, 1300];
    SHADE_UNIFORMS.uStillDepth.value = castDepth(renderer, this.light, MAP.x, MAP.y);
    this.blind.position.set(0, -1e5, 0);
    this.blind.updateMatrixWorld();
    this.group.add(this.light, this.light.target);
  }

  /** 선 것을 더한다. 이미 넣은 묶음을 다시 주면 그 안에 새로 선 것까지 그늘에 넣는다. */
  take(...parts: readonly Object3D[]): void {
    this.group.add(...parts);
    this.stale = true;
  }

  /** 그늘이 가장 잘 덮일 자리. 멀리 옮겨 갔을 때만 굽는다. */
  bake(x: number, z: number): void {
    const { renderer } = this;
    const { target } = this.light;
    if (!this.stale && Math.hypot(x - target.position.x, z - target.position.z) < STRAY) return;
    this.stale = false;
    target.position.set(x, 0, z);
    this.light.position.copy(SUN_DIR).multiplyScalar(650).add(target.position);
    const movers = this.movers();
    const meshes: Mesh[] = [];
    this.group.traverse((o) => {
      if (o instanceof Mesh && !movers.has(o)) meshes.push(o);
    });
    for (const m of meshes) {
      m.castShadow = m.receiveShadow = true;
      // 몸이 가린 자리의 벽은 셈하지 않게 몸보다 나중에 그린다
      m.renderOrder = 10;
    }
    // 열고 닫히는 것을 구우면 열린 뒤에도 닫힌 그늘이 남는다
    const doors = [...movers].filter((o) => o.castShadow);
    for (const o of doors) o.castShadow = false;
    this.light.shadow.needsUpdate = true;
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(this.none);
    // 아무것도 보이지 않는 카메라로 불러 그림자만 그리게 한다
    renderer.render(this.group, this.blind);
    renderer.setRenderTarget(before);
    for (const m of meshes) m.castShadow = false;
    for (const o of doors) o.castShadow = true;
  }
}
