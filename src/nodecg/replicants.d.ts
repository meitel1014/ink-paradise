import type { Ranking } from '../schemas';

/**
 * すべての Replicant の型マップ
 */
export type ReplicantMap = {
  /** 個人順位（降順） */
  ranking: Ranking;
  /** 最後にシートを読み込んだ時刻 (ISO8601)。未読込時は null */
  lastLoadedAt: string | null;
};
