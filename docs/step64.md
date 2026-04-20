# step64 本番ビルドの確認

> ゴール。`npm run build` で本番ビルドが成功し、11 routes が生成される。型エラーや lint 警告がないことを確認する。

> 前提条件。step63 まで完了していて RLS が投入されていること。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `npm run build` | Next.js の本番ビルド |
| 11 routes | 5 static、6 dynamic、middleware の合計 |
| 型エラー | TypeScript の compile エラー |
| Lighthouse | ブラウザ組み込みのパフォーマンス監査ツール |

---

## 64-1. 竣工検査

建物を引き渡す前の最終検査をイメージしてください。型チェック、画面遷移、機能が全て動くかを 1 つずつ確認していきます。

> この比喩が対応する範囲。build 成功の確認と主要ページの手動確認までが対象です。
>
> 対応しない範囲。自動化された e2e テストは本教材では扱いません。

---

## 64-2. 実際にやってみる

### build

```powershell
npm run build
```

成功時の出力例はこうなります。

```
Route (app)                              Size     First Load JS
┌ ○ /                                    XX kB         XXX kB
├ ƒ /listings                            XX kB         XXX kB
├ ƒ /listings/[id]                       XX kB         XXX kB
├ ƒ /dashboard                           XX kB         XXX kB
├ ƒ /host/dashboard                      XX kB         XXX kB
├ ƒ /host/listings/new                   XX kB         XXX kB
├ ƒ /host/listings/[id]/edit             XX kB         XXX kB
├ ○ /login                               XX kB         XXX kB
├ ƒ /auth/callback                       XX kB         XXX kB
└ ƒ /api/host/listings/upload            XX kB         XXX kB
ƒ Middleware                             89.6 kB
```

○ は Static、ƒ は Dynamic を示します。合計 11 routes です。

### 起動テスト

```powershell
npm run start
```

ローカルで本番モードが起動します。主要ページを順に訪問して確認してください。

---

## 64-3. このコードのポイント

### 64-3-1. 11 routes の内訳

| 数 | 種類 | パス |
|---|---|---|
| 5 | Static | /、/login など |
| 6 | Dynamic | /listings、/listings/[id]、/dashboard など |
| 1 | Middleware | auth check |

### 64-3-2. `EPERM .next/trace` エラーが出たとき

Windows でビルドの終盤に出ることがあります。Windows のファイルロックが原因で、build 自体は成功しているのでスルーして構いません。

### 64-3-3. 型エラーが出る場合

- `Tables<"xxx">` が解決しない場合は step28 の型生成を再実行してください
- import パスの error は tsconfig の paths を確認してください

### 64-3-4. bundle size の大まかな目安

- Home は ~200kB。HeroSlideshow と gsap を含む
- Listings は ~180kB
- /dashboard は ~250kB。Calendar と day-picker を含む

---

## 64-4. Q&A

### Q1. Vercel にデプロイする前に必ず build するべきか

推奨します。ローカルで build が通れば Vercel でも通る確率が高いです。Vercel は本番環境で build するので、失敗するとデプロイも失敗して時間を無駄にします。

### Q2. Lighthouse で測定したい

DevTools の Lighthouse タブから、モバイルまたはデスクトップで測定します。Performance、Accessibility、Best Practices、SEO が各 90 以上を目指します。

### Q3. 本番モードと dev モードの違い

- dev は HMR、source map、冗長なエラーが出る
- build や start は最適化済み bundle、minify、production build

本番に近い動作確認は build と start で行います。

### Q4. 起動時に環境変数が効かない

`.env.local` ではなく `.env.production.local` や `.env.production` に設定する場合もあります。本教材は `.env.local` で統一しています。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `npm run build` が成功する。エラーなし
- [ ] 11 routes が生成される
- [ ] `npm run start` で動作する
- [ ] 主要ページが表示される
- [ ] Console エラー 0

</details>

---

## よくあるつまずき

### build が Type error で止まる

警告ではなくエラーです。該当ファイルの型を確認してください。

### `.next` が書き込めない

OS の権限やウイルス対策ソフトが原因です。`.next` を削除してから再 build してください。

---

## 次のステップへ

最後の step です。Vercel にデプロイして教材を完走します。GitHub 連携、環境変数設定、Supabase URL configuration の更新、Google OAuth 公開昇格まで扱います。

次は [step65 Vercel デプロイ、本教材の仕上げ](./step65.md) へ。
