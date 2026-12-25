import { BufferGeometry, DirectionalLight, FogExp2, InstancedBufferGeometry, InstancedMesh, Mesh, NoToneMapping, Object3D, PCFSoftShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { armorMaterial, type ArmorUniforms } from './armor';
import { Ground } from './ground';
import { Outline } from './outline';
import { Pipeline } from './pipeline';
import { Governor, GpuClock, LEVELS, recall, remember } from './quality';
import { Quilt, sparse } from './quilt';
import { Sky } from './sky';
import { buildColossi } from './colossi';
import { buildPeaks } from './peaks';
import { Metal } from './metal';
import { Stone } from './stone';
import { buildStage } from './stage';
import { castDepth, installShade, SHADE_UNIFORMS, Still } from './still';
import { Town } from './town';
import { installFog, SUN_COLOR, SUN_DIR } from './world';
import type { Shell } from '../game/chase';
import { HOMES } from '../game/field';
import type { Block } from '../game/terrain';

/** 그림자가 덮는 폭의 절반. 두 기체가 멀어지면 칸을 띄워 넓힌다. */
const SHADOW = { least: 42, step: 16, most: 90 };
/** 그림자 판의 높이를 폭으로 나눈 값과, 해에서 본 오른쪽과 위. */
const TALL = 0.81;
/** 비친 모습에서 뺄 도시 조각의 크기. 반지름을 거리로 나눈 값이다. */
const SPECK = 0.12;
const RIGHT = new Vector3().crossVectors(new Vector3(0, 1, 0), SUN_DIR).normalize();
const RISE = new Vector3().crossVectors(SUN_DIR, RIGHT);

/** 그릴 것이 하나도 없는 묶음인지. 꿰맨 것은 그릴 때마다 스스로 고르므로 묻지 않는다. */
const bare = (o: Object3D): boolean =>
  o instanceof Mesh && !(o instanceof Quilt) && ((o instanceof InstancedMesh && o.count === 0) || (o.geometry instanceof InstancedBufferGeometry && o.geometry.instanceCount === 0) || (o.geometry as BufferGeometry).drawRange.count === 0);

/** 다 된 셰이더가 있는지 다시 물어보는 틈(밀리초). */
const POLL = 16;

/** 무대, 빛, 카메라, 후처리를 한데 묶는다. 만든 다음 raise와 light를 끝내야 그릴 수 있다. */
export class View {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  /** 불꽃과 궤적. 그늘 처리를 받지 않게 따로 그린다. */
  readonly fxScene = new Scene();
  readonly camera = new PerspectiveCamera(42, 1, 0.3, 3600);
  readonly pipeline: Pipeline;
  /** 고른 부품에 두르는 선. */
  readonly outline: Outline;
  readonly ground: Ground;
  readonly town: Town;
  /** 도시의 벽에서 증기가 새는 자리. */
  vents: readonly Vector3[] = [];
  readonly sun = new DirectionalLight(SUN_COLOR, 14.8);
  private readonly sky: Sky;
  private readonly still: Still;
  private readonly stage: ArmorUniforms;
  private readonly stone: Stone;
  private readonly metal: Metal;
  private readonly concrete = armorMaterial({ kind: 'site', wear: 0.4, snow: 1 });
  private readonly governor = new Governor(recall());
  private readonly clock: GpuClock;
  /** 다음 장면을 잴 것인지. */
  private timed = false;
  private span = 0;
  private width = 0;
  private height = 0;
  /** 지금 구도와 크기로 그린 그림이 화면에 있는지. */
  private drawn = false;
  /** 앞 장면에서 그림을 그렸는지. */
  private busy = false;
  /** 준비를 마치고 장면이 돌기 시작했는지. 그 전에는 빈 묶음도 그려, 셰이더와 자료를 미리 올린다. */
  private primed = false;
  /** 다 지었지만 아직 그래픽 카드에 없는 도시의 모형. 출격하는 순간 한꺼번에 올라가면 화면이 멈칫한다. */
  private cold: BufferGeometry[] = [];
  /** 그 모형을 한 장면에 하나씩 보이지 않게 그려 올린다. */
  private readonly feeder = new Mesh(new BufferGeometry(), this.concrete.material);

  constructor(readonly canvas: HTMLCanvasElement) {
    installFog();
    installShade();
    this.renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.info.autoReset = false;
    this.pipeline = new Pipeline(this.renderer);
    this.clock = new GpuClock(this.renderer);
    this.outline = new Outline(this.renderer);
    this.sky = new Sky(this.renderer);
    this.scene.environmentIntensity = 1.25;
    this.scene.fog = new FogExp2(0x334455, 0.0016);
    this.scene.add(this.sky.mesh);
    this.scene.matrixWorldAutoUpdate = this.fxScene.matrixWorldAutoUpdate = false;
    this.stone = new Stone(this.renderer);
    this.metal = new Metal(this.renderer);
    this.ground = new Ground();
    this.ground.mesh.renderOrder = 50;
    this.scene.add(this.ground.mesh);
    this.stage = this.concrete.uniforms;
    this.town = new Town(this.concrete.material, 'later');

    const { sun } = this;
    sun.castShadow = true;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 440;
    sun.shadow.bias = -0.0004;
    // 해가 멈춘 그늘의 빛보다 먼저 들어가야 셰이더에서 0번이 된다
    this.still = new Still(this.renderer, () => this.town.movers);
    this.still.take(this.town.group);
    this.scene.add(sun, sun.target, buildPeaks(), this.still.group);
    const fill = new DirectionalLight(0x9fc4ff, 0.8);
    fill.position.set(6, 7, -9);
    this.scene.add(fill);
    this.feeder.scale.setScalar(0);
    this.feeder.frustumCulled = this.feeder.visible = false;
    this.scene.add(this.feeder);
    this.dress();
    this.focus(0, 0);
  }

  /** 앞 장면과의 사이(밀리초)를 알려 준다. 늦으면 화질을 한 단 낮춘다. 장면마다 부른다. */
  pace(gap: number): void {
    this.primed = true;
    // 도시를 짓고 올리는 동안 늦는 것은 그림 탓이 아니고, 멈춘 화면은 빨라서 빠른 것이 아니다
    if (!this.town.done || this.feeder.visible || !this.busy) return;
    this.busy = false;
    if (this.governor.push(this.clock.read(), gap)) this.regrade();
    this.timed = true;
  }

  /** 장면이 통째로 바뀐다. 남는 힘이 있었으면 화질을 한 단 올린다. */
  cut(): void {
    if (this.governor.cut()) this.regrade();
  }

  private regrade(): void {
    remember(this.governor.level);
    this.dress();
  }

  /** 고른 화질에 맞춰 그림판과 셈의 수를 바꾼다. */
  private dress(): void {
    const { shadow, mirror, ao } = LEVELS[this.governor.level]!;
    const { sun } = this;
    if (sun.shadow.map?.width !== shadow) {
      SHADE_UNIFORMS.uSunDepth.value = castDepth(this.renderer, sun, shadow, shadow);
      // 칸이 넓어진 만큼 그림자를 면에서 더 띄워야 제 그림자가 얼룩지지 않는다
      sun.shadow.normalBias = 0.05 * (4096 / shadow);
    }
    this.ground.mirrored = mirror;
    this.pipeline.taps = ao;
    this.width = 0;
  }

  /** 첫 화면에 보이는 시설을 하나씩 세운다. 하나를 세울 때마다 부른 쪽이 화면에 틈을 줄 수 있다. 도시는 첫 화면에 보이지 않으므로 나중에 짓는다. */
  *raise(): Generator<void, void> {
    const { material } = this.concrete;
    this.still.take(buildColossi(material));
    yield;
    const stage = buildStage(material);
    this.vents = (stage.userData['vents'] as [number, number, number][]).map((at) => new Vector3(...at));
    this.still.take(stage);
    yield;
  }

  /** 도시의 남은 건물을 이만큼의 시간(밀리초) 안에서만 짓는다. 값을 주지 않으면 끝까지 짓는다. */
  found(ms = Infinity): void {
    if (this.town.step(ms)) {
      const all = new Set<BufferGeometry>();
      this.town.group.traverse((o) => {
        if (o instanceof Mesh) all.add(o.geometry);
      });
      this.cold = [...all];
      this.feeder.visible = true;
    }
    // 기다릴 틈이 없으면 남은 것은 그늘을 구우며 한꺼번에 올린다
    if (ms === Infinity) this.settle();
  }

  /** 도시가 다 올라갔다. 그늘에 넣는다. */
  private settle(): void {
    if (!this.feeder.visible) return;
    this.feeder.visible = false;
    this.cold = [];
    this.still.take(this.town.group);
  }

  private feed(): void {
    const next = this.cold.pop();
    if (next) this.feeder.geometry = next;
    else this.settle();
  }

  /**
   * 쓸 셰이더를 한꺼번에 걸고 다 되기를 기다린다. 그래픽 장치가 여러 갈래로 만드는 동안 화면은 멈추지 않는다.
   * 그리면서 만들면 하나씩 만들어지고, 그때마다 화면이 멈춘다. told에는 다 된 비율을 알린다.
   */
  async light(told: (done: number) => void): Promise<void> {
    await this.linked(() => {});
    this.scene.environment = this.sky.bake();
    this.stone.bake();
    this.metal.bake();
    // 돌과 눈에는 하늘빛을 덜 얹어 그늘이 그늘로 남게 한다. 거신의 황동은 비치는 하늘이 곧 몸이라 그대로 둔다
    for (const m of [this.concrete.material, this.ground.mesh.material]) {
      m.envMap = this.scene.environment;
      m.envMapIntensity = 0.9;
    }
    this.resize();
    // 시설은 아직 다 서지 않았으니 재질만 먼저 건다
    const stand = new Object3D().add(new Mesh(new BufferGeometry(), this.concrete.material));
    this.scene.add(stand);
    this.pipeline.link(this.scene, this.fxScene, this.camera);
    this.scene.remove(stand);
    await this.linked(told);
  }

  private async linked(told: (done: number) => void): Promise<void> {
    // three 0.170의 형 선언에는 isReady가 빠져 있다
    const all = this.renderer.info.programs as unknown as readonly { isReady(): boolean }[];
    for (;;) {
      const left = all.filter((p) => !p.isReady()).length;
      told(1 - left / all.length);
      if (left === 0) return;
      await new Promise((go) => setTimeout(go, POLL));
    }
  }

  /** 그림자가 또렷할 자리를 옮긴다. span은 담아야 할 폭의 절반. 칸을 띄워 바꿔서 그림자 가장자리가 끓지 않게 한다. */
  focus(x: number, z: number, span = SHADOW.least): void {
    if (span > this.span || span < this.span - SHADOW.step * 1.4) {
      this.span = Math.min(SHADOW.least + Math.ceil(Math.max(span - SHADOW.least, 0) / SHADOW.step) * SHADOW.step, SHADOW.most);
      const cam = this.sun.shadow.camera;
      cam.left = -this.span;
      cam.right = this.span;
      cam.top = this.span * TALL;
      cam.bottom = -this.span * TALL;
      cam.updateProjectionMatrix();
    }
    // 해에서 본 두 축의 칸에 맞춰 옮긴다. 바닥의 축에 맞추면 칸이 조금씩 밀려 가장자리가 끓는다
    const step = (this.span * 2) / this.sun.shadow.mapSize.x;
    const at = new Vector3(x, 8, z);
    const snap = (axis: Vector3, size: number): number => Math.round(at.dot(axis) / size) * size;
    this.sun.target.position.copy(SUN_DIR).multiplyScalar(at.dot(SUN_DIR)).addScaledVector(RIGHT, snap(RIGHT, step)).addScaledVector(RISE, snap(RISE, step * TALL));
    this.sun.position.copy(SUN_DIR).multiplyScalar(250).add(this.sun.target.position);
    this.still.bake(x, z);
  }

  /** 카메라와 at 사이를 막아선 시설을 k만큼 걷어 낸다. shells는 카메라가 들어가 버려 통째로 걷을 건물들이고, perch는 여명이 딛고 있어 바닥을 남길 건물이다. */
  unveil(at: Vector3, k: number, shells: readonly Shell[] = [], perch: Block | null = null): void {
    const { uSight, uShell, uPerch } = this.stage;
    uPerch.value.set((perch && HOMES.get(perch)) ?? 0, perch?.top ?? 0);
    uSight.value.set(at.x, at.y, at.z, k);
    uShell.value.forEach((spot, i) => {
      const shell = shells[i];
      spot.set((shell && HOMES.get(shell.block)) ?? 0, shell?.k ?? 0);
    });
  }

  /** 창에 맞춘 크기와 화소의 배율. 지금 그대로면 null이다. */
  private fit(): readonly [w: number, h: number, ratio: number] | null {
    let { clientWidth: w, clientHeight: h } = this.canvas;
    if (w === 0 || h === 0) {
      if (this.width > 0) return null;
      // 접힌 창에서 처음 열렸다. 작게라도 잡아 두면 창이 펴질 때 제 크기로 바뀐다
      w = h = 16;
    }
    // 4K에서도 버티도록 그리는 픽셀 수를 묶는다
    const ratio = Math.min(window.devicePixelRatio, Math.sqrt(5_200_000 / (w * h)));
    return w * ratio === this.width && h * ratio === this.height ? null : [w, h, ratio];
  }

  /** 멈춘 화면을 다시 그려야 하는지. */
  get stale(): boolean {
    return !this.drawn || this.fit() !== null;
  }

  resize(): void {
    const size = this.fit();
    if (!size) return;
    const [w, h, ratio] = size;
    this.width = w * ratio;
    this.height = h * ratio;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    const { scale, samples } = LEVELS[this.governor.level]!;
    this.pipeline.resize(this.width, this.height, scale, samples);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** 왼쪽을 판이 가릴 때 장면의 가운데를 오른쪽으로 옮긴다. share는 가려진 폭의 비율. */
  aside(share: number): void {
    const { camera } = this;
    const { aspect } = camera;
    if (share > 0) camera.setViewOffset(1, 1, -share / 2, 0, 1, 1);
    else camera.clearViewOffset();
    // setViewOffset은 화면 비율까지 바꿔 버린다
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    this.drawn = false;
  }

  render(dt: number, time: number): void {
    this.resize();
    if (this.feeder.visible) this.feed();
    this.stage.uTime.value = time;
    this.ground.update(dt, time);
    this.camera.updateMatrixWorld();
    this.renderer.info.reset();
    // 물에 비친 모습과 본 화면에서 두 번 그리지만 자리는 한 번만 셈한다
    const scenes = [this.scene, this.fxScene];
    for (const scene of scenes) scene.updateMatrixWorld();
    // 빈 묶음은 그리라고 시키지 않는다
    const idle = this.primed ? scenes.flatMap((s) => s.children).filter((o) => o.visible && bare(o)) : [];
    for (const o of idle) o.visible = false;
    if (this.timed) this.clock.begin();
    this.sky.update(time);
    this.pipeline.shared.uMirrored.value = 1;
    sparse(SPECK, () => this.ground.reflect(this.renderer, scenes, this.camera));
    this.pipeline.shared.uMirrored.value = 0;
    this.pipeline.render(this.scene, this.fxScene, this.camera, time);
    this.outline.draw(dt, this.scene, this.camera);
    if (this.timed) this.clock.end();
    for (const o of idle) o.visible = true;
    this.timed = false;
    this.drawn = this.busy = true;
  }
}
