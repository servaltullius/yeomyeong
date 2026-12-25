// 연기와 눈보라가 몇 겹으로 쌓여도 두 거신의 몸이 읽히는지 본다.
import { BoxGeometry, Color, Mesh, MeshStandardMaterial, Object3D, PerspectiveCamera, Scene, ShaderLib, Texture, UniformsUtils, Vector3, type PlaneGeometry, type ShaderMaterial, type WebGLRenderer, type WebGLRenderTarget } from 'three';
import { describe, expect, it } from 'vitest';
import { Air } from '../src/fx/air';
import { Clouds } from '../src/fx/clouds';
import { Flames } from '../src/fx/flames';
import { Tracers } from '../src/fx/tracers';
import type { Paint } from '../src/geo/solid';
import { Debris } from '../src/fx/debris';
import { armorMaterial } from '../src/gfx/armor';
import { Pipeline } from '../src/gfx/pipeline';
import { VEIL, VEIL_GLSL } from '../src/gfx/veil';
import { rng } from '../src/core/math';

/** 셰이더의 글을 그대로 셈한다. a는 모인 막이 가린 몫, body는 그 자리를 몸이 덮은 몫이고, 걷고 남길 비율을 준다. */
const thinned = new Function('a', 'body', `const { sqrt } = Math; ${/float thinned\(float a, float body\)\{([^}]*)\}/.exec(VEIL_GLSL)![1]!}`) as (a: number, body: number) => number;
/** 모인 막의 색에 곱해지는 몫. */
const kept = new Function('thinned', 'mix', 'max', 'min', `return (r, g, b, a, body) => {${/float kept\([^)]*\)\{([\s\S]*?)\n\}/.exec(VEIL_GLSL)![1]!.replaceAll('float ', 'const ')}\n}`)(
  thinned, (a: number, b: number, t: number) => a + (b - a) * t, Math.max, Math.min,
) as (r: number, g: number, b: number, a: number, body: number) => number;
/** 가린 몫이 저마다 다른 덩이를 겹친 것이 뒤를 가리는 몫. */
const stacked = (list: readonly number[]): number => 1 - list.reduce((left, a) => left * (1 - a), 1);

const shared = { uDepth: { value: new Texture() }, uResolution: { value: null }, uNear: { value: 0.1 }, uFar: { value: 1000 }, uTime: { value: 0 }, uMirrored: { value: 0 } };
const PAINT: Paint = { color: 0xa47d3f, metal: 0.9, rough: 0.4 };

