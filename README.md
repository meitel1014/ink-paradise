# Ink Paradise — 順位表配信システム

Splatoon 3 オフライン大会「Ink Paradise」向けの NodeCG 配信グラフィックシステムです。
6 チーム総当たり戦の個人順位表を、Google フォームの試合結果から自動集計してダッシュボード・Graphic に表示します。

## 会場 PC セットアップ手順（Windows 11）

開発環境が入っていない素の Windows PC で動かすための手順です。

### 1. このリポジトリの準備

1. リポジトリの ZIP をダウンロードして展開（画面右上の「<> Code」→「Download ZIP」）
<img width="400" alt="image" src="https://github.com/user-attachments/assets/ef9b37c6-9a9c-4a6e-934f-3fbf5e231de7" />

2. PowerShell で展開先のフォルダに移動

```powershell
cd C:\Users\<ユーザー名>\Downloads\ink-paradise
```

### 2. Node.js と git のインストール

Node.js
1. https://nodejs.org/ にアクセスし、**v24 LTS**（推奨版）のインストーラーをダウンロード
2. インストーラーを実行（設定はすべてデフォルトのまま「Next」で OK）
3. インストール完了後、**PowerShell** を開いて以下を実行し、バージョンが表示されれば成功

```powershell
node -v
# v24.x.x と表示されれば OK
```

git
1. https://git-scm.com/install/windows にアクセスし、インストーラーをダウンロード
2. インストーラーを実行
インストール中、「Windows Explorer Extension」のチェックを外すこと
その他の設定はすべてデフォルトのまま「Next」で OK

### 3. pnpm の有効化

Node.js に同梱されている Corepack で pnpm を有効化します。PowerShell で実行してください。

```powershell
corepack enable
```

> **エラーが出る場合**: PowerShell を **管理者として実行** してからもう一度 `corepack enable` を試してください。

### 4. 依存関係のインストール

```powershell
pnpm install
```

```powershell
pnpm approve-builds
```

実行できない場合こちらを参照。
> https://qiita.com/araiWorks/items/6964e85a73bff3ff705c

初回は数分かかります。

### 5. ビルド

```powershell
pnpm build
```

エラーなく完了すれば準備完了です。

### 6. 起動

```powershell
npx nodecg start
```

ブラウザで http://localhost:9090 を開くとダッシュボードにアクセスできます。


## 大会前の準備

### 1. チーム情報 CSV の編集

`data/チーム情報.csv` を大会情報に合わせて編集します。

列仕様: `試合番号, チーム名, プレイヤー1, プレイヤー2, プレイヤー3, プレイヤー4`

- `チーム名` は「チームA」「チームB」… の形式。先頭の英字がフォームの対戦カード（`A vs B` 等）と対応します。
- 6 チーム × 5 試合 = 30 行（ヘッダ除く）
- チームメンバーは試合ごとにシャッフルされる仕様のため、同じチーム名でも試合番号ごとに別のプレイヤーを記載します。

### 2. Google フォーム / スプレッドシートの準備

1. 試合結果入力用の Google フォームを作成し、回答先スプレッドシートを連携
2. スプレッドシートを **「リンクを知っている全員（閲覧者）」** で共有（API キー認証のため必須）
3. プロジェクトルートの `.env` に以下を記載（`.gitignore` 対象）

```
GOOGLE_API_KEY=...
GOOGLE_SHEET_ID=...
```

フォームの回答項目と対応するスプレッドシートの列:

| 列 | 項目 | 例 |
|---|---|---|
| A | タイムスタンプ（自動） | — |
| B | 何試合目 | `1試合目` … `5試合目` |
| C | どのチームの対戦か | `A vs B` / `C vs D` / `E vs F` |
| D | α チームの勝利本数 | `0` ～ `3` |

→ 左側のチームが α、右側が β として扱われ、β の勝利本数は `3 - α本数` で算出されます。


## 配信中の操作

NodeCG Dashboard の「順位表」ワークスペースに以下 2 パネルが配置されています。

1. **順位表** パネル: 全プレイヤーの個人順位を表示
2. **順位表を更新** パネル: Google フォームの最新回答を取得して順位を再計算

運用フロー:

1. 運営が Google フォームに試合結果を入力
2. Dashboard の **順位表を更新** ボタンを押す → Extension がスプレッドシートを取得して集計
3. Graphic に最新の順位が自動反映される


## Graphic（OBS ソース: ranking）

- 1 位〜12 位を **縦 6 × 横 2 グリッド** で表示（同率による表示漏れ防止のため上位 12 枠）
- 各セルにプレイヤー名と勝ち点（`◯勝`）を横並びで表示
- 背景画像は `resources/` に配置してください（現在は透明背景で暫定対応）


## ライセンス

本コードは [bozitoma/nodecg-template-with-vite](https://github.com/bozitoma/nodecg-template-with-vite)（MIT License, Copyright (c) 2026 bozitoma）をベースに作成しています。
