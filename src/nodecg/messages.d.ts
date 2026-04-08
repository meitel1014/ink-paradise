/**
 * すべてのメッセージの型マップ
 */
export type MessageMap = {
  /** Google フォーム回答シートを再読込して順位を再計算する */
  reloadRankings: {
    result: { success: boolean; error?: string };
  };
};
