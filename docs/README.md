# 民泊アプリ 構築ガイド v5

このdocs/フォルダは、プログラミング未経験の星野さんが民泊アプリをゼロから構築するための65stepの教材です。

## 読み順

1. [step01.md](./step01.md) から順に、1日1〜2stepのペースで読み進める
2. 各stepの完成チェックリストをすべてクリアしてから、次のstepへ進む
3. 迷ったときは、よくあるつまずきとQ&Aを参照する

## Phase 地図

| Phase | step | テーマ |
|---|---|---|
| A | step01-11 | 土台づくり。Next.js、shadcn、和モダンテーマ、CSS utilities、keyframes、定数 |
| B | step12-16 | 演出。PaperVeil、NavigationProgress、SplitText、InkStamp、InkBrushLoader |
| C | step17-19 | レイアウト。Header、Footer、RootLayout 統合 |
| D | step20-23 | LP 構築。Hero、間、庭、暮 |
| E | step24-28 | Supabase。プロジェクト、テーブル、クライアント、型生成 |
| F | step29-37 | データ層。listings、reservations、images、storage、validation、helpers、parser |
| G | step38-40 | 一覧と詳細。/listings、FilterBar、/listings/[id] |
| H | step41-46 | 認証。middleware、auth callback、login、Header 連動、reservation-intent |
| I | step47-50 | 予約。ReservationForm、createReservation、Celebration |
| J | step51-53 | ダッシュボード。/dashboard、cancel |
| K | step54-61 | ホスト。/host/dashboard、新規、upload、編集、削除 |
| L | step62-65 | 仕上げ。LP DB 接続、RLS、本番ビルド、Vercel デプロイ |

## 全65stepの特徴

- 各step冒頭にゴール行を引用形式で置き、到達点を明示する
- 技術用語を解説する前に、日常的な例えで直感をつくる
- 各stepに概念1問、回復2問、環境差分1問の計4問のQ&Aを置く
- `<details>` で折り畳む振り返りチェックリストで完了を確認する
- 比喩の射程を1行で書き、カバー範囲と非カバー範囲を書き分ける

## 動作環境

- OSはWindows 10かWindows 11。PowerShellまたはGit Bashで操作する。MacやLinuxでも動作する
- Node.jsはv20以上、できればv22
- エディタはVisual Studio Codeを推奨する
- ブラウザはChromeかEdgeで、開発者ツールを使う

## 前提知識

### 知っている前提で進める項目

- Reactの基礎。コンポーネント、`useState`、props
- JavaScriptの `async` と `await`、`fetch`
- Gitの基本操作

### 知らなくてもそのつど解説する項目

- Next.jsとApp Router
- Tailwind CSSとshadcn/ui
- TypeScriptの発展機能
- GSAP
- SQL、Supabase、RLS、OAuth

## 困ったときは

- 各step末尾のよくあるつまずきを確認する
- それでも解決しないときは大賀まで相談する

---

準備ができたら [step01 Next.js ってなに？ プロジェクトを作ろう](./step01.md) へ。
