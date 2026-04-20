# step42 /auth/callback Route Handler（OAuth の着地点）

> ゴール。`src/app/auth/callback/route.ts` が作られ、Google OAuth 完了時の code を session に交換して、元のページに戻す。

> 前提条件。step41 まで完了していて、middleware を理解していること。

Google OAuth の流れはこうです。ユーザーが「Google でログイン」ボタンを押してから、Google 認証画面を経て、認証後に `/auth/callback?code=...` に戻ります。この `?code=...` を session に交換するのが Route Handler の役割です。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Route Handler | `route.ts` で API エンドポイントを定義する Next.js の機能 |
| `exchangeCodeForSession` | Supabase Auth の OAuth code を session に変換する関数 |
| `next` パラメータ | ログイン後に戻りたい URL を保持するクエリパラメータ |
| Open Redirect 攻撃 | `?next=https://evil.com` で外部サイトに誘導する攻撃 |
| `sanitizeNextPath` | Open Redirect 対策の URL 検証関数 |

---

## 42-1. 関所から帰ってきた後の手形交換

城の関所で通行許可を取ったあと、市内の交換所で本物の通行手形と交換する、と考えてください。交換所が `/auth/callback` にあたります。

> この比喩が対応する範囲。OAuth の code から session への交換フロー。
>
> 対応しない範囲。OAuth の詳細プロトコル、つまり PKCE の認可リクエストなどは扱いません。

---

## 42-2. 実際にやってみる

`src/app/auth/callback/route.ts` を本体からコピーします。主な処理はこうです。

1. URL から `code` と `next` パラメータを取得する
2. `next` を sanitize して外部 URL を弾く
3. `supabase.auth.exchangeCodeForSession(code)` で session 交換する
4. 成功すれば `redirect(next)` で進み、失敗すれば `redirect("/login")` に戻す

---

## 42-3. このコードのポイント

### 42-3-1. Open Redirect 対策の `sanitizeNextPath`

```ts
const SANITIZE_BASE = "http://sanitize.invalid";
const parsed = new URL(nextRaw, SANITIZE_BASE);
if (parsed.origin !== SANITIZE_BASE) return DEFAULT;  // 外部 URL 弾き
return parsed.pathname + parsed.search + parsed.hash;
```

仮の invalid base URL を使って「パスのみ」を抽出します。外部ドメイン攻撃を防ぐ定石です。

### 42-3-2. `exchangeCodeForSession` は 1 回きり

`code` は使い捨てです。成功すると以降は session Cookie が設定され、middleware が `getUser()` で認識できる状態になります。

### 42-3-3. エラー時は `/login` へ戻す

code が不正か expired でエラーになったら、無限ループ防止のため `/login` にリダイレクトします。

---

## 42-4. Q&A

### Q1. `?next=` を使わずに全員 `/` に戻していい？

シンプルですが、「/listings/[id] で予約を押して /login 経由でログインしたら元の物件ページに戻したい」ようなフローを諦めることになります。本教材は step45 の reservation-intent と組み合わせて完全復帰を実現します。

### Q2. `sanitizeNextPath` の SANITIZE_BASE が `"http://sanitize.invalid"` な理由

実在しないドメインで `new URL()` を解決します。相対パス（`/listings/abc`）はこの base で解決され、絶対 URL（`https://evil.com`）は別 origin として検出できます。

### Q3. Route Handler と Server Action の違いは？

Server Action はフォーム送信で呼ぶ async 関数です。Route Handler（`route.ts`）は HTTP エンドポイントで、OAuth callback のように URL にアクセスされるタイプです。

### Q4. Safari でサードパーティ Cookie 制限の影響は？

OAuth の Cookie は同一ドメインなので、サードパーティ制限は無関係です。Safari の ITP（Intelligent Tracking Prevention）にも引っかかりません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/app/auth/callback/route.ts` が作られた
- [ ] `sanitizeNextPath` で外部 URL を弾いている
- [ ] code 成功で next に redirect、失敗で /login に redirect される
- [ ] Console エラーが 0 件

</details>

---

## よくあるつまずき

### callback で Invalid code エラー

Supabase ダッシュボードの Auth の URL Configuration で callback URL が正しく設定されているか確認してください。

---

## 次のステップへ

次の step43 では `/login` ページと `LoginButton` の Client Component を作り、Google OAuth を開始する側の UI を実装します。

次は [step43 /login ページと LoginButton](./step43.md) へ。
