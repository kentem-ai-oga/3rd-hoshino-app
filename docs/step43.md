# step43 /login ページと LoginButton

> ゴール。`/login` にアクセスすると Google ログインボタンが表示され、クリックで OAuth フローが始まる。

> 前提条件。step42 まで完了していて、/auth/callback ができていること。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `signInWithOAuth` | Supabase Auth の OAuth ログイン開始関数 |
| `redirectTo` | OAuth プロバイダから戻るべき URL。つまり `/auth/callback?next=...` |
| `provider: "google"` | ログインプロバイダの指定 |
| `searchParams.next` | ログイン後に戻る URL を受け取る |

---

## 43-1. 城の入り口（入）

城の入り口の大きな看板「入」を想像してください。入場する者はここを通ります。UI としても、大きな「入」の一字を左右ペインに配置する和モダン設計です。

> この比喩が対応する範囲。OAuth 開始 UI の実装。
>
> 対応しない範囲。他プロバイダ（GitHub や Twitter など）対応は本教材では扱いません。

---

## 43-2. 実際にやってみる

本体から `src/app/(pages)/login/page.tsx` と `_components/login-button.tsx` をコピーします。

Supabase ダッシュボードでの準備はこうです。

1. Authentication の Providers から Google を有効化する
2. Google Cloud Console で OAuth クライアントを作成して、Client ID と Secret を Supabase に登録する
3. Authentication の URL Configuration で Redirect URLs に `http://localhost:3000/auth/callback` と Vercel の URL を追加する

---

## 43-3. このコードのポイント

### 43-3-1. 2 カラムレイアウト

左側は墨色背景に大きな「入」の飾り字を置きます。右側は明るい背景にログインフォームを配置します。

### 43-3-2. LoginButton の実装

```ts
"use client";
const handleClick = async () => {
  const supabase = createClient();
  await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback?next=${nextPath}` },
  });
};
```

### 43-3-3. `buildRedirectTo(nextPath)` で next を透過

URL からの `?next=/listings/abc` を Google 認証後の callback URL に透過させます。ログイン後に元のページへ戻せます。

### 43-3-4. 未ログインでアクセスすると、そのまま `/login` に stay

middleware で `/login` は保護外です。誰でも見られます。

---

## 43-4. Q&A

### Q1. Google 以外でログインしたい

Supabase は GitHub、Apple、Twitter などにも対応しています。`provider: "github"` に変えれば使えます。設定は Supabase ダッシュボードでプロバイダごとに行います。

### Q2. ポートフォリオ用途で Google の審査は通る？

未確認アプリ警告は出ますが、機能的には動きます。商用で 100 人以上のユーザーを想定するなら、Google の OAuth 審査が必要です。

### Q3. 開発中に Redirect URL mismatch エラーが出る

Supabase の Authentication の URL Configuration の Redirect URLs に `http://localhost:3000/auth/callback` を追加してください。完全一致が必要です。

### Q4. Safari のプライベートブラウジングで OAuth が失敗する

Safari ITP の制限で OAuth Cookie が保存されにくくなります。通常モードで試してください。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `/login` に「入」ラベルと Google ログインボタンが表示される
- [ ] Supabase で Google プロバイダを有効化した
- [ ] Redirect URLs に localhost:3000/auth/callback を追加した
- [ ] ログインボタンから Google 認証、/auth/callback を経て元ページに戻る
- [ ] Console エラーが 0 件

</details>

---

## よくあるつまずき

### Google 認証で access_denied

Google Cloud Console の OAuth クライアント設定で、Authorized redirect URIs に Supabase の auth URL（`https://xxx.supabase.co/auth/v1/callback`）を登録してください。

### ログイン後に /auth/callback で真っ白になる

Route Handler でエラーが起きています。`console.error` をチェックしてください。多くは `.env.local` の URL typo が原因です。

---

## 次のステップへ

次の step44 では Header を Client Component 化して Supabase Auth と連動させます。ログイン状態に応じてアバターやログアウトボタンを表示して、モバイルハンバーガーも追加します。

次は [step44 Header の Client 化と認証連動](./step44.md) へ。
