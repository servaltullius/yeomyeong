import { Color, HalfFloatType, Layers, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, RGBAFormat, ShaderMaterial, Vector2, WebGLRenderTarget, type Camera, type Object3D, type Scene, type WebGLRenderer } from 'three';

/** 테를 두를 것만 따로 그리는 층. */
const LAYER = 5;
/** 선의 굵기(화면 높이 900일 때의 픽셀)와 빛깔. 빛깔은 화면에 나오는 값 그대로다. */
const WIDTH = 2.6;
const LIVE = new Color().setRGB(0.435, 0.949, 0.831);

/** 고른 부품의 둘레에 선을 두른다. 다른 것에 가려도 온 둘레가 보인다. */
export class Outline {
  private readonly mask = new WebGLRenderTarget(2, 2, { depthBuffer: false, samples: 4, type: HalfFloatType, format: RGBAFormat });
  private readonly white = new MeshBasicMaterial({ color: 0xffffff, fog: false, depthTest: false, depthWrite: false });
  private readonly edge: ShaderMaterial;
  private readonly quad: Mesh;
  private readonly ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly size = new Vector2();
  private readonly layers = new Layers();
  private list: readonly Object3D[] = [];
  private on = 0;

  constructor(private readonly renderer: WebGLRenderer) {
    this.layers.set(LAYER);
    this.edge = new ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */ `
varying vec2 vUv; uniform sampler2D tMask; uniform vec2 uStep; uniform vec3 uColor; uniform float uOn;
void main(){
  float in0 = texture2D(tMask, vUv).r, near = 0.;
  for (int i = 0; i < 16; i++) { float a = float(i) * .3926991; near = max(near, texture2D(tMask, vUv + vec2(cos(a), sin(a)) * uStep).r); }
  gl_FragColor = vec4(uColor, clamp(near - in0, 0., 1.) * uOn);
}`,
      uniforms: { tMask: { value: this.mask.texture }, uStep: { value: new Vector2() }, uColor: { value: LIVE }, uOn: { value: 0 } },
      transparent: true, depthTest: false, depthWrite: false,
    });
    this.quad = new Mesh(new PlaneGeometry(2, 2), this.edge);
    this.quad.frustumCulled = false;
  }

  /** 테를 두를 것을 바꾼다. 비우면 걷는다. */
  ring(list: readonly Object3D[]): void {
    if (list.length === this.list.length && list.every((o, i) => o === this.list[i])) return;
    const each = (o: Object3D, on: boolean): void => o.traverse((m) => m instanceof Mesh && (on ? m.layers.enable(LAYER) : m.layers.disable(LAYER)));
    for (const o of this.list) each(o, false);
    for (const o of list) each(o, true);
    this.list = list;
    this.on = 0;
  }

  /** 다 그린 화면 위에 선을 얹는다. */
  draw(dt: number, scene: Scene, camera: Camera): void {
    if (this.list.length === 0) return;
    const { renderer, mask, edge, layers } = this;
    this.on += (1 - this.on) * (1 - Math.exp(-dt * 14));
    renderer.getDrawingBufferSize(this.size);
    mask.setSize(this.size.x, this.size.y);
    const { mask: seen } = camera.layers;
    const { autoUpdate } = renderer.shadowMap;
    const clear = renderer.getClearAlpha();
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearAlpha(0);
    camera.layers.mask = layers.mask;
    scene.overrideMaterial = this.white;
    renderer.setRenderTarget(mask);
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    camera.layers.mask = seen;
    renderer.setClearAlpha(clear);
    renderer.shadowMap.autoUpdate = autoUpdate;
    const wide = (WIDTH * this.size.y) / 900;
    edge.uniforms['uStep']!.value.set(wide / this.size.x, wide / this.size.y);
    edge.uniforms['uOn']!.value = this.on;
    renderer.setRenderTarget(null);
    renderer.autoClear = false;
    renderer.render(this.quad, this.ortho);
    renderer.autoClear = true;
  }
}
