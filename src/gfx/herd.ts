import { InstancedMesh, MeshDepthMaterial, RGBADepthPacking, type BufferGeometry, type Material } from 'three';

const twins = new WeakMap<Material, Material>();
const DEPTH = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });

/**
 * 같은 모양 여럿을 한 번에 그리는 묶음. 재질은 홑으로 그리는 것과 짝을 나눠 갖는다.
 * three는 한 재질을 홑과 묶음이 번갈아 쓰면 그릴 때마다 셰이더를 다시 고른다. 셰이더와 값은 둘이 함께 쓴다.
 */
export function herd(geometry: BufferGeometry, material: Material, count: number): InstancedMesh {
  let twin = twins.get(material);
  if (!twin) {
    twin = material.clone();
    twin.onBeforeCompile = material.onBeforeCompile;
    twin.customProgramCacheKey = material.customProgramCacheKey;
    twins.set(material, twin);
  }
  const mesh = new InstancedMesh(geometry, twin, count);
  mesh.customDepthMaterial = DEPTH;
  mesh.frustumCulled = false;
  return mesh;
}
