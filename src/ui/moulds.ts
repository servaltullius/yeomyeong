// 굽는 것들의 이름표. 일꾼과 화면이 같은 이름으로 부른다.
import * as casts from './casts';
import * as fittings from './fittings';

const MOULDS = {
  ring: fittings.ring,
  bezel: fittings.bezel,
  lintel: fittings.lintel,
  port: fittings.port,
  yoke: fittings.yoke,
  socket: fittings.socket,
  hull: fittings.hull,
  plaque: fittings.plaque,
  pointer: casts.pointer,
  orbit: casts.orbit,
  letters: casts.letters,
  vein: casts.vein,
  rail: casts.rail,
  sill: casts.sill,
  card: casts.card,
  mark: casts.mark,
  plate: casts.plate,
  knob: casts.knob,
  face: casts.face,
} as const;

export type Mould = keyof typeof MOULDS;
/** 구울 것 하나. key는 찾을 때 쓰는 이름이다. sheet면 CSS가 쓸 그림 파일로 만든다. */
export interface Order { readonly key: string; readonly mould: Mould; readonly with?: readonly (string | number)[]; readonly sheet?: boolean }
export type Ware = ImageBitmap | Blob;

/** 하나를 굽는다. */
export function pour({ mould, with: args = [], sheet }: Order): Promise<Ware> {
  const art = (MOULDS[mould] as (...args: readonly (string | number)[]) => OffscreenCanvas)(...args);
  return sheet ? art.convertToBlob() : Promise.resolve(art.transferToImageBitmap());
}
