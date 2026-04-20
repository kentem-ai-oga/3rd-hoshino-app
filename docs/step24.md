# step24 Supabase プロジェクトを作る

> ゴール。supabase.com にアカウント作成してから新規プロジェクト作成、Project URL と anon key を `.env.local` に設定できる状態になる。

> 前提条件。step23 まで完了していて、LP の 4 セクションが動いている。

Phase E、Supabase セットアップの初日です。コードは書かず、外部サービスの UI 操作が中心の回になります。

これから作る民泊アプリは、物件データと予約データをデータベースに保存し、ユーザー認証を行い、画像を保存します。これらを一手に担うのが Supabase です。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Supabase | PostgreSQL、認証、ストレージを束ねたクラウドサービス。Firebase 代替 |
| Project URL | あなたのプロジェクト専用の API エンドポイント |
| anon key | クライアント、つまりブラウザから使う匿名鍵 |
| service_role key | サーバー専用の全権限鍵。漏洩厳禁、本教材では使わない |
| `.env.local` | ローカル開発用の環境変数ファイル。`.gitignore` に入れる |
| `NEXT_PUBLIC_` | Next.js でブラウザ側にも値を公開するプレフィックス |
| Row Level Security、RLS | テーブルごと、行ごとにアクセス制御を設定する PostgreSQL の機能 |

---

## 24-1. お店の裏方、厨房と倉庫と会計

ここまで作ってきたものは店の見た目、内装と看板でした。これから作るのは店の裏方です。

| 店の例 | Web アプリ |
|---|---|
| 厨房、冷蔵庫で食材保管 | データベースで物件と予約の保存 |
| レジで会計記録 | Auth で誰が何をしたかの記録 |
| 倉庫で在庫 | Storage で画像ファイル |

Supabase はこの裏方 3 点セットを 1 サービスで提供します。

### Supabase と Firebase の違い

| | Firebase | Supabase |
|---|---|---|
| データベース | Firestore、NoSQL | PostgreSQL、SQL |
| 認証 | Firebase Auth | Supabase Auth |
| ストレージ | Cloud Storage | Supabase Storage |
| SQL | 書けない、独自クエリ | 書ける、標準 SQL |
| オープンソース | × | ○ |

本教材で Supabase を選ぶ理由はこうです。

- SQL が書けるので学習効果が高い
- Row Level Security、後述、で安全にマルチユーザー対応
- 無料枠が充実していて、月 500MB DB + 1GB Storage
- オープンソースなので将来セルフホスト可能

> この比喩が対応する範囲。店の裏方 3 点セットを 1 サービスで提供するのが Supabase、という全体像。
>
> 対応しない範囲。Firebase との完全な機能対比ではない。双方に独自機能があり、用途による使い分けは別話題。

---

## 24-2. 実際にやってみる。アカウント作成とプロジェクト作成

### 1. アカウント作成

1. ブラウザで https://supabase.com を開く
2. 右上の Start your project、または Sign in から Sign up へ
3. GitHub サインアップ推奨。後で使う機会がある。メアドでも可

### 2. プロジェクト作成

ダッシュボードで New project をクリックします。

| 項目 | 入力値 |
|---|---|
| Organization | 初回は自動作成、個人用 |
| Name | `minpaku-app`、任意 |
| Database Password | 強力なパスワードを生成ボタンで作る |
| Region | `Northeast Asia (Tokyo)` 推奨、日本在住者向け |
| Pricing Plan | Free、無料枠で十分 |

Create new project をクリックして 1-2 分待つと完成します。

> 💡 Database Password は紛失注意
> パスワードマネージャに保存してください。本教材では直接使いませんが、万一のためです。

### 3. Project URL と anon key を取得

1. 左サイドバーの歯車アイコン、Settings をクリック
2. API タブを開く
3. 以下をコピー

| 取得するもの | 形式の例 |
|---|---|
| Project URL | `https://xxxxxxxxxxxxx.supabase.co` |
| Project API Keys の anon public | `eyJhbGciOiJIUzI1NiIsInR...` |

> ⚠️ `service_role` key は使わない
> すぐ下に `service_role` key も表示されていますが、これは全権限です。漏らすと DB 全操作できるので、本教材では一切使いません。anon public だけコピー。

### 4. `.env.local` を作る

