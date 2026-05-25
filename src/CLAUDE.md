# src/ — 実装詳細

## ディレクトリ構成

```
src/
├── browser/
│   ├── dashboard/
│   │   ├── ranking-view/   # 全順位表（順位表 workspace）
│   │   └── reload/         # Google シート再読み込みボタン（順位表 workspace）
│   ├── graphics/
│   │   └── ranking/        # 配信画面に出す top 12 順位表（6x2 グリッド）
│   ├── hooks/useReplicant.ts
│   ├── global.css
│   └── global.d.ts
├── extension/
│   ├── index.ts              # エントリポイント（Replicant 登録・メッセージ処理）
│   ├── teamsLoader.ts        # data/チーム情報.csv の読み込み
│   ├── sheetsLoader.ts       # Google Sheets API からフォーム回答取得 + .env パーサ
│   └── rankingCalculator.ts  # 試合結果 + チーム CSV → 個人順位
├── nodecg/
│   ├── replicants.d.ts       # ReplicantMap
│   └── messages.d.ts         # MessageMap
└── schemas/                  # Zod スキーマ（ビルド時に JSON Schema も生成）
```

**ビルド成果物**（直接編集しない）: `/dashboard`, `/graphics`, `/extension`, `/shared`, `/schemas`

## Replicant 一覧

| 名前 | 型 | 用途 |
|---|---|---|
| `ranking` | `Ranking` | 個人順位（降順） |
| `lastLoadedAt` | `string \| null` | 最終シート取得時刻（ISO8601） |

`Ranking` は `{ rank: number; playerName: string; points: number }[]`。

## Message 一覧

| 名前 | payload | 処理 |
|---|---|---|
| `reloadRankings` | なし | Google シートを再取得して `ranking` を再計算 |

## ランキング計算ロジック（`rankingCalculator.ts`）

- フォーム回答 1 行 = `{ matchNumber, alphaTeamLetter, bravoTeamLetter, alphaWins }`
  - `bravoWins = 3 - alphaWins`（毎試合 3 バトル固定）
- `teamIndex.get(matchNumber).get(letter)` からそのマッチで該当チームに所属していたプレイヤー 4 人を引く
- 各プレイヤーに、そのチームが獲得した本数を加算
- 最後に `points` 降順（同点時は CSV 初出現順）でソート

## Google Sheets 取得（`sheetsLoader.ts`）

想定列（1 枚目のシート、先頭行ヘッダ）:

| 列 | 内容 | 例 |
|---|---|---|
| A | タイムスタンプ | — |
| B | 何試合目 | `1試合目` … `5試合目` |
| C | どのチームの対戦 | `A vs B` / `C vs D` / `E vs F` |
| D | アルファチーム取得本数 | `0` ～ `3` |

API キー認証を使うため、対象シートは **「リンクを知っている全員に閲覧権限」** を付けること（そうでないと 403）。

## 新機能追加の標準フロー

1. `src/schemas/xxx.ts` に Zod スキーマを定義し `src/schemas/index.ts` からエクスポート
2. `src/nodecg/replicants.d.ts` または `messages.d.ts` に型を追加
3. `src/browser/dashboard/<name>/` にパネルを作成（`index.tsx` + `App.tsx` + `style.css`）
4. `src/browser/graphics/<name>/` に Graphic を作成（同上）
5. `src/extension/` に処理を実装し `index.ts` から呼び出す
6. `package.json` の `nodecg.dashboardPanels` / `nodecg.graphics` に登録

## 主要パターン

### useReplicant フック
```tsx
const [value, setValue] = useReplicant('replicantName');
// value: undefined（初期ロード中）→ 同期後に値が入る
```

### Message 通信
```tsx
// Dashboard 側
const result = await nodecg.sendMessage('reloadRankings');

// Extension 側
nodecg.listenFor('reloadRankings', (_, ack) => {
  if (ack && !ack.handled) ack(null, { success: true });
});
```
