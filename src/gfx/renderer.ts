import { DirectionalLight, FogExp2, NoToneMapping, PCFSoftShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { armorMaterial, type ArmorUniforms } from './armor';
import { Ground } from './ground';
import { Outline } from './outline';
import { Pipeline } from './pipeline';
import { Sky } from './sky';
import { buildColossi } from './colossi';
import { buildPeaks } from './peaks';
import { buildStage } from './stage';
import { Town } from './town';
import { installFog, SUN_COLOR, SUN_DIR } from './world';
import type { Shell } from '../game/chase';
import type { Block } from '../game/terrain';

/** 그림자가 덮는 폭의 절반. 두 기체가 멀어지면 칸을 띄워 넓힌다. */
const SHADOW = { least: 42, step: 16, most: 90 };

/** 무대, 빛, 카메라, 후처리를 한데 묶는다. */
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
  readonly vents: readonly Vector3[];
  readonly sun = new DirectionalLight(SUN_COLOR, 11);
  private readonly sky: Sky;
  private readonly stage: ArmorUniforms;
  private span = 0;
  private width = 0;
  private height = 0;

  constructor(readonly canvas: HTMLCanvasElement) {
    installFog();
    this.renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.info.autoReset = false;
    this.pipeline = new Pipeline(this.renderer);
    this.outline = new Outline(this.renderer);
    this.sky = new Sky(this.renderer);
    this.scene.environment = this.sky.environment;
    this.scene.environmentIntensity = 1.25;
    this.scene.fog = new FogExp2(0x334455, 0.0016);
    this.scene.add(this.sky.mesh);
    this.ground = new Ground();
    this.ground.mesh.renderOrder = 50;
    this.scene.add(this.ground.mesh);
    const concrete = armorMaterial({ kind: 'site', wear: 0.4, clearcoat: 0, snow: 1 });
    this.stage = concrete.uniforms;
    this.town = new Town(concrete.material);
    const stage = buildStage(concrete.material);
    this.vents = (stage.userData['vents'] as [number, number, number][]).map((at) => new Vector3(...at));
    const peaks = buildPeaks();
    peaks.renderOrder = 60;
    this.scene.add(peaks, stage, buildColossi(concrete.material), this.town.group);

    const { sun } = this;
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 440;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.05;
    sun.shadow.radius = 2.2;
    this.scene.add(sun, sun.target);
    const fill = new DirectionalLight(0x9fc4ff, 0.8);
    fill.position.set(6, 7, -9);
    this.scene.add(fill);
    this.focus(0, 0);
  }

  /** 그림자가 또렷할 자리를 옮긴다. span은 담아야 할 폭의 절반. 칸을 띄워 바꿔서 그림자 가장자리가 끓지 않게 한다. */
  focus(x: number, z: number, span = SHADOW.least): void {
    if (span > this.span || span < this.span - SHADOW.step * 1.4) {
      this.span = Math.min(SHADOW.least + Math.ceil(Math.max(span - SHADOW.least, 0) / SHADOW.step) * SHADOW.step, SHADOW.most);
      const cam = this.sun.shadow.camera;
      cam.left = -this.span;
      cam.right = this.span;
      cam.top = this.span * 0.81;
      cam.bottom = -this.span * 0.81;
      cam.updateProjectionMatrix();
    }
    const snap = (this.span * 2) / 4096;
    const fx = Math.round(x / snap) * snap;
    const fz = Math.round(z / snap) * snap;
    this.sun.target.position.set(fx, 8, fz);
    this.sun.position.copy(SUN_DIR).multiplyScalar(250).add(this.sun.target.position);
  }

  /** 카메라와 at 사이를 막아선 시설을 k만큼 걷어 낸다. shells는 카메라가 들어가 버려 통째로 걷을 건물들이고, perch는 여명이 딛고 있어 바닥을 남길 건물이다. */
  unveil(at: Vector3, k: number, shells: readonly Shell[] = [], perch: Block | null = null): void {
    const { uSight, uShell, uPerch } = this.stage;
    uPerch.value.set((perch && this.town.homes.get(perch)) ?? 0, perch?.top ?? 0);
    uSight.value.set(at.x, at.y, at.z, k);
    uShell.value.forEach((spot, i) => {
      const shell = shells[i];
      spot.set((shell && this.town.homes.get(shell.block)) ?? 0, shell?.k ?? 0);
    });
  }

  resize(): void {
    let { clientWidth: w, clientHeight: h } = this.canvas;
    if (w === 0 || h === 0) {
      if (this.width > 0) return;
      // 접힌 창에서 처음 열렸다. 작게라도 잡아 두면 창이 펴질 때 제 크기로 바뀐다
      w = h = 16;
    }
    // 4K에서도 버티도록 그리는 픽셀 수를 묶는다
    const ratio = Math.min(window.devicePixelRatio, Math.sqrt(5_200_000 / (w * h)));
    if (w * ratio === this.width && h * ratio === this.height) return;
    this.width = w * ratio;
    this.height = h * ratio;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.pipeline.resize(this.width, this.height);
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
  }

  render(dt: number, time: number): void {
    this.resize();
    this.sky.update(time);
    this.stage.uTime.value = time;
    this.ground.update(dt, time);
    this.camera.updateMatrixWorld();
    this.renderer.info.reset();
    this.pipeline.shared.uMirrored.value = 1;
    this.ground.reflect(this.renderer, [this.scene, this.fxScene], this.camera);
    this.pipeline.shared.uMirrored.value = 0;
    this.pipeline.render(this.scene, this.fxScene, this.camera, time);
    this.outline.draw(dt, this.scene, this.camera);
  }
}