プロジェクトルート、`minpaku-app/` に `.env.local` を新規作成します。

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR...
```

### 5. `.gitignore` 確認

```powershell
cat .gitignore | findstr /I env
```

Git Bash なら `grep -i env .gitignore` です。

`.env*.local` や `.env.local` があれば OK。無ければ追記します。

```
.env*.local
.env.local
```

### 6. dev サーバー再起動

```powershell
# Ctrl + C で止めてから
npm run dev
```

起動メッセージに以下が出れば読み込めています。

```
- Environments: .env.local
```

---

## 24-3. このコードのポイント

### 24-3-1. `NEXT_PUBLIC_` プレフィックスの意味

```
NEXT_PUBLIC_SUPABASE_URL=...      ← ブラウザで process.env... 可
DATABASE_PASSWORD=...              ← サーバーだけ
```

`NEXT_PUBLIC_*` はビルド時にバンドルに埋め込まれます。すると、ブラウザでも使えます。プレフィックス無しはビルド時に埋め込まれません。サーバー、Server Component や Route Handler だけで使える。

本教材の `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_ANON_KEY` はブラウザからも Supabase API を呼ぶので `NEXT_PUBLIC_` を付けます。

### 24-3-2. なぜ `anon key` をブラウザに公開していい？

`anon key` は匿名鍵で、Supabase 側で Row Level Security、RLS が発動します。

- ユーザーが認証されていなければ、`SELECT` できるデータは公開扱いのものだけ
- 認証されたユーザーは、自分に紐付くデータだけアクセス可

RLS のおかげで、anon key が漏れても他人の予約や非公開物件は見られません。安全な設計です。

### 24-3-3. `.env.local` と `.env` の違い

Next.js の読込優先順位はこうなっています。

1. `.env.production.local` と `.env.development.local`、環境別で local
2. `.env.local`、全環境で local
3. `.env.production` と `.env.development`、環境別で共有
4. `.env`、共有デフォルト

`.local` は「個人マシン専用、git に入れない」の慣習です。チーム共有は `.env.example` に placeholder を置いて、各自が `.env.local` にコピーして値を埋める運用が定番。

### 24-3-4. 再起動が必要な理由

Next.js は dev サーバー起動時に `.env.local` を読み込みます。起動後に編集しても反映されないので、必ず Ctrl + C で止めてから `npm run dev` です。

---

## 24-4. Q&A

### Q1. Free プランで本番運用できる？

小規模なら可能です。Free の制限はこうなっています。

- DB は 500MB
- Storage は 1GB
- 月間帯域は 5GB
- Auth は 50K MAU
- 7 日間の未使用で自動停止、アクセスで再開

本教材の学習やポートフォリオ用途なら余裕。本番で数百から数千ユーザー規模になると Pro プラン、月 $25、が必要になります。

### Q2. Supabase のダッシュボードが真っ白、読み込めない

- 広告ブロッカーが干渉することがあります。シークレットウィンドウで開いてみる
- ブラウザ拡張を一時停止
- Supabase のメンテナンス中の可能性。status.supabase.com で確認

### Q3. Database Password を忘れた

Settings から Database、Reset database password で再生成可能です。ただし本教材では直接使いません、anon key だけで進みます。

### Q4. Region を選び間違えた

プロジェクト作成時のみ選択可能で、後から変更できません。学習用途なら大した影響はなし。本番では、Tokyo や Singapore が日本から近い 2 択です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] supabase.com でアカウント作成完了
- [ ] 新規プロジェクト作成、Tokyo region
- [ ] Settings の API で Project URL と anon public key をコピー
- [ ] プロジェクトルートに `.env.local` を作成
- [ ] `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_ANON_KEY` を記載
- [ ] `.gitignore` で `.env*.local` が除外されている
- [ ] dev サーバー再起動で `- Environments: .env.local` が表示

</details>

---

## よくあるつまずき

### `.env.local` が読まれない

ファイル名を確認してください。`.env.local` の末尾 `.local` は必須。`env.local`、ドットなし、や `.envlocal` は NG です。

### Supabase ダッシュボードで真っ白

Q2 を参照。広告ブロッカーかメンテナンスです。

### Region が選べない

Free プラン制限で特定リージョンが一時的に閉じる場合があります。Singapore か Tokyo の空いている方で。

### anon key と service_role key の違いがわからない

anon は匿名鍵でブラウザで OK。service_role は全権限でサーバーのみ。本教材は anon だけを使います。

---

## 次のステップへ

Supabase プロジェクトの箱ができました。次の step25 では、`listings` テーブルを SQL Editor で作成します。PostgreSQL の DDL と、UUID 自動生成、`check` 制約などを学びます。

次は [step25 listings テーブルと RLS 準備](./step25.md) へ。
