import type { Block, Ranking } from '../schemas';

/**
 * すべての Replicant の型マップ
 */
export type ReplicantMap = {
  /** Graphic に表示中のブロック */
  selectedBlock: Block;
  /** Aブロックの個人順位（降順） */
  rankingA: Ranking;
  /** Bブロックの個人順位（降順） */
  rankingB: Ranking;
  /** 最後にシートを読み込んだ時刻 (ISO8601)。未読込時は null */
  lastLoadedAt: string | null;
};
