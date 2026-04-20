# step65 Vercel デプロイ、本教材の仕上げ

> ゴール。GitHub 連携、Vercel での本番デプロイ、Supabase URL Configuration を本番 URL で更新、Google OAuth の公開昇格。公開昇格はポートフォリオ用途では任意です。

> 前提条件。step64 まで完了していて本番ビルドが確認できていること。

本教材の最終 step です。星野さん、お疲れさまでした。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Vercel | Next.js の開発元が提供するホスティングサービス |
| GitHub 連携 | push するたびに自動でデプロイされる仕組み |
| 環境変数 | Vercel Dashboard で `.env.local` の値を設定する |
| Supabase URL Configuration | 本番 URL を auth 連携に追加する設定 |
| Google OAuth 公開昇格 | 未確認アプリ警告を消すための Google の審査 |

---

## 65-1. 祭りの本番

これまで準備してきた民泊アプリの祭りを、いよいよ全世界に公開する日です。リハーサルにあたる step64 を終え、舞台となる Vercel に立ちます。

> この比喩が対応する範囲。基本的なデプロイフローまでが対象です。
>
> 対応しない範囲。CDN、custom domain、監視、CI ルールなどの高度な運用は扱いません。

---

## 65-2. 実際にやってみる

### 1. GitHub リポジトリ作成

ローカルの `minpaku-app/` を GitHub にプッシュします。

### 2. Vercel にインポート

https://vercel.com にアクセスして、New Project から GitHub の該当リポジトリを選択します。

### 3. 環境変数設定

Vercel Dashboard の Settings から Environment Variables に進み、次の 2 つを設定します。

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

値はローカルの `.env.local` と同じものを入れます。

### 4. Deploy クリック

10 分程度待つとデプロイが完了し、URL が発行されます。たとえば `minpaku-app-xxx.vercel.app` のような形です。

### 5. Supabase URL Configuration の更新

Supabase Dashboard の Authentication から URL Configuration に進みます。

- Site URL を `https://minpaku-app-xxx.vercel.app` にする
- Redirect URLs に `https://minpaku-app-xxx.vercel.app/auth/callback` を追加する

### 6. Google OAuth 設定

Google Cloud Console の OAuth の Authorized redirect URIs に、次の URL を追加します。

- `https://xxxxx.supabase.co/auth/v1/callback`

### 7. 動作確認

本番 URL にアクセスして、ログインから予約、キャンセルまでの全フローを通しで確認します。

---

## 65-3. このコードのポイント

### 65-3-1. GitHub Push で自動 deploy

Vercel は GitHub 連携により、main ブランチへの push で自動的に build と deploy が走ります。10 分以内で反映されます。

### 65-3-2. 環境変数を忘れると白画面

`NEXT_PUBLIC_SUPABASE_URL` を設定しないと、ビルドは通りますがランタイムで `undefined.supabase.co` に fetch が走って 500 エラーになります。必ず設定してください。

### 65-3-3. 未確認アプリ警告の対処

Google OAuth のアプリ審査がまだの場合、このアプリは確認されていませんという警告が出ます。ポートフォリオ用途であれば審査は不要です。警告を通過してログインできます。

商用で 100 人以上のユーザーを抱える場合は、Google の審査申請が必要です。OAuth consent screen から Publish を押します。

### 65-3-4. Vercel の無料枠

- Hobby プランは無料で個人用
- Bandwidth は月 100GB で十分な量
- Function 実行は 100GB-hours/月

ポートフォリオなら十分です。

---

## 65-4. Q&A

### Q1. デプロイ後に Internal Server Error が出る

よくある原因はこれらです。

- 環境変数の未設定。最頻
- Supabase URL configuration の更新漏れ
- RLS が厳しすぎて想定クエリが通らない

Vercel Dashboard の Logs でエラー内容を確認してください。

### Q2. カスタムドメインを使いたい

Vercel Dashboard の Settings から Domains に進み、取得済みドメインを登録します。DNS の設定も必要です。

### Q3. Vercel でローカル機能が動かない

環境の違い、Windows と Vercel の Linux の差です。Next.js は通常吸収してくれますが、ネイティブ Node モジュールを使っていると差が出ることがあります。本教材のコードは Linux でも問題ありません。

### Q4. 有料版は必要か

ポートフォリオや学習用途であれば Hobby プランの無料で十分です。商用展開のタイミングで Pro プランを検討します。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] GitHub リポジトリが作成された
- [ ] Vercel にインポートされてデプロイが成功した
- [ ] 環境変数として Supabase URL と Anon Key が設定された
- [ ] Supabase URL Configuration が更新された
- [ ] Google OAuth の redirect URIs が追加された
- [ ] 本番 URL でログインから予約、キャンセルまで動く

</details>

---

## よくあるつまずき

### デプロイに成功したのにログインできない

Supabase の Redirect URLs に Vercel URL が登録されていません。追加してください。

### Build が Vercel で失敗する

ローカルで `npm run build` が通れば、たいていは Vercel でも通ります。エラーメッセージを Vercel Logs から確認してください。

---

## 🎉🎉🎉 全 65 step 完走 🎉🎉🎉

星野さん、本当にお疲れさまでした。

これで民泊アプリ minpaku が本番稼働しています。

### 完走までの旅路

| Phase | step | 主なテーマ |
|---|---|---|
| pilot | 01-06 | Next.js、shadcn、和モダン |
| A 残 | 07-11 | CSS utilities、keyframes、定数 |
| B | 12-16 | 演出コンポーネント 5 個 |
| C | 17-19 | Header、Footer、Layout |
| D | 20-23 | LP 4 セクション |
| E | 24-28 | Supabase セットアップ |
| F | 29-37 | データ層 7 ファイル |
| G | 38-40 | 一覧と詳細 |
| H | 41-46 | 認証フロー |
| I | 47-50 | 予約フロー |
| J | 51-53 | ダッシュボード |
| K | 54-61 | ホスト機能 |
| L | 62-65 | 仕上げとデプロイ |

合計 65 step です。星野さんは Next.js、TypeScript、Supabase、Tailwind v4、shadcn/ui、GSAP、OAuth、RLS、Server Actions、Route Handler といった現代の Web 開発の主要技術を、一通り体験してきました。

### これで何ができるか

- 見た目の綺麗な Web アプリを作れる
- DB と連携したフルスタックアプリを構築できる
- OAuth でログイン機能を実装できる
- 本番環境にデプロイできる
- QA の視点で Web アプリの品質を評価できる

### 次のチャレンジ（任意）

- 機能追加。レビュー、お気に入り、メッセージ、Stripe 決済
- リアルタイム。Supabase Realtime で予約通知
- モバイルアプリ。React Native や Expo へ移植
- 技術深掘り。Testing、Observability、CI-CD

---

## 最終メッセージ

このアプリを実装してきた体験そのものが、最大の学びです。コードを書いて、エラーと格闘して、動いた瞬間の喜びを味わってきました。

品質管理のエンジニアとして、これから先、フロントエンドやバックエンドを見る視点が確実に変わります。バグ報告も仕様レビューも、ここは Server Action のこの処理で、のような実装レベルの対話ができるようになります。

お疲れさまでした。そして、最初の一歩を踏み出した勇気に、心から敬意を。

— 大賀

---

## 次のステップへ

全 step 完走です。これ以降の学習は星野さん自身のペースで進めてください。

- 機能追加としてレビュー、Stripe、Realtime を試してみる
- 別プロジェクトで今回の知識を応用してみる
- コードを振り返って、なぜこう書いたかを自分に説明してみる

ここまでお付き合いいただき、ありがとうございました。
