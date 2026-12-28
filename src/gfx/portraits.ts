import { Group, HalfFloatType, Light, Matrix4, Mesh, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RGBAFormat, ShaderMaterial, UnsignedByteType, Vector3, WebGLRenderTarget, type Material, type Object3D, type Scene, type WebGLRenderer } from 'three';
import { coatOf, type Wardrobe } from '../mech/wardrobe';
import { SLOTS, type Slot } from '../parts/catalog';
import type { Look } from '../ui/portrait';
import { TONE_GLSL } from './pipeline';
import { SUN_DIR } from './world';

/** 사진에 찍힐 것만 그리는 층. */
const LAYER = 6;
/** 사진의 크기. 두 배로 그려서 줄인다. */
export const SHOT = { wide: 320, high: 240 };
const FOV = 16;
/** 사진을 찍는 하늘 위의 자리. 그림자가 닿지 않는다. */
const LOFT = 400;
/** 햇빛이 카메라의 왼쪽 어깨 너머에서 오게 비켜 서는 각도. */
const LIT = 0.75;
/** 한 프레임에 찍는 수. */
const EACH = 1;

/** 자리마다 찍는 쪽(앞이 0, 왼쪽이 양수), 위에서 내려다보는 정도, 카메라를 기울인 정도. */
const VIEWS: Readonly<Record<Slot, { turn: number; down: number; roll: number }>> = {
  blade: { turn: 1.1, down: 0.05, roll: -1.05 },
  arms: { turn: 0.95, down: 0.12, roll: 0 },
  shoulders: { turn: 0.6, down: 0.2, roll: 0 },
  legs: { turn: 0.7, down: 0.1, roll: 0 },
  back: { turn: 2.6, down: 0.12, roll: 0 },
  jets: { turn: 2.6, down: 0.1, roll: 0 },
  core: { turn: 0.4, down: 0.12, roll: 0 },
};
/** 두 짝 가운데 왼쪽만 찍는 자리. */
const HALF: ReadonlySet<Slot> = new Set(['arms', 'shoulders', 'legs']);

/** 도장이 같으면 등급이 달라도 생김새가 같다. */
const keyOf = (look: Look): string => `${look.slot}/${look.line}/${coatOf(look)}`;

