import {
  DataArrayTexture, FloatType, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, NearestFilter, NoBlending, OrthographicCamera, PlaneGeometry, RepeatWrapping, ShaderMaterial, WebGLArrayRenderTarget, WebGLRenderTarget, type WebGLRenderer,
} from 'three';
import { NOISE_UNIFORMS } from './noise';
import { COMPOSE_GLSL, LAYER_GLSL, LAYERS, RELIEF, SIZE, TILE_GLSL } from './stone.glsl';

const VERT = 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }';

/** READ_GLSL을 넣은 재질의 uniforms에 함께 넣는다. Stone을 만들 때 채운다. */
export const STONE_UNIFORMS = { uStone: { value: null as DataArrayTexture | null } };

const paint = (fragmentShader: string, uniforms: ShaderMaterial['uniforms']): ShaderMaterial =>
  new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending });

/** 돌과 눈과 얼음의 결. 그래픽 카드로 한 번 굽고, 땅과 도시와 산이 같은 것을 나눠 쓴다. */
export class Stone {
  private readonly out = new WebGLArrayRenderTarget(SIZE, SIZE, LAYERS.length, { depthBuffer: false });
  private readonly raw: WebGLRenderTarget;
  private readonly quad = new Mesh(new PlaneGeometry(2, 2));
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly layer = { value: 0 };
  private readonly reliefs: readonly ShaderMaterial[];
  private readonly compose: ShaderMaterial;

  /** 굽는 셰이더를 걸기만 한다. 다 된 다음에 bake로 굽는다. */
  constructor(private readonly renderer: WebGLRenderer) {
    const texture = this.out.texture as DataArrayTexture;
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = 8;
    STONE_UNIFORMS.uStone.value = texture;
    // 기울기를 낼 높이는 8비트로 모자라다. 32비트로 그릴 수 없는 기기에서는 16비트로 둔다
    const type = renderer.extensions.has('EXT_color_buffer_float') ? FloatType : HalfFloatType;
    this.raw = new WebGLRenderTarget(SIZE, SIZE, { type, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false });
    this.quad.frustumCulled = false;
    this.reliefs = LAYERS.map((name) => paint(`${TILE_GLSL}\n${RELIEF[name]}\nvoid main(){ gl_FragColor = relief(gl_FragCoord.xy / ${SIZE.toFixed(1)}); }`, NOISE_UNIFORMS));
    this.compose = paint(
      `${LAYER_GLSL}\nuniform sampler2D uRaw; uniform int uLayer;\n${COMPOSE_GLSL}\nvoid main(){ gl_FragColor = compose(uRaw, ivec2(gl_FragCoord.xy), uLayer); }`,
      { uRaw: { value: this.raw.texture }, uLayer: this.layer },
    );
    renderer.setRenderTarget(this.raw);
    for (const material of [...this.reliefs, this.compose]) {
      this.quad.material = material;
      renderer.compile(this.quad, this.camera);
    }
    renderer.setRenderTarget(null);
  }

  /** 한 번만 부른다. */
  bake(): void {
    const { renderer, raw, out, quad, camera } = this;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    this.reliefs.forEach((relief, k) => {
      quad.material = relief;
      renderer.setRenderTarget(raw);
      renderer.render(quad, camera);
      relief.dispose();
      // three는 그릴 때마다 밉맵을 새로 만든다. 마지막 장에서 한 번만 만들게 한다
      out.texture.generateMipmaps = k === LAYERS.length - 1;
      this.layer.value = k;
      quad.material = this.compose;
      renderer.setRenderTarget(out, k);
      renderer.render(quad, camera);
    });
    renderer.setRenderTarget(null);
    renderer.autoClear = auto;
    this.compose.dispose();
    raw.dispose();
    quad.geometry.dispose();
  }
}
