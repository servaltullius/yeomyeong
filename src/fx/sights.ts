import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, type Vector3 } from 'three';
import { fxMaterial, SOFT_GLSL, type DepthUniforms } from './shared';

/** 저격선 한 줄. full은 쏘기까지 찬 정도(0~1)다. */
export interface Sight {
  from: Vector3;
  to: Vector3;
  full: number;
}

/** 한꺼번에 그릴 수 있는 줄의 수. */
const COUNT = 8;

/** 어디를 노리는지 알려 주는 붉은 줄. 찰수록 굵어지고, 쏘기 직전에는 하얗게 떨린다. */
export class Sights {
  readonly mesh: Mesh<InstancedBufferGeometry>;
  private readonly a = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4).setUsage(DynamicDrawUsage);
  private readonly b = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4).setUsage(DynamicDrawUsage);

  constructor(shared: DepthUniforms) {
    const g = new InstancedBufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aA', this.a);
    g.setAttribute('aB', this.b);
    g.instanceCount = 0;
    this.mesh = new Mesh(g, fxMaterial(
      /* glsl */ `
attribute vec4 aA, aB; uniform vec2 uResolution;
varying float vX, vFar, vFull, vZ, vThin;
void main(){
  // 카메라 뒤로 넘어간 끝은 화면 앞까지 당긴다. 그대로 두면 줄이 뒤집힌다
  vec3 a = (viewMatrix * vec4(aA.xyz, 1.)).xyz, b = (viewMatrix * vec4(aB.xyz, 1.)).xyz;
  const float NEAR = -.5;
  if (a.z > NEAR && b.z > NEAR) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (a.z > NEAR) a = mix(b, a, (NEAR - b.z) / (a.z - b.z));
  if (b.z > NEAR) b = mix(a, b, (NEAR - a.z) / (b.z - a.z));
  vec4 pa = projectionMatrix * vec4(a, 1.), pb = projectionMatrix * vec4(b, 1.);
  float asp = uResolution.x / uResolution.y;
  vec2 d = (pb.xy / pb.w - pa.xy / pa.w) * vec2(asp, 1.); float len = length(d); d = len > 1e-5 ? d / len : vec2(0., 1.);
  vec4 c = mix(pa, pb, position.y);
  float px = 1.6 / uResolution.y, w = mix(.05, .16, aA.w) * projectionMatrix[1][1] / c.w * 2.;
  vThin = min(w / px, 1.); w = max(w, px);
  c.xy += vec2(-d.y, d.x) * position.x * w / vec2(asp, 1.) * c.w;
  vX = position.x; vFar = position.y * aB.w; vFull = aA.w; vZ = c.w; gl_Position = c;
}`,
      /* glsl */ `
uniform float uTime; varying float vX, vFar, vFull, vZ, vThin; ${SOFT_GLSL}
void main(){
  float x = abs(vX); float core = exp(-x * x * 9.) + exp(-x * 3.) * .35;
  float last = smoothstep(.8, .86, vFull);
  float dash = mix(.6 + .4 * step(.35, fract(vFar / 5. - uTime * 5.)), .65 + .35 * sin(uTime * 90.), last);
  vec3 c = mix(vec3(5., .28, .12), vec3(14., 4., 2.6), last) * (.3 + vFull * .9);
  gl_FragColor = vec4(c * core * dash * mix(.55, 1., vThin) * softFade(vZ, .4), 0.);
}`,
      { ...shared },
    ));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 7;
  }

  update(sights: readonly Sight[]): void {
    const n = Math.min(sights.length, COUNT);
    for (let i = 0; i < n; i++) {
      const { from, to, full } = sights[i]!;
      this.a.setXYZW(i, from.x, from.y, from.z, full);
      this.b.setXYZW(i, to.x, to.y, to.z, from.distanceTo(to));
    }
    this.mesh.geometry.instanceCount = n;
    this.a.needsUpdate = this.b.needsUpdate = n > 0;
  }
}