describe('몸 앞의 막', () => {
  it('덩이가 몇 겹으로 겹쳐도 몸의 칠 할은 남아 보인다', () => {
    const random = rng(5);
    for (let k = 0; k < 400; k++) {
      const cover = stacked(Array.from({ length: 1 + Math.floor(random() * 60) }, () => random()));
      expect(cover * thinned(cover, 1), `가린 몫 ${cover}`).toBeLessThan(0.3);
    }
  });

  it('몸이 없는 자리는 모인 그대로 두고, 몸 앞에서도 짙은 막이 옅은 막보다 많이 가린다', () => {
    for (let a = 0; a <= 1; a += 0.05) expect(thinned(a, 0)).toBe(1);
    for (const body of [0.25, 0.5, 1]) for (let a = 0.05; a <= 1; a += 0.05) expect(a * thinned(a, body)).toBeGreaterThan((a - 0.05) * thinned(a - 0.05, body));
  });

  it('몸을 스치는 옅은 증기는 거의 그대로 남는다', () => {
    for (let k = 0; k <= 10; k++) expect(thinned(k / 100, 1)).toBeGreaterThan(0.88);
  });

  it('불빛을 받은 증기는 증기로 걷고, 섬광은 몸 앞에서도 남긴다', () => {
    for (const a of [0.3, 0.6, 1]) {
      // 볕만 받은 흰 증기와, 붉은 불빛을 함께 받은 증기
      expect(kept(1.6 * a, 1.2 * a, 0.9 * a, a, 1)).toBeCloseTo(thinned(a, 1), 5);
      expect(kept(3 * a, 1.4 * a, 0.9 * a, a, 1)).toBeCloseTo(thinned(a, 1), 5);
    }
    expect(kept(5, 3.4, 2, 0, 1)).toBeGreaterThan(0.6);
    // 몸이 없는 자리의 색은 건드리지 않는다
    for (const a of [0, 0.4, 1]) expect(kept(6, 2, 0.4, a, 0)).toBe(1);
  });

  it('떨어져 나간 조각은 상대의 몸으로 세지 않아, 터지는 불길과 연기가 걷히지 않는다', () => {
    const armor = armorMaterial({ kind: 'other' });
    /** 이 겉이 그림의 알파에 적는 번호. */
    const mark = (material: MeshStandardMaterial): number => {
      const shader = { uniforms: UniformsUtils.clone(ShaderLib.standard.uniforms), vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
      material.onBeforeCompile(shader as never, null as never);
      const rule = /gl_FragColor\.a = (uLoose[^;]*);/.exec(shader.fragmentShader)![1]!;
      return (new Function('uLoose', 'uOwn', `return ${rule}`) as (loose: number, own: number) => number)(shader.uniforms['uLoose']!.value as number, shader.uniforms['uOwn']!.value as number);
    };
    expect(mark(armor.material)).toBe(17);
    expect(mark(armor.scrap)).toBe(1);
    // 셰이더를 새로 만들지 않는다. 터지는 순간에 화면이 멎지 않게 한다
    expect(armor.scrap.customProgramCacheKey()).toBe(armor.material.customProgramCacheKey());
    // 몸에서 뜯긴 부위도 떨어지는 순간부터 조각이다
    const debris = new Debris(new Object3D(), armor.scrap, [PAINT, PAINT]);
    debris.detach(new Mesh(new BoxGeometry(), armor.material), new Vector3(), new Vector3());
    expect((debris.wrecks[0]!.object.children[0] as Mesh).material).toBe(armor.scrap);
  });

  it('뒤를 흐리는 것은 모두 따로 모으는 층에 있다', () => {
    const bone = new Object3D();
    const flames = new Flames<'main'>(shared, new Color(1, 1, 1));
    flames.add('main', bone, [0, 0, 0], [0, 0, 0], 0.4, 4);
    const tracers = new Tracers(shared, new MeshStandardMaterial(), PAINT, PAINT, PAINT);
    const banks = new Air(shared).group.children.filter((m) => m.renderOrder < 5);
    expect(banks).toHaveLength(2);
    for (const mesh of [new Clouds(shared).mesh, ...flames.meshes, tracers.meshes[0]!, ...banks]) expect(mesh.layers.mask).toBe(1 << VEIL);
    // 앞길을 알리는 빛줄기는 막과 함께 걷히지 않는다
    for (const mesh of tracers.meshes.slice(1)) expect(mesh.layers.mask).toBe(1);
  });

  it('막은 본 그림에 곧바로 쌓이지 않는다. 빈 장에 모은 뒤 한 번에 얹고, 불꽃과 궤적은 그 위에 그린다', () => {
    const [world, fx, camera] = [new Scene(), new Scene(), new PerspectiveCamera()];
    const log: { what: string; target: WebGLRenderTarget | null; layers: number; cleared: boolean }[] = [];
    let target: WebGLRenderTarget | null = null;
    let cleared = false;
    let alpha = 1;
    const renderer = {
      autoClear: true,
      getClearAlpha: () => alpha,
      setClearAlpha: (a: number) => { alpha = a; },
      setRenderTarget: (t: WebGLRenderTarget | null) => { target = t; cleared = false; },
      clear: () => { cleared = alpha === 0; },
      render: (scene: Object3D, eye: Object3D) => log.push({ what: scene === world ? 'world' : scene === fx ? 'fx' : (scene as Mesh<PlaneGeometry, ShaderMaterial>).material.fragmentShader.includes('parted(') ? 'part' : 'pass', target, layers: eye.layers.mask, cleared }),
    } as unknown as WebGLRenderer;
    const pipeline = new Pipeline(renderer);
    pipeline.resize(320, 180, 1, 0);
    pipeline.render(world, fx, camera, 0);

    const at = log.findIndex((e) => e.what === 'fx');
    const [gather, part, over] = log.slice(at, at + 3);
    expect(log.filter((e) => e.what === 'fx')).toHaveLength(2);
    expect(gather).toMatchObject({ what: 'fx', layers: 1 << VEIL, cleared: true });
    expect(part!.what).toBe('part');
    expect(over).toMatchObject({ what: 'fx', layers: 1 });
    expect(part!.target).toBe(over!.target);
    expect(gather!.target).not.toBe(over!.target);
    // 다음 장면을 그릴 때 물려줄 값은 되돌려 놓는다
    expect(camera.layers.mask).toBe(1);
    expect(alpha).toBe(1);
  });
});
