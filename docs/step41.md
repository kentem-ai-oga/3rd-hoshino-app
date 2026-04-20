# step41 middleware の深掘り（Cookie と OAuth の下地）

> ゴール。step27 で書いた `middleware.ts` と `updateSession` を読み解く。Cookie の二重書きが何を実現しているか、OAuth 連携の基礎を理解する。

> 前提条件。step40 まで完了していて、一覧と詳細ページができていること。

Phase H（認証）の最初です。step27 ですでに書いた middleware のコードを、この step で初めて解説します。コード変更は最小限で、読解と Q&A が中心になります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Session | ログイン状態を維持するための Cookie の集合 |
| OAuth | 外部サービス（Google など）でログインする仕組み |
| Edge Runtime | Next.js の middleware が動く軽量ランタイム |
| `supabase.auth.getUser()` | セッションから現在のユーザーを取得する |
| Cookie 二重書き | request と response 両方に Cookie を書く必要がある理由 |

---

## 41-1. 関所で通行手形を確認する

城の関所を思い浮かべてください。手形（Cookie）を持っていない旅人（未ログイン）は `/login` の門へ返します。持っている人は先へ通します。

> この比喩が対応する範囲。middleware が全リクエストの前に走り、認証チェックの関所として機能します。
>
> 対応しない範囲。OAuth の詳細プロトコル、たとえば PKCE や refresh token などは扱いません。

---

## 41-2. 実際にやってみる

コードは step27 で既に書いた `src/lib/supabase/middleware.ts` と `src/middleware.ts` をそのまま使います。本 step は中身を読み解くのがメインです。

---

## 41-3. このコードのポイント

### 41-3-1. Cookie 二重書きの意味

```ts
setAll(cookiesToSet) {
  // 1. request に書く（後続の Server Component に即座に伝播）
  cookiesToSet.forEach(({name, value}) => request.cookies.set(name, value));
  // 2. response を作り直す
  supabaseResponse = NextResponse.next({ request });
  // 3. response にも書く（ブラウザに送信）
  cookiesToSet.forEach(({name, value, options}) => supabaseResponse.cookies.set(name, value, options));
}
```

1 でサーバー内部に書き、3 でブラウザに反映します。両方とも必要です。

### 41-3-2. `supabase.auth.getUser()` が毎リクエスト走る

middleware で毎回 auth チェックするので、保護ルートの安全性が保証されます。パフォーマンスコストは、Cookie 検証 1 回と Supabase API 呼出 1 回で済みます。

### 41-3-3. `PROTECTED_ROUTES = ["/dashboard", "/host"]` のリスト

配列を追加すれば簡単に保護ルートを増やせます。`/api/host/...` も middleware の matcher に含まれるので、API も保護されます。

### 41-3-4. Redirect での `url.clone()`

`request.nextUrl` を直接書き換えず、`.clone()` してから変更します。元オブジェクトを壊さないイミュータブルパターンです。

---

## 41-4. Q&A

### Q1. なぜ毎リクエストで auth チェックするの？ 重くない？

Cookie は簡単に盗まれるので、毎回検証するのが安全です。Supabase 側で 1 リクエスト分の検証が 10ms 程度なので、実用上は問題ありません。

### Q2. middleware のエラーで画面が真っ白になる

middleware のエラーは直接ユーザーに見えます。`try-catch` で包むか、Supabase クライアント作成に問題がないか確認してください。`.env.local` の typo が原因のことが多いです。

### Q3. redirect のループに陥ることはある？

`/login` が保護ルートに含まれていなければ大丈夫です。`PROTECTED_ROUTES` に `/login` を入れるとループします。

### Q4. Windows と Mac で middleware の挙動に差はある？

同じです。middleware は Next.js の Edge Runtime で動くので、OS に依存しません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `updateSession` の 3 つの Cookie 書き込みの意味がわかる
- [ ] `PROTECTED_ROUTES` が何を保護するか説明できる
- [ ] 未ログインで `/dashboard` にアクセスすると `/login` に redirect される
- [ ] `url.clone()` の意図がわかる

</details>

---

## よくあるつまずき

### `supabase.auth.getUser()` で毎回 undefined になる

`.env.local` の Supabase キーが間違っているか、Cookie が設定されていません。`npm run dev` を再起動して、ブラウザの Cookie を確認してください。

---

## 次のステップへ

次の step42 では `/auth/callback` Route Handler を作ります。Google OAuth の完了時にリダイレクトされてくる場所で、認証コードをセッションに交換します。

次は [step42 /auth/callback Route Handler](./step42.md) へ。
