import { BEDS, type Bed, type BedId, type BedTake } from './beds';
import { SHOTS, type Shot, type ShotId, type Take } from './cues';

export type Cue = Shot | Bed;
export type CueId = ShotId | BedId;

/** 소리마다 고른 안. 적지 않은 소리는 첫 번째 안을 쓴다. */
export type Picks = Partial<Record<CueId, string>>;
/** 모두 마음에 들지 않는다는 표시. 게임에서는 첫 번째 안을 쓴다. */
export const NONE = 'none';

/** 소리 고르는 방에 늘어놓는 순서. */
export const GROUPS: readonly { name: string; cues: readonly Cue[] }[] = [
  { name: '무기', cues: [SHOTS.hit, SHOTS.swing, BEDS.charge, SHOTS.ready, SHOTS.flash, SHOTS.omen] },
  { name: '사격', cues: [SHOTS.gun, SHOTS.volley, SHOTS.missile, SHOTS.brace, SHOTS.cannon, SHOTS.ping, SHOTS.whiz, SHOTS.blast, SHOTS.load, SHOTS.empty, SHOTS.lock] },
  { name: '내 몸', cues: [BEDS.hum, SHOTS.step, SHOTS.dash, SHOTS.spool, SHOTS.rush, BEDS.jet, SHOTS.leap, SHOTS.land, SHOTS.skid, SHOTS.evade, SHOTS.hurt, SHOTS.falter, SHOTS.alert, SHOTS.repair, SHOTS.sear, SHOTS.down] },
  { name: '적', cues: [BEDS.moan, BEDS.whir, SHOTS.heed, SHOTS.tell, SHOTS.lunge, SHOTS.parry, SHOTS.slam, SHOTS.wave, SHOTS.crescent, SHOTS.draw, SHOTS.heave, SHOTS.ignite, SHOTS.collapse, SHOTS.fall, SHOTS.explode, SHOTS.wreck] },
  { name: '부품', cues: [SHOTS.seam, SHOTS.crack, SHOTS.tear, SHOTS.drop, SHOTS.shard, BEDS.bore, SHOTS.graft, SHOTS.mount, SHOTS.refit] },
  { name: '도시', cues: [BEDS.wind, SHOTS.far, SHOTS.sigh, SHOTS.toll, SHOTS.gate] },
  { name: '화면', cues: [SHOTS.tick, SHOTS.seat, SHOTS.rent, SHOTS.trace] },
];
export const CUES: readonly Cue[] = GROUPS.flatMap((g) => g.cues);

const BY_ID = new Map<string, Cue>(CUES.map((c) => [c.id, c]));
export const isCue = (id: string): id is CueId => BY_ID.has(id);
export const cueOf = (id: CueId): Cue => BY_ID.get(id)!;

/** 믿을 수 없는 값에서 지금도 있는 소리와 안만 남긴다. */
export function clean(raw: unknown): Picks {
  const out: Picks = {};
  if (typeof raw !== 'object' || raw === null) return out;
  for (const [id, take] of Object.entries(raw)) {
    if (isCue(id) && (take === NONE || cueOf(id).takes.some((t) => t.id === take))) out[id] = take as string;
  }
  return out;
}

export function takeOf(cue: Shot, picks: Picks): Take;
export function takeOf(cue: Bed, picks: Picks): BedTake;
export function takeOf(cue: Cue, picks: Picks): Take | BedTake;
export function takeOf(cue: Cue, picks: Picks): Take | BedTake {
  const want = picks[cue.id];
  return cue.takes.find((t) => t.id === want) ?? cue.takes[0]!;
}
