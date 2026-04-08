# CLAUDE.md

## プロジェクト概要

NodeCG を用いたライブ配信グラフィック開発プロジェクト。
**Splatoon 3 オフライン大会**（A/B 2 ブロック制）の個人順位表を管理・表示するシステム。
試合結果は Google フォームで収集し、連動スプレッドシートから extension が取得する。

## 技術スタック

- **フレームワーク**: NodeCG v2 / React 19 + TypeScript (SWC)
- **ビルド**: Vite 7 + Rollup + esbuild（カスタムプラグインあり）
- **スキーマ**: Zod + zod-to-json-schema
- **パッケージマネージャー**: pnpm (Corepack) / Node.js v22 以上

## コマンド

```bash
pnpm install       # 依存関係インストール
pnpm dev           # 開発サーバー起動 (Vite HMR + NodeCG 同時起動)
pnpm build         # プロダクションビルド
npx nodecg start   # ビルド後の本番起動
pnpm lint          # ESLint 実行
```

開発サーバー: http://localhost:9090

## アーキテクチャ概要

NodeCG は **Dashboard**・**Graphics**・**Extension** の 3 コンポーネントで構成される。
実装の詳細は [`src/CLAUDE.md`](src/CLAUDE.md) を参照。

- **Replicant**: コンポーネント間でリアルタイム同期される状態
- **Message**: Dashboard/Graphics → Extension への命令

### データフロー

1. 運営が Google フォームに試合結果（ブロック / 試合番号 / 対戦カード / α勝利本数）を入力
2. Dashboard の「順位表を更新」ボタンで `reloadRankings` メッセージを送信
3. Extension が Google Sheets API からフォーム回答を取得
4. `data/Aブロックチーム情報.csv` / `Bブロックチーム情報.csv` と突き合わせ、試合ごとに各チームメンバーへ勝ち点を加算
5. Replicant `rankingA` / `rankingB` に降順ソート済みの個人順位を書き込み
6. Dashboard / Graphic は `selectedBlock` に応じた順位を表示

## データファイル

- `data/Aブロックチーム情報.csv`, `data/Bブロックチーム情報.csv`
  - 列: `試合番号, チーム名, プレイヤー1, プレイヤー2, プレイヤー3, プレイヤー4`
  - `チーム名` は「チームA」「チームB」… の形式。先頭の英字部分がフォームの対戦カード (`A vs B` 等) と対応する。

## 外部設定 (`.env`)

プロジェクトルートの `.env` に以下を記述する（`.gitignore` 対象）:

```
GOOGLE_API_KEY=...
GOOGLE_SHEET_ID=...
```

- 対象スプレッドシートは「リンクを知っている全員（閲覧者）」に公開する必要がある（API キー認証のため）。
- Extension は起動時と `reloadRankings` メッセージ受信時にシートを取得する。

## バンドル名

`salmon-party-nodecg`（`package.json` の `name` および `bundleName.ts` で定義）
※ 以前の別大会プロジェクトから継承された名前。変更する場合は両方を同時に更新する。

## 運用メモ

- 本番は `pnpm build` → `npx nodecg start`（`pnpm dev` は使わない）
- 複数人運用: 同一 LAN 内から IP アクセス、または ngrok 等でトンネリング
- 認証: `cfg/nodecg.json` で有効化可能
- `cfg/` は `.gitignore` 対象
