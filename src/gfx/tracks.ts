import { DataTexture, LinearFilter, RedFormat, RepeatWrapping, UnsignedByteType } from 'three';

/** 발자국 판의 한 변(칸)과 그것이 덮는 폭(미터). 판은 되풀이되고, 오래된 발자국부터 지워 다른 자리에 겹쳐 보이지 않게 한다. */
const SIZE = 1024;
export const TRACK_SPAN = 200;
const CELL = TRACK_SPAN / SIZE;
const FLAT = 128;
const MOST = 72;
/** 보는 자리가 이만큼(미터) 옮겨 갈 때마다 먼 발자국을 찾는다. */
const STRIDE = 5;

type Spot = { readonly x: number; readonly z: number };

interface Print { x: number; z: number; yaw: number; wide: number; long: number }

const far = (p: Spot, eye: Spot): boolean => Math.max(Math.abs(p.x - eye.x), Math.abs(p.z - eye.z)) > TRACK_SPAN / 2;

/** 거신이 눈밭에 남긴 발자국. 128이 평평한 눈이고, 낮으면 눌렸고 높으면 둘레로 밀려 솟았다. */
export class Tracks {
  readonly texture: DataTexture;
  private readonly data = new Uint8Array(SIZE * SIZE).fill(FLAT);
  private prints: Print[] = [];
  private readonly seen = { x: Infinity, z: Infinity };

  constructor() {
    this.texture = new DataTexture(this.data, SIZE, SIZE, RedFormat, UnsignedByteType);
    this.texture.wrapS = this.texture.wrapT = RepeatWrapping;
    this.texture.minFilter = this.texture.magFilter = LinearFilter;
    this.texture.needsUpdate = true;
  }

  /** wide와 long은 발바닥의 너비와 길이의 절반, eye는 보고 있는 자리. 판이 되풀이되므로, eye에서 판의 절반보다 먼 발자국은 다른 자리에 비치기 전에 지운다. */
  press(x: number, z: number, yaw: number, wide: number, long: number, eye: Spot): void {
    this.forget(eye);
    const print = { x, z, yaw, wide, long };
    if (far(print, eye)) return;
    if (this.prints.length >= MOST) this.wipe([this.prints.shift()!]);
    this.prints.push(print);
    this.stamp(print);
    this.texture.needsUpdate = true;
  }

  /** 떠나온 발자국을 지운다. 땅을 딛지 않고 날아가는 동안에도 불러야 앞에 비치지 않는다. */
  forget(eye: Spot): void {
    if (Math.hypot(eye.x - this.seen.x, eye.z - this.seen.z) < STRIDE) return;
    this.seen.x = eye.x;
    this.seen.z = eye.z;
    const gone = this.prints.filter((p) => far(p, eye));
    if (gone.length === 0) return;
    this.prints = this.prints.filter((p) => !far(p, eye));
    this.wipe(gone);
    this.texture.needsUpdate = true;
  }

  clear(): void {
    this.prints = [];
    this.data.fill(FLAT);
    this.texture.needsUpdate = true;
  }

  private wipe(gone: readonly Print[]): void {
    for (const old of gone) {
      this.each(old, () => FLAT);
      // 겹쳐 찍힌 것은 함께 지워졌으니 다시 찍는다
      for (const p of this.prints) if (Math.hypot(p.x - old.x, p.z - old.z) < 12) this.stamp(p);
    }
  }

  private stamp(p: Print): void {
    this.each(p, (u, v, was) => {
      // 귀가 둥근 네모까지의 거리. 안은 눌리고, 바로 밖은 밀려난 눈이 둑이 된다
      const dx = Math.max(Math.abs(u) - p.wide + 0.5, 0);
      const dz = Math.max(Math.abs(v) - p.long + 0.5, 0);
      const d = Math.hypot(dx, dz) - 0.5;
      const down = 1 - Math.min(Math.max((d + 0.28) / 0.42, 0), 1);
      const lip = Math.max(1 - Math.abs(d - 0.42) / 0.5, 0) * (0.65 + 0.35 * Math.sin(u * 5.1 + v * 3.7 + p.x));
      if (down > 0) return Math.min(was, FLAT - down * 110);
      return was < FLAT ? was : Math.max(was, FLAT + lip * 80);
    });
  }

  private each(p: Print, put: (u: number, v: number, was: number) => number): void {
    const reach = Math.ceil((Math.hypot(p.wide, p.long) + 1.2) / CELL);
    const [ci, cj] = [Math.round(p.x / CELL), Math.round(p.z / CELL)];
    const [sin, cos] = [Math.sin(p.yaw), Math.cos(p.yaw)];
    for (let j = cj - reach; j <= cj + reach; j++) for (let i = ci - reach; i <= ci + reach; i++) {
      const [x, z] = [(i + 0.5) * CELL - p.x, (j + 0.5) * CELL - p.z];
      const at = (((j % SIZE) + SIZE) % SIZE) * SIZE + (((i % SIZE) + SIZE) % SIZE);
      this.data[at] = put(x * cos - z * sin, x * sin + z * cos, this.data[at]!);
    }
  }
}