/** 부품의 사진. 게임이 쓰는 재질과 빛으로 하나씩 찍어 두고 다시 쓴다. */
export class Portraits {
  private readonly made = new Map<string, ImageData>();
  private readonly asked = new Map<string, { look: Look; into: Set<HTMLCanvasElement> }>();
  /** 싸우는 동안의 창에 걸어 둔 것. 문서에 없어도 버리지 않는다. */
  private readonly kept = new Map<string, HTMLCanvasElement>();
  private readonly rest = new Map<Object3D, Matrix4>();
  private readonly stand = new Group();
  private readonly camera = new PerspectiveCamera(FOV, SHOT.wide / SHOT.high, 1, 4000);
  private readonly raw = new WebGLRenderTarget(SHOT.wide * 2, SHOT.high * 2, { samples: 4, type: HalfFloatType, format: RGBAFormat });
  private readonly print = new WebGLRenderTarget(SHOT.wide, SHOT.high, { depthBuffer: false, type: UnsignedByteType, format: RGBAFormat });
  private readonly tone: Mesh;
  private readonly ortho = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  /** 몸이 아직 움직이지 않았을 때 만든다. 그때의 뼈가 부품끼리의 자리를 정한다. */
  constructor(private readonly renderer: WebGLRenderer, private readonly scene: Scene, private readonly wardrobe: Wardrobe, private readonly material: Material) {
    for (const slot of SLOTS) for (const { bone } of wardrobe.assemble({ slot, line: 'dawn', grade: 'stock', level: 0 })) {
      bone.updateWorldMatrix(true, false);
      this.rest.set(bone, slot === 'blade' ? new Matrix4() : bone.matrixWorld.clone());
    }
    this.camera.layers.set(LAYER);
    this.tone = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */ `
varying vec2 vUv; uniform sampler2D tRaw;
${TONE_GLSL}
void main(){
  vec4 s = texture2D(tRaw, vUv);
  vec3 c = tone(s.rgb / max(s.a, 1e-3) * 1.5);
  gl_FragColor = vec4(mix(12.92 * c, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)), s.a);
}`,
      uniforms: { tRaw: { value: this.raw.texture } }, depthTest: false, depthWrite: false,
    }));
    this.tone.frustumCulled = false;
  }

  /** 이 부품의 사진을 into에 건다. 아직 찍지 않았으면 다음 프레임부터 차례로 찍는다. */
  readonly hang = (look: Look, into: HTMLCanvasElement): void => {
    into.width = SHOT.wide;
    into.height = SHOT.high;
    const key = keyOf(look);
    const made = this.made.get(key);
    if (made) return into.getContext('2d')!.putImageData(made, 0, 0);
    const ask = this.asked.get(key) ?? { look, into: new Set() };
    ask.into.add(into);
    this.asked.set(key, ask);
  };

  /** 싸우는 동안의 창에 걸 사진. 처음 부르면 그 자리에서 찍는다. */
  readonly keep = (look: Look): HTMLCanvasElement => {
    const key = keyOf(look);
    let canvas = this.kept.get(key);
    if (!canvas) {
      canvas = document.createElement('canvas');
      if (!this.made.has(key)) this.made.set(key, this.shoot(look));
      this.hang(look, canvas);
      this.kept.set(key, canvas);
    }
    return canvas;
  };

  /** 밀린 사진을 찍는다. 화면을 그리기 전에 부른다. */
  step(): void {
    for (const [key, { look, into }] of [...this.asked].slice(0, EACH)) {
      this.asked.delete(key);
      const wanted = [...into].filter((c) => c.isConnected);
      if (wanted.length === 0) continue;
      const shot = this.shoot(look);
      this.made.set(key, shot);
      for (const c of wanted) c.getContext('2d')!.putImageData(shot, 0, 0);
    }
  }

  private shoot(look: Look): ImageData {
    const { renderer, scene, stand, camera } = this;
    const { turn, down, roll } = VIEWS[look.slot];
    const list = this.wardrobe.assemble(look).filter((_, i) => !HALF.has(look.slot) || i !== 1);
    stand.clear();
    for (const { bone, shapes } of list) for (const { geometry, at } of shapes) {
      const m = new Mesh(geometry, this.material);
      m.matrixAutoUpdate = false;
      m.matrix.copy(this.rest.get(bone)!).multiply(new Matrix4().makeTranslation(at));
      m.layers.set(LAYER);
      m.receiveShadow = true;
      stand.add(m);
    }
    // 부품과 카메라를 함께 돌려, 어느 쪽을 찍든 햇빛은 늘 같은 쪽에서 온다
    const sun = Math.atan2(SUN_DIR.x, SUN_DIR.z);
    stand.rotation.y = sun - LIT - turn;
    stand.position.set(0, LOFT, 0);
    stand.updateMatrixWorld(true);
    const from = new Vector3(Math.sin(sun - LIT) * Math.cos(down), Math.sin(down), Math.cos(sun - LIT) * Math.cos(down));
    this.frame(from, roll);

    const lights: Light[] = [];
    scene.traverse((o) => o instanceof Light && lights.push(o));
    for (const l of lights) l.layers.enable(LAYER);
    scene.add(stand);
    const { autoUpdate } = renderer.shadowMap;
    const clear = renderer.getClearAlpha();
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearAlpha(0);
    renderer.setRenderTarget(this.raw);
    renderer.render(scene, camera);
    renderer.setRenderTarget(this.print);
    renderer.render(this.tone, this.ortho);
    const out = new Uint8Array(SHOT.wide * SHOT.high * 4);
    renderer.readRenderTargetPixels(this.print, 0, 0, SHOT.wide, SHOT.high, out);
    renderer.setRenderTarget(null);
    renderer.setClearAlpha(clear);
    renderer.shadowMap.autoUpdate = autoUpdate;
    scene.remove(stand);
    stand.clear();

    // 그래픽 카드는 아래에서 위로 읽는다
    const shot = new ImageData(SHOT.wide, SHOT.high);
    const row = SHOT.wide * 4;
    for (let y = 0; y < SHOT.high; y++) shot.data.set(out.subarray(y * row, (y + 1) * row), (SHOT.high - 1 - y) * row);
    return shot;
  }

  /** 세워 둔 것이 사진에 꽉 차게 카메라를 놓는다. */
  private frame(from: Vector3, roll: number): void {
    const { stand, camera } = this;
    const dots: Vector3[] = [];
    for (const m of stand.children as Mesh[]) {
      const { index } = m.geometry;
      const at = m.geometry.getAttribute('position');
      // 같은 점을 함께 쓰는 모형에서도 면이 많은 쪽을 그만큼 많이 뽑는다
      const count = index?.count ?? at.count;
      const skip = Math.max(1, Math.floor(count / 1500));
      for (let i = 0; i < count; i += skip) dots.push(new Vector3().fromBufferAttribute(at, index ? index.getX(i) : i).applyMatrix4(m.matrixWorld));
    }
    const look = dots.reduce((sum, d) => sum.add(d), new Vector3()).divideScalar(Math.max(dots.length, 1));
    let away = 60;
    camera.up.set(0, 1, 0).applyAxisAngle(from, roll);
    for (let pass = 0; pass < 4; pass++) {
      camera.position.copy(look).addScaledVector(from, away);
      camera.lookAt(look);
      camera.updateMatrixWorld(true);
      const [min, max] = [new Vector3(Infinity, Infinity), new Vector3(-Infinity, -Infinity)];
      for (const d of dots) {
        const p = d.clone().project(camera);
        min.min(p);
        max.max(p);
      }
      const high = away * Math.tan((FOV * Math.PI) / 360);
      const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      look.addScaledVector(right, ((min.x + max.x) / 2) * high * camera.aspect).addScaledVector(up, ((min.y + max.y) / 2) * high);
      away *= Math.max(max.x - min.x, max.y - min.y) / 1.84;
    }
    camera.position.copy(look).addScaledVector(from, away);
    camera.updateMatrixWorld(true);
  }
}
